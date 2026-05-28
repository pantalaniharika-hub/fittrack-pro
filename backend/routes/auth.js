const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { Trainer, AuditLog } = require('../models');
const { protect } = require('../middleware/auth');
require('dotenv').config();

// JWT Token Helper
const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET || 'fittrack_pro_ultra_secure_secret_key_2026', {
    expiresIn: '24h'
  });
};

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
