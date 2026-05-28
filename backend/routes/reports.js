const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Member, Trainer, Attendance, Payment, AuditLog } = require('../models');
const { protect } = require('../middleware/auth');

/**
 * @route   GET /api/reports/dashboard-cards
 * @desc    Get summary numbers for central dashboard stats cards
 * @access  Private
 */
router.get('/dashboard-cards', protect, async (req, res) => {
  try {
    const totalMembers = await Member.count();
    const activeMembers = await Member.count({ where: { status: 'active' } });
    
    // Today's attendance count
    const todayStr = new Date().toISOString().split('T')[0];
    const todayAttendance = await Attendance.count({ where: { date: todayStr } });

    // Active trainers count
    const trainerCount = await Trainer.count({ where: { status: 'active' } });

    // Expiring Memberships (expired or expiring within next 14 days)
    const today = new Date();
    const twoWeeksLater = new Date();
    twoWeeksLater.setDate(today.getDate() + 14);

    const expiringMembersCount = await Member.count({
      where: {
        status: { [Op.or]: ['active', 'expired'] },
        expiryDate: {
          [Op.lte]: twoWeeksLater.toISOString().split('T')[0]
        }
      }
    });

    // Monthly Revenue (current calendar month sum totalAmount)
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthlyRevenueSum = await Payment.sum('totalAmount', {
      where: {
        paymentDate: {
          [Op.gte]: startOfMonth
        },
        status: 'paid'
      }
    });

    return res.json({
      success: true,
      data: {
        totalMembers,
        activeMembers,
        todayAttendance,
        trainerCount,
        expiringMemberships: expiringMembersCount,
        monthlyRevenue: monthlyRevenueSum || 0
      }
    });
  } catch (error) {
    console.error('Fetch Dashboard Cards Error:', error);
    return res.status(500).json({ success: false, message: 'Analytical dashboard statistics compilation failed' });
  }
});

/**
 * @route   GET /api/reports/analytics
 * @desc    Get charts datasets (Revenue chart, member growth chart, peak timings chart)
 * @access  Private
 */
router.get('/analytics', protect, async (req, res) => {
  try {
    // 1. Revenue Chart data (grouped by past 5 months)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonthIndex = new Date().getMonth();
    
    const revenueChart = [];
    for (let i = 4; i >= 0; i--) {
      const targetMonth = (currentMonthIndex - i + 12) % 12;
      const targetYear = new Date().getFullYear() - (currentMonthIndex - i < 0 ? 1 : 0);
      
      const start = new Date(targetYear, targetMonth, 1);
      const end = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);

      const sum = await Payment.sum('totalAmount', {
        where: {
          paymentDate: {
            [Op.between]: [start, end]
          },
          status: 'paid'
        }
      });

      revenueChart.push({
        name: months[targetMonth],
        revenue: sum || 0
      });
    }

    // 2. Member Growth Chart (registrations over last 5 months)
    const growthChart = [];
    for (let i = 4; i >= 0; i--) {
      const targetMonth = (currentMonthIndex - i + 12) % 12;
      const targetYear = new Date().getFullYear() - (currentMonthIndex - i < 0 ? 1 : 0);
      
      const start = new Date(targetYear, targetMonth, 1).toISOString().split('T')[0];
      const end = new Date(targetYear, targetMonth + 1, 0).toISOString().split('T')[0];

      const count = await Member.count({
        where: {
          joiningDate: {
            [Op.between]: [start, end]
          }
        }
      });

      growthChart.push({
        name: months[targetMonth],
        members: count || 0
      });
    }

    // 3. Peak timing analysis logs (consolidated hourly entries)
    const hourlyLogs = {};
    for (let i = 6; i <= 22; i++) {
      hourlyLogs[i] = 0;
    }

    const attendanceRecords = await Attendance.findAll({
      attributes: ['checkIn']
    });

    attendanceRecords.forEach(log => {
      const hour = new Date(log.checkIn).getHours();
      if (hour >= 6 && hour <= 22) {
        hourlyLogs[hour]++;
      }
    });

    const peakTimingChart = Object.keys(hourlyLogs).map(hourStr => {
      const hour = parseInt(hourStr);
      const label = hour > 12 ? `${hour - 12} PM` : hour === 12 ? '12 PM' : `${hour} AM`;
      return {
        time: label,
        attendance: hourlyLogs[hour]
      };
    });

    return res.json({
      success: true,
      data: {
        revenueChart,
        growthChart,
        peakTimingChart
      }
    });
  } catch (error) {
    console.error('Fetch Analytics Datasets Error:', error);
    return res.status(500).json({ success: false, message: 'Analytical chart datasets aggregation failed' });
  }
});

/**
 * @route   GET /api/reports/audit-logs
 * @desc    Get system security logs
 * @access  Private (Admin Only)
 */
router.get('/audit-logs', protect, async (req, res) => {
  try {
    const logs = await AuditLog.findAll({
      order: [['createdAt', 'DESC']],
      limit: 100
    });
    return res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    console.error('Fetch Audit Logs Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve administrative security logs' });
  }
});

module.exports = router;
