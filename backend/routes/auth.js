const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { Member, Trainer, AuditLog } = require('../models');
const { protect } = require('../middleware/auth');
require('dotenv').config();

// JWT Token Helper
const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET || 'fittrack_pro_ultra_secure_secret_key_2026', {
    expiresIn: '24h'
  });
};

/**
 * @route   POST /api/auth/register
 * @desc    Self-register a new Gym Member & get token
 * @access  Public
 */
router.post('/register', async (req, res) => {
  const { 
    fullName, email, phone, password, gender, timingSlot, 
    height, weight, fitnessGoals 
  } = req.body;

  if (!fullName || !email || !phone || !password || !gender) {
    return res.status(400).json({ success: false, message: 'Please provide all required fields: Name, Email, Phone, Password, Gender.' });
  }

  try {
    // 1. Check if email already registered
    const existing = await Member.findOne({ where: { email: email.toLowerCase() } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'A member with this email is already registered.' });
    }

    // 2. Fetch a default membership plan to assign
    const { MembershipPlan } = require('../models');
    const defaultPlan = await MembershipPlan.findOne({ where: { isActive: true } });
    if (!defaultPlan) {
      return res.status(500).json({ success: false, message: 'No active membership plans found in the gym database.' });
    }

    // 3. Auto-calculate BMI
    let calculatedBmi = null;
    if (height && weight) {
      const hM = height / 100;
      calculatedBmi = parseFloat((weight / (hM * hM)).toFixed(1));
    }

    // 4. Calculate Joining and Expiry date (1 month duration default)
    const joiningDate = new Date().toISOString().split('T')[0];
    const expiry = new Date();
    expiry.setMonth(expiry.getMonth() + 1);
    const expiryDate = expiry.toISOString().split('T')[0];

    // 5. Hash Password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 6. Create Member record
    const member = await Member.create({
      fullName,
      email: email.toLowerCase(),
      phone,
      gender,
      joiningDate,
      expiryDate,
      membershipPlanId: defaultPlan.id,
      height,
      weight,
      bmi: calculatedBmi,
      fitnessGoals: fitnessGoals || 'General Fitness',
      password: hashedPassword,
      timingSlot: timingSlot || 'Morning: 06:00 AM - 08:00 AM',
      photoUrl: gender === 'female'
        ? 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200'
        : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
      status: 'active'
    });

    // 7. Audit log
    await AuditLog.create({
      userId: member.id,
      role: 'Member',
      action: 'MEMBER_SELF_REGISTER',
      details: `Gym Member ${fullName} self-registered an account with ${defaultPlan.name}.`
    });

    // 8. Generate JWT Token
    const token = generateToken({ id: member.id, email: member.email, role: 'member' });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: {
        id: member.id,
        name: member.fullName,
        email: member.email,
        role: 'member'
      }
    });
  } catch (error) {
    console.error('Self-Registration Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create your gym member account.' });
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate admin or trainer & get token
 * @access  Public
 */
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password' });
  }

  try {
    const adminName = process.env.ADMIN_NAME || 'Gym Owner';
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@fittrackpro.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    // 1. Check if Admin
    if (email.toLowerCase() === adminEmail.toLowerCase()) {
      if (password === adminPassword) {
        const token = generateToken({ id: 'admin_root', email, role: 'admin' });
        
        await AuditLog.create({
          userId: 'admin_root',
          role: 'admin',
          action: 'ADMIN_LOGIN',
          details: `Gym Owner ${adminName} successfully logged in from control dashboard.`
        });

        return res.json({
          success: true,
          token,
          user: {
            id: 'admin_root',
            name: adminName,
            email: adminEmail,
            role: 'admin'
          }
        });
      } else {
        return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
      }
    }

    // 2. Check if Trainer
    const trainer = await Trainer.findOne({ where: { email: email.toLowerCase() } });
    if (trainer) {
      if (trainer.status === 'inactive') {
        return res.status(403).json({ success: false, message: 'Trainer account is deactivated' });
      }

      const isMatch = await bcrypt.compare(password, trainer.password);
      if (isMatch) {
        const token = generateToken({ id: trainer.id, email: trainer.email, role: 'trainer' });
        
        await AuditLog.create({
          userId: trainer.id,
          role: 'trainer',
          action: 'TRAINER_LOGIN',
          details: `Trainer ${trainer.name} successfully logged in.`
        });

        return res.json({
          success: true,
          token,
          user: {
            id: trainer.id,
            name: trainer.name,
            email: trainer.email,
            role: 'trainer'
          }
        });
      }
    }

    // 3. Check if Member (User)
    const member = await Member.findOne({ where: { email: email.toLowerCase() } });
    if (member) {
      if (member.status === 'frozen') {
        return res.status(403).json({ success: false, message: 'Your account is frozen. Please contact the front desk.' });
      }

      const isMatch = member.password 
        ? await bcrypt.compare(password, member.password) 
        : (password === member.phone);

      if (isMatch) {
        const token = generateToken({ id: member.id, email: member.email, role: 'member' });
        
        await AuditLog.create({
          userId: member.id,
          role: 'Member',
          action: 'MEMBER_LOGIN',
          details: `Gym Member ${member.fullName} logged into their portal.`
        });

        return res.json({
          success: true,
          token,
          user: {
            id: member.id,
            name: member.fullName,
            email: member.email,
            role: 'member'
          }
        });
      }
    }

    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  } catch (error) {
    console.error('Login Endpoint Error:', error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', protect, async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      const adminName = process.env.ADMIN_NAME || 'Gym Owner';
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@fittrackpro.com';
      return res.json({
        success: true,
        user: {
          id: 'admin_root',
          name: adminName,
          email: adminEmail,
          role: 'admin'
        }
      });
    }

    if (req.user.role === 'member') {
      const member = await Member.findByPk(req.user.id);
      if (!member) {
        return res.status(404).json({ success: false, message: 'Member profile not found' });
      }
      return res.json({
        success: true,
        user: {
          id: member.id,
          name: member.fullName,
          email: member.email,
          role: 'member'
        }
      });
    }

    const trainer = await Trainer.findByPk(req.user.id);
    if (!trainer) {
      return res.status(404).json({ success: false, message: 'Trainer profile not found' });
    }

    return res.json({
      success: true,
      user: {
        id: trainer.id,
        name: trainer.name,
        email: trainer.email,
        role: 'trainer'
      }
    });
  } catch (error) {
    console.error('Verify Me Endpoint Error:', error);
    return res.status(500).json({ success: false, message: 'Server Verification Error' });
  }
});

module.exports = router;
