const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Notification, AuditLog } = require('../models');
const { protect, authorize } = require('../middleware/auth');

/**
 * @route   GET /api/notifications
 * @desc    Get global announcements and member notifications
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const alerts = await Notification.findAll({
      where: {
        [Op.or]: [
          { memberId: null }, // Global circular
          { isRead: false }   // Unread individual alert
        ]
      },
      order: [['createdAt', 'DESC']]
    });

    return res.json({ success: true, count: alerts.length, data: alerts });
  } catch (error) {
    console.error('Fetch Notifications Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load notifications center' });
  }
});

/**
 * @route   PUT /api/notifications/:id/read
 * @desc    Mark a specific notification as read
 * @access  Private
 */
router.put('/:id/read', protect, async (req, res) => {
  try {
    const alert = await Notification.findByPk(req.params.id);
    if (!alert) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    await alert.update({ isRead: true });
    return res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark Notification Read Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update alert' });
  }
});

/**
 * @route   POST /api/notifications/announcement
 * @desc    Post a global gym announcement
 * @access  Private (Admin / Trainer)
 */
router.post('/announcement', protect, async (req, res) => {
  const { title, message } = req.body;

  if (!title || !message) {
    return res.status(400).json({ success: false, message: 'Please provide announcement title and body message' });
  }

  try {
    const alert = await Notification.create({
      title,
      message,
      type: 'announcement',
      isRead: false,
      memberId: null // Broadcast to all
    });

    // Broadcast announcement in real-time via WebSockets
    const io = req.app.get('io');
    if (io) {
      io.emit('new_announcement', alert);
    }

    await AuditLog.create({
      userId: req.user.id,
      role: req.user.role,
      action: 'POST_ANNOUNCEMENT',
      details: `Posted gym announcement: "${title}"`
    });

    return res.status(201).json({ success: true, message: 'Announcement broadcasted successfully', data: alert });
  } catch (error) {
    console.error('Post Announcement Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to broadcast announcement' });
  }
});

module.exports = router;
