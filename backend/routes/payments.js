const express = require('express');
const router = express.Router();
const { Payment, Member, MembershipPlan, AuditLog } = require('../models');
const { protect, authorize } = require('../middleware/auth');

/**
 * @route   GET /api/payments
 * @desc    Get all payment history with Member names and plans
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const payments = await Payment.findAll({
      include: [
        { 
          model: Member, 
          as: 'member', 
          attributes: ['id', 'fullName', 'email', 'phone'],
          include: [{ model: MembershipPlan, as: 'plan', attributes: ['name'] }]
        }
      ],
      order: [['paymentDate', 'DESC']]
    });

    return res.json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    console.error('Fetch Payments Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve payment logs' });
  }
});

/**
 * @route   POST /api/payments
 * @desc    Record a new payment & generate GST invoice
 * @access  Private (Admin Only)
 */
router.post('/', protect, authorize('admin'), async (req, res) => {
  const { memberId, paymentMethod } = req.body;

  if (!memberId) {
    return res.status(400).json({ success: false, message: 'Please provide a member ID' });
  }

  try {
    // Find member and their plan details
    const member = await Member.findByPk(memberId, {
      include: [{ model: MembershipPlan, as: 'plan' }]
    });

    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    const plan = member.plan;
    if (!plan) {
      return res.status(400).json({ success: false, message: 'Member has no active membership plan assigned' });
    }

    // Auto-calculate GST (18%)
    const baseAmount = plan.price;
    const gstAmount = parseFloat((baseAmount * 0.18).toFixed(2));
    const totalAmount = baseAmount + gstAmount;

    // Generate Invoice Number (e.g. FTP-2026-X)
    const count = await Payment.count();
    const invoiceNum = `FTP-2026-${String(count + 1).padStart(4, '0')}`;

    const payment = await Payment.create({
      memberId: member.id,
      amount: baseAmount,
      gstAmount,
      totalAmount,
      paymentMethod: paymentMethod || 'UPI',
      status: 'paid',
      invoiceNumber: invoiceNum,
      paymentDate: new Date()
    });

    // Automatically extend membership expiration date if they are paying
    // Reset status to active
    let currentExpiry = new Date(member.expiryDate);
    const today = new Date();

    // If membership is already expired, start extending from today. Otherwise, add to current expiry
    let newExpiry = currentExpiry < today ? today : currentExpiry;

    if (plan.duration === 'monthly') {
      newExpiry.setMonth(newExpiry.getMonth() + 1);
    } else if (plan.duration === 'quarterly') {
      newExpiry.setMonth(newExpiry.getMonth() + 3);
    } else if (plan.duration === 'half-yearly') {
      newExpiry.setMonth(newExpiry.getMonth() + 6);
    } else if (plan.duration === 'annual') {
      newExpiry.setFullYear(newExpiry.getFullYear() + 1);
    }

    await member.update({
      expiryDate: newExpiry.toISOString().split('T')[0],
      status: 'active'
    });

    await AuditLog.create({
      userId: req.user.id,
      role: req.user.role,
      action: 'PAYMENT_COLLECTION',
      details: `Collected payment of INR ${totalAmount} (incl. 18% GST) for member: ${member.fullName}. Invoice generated: ${invoiceNum}. Membership extended to ${member.expiryDate}.`
    });

    return res.status(201).json({
      success: true,
      message: `Payment collected successfully. Extended membership till ${member.expiryDate}`,
      data: payment
    });
  } catch (error) {
    console.error('Create Payment Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to process payment collection' });
  }
});

/**
 * @route   GET /api/payments/pending
 * @desc    Get members with pending dues (expired memberships or frozen stats)
 * @access  Private
 */
router.get('/pending', protect, async (req, res) => {
  try {
    // Find members who are expired
    const pendingMembers = await Member.findAll({
      where: {
        status: 'expired'
      },
      include: [{ model: MembershipPlan, as: 'plan', attributes: ['name', 'price'] }],
      attributes: ['id', 'fullName', 'phone', 'email', 'expiryDate']
    });

    const formattedPending = pendingMembers.map(m => {
      const planPrice = m.plan ? m.plan.price : 1500;
      const gst = planPrice * 0.18;
      return {
        id: m.id,
        fullName: m.fullName,
        phone: m.phone,
        email: m.email,
        expiryDate: m.expiryDate,
        planName: m.plan ? m.plan.name : 'Standard Plan',
        dueAmount: planPrice + gst,
        dueDate: m.expiryDate
      };
    });

    return res.json({ success: true, count: formattedPending.length, data: formattedPending });
  } catch (error) {
    console.error('Fetch Pending Dues Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to list pending dues' });
  }
});

/**
 * @route   GET /api/payments/invoice/:id
 * @desc    Get detailed print-ready invoice structure by payment ID
 * @access  Private
 */
router.get('/invoice/:id', protect, async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id, {
      include: [
        { 
          model: Member, 
          as: 'member', 
          attributes: ['fullName', 'email', 'phone', 'address'],
          include: [{ model: MembershipPlan, as: 'plan', attributes: ['name', 'duration'] }]
        }
      ]
    });

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    return res.json({ success: true, data: payment });
  } catch (error) {
    console.error('Fetch Invoice Details Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load invoice items' });
  }
});

module.exports = router;
