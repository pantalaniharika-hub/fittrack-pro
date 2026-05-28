const sequelize = require('../config/database');
const MembershipPlan = require('./MembershipPlan');
const Trainer = require('./Trainer');
const Member = require('./Member');
const Attendance = require('./Attendance');
const Payment = require('./Payment');
const Notification = require('./Notification');
const AuditLog = require('./AuditLog');

// Relationships

// 1. MembershipPlan <-> Member
MembershipPlan.hasMany(Member, { foreignKey: 'membershipPlanId', as: 'members' });
Member.belongsTo(MembershipPlan, { foreignKey: 'membershipPlanId', as: 'plan' });

// 2. Trainer <-> Member
Trainer.hasMany(Member, { foreignKey: 'trainerId', as: 'trainees' });
Member.belongsTo(Trainer, { foreignKey: 'trainerId', as: 'trainer' });

// 3. Member <-> Attendance
Member.hasMany(Attendance, { foreignKey: 'memberId', as: 'attendanceRecords', onDelete: 'CASCADE' });
Attendance.belongsTo(Member, { foreignKey: 'memberId', as: 'member' });

// 4. Member <-> Payment
Member.hasMany(Payment, { foreignKey: 'memberId', as: 'payments', onDelete: 'CASCADE' });
Payment.belongsTo(Member, { foreignKey: 'memberId', as: 'member' });

// 5. Member <-> Notification
Member.hasMany(Notification, { foreignKey: 'memberId', as: 'notifications', onDelete: 'CASCADE' });
Notification.belongsTo(Member, { foreignKey: 'memberId', as: 'member' });

module.exports = {
  sequelize,
  MembershipPlan,
  Trainer,
  Member,
  Attendance,
  Payment,
  Notification,
  AuditLog
};
