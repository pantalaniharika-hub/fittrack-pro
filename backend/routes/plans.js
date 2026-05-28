const express = require('express');
const router = express.Router();
const { MembershipPlan, AuditLog } = require('../models');
const { protect, authorize } = require('../middleware/auth');

/**
 * @route   GET /api/plans
 * @desc    Get all active/inactive membership plans
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const plans = await MembershipPlan.findAll({
      order: [['price', 'ASC']]
    });
    return res.json({ success: true, count: plans.length, data: plans });
  } catch (error) {
    console.error('Fetch Plans Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve plans' });
  }
});

/**
 * @route   POST /api/plans
 * @desc    Create a new plan
 * @access  Private (Admin Only)
 */
router.post('/', protect, authorize('admin'), async (req, res) => {
  const { name, duration, price } = req.body;

  if (!name || !duration || !price) {
    return res.status(400).json({ success: false, message: 'Please provide plan name, duration, and price' });
  }

  try {
    const plan = await MembershipPlan.create({
      name,
      duration,
      price,
      isActive: true
    });

    await AuditLog.create({
      userId: req.user.id,
      role: req.user.role,
      action: 'PLAN_CREATION',
      details: `Admin created membership plan: ${name} (Duration: ${duration}, Price: ${price}).`
    });

    return res.status(201).json({ success: true, message: 'Membership plan created successfully', data: plan });
  } catch (error) {
    console.error('Create Plan Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create membership plan' });
  }
});

/**
 * @route   PUT /api/plans/:id
 * @desc    Update a plan
 * @access  Private (Admin Only)
 */
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const plan = await MembershipPlan.findByPk(req.params.id);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Membership plan not found' });
    }

    await plan.update(req.body);

    await AuditLog.create({
      userId: req.user.id,
      role: req.user.role,
      action: 'PLAN_UPDATE',
      details: `Admin modified membership plan: ${plan.name}`
    });

    return res.json({ success: true, message: 'Membership plan updated successfully', data: plan });
  } catch (error) {
    console.error('Update Plan Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update membership plan' });
  }
});

module.exports = router;
