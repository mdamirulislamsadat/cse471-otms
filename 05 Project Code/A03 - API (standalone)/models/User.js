// ============================================================
// Model: User (students, tutors and admins)
// Full signup/login is part of the team's common workflow.
// ============================================================
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const User = sequelize.define('User', {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  phone: { type: DataTypes.STRING },
  role: { type: DataTypes.ENUM('student', 'tutor', 'admin'), defaultValue: 'student' }
}, { tableName: 'users' });

module.exports = User;
