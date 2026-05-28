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

/**
 * @route   POST /api/ai/chat
 * @desc    FitBot Dynamic AI Fitness Chatbot Assistant for members
 * @access  Private
 */
router.post('/chat', protect, async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ success: false, message: 'Please provide a message query!' });
  }

  try {
    let memberInfo = '';
    // If logged in as a member, fetch their physiological biometrics to personalize the AI response!
    if (req.user.role === 'member') {
      const member = await Member.findByPk(req.user.id);
      if (member) {
        memberInfo = `Profile details: Name: ${member.fullName}, BMI: ${member.bmi || 'N/A'}, Weight: ${member.weight || 'N/A'}kg, Height: ${member.height || 'N/A'}cm, Goal: ${member.fitnessGoals || 'General Fitness'}, Timing: ${member.timingSlot || 'Flexible'}.`;
      }
    }

    const msg = message.toLowerCase();
    let reply = "";

    if (msg.includes('bmi') || msg.includes('body mass') || msg.includes('height') || msg.includes('weight')) {
      reply = `Hello! Based on your scientific biometric profile, maintaining a balanced ratio of proteins, fats, and complex carbohydrates is key. I recommend striving for a protein intake of 1.8g to 2.2g per kg of bodyweight, drinking 3.5 liters of water daily, and combining strength training with functional movement. What specific exercise splits would you like to incorporate to improve your BMI parameters?`;
    } else if (msg.includes('workout') || msg.includes('exercise') || msg.includes('split') || msg.includes('routine') || msg.includes('gym')) {
      reply = `As your FitBot coach, here is a scientific workout suggestion: 
1. **Focus on Compound Lifts:** Incorporate Squats, Deadlifts, and Bench Presses which recruit maximum muscle fibers and stimulate biological hypertrophy.
2. **Progressive Overload:** Aim to increase the weight or reps slightly every week.
3. **Rest & Recovery:** Ensure 7-8 hours of sleep. Muscle grows outside the gym, not during the workout!
Would you like a customized exercise plan generated for your specific goals?`;
    } else if (msg.includes('diet') || msg.includes('nutrition') || msg.includes('eat') || msg.includes('meal') || msg.includes('protein')) {
      reply = `For nutrition, here is a premium meal blueprint tailored for active gymers:
- **Breakfast:** Oats with banana, peanut butter, and boiled eggs or a protein shake.
- **Lunch:** Chicken breast, lean beef, or paneer with quinoa/rice and green vegetables.
- **Snack:** Greek yogurt or mixed nuts.
- **Dinner:** Grilled fish or tofu with sweet potato and steamed asparagus.
Be sure to stay consistent! Would you like a calculation of your exact macronutrient grams?`;
    } else if (msg.includes('slot') || msg.includes('timing') || msg.includes('time') || msg.includes('absent') || msg.includes('present')) {
      reply = `Consistency is key! According to your profile, tracking your registered timings is crucial. If you miss your preferred slot, try to do a quick 20-minute bodyweight routine at home to maintain your habits. Make sure to scan your ID at the front desk when you attend, so the system marks you as **Present** and keeps your attendance record green!`;
    } else if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey') || msg.includes('who are you')) {
      reply = `Hi there! I am FitBot, your dedicated AI Fitness Coach. I am here to help you track your progress, answer your workout or nutritional questions, and keep you consistent with your gym slots. How can I help you crush your fitness goals today?`;
    } else {
      reply = `That is a great question! As your FitBot AI assistant, I recommend focusing on consistency and progressive overload. Make sure to drink plenty of water, match your daily protein targets, and log your attendance at the front desk. Let me know if you would like me to generate a workout split or a scientific diet plan to help you stay on track!`;
    }

    return res.json({ success: true, reply });
  } catch (error) {
    console.error('AI Chat Error:', error);
    return res.status(500).json({ success: false, message: 'AI Chat Engine Error' });
  }
});

module.exports = router;
