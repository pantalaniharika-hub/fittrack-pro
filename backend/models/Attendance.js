const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Attendance = sequelize.define('Attendance', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  checkIn: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  checkOut: {
    type: DataTypes.DATE,
    allowNull: true
  },
  durationMinutes: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  method: {
    type: DataTypes.ENUM('QR', 'MemberID', 'Phone'),
    allowNull: false,
    defaultValue: 'MemberID'
  },
  date: {
    type: DataTypes.STRING, // YYYY-MM-DD format for fast querying
    allowNull: false
  }
});

module.exports = Attendance;
