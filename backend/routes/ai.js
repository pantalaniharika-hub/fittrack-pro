const express = require('express');
const router = express.Router();
const { Member, Attendance } = require('../models');
const { protect } = require('../middleware/auth');
const { generateWorkoutAndDiet, generateAttendanceInsights } = require('../services/aiService');

/**
 * @route   GET /api/ai/workout/:memberId
 * @desc    Generate customized AI workout split and diet plan based on biometrics
 * @access  Private
 */
router.get('/workout/:memberId', protect, async (req, res) => {
  try {
    const member = await Member.findByPk(req.params.memberId);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member profile not found' });
    }

    if (!member.height || !member.weight) {
      return res.status(400).json({ 
        success: false, 
        message: 'Biometrics missing. Please update the Member profile with height (cm) and weight (kg) to generate AI plans!' 
      });
    }

    const aiPlan = generateWorkoutAndDiet(member);
    return res.json({ success: true, data: aiPlan });
  } catch (error) {
    console.error('AI Workout Generation Error:', error);
    return res.status(500).json({ success: false, message: 'AI Engine failed to compute biometrics' });
  }
});

/**
 * @route   GET /api/ai/attendance-insights
 * @desc    Analyze database logs to formulate hourly attendance predictions & rush hour alerts
 * @access  Private
 */
router.get('/attendance-insights', protect, async (req, res) => {
  try {
    // Fetch all attendance logs to run analytics
    const logs = await Attendance.findAll({
      attributes: ['checkIn', 'durationMinutes']
    });

    const insights = generateAttendanceInsights(logs);
    return res.json({ success: true, data: insights });
  } catch (error) {
    console.error('AI Attendance Analytics Error:', error);
    return res.status(500).json({ success: false, message: 'AI Analytics engine failed' });
  }
});

module.exports = router;
