const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { Trainer, AuditLog } = require('../models');
const { protect, authorize } = require('../middleware/auth');

/**
 * @route   GET /api/trainers
 * @desc    Get all trainers
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const trainers = await Trainer.findAll({
      order: [['createdAt', 'DESC']]
    });
    return res.json({ success: true, count: trainers.length, data: trainers });
  } catch (error) {
    console.error('Fetch Trainers Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve trainers' });
  }
});

/**
 * @route   GET /api/trainers/:id
 * @desc    Get trainer profile by ID
 * @access  Private
 */
router.get('/:id', protect, async (req, res) => {
  try {
    const trainer = await Trainer.findByPk(req.params.id);
    if (!trainer) {
      return res.status(404).json({ success: false, message: 'Trainer not found' });
    }
    return res.json({ success: true, data: trainer });
  } catch (error) {
    console.error('Fetch Trainer by ID Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve trainer details' });
  }
});

/**
 * @route   POST /api/trainers
 * @desc    Create a new trainer
 * @access  Private (Admin Only)
 */
router.post('/', protect, authorize('admin'), async (req, res) => {
  const { name, email, phone, password, specialty, salary, schedule } = req.body;

  if (!name || !email || !phone || !password || !specialty) {
    return res.status(400).json({ success: false, message: 'Please provide name, email, phone, password, and specialty' });
  }

  try {
    const existing = await Trainer.findOne({ where: { email: email.toLowerCase() } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'A trainer with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const trainer = await Trainer.create({
      name,
      email: email.toLowerCase(),
      phone,
      password: hashedPassword,
      specialty,
      salary: salary || 0,
      schedule: typeof schedule === 'object' ? JSON.stringify(schedule) : schedule,
      status: 'active'
    });

    await AuditLog.create({
      userId: req.user.id,
      role: req.user.role,
      action: 'TRAINER_REGISTRATION',
      details: `Admin registered new trainer: ${name} (${specialty}).`
    });

    return res.status(201).json({ success: true, message: 'Trainer registered successfully', data: trainer });
  } catch (error) {
    console.error('Create Trainer Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to register trainer' });
  }
});

/**
 * @route   PUT /api/trainers/:id
 * @desc    Update trainer details
 * @access  Private (Admin Only)
 */
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const trainer = await Trainer.findByPk(req.params.id);
    if (!trainer) {
      return res.status(404).json({ success: false, message: 'Trainer not found' });
    }

    const updates = { ...req.body };
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }

    if (updates.schedule && typeof updates.schedule === 'object') {
      updates.schedule = JSON.stringify(updates.schedule);
    }

    await trainer.update(updates);

    await AuditLog.create({
      userId: req.user.id,
      role: req.user.role,
      action: 'TRAINER_UPDATE',
      details: `Admin updated details for trainer: ${trainer.name}`
    });

    return res.json({ success: true, message: 'Trainer details updated successfully', data: trainer });
  } catch (error) {
    console.error('Update Trainer Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update trainer details' });
  }
});

/**
 * @route   DELETE /api/trainers/:id
 * @desc    Delete a trainer
 * @access  Private (Admin Only)
 */
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const trainer = await Trainer.findByPk(req.params.id);
    if (!trainer) {
      return res.status(404).json({ success: false, message: 'Trainer not found' });
    }

    const trainerName = trainer.name;
    await trainer.destroy();

    await AuditLog.create({
      userId: req.user.id,
      role: req.user.role,
      action: 'TRAINER_DELETION',
      details: `Admin deleted trainer: ${trainerName}`
    });

    return res.json({ success: true, message: 'Trainer record deleted successfully' });
  } catch (error) {
    console.error('Delete Trainer Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete trainer' });
  }
});

module.exports = router;
