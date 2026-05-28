const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Member, MembershipPlan, Trainer, AuditLog } = require('../models');
const { protect, authorize } = require('../middleware/auth');
const { calculateBMI } = require('../services/aiService');
const bcrypt = require('bcryptjs');

/**
 * @route   GET /api/members
 * @desc    Get all members with filters (search, status, plan)
 * @access  Private (Admin / Trainer)
 */
router.get('/', protect, async (req, res) => {
  const { search, status, planId } = query = req.query;
  const whereClause = {};

  if (search) {
    whereClause[Op.or] = [
      { fullName: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } },
      { phone: { [Op.like]: `%${search}%` } }
    ];
  }

  if (status) {
    whereClause.status = status;
  }

  if (planId) {
    whereClause.membershipPlanId = planId;
  }

  try {
    const members = await Member.findAll({
      where: whereClause,
      include: [
        { model: MembershipPlan, as: 'plan', attributes: ['id', 'name', 'price', 'duration'] },
        { model: Trainer, as: 'trainer', attributes: ['id', 'name', 'specialty'] }
      ],
      order: [['joiningDate', 'DESC']]
    });

    return res.json({ success: true, count: members.length, data: members });
  } catch (error) {
    console.error('Fetch Members Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve members list' });
  }
});

/**
 * @route   GET /api/members/:id
 * @desc    Get member profile by ID with relationships
 * @access  Private
 */
router.get('/:id', protect, async (req, res) => {
  try {
    const member = await Member.findByPk(req.params.id, {
      include: [
        { model: MembershipPlan, as: 'plan' },
        { model: Trainer, as: 'trainer', attributes: ['id', 'name', 'phone', 'specialty', 'schedule'] }
      ]
    });

    if (!member) {
      return res.status(404).json({ success: false, message: 'Member profile not found' });
    }

    return res.json({ success: true, data: member });
  } catch (error) {
    console.error('Fetch Single Member Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve member profile' });
  }
});

/**
 * @route   POST /api/members
 * @desc    Register a new member
 * @access  Private (Admin Only)
 */
router.post('/', protect, authorize('admin'), async (req, res) => {
  const { 
    fullName, email, phone, address, gender, joiningDate, 
    expiryDate, membershipPlanId, trainerId, height, weight, 
    fitnessGoals, emergencyContact, photoUrl, password, timingSlot
  } = req.body;

  if (!fullName || !email || !phone || !gender || !joiningDate || !expiryDate || !membershipPlanId) {
    return res.status(400).json({ success: false, message: 'Please provide all required registration fields' });
  }

  try {
    // Check if email already registered
    const existing = await Member.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'A member with this email is already registered' });
    }

    // Auto-calculate BMI
    let calculatedBmi = null;
    if (height && weight) {
      calculatedBmi = calculateBMI(height, weight);
    }

    // Hash the password (default to phone number if empty)
    const rawPass = password || phone;
    const hashedPassword = await bcrypt.hash(rawPass, 10);

    const member = await Member.create({
      fullName,
      email,
      phone,
      address,
      gender,
      joiningDate,
      expiryDate,
      membershipPlanId,
      trainerId: trainerId || null,
      status: 'active',
      height,
      weight,
      bmi: calculatedBmi,
      fitnessGoals,
      emergencyContact: typeof emergencyContact === 'object' ? JSON.stringify(emergencyContact) : emergencyContact,
      photoUrl: photoUrl || (gender === 'female'
        ? 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200'
        : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'),
      password: hashedPassword,
      timingSlot: timingSlot || 'Morning: 06:00 AM - 08:00 AM'
    });

    await AuditLog.create({
      userId: req.user.id,
      role: req.user.role,
      action: 'MEMBER_REGISTRATION',
      details: `Admin added member ${fullName} (${email}) with Plan ID: ${membershipPlanId}.`
    });

    return res.status(201).json({ success: true, message: 'Member registered successfully', data: member });
  } catch (error) {
    console.error('Create Member Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create member record' });
  }
});

/**
 * @route   PUT /api/members/:id
 * @desc    Modify member information
 * @access  Private (Admin / Trainer)
 */
router.put('/:id', protect, async (req, res) => {
  const memberId = req.params.id;

  try {
    const member = await Member.findByPk(memberId);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member profile not found' });
    }

    // Restrict trainers from modifying certain plan fields if necessary
    const updates = { ...req.body };

    // Prevent foreign key constraint errors in SQLite for empty optional relations
    if (updates.trainerId === '') {
      updates.trainerId = null;
    }

    // Hash password if updating it
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }

    // Handle emergencyContact object mapping
    if (updates.emergencyContact && typeof updates.emergencyContact === 'object') {
      updates.emergencyContact = JSON.stringify(updates.emergencyContact);
    }

    // Recalculate BMI if height/weight changing
    const h = updates.height || member.height;
    const w = updates.weight || member.weight;
    if (updates.height || updates.weight) {
      updates.bmi = calculateBMI(h, w);
    }

    await member.update(updates);

    await AuditLog.create({
      userId: req.user.id,
      role: req.user.role,
      action: 'MEMBER_UPDATE',
      details: `Profile updated for member ${member.fullName}. Fields: ${Object.keys(req.body).join(', ')}`
    });

    return res.json({ success: true, message: 'Member profile updated successfully', data: member });
  } catch (error) {
    console.error('Update Member Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update member profile' });
  }
});

/**
 * @route   DELETE /api/members/:id
 * @desc    Remove a member from the database
 * @access  Private (Admin Only)
 */
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const member = await Member.findByPk(req.params.id);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member profile not found' });
    }

    const name = member.fullName;
    await member.destroy();

    await AuditLog.create({
      userId: req.user.id,
      role: req.user.role,
      action: 'MEMBER_DELETION',
      details: `Admin deleted member record for: ${name}`
    });

    return res.json({ success: true, message: 'Member record successfully deleted' });
  } catch (error) {
    console.error('Delete Member Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete member record' });
  }
});

module.exports = router;
