const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Member = sequelize.define('Member', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  fullName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  address: {
    type: DataTypes.STRING,
    allowNull: true
  },
  photoUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  gender: {
    type: DataTypes.ENUM('male', 'female', 'other'),
    allowNull: false
  },
  joiningDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  expiryDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('active', 'expired', 'frozen'),
    defaultValue: 'active'
  },
  height: {
    type: DataTypes.FLOAT, // In cm
    allowNull: true
  },
  weight: {
    type: DataTypes.FLOAT, // In kg
    allowNull: true
  },
  bmi: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  fitnessGoals: {
    type: DataTypes.STRING,
    allowNull: true
  },
  emergencyContact: {
    type: DataTypes.TEXT, // Stored as a JSON string (name, phone, relation)
    allowNull: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: true
  },
  timingSlot: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: 'Morning: 06:00 AM - 08:00 AM'
  }
});

module.exports = Member;
