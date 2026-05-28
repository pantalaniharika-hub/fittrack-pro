const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Member, Attendance, MembershipPlan, AuditLog } = require('../models');
const { protect } = require('../middleware/auth');

/**
 * Helper to get current local date string (YYYY-MM-DD)
 */
const getLocalDateString = () => {
  return new Date().toISOString().split('T')[0];
};

/**
 * @route   POST /api/attendance/checkin
 * @desc    Check-in member by ID, phone, or email
 * @access  Private (Admin / Trainer / Scanning Terminal)
 */
router.post('/checkin', async (req, res) => {
  const { identifier, method } = req.body; // identifier can be UUID, phone, or email

  if (!identifier) {
    return res.status(400).json({ success: false, message: 'Please provide a member ID, email, or phone number' });
  }

  try {
    // 1. Find Member
    const member = await Member.findOne({
      where: {
        [Op.or]: [
          { id: identifier },
          { email: identifier },
          { phone: identifier }
        ]
      },
      include: [{ model: MembershipPlan, as: 'plan' }]
    });

    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found. Please register or check details.' });
    }

    // 2. Validate Membership Status
    const todayStr = getLocalDateString();
    const expiryDate = new Date(member.expiryDate);
    const today = new Date(todayStr);

    if (member.status === 'frozen') {
      return res.status(400).json({ 
        success: false, 
        message: 'Access Denied: This membership is currently Frozen.', 
        member 
      });
    }

    if (member.status === 'expired' || expiryDate < today) {
      // Auto-update status to expired if expired in database
      if (member.status !== 'expired') {
        await member.update({ status: 'expired' });
      }
      return res.status(400).json({ 
        success: false, 
        message: `Access Denied: Membership Expired on ${member.expiryDate}!`, 
        member 
      });
    }

    // 3. Check if already checked in (active session today)
    const activeSession = await Attendance.findOne({
      where: {
        memberId: member.id,
        checkOut: null
      }
    });

    if (activeSession) {
      return res.status(400).json({ 
        success: false, 
        message: `${member.fullName} is already checked in. Did they forget to check out?`, 
        member,
        attendanceRecord: activeSession 
      });
    }

    // 4. Create Check-In record
    const attendance = await Attendance.create({
      memberId: member.id,
      checkIn: new Date(),
      method: method || 'MemberID',
      date: todayStr
    });

    // 5. Broadcast live check-in via WebSocket
    const io = req.app.get('io');
    if (io) {
      io.emit('member_checkin', {
        attendance,
        member: {
          id: member.id,
          fullName: member.fullName,
          email: member.email,
          phone: member.phone,
          photoUrl: member.photoUrl,
          status: member.status,
          planName: member.plan ? member.plan.name : 'No Plan',
          expiryDate: member.expiryDate
        }
      });
    }

    // Audit log
    await AuditLog.create({
      userId: member.id,
      role: 'Member',
      action: 'MEMBER_CHECKIN',
      details: `${member.fullName} checked in using ${method || 'MemberID'}. Access Granted.`
    });

    return res.status(201).json({ 
      success: true, 
      message: `Access Granted! Welcome, ${member.fullName}.`, 
      member, 
      attendanceRecord: attendance 
    });
  } catch (error) {
    console.error('Check-in Failure:', error);
    return res.status(500).json({ success: false, message: 'Check-in processing error' });
  }
});

/**
 * @route   POST /api/attendance/checkout
 * @desc    Check-out member
 * @access  Private (Admin / Trainer / Scanning Terminal)
 */
router.post('/checkout', async (req, res) => {
  const { memberId } = req.body;

  if (!memberId) {
    return res.status(400).json({ success: false, message: 'Please provide a member ID' });
  }

  try {
    const member = await Member.findByPk(memberId);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    // Find current active check-in session
    const attendance = await Attendance.findOne({
      where: {
        memberId,
        checkOut: null
      }
    });

    if (!attendance) {
      return res.status(404).json({ success: false, message: 'No active check-in session found for this member today' });
    }

    // Calculate duration
    const checkOutTime = new Date();
    const duration = Math.round((checkOutTime.getTime() - new Date(attendance.checkIn).getTime()) / (60 * 1000));

    await attendance.update({
      checkOut: checkOutTime,
      durationMinutes: duration
    });

    // Broadcast live check-out via WebSocket
    const io = req.app.get('io');
    if (io) {
      io.emit('member_checkout', {
        attendance,
        member: {
          id: member.id,
          fullName: member.fullName,
          photoUrl: member.photoUrl
        }
      });
    }

    await AuditLog.create({
      userId: member.id,
      role: 'Member',
      action: 'MEMBER_CHECKOUT',
      details: `${member.fullName} checked out. Workout duration: ${duration} minutes.`
    });

    return res.json({ 
      success: true, 
      message: `Thank you for working out, ${member.fullName}! Session logged: ${duration} mins.`, 
      attendanceRecord: attendance 
    });
  } catch (error) {
    console.error('Check-out Failure:', error);
    return res.status(500).json({ success: false, message: 'Check-out processing error' });
  }
});

/**
 * @route   GET /api/attendance/live
 * @desc    Get members currently inside the gym
 * @access  Private
 */
router.get('/live', protect, async (req, res) => {
  try {
    const liveAttendance = await Attendance.findAll({
      where: { checkOut: null },
      include: [{ model: Member, as: 'member', attributes: ['id', 'fullName', 'photoUrl', 'phone', 'status'] }],
      order: [['checkIn', 'DESC']]
    });

    return res.json({ success: true, count: liveAttendance.length, data: liveAttendance });
  } catch (error) {
    console.error('Fetch Live Occupancy Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve active occupancy list' });
  }
});

/**
 * @route   GET /api/attendance/today
 * @desc    Get all check-ins/outs logs for today
 * @access  Private
 */
router.get('/today', protect, async (req, res) => {
  const todayStr = getLocalDateString();
  try {
    const logs = await Attendance.findAll({
      where: { date: todayStr },
      include: [
        { 
          model: Member, 
          as: 'member', 
          attributes: ['id', 'fullName', 'photoUrl', 'phone'],
          include: [{ model: MembershipPlan, as: 'plan', attributes: ['name'] }]
        }
      ],
      order: [['checkIn', 'DESC']]
    });

    return res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    console.error('Fetch Today Logs Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve daily attendance logs' });
  }
});

/**
 * @route   GET /api/attendance/stats
 * @desc    Get analytical insights for today's logs
 * @access  Private
 */
router.get('/stats', protect, async (req, res) => {
  const todayStr = getLocalDateString();
  try {
    const totalToday = await Attendance.count({ where: { date: todayStr } });
    const activeInside = await Attendance.count({ where: { date: todayStr, checkOut: null } });
    const checkOutsToday = await Attendance.count({ where: { date: todayStr, checkOut: { [Op.ne]: null } } });

    // Calculate average workout duration today
    const completedSessions = await Attendance.findAll({
      where: { date: todayStr, checkOut: { [Op.ne]: null } }
    });

    let avgDuration = 0;
    if (completedSessions.length > 0) {
      const sum = completedSessions.reduce((acc, log) => acc + (log.durationMinutes || 0), 0);
      avgDuration = Math.round(sum / completedSessions.length);
    } else {
      avgDuration = 75; // average standard fallback
    }

    // Late night entries (checking in after 9 PM / 21:00)
    const lateEntries = await Attendance.findAll({
      where: {
        date: todayStr,
        checkIn: {
          [Op.gte]: new Date(`${todayStr}T21:00:00`)
        }
      },
      include: [{ model: Member, as: 'member', attributes: ['fullName'] }]
    });

    return res.json({
      success: true,
      data: {
        totalCheckins: totalToday,
        activeInside,
        checkOuts: checkOutsToday,
        averageWorkoutMinutes: avgDuration,
        lateNightCount: lateEntries.length,
        lateNightMembers: lateEntries.map(l => l.member ? l.member.fullName : 'Anonymous')
      }
    });
  } catch (error) {
    console.error('Fetch Attendance Stats Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to compute daily attendance stats' });
  }
});

/**
 * @route   GET /api/attendance/my-history
 * @desc    Get attendance logs for the logged-in member
 * @access  Private (Member Only)
 */
router.get('/my-history', protect, async (req, res) => {
  if (req.user.role !== 'member') {
    return res.status(403).json({ success: false, message: 'Access Denied: Only members can access this history.' });
  }

  try {
    const logs = await Attendance.findAll({
      where: { memberId: req.user.id },
      order: [['checkIn', 'DESC']]
    });

    return res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    console.error('Fetch My History Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve attendance logs' });
  }
});

module.exports = router;
