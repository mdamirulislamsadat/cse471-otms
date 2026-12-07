// ============================================================
// Model: Attendance (saved when a student joins a live class)
// ============================================================
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Attendance = sequelize.define('Attendance', {
  liveClassId: { type: DataTypes.INTEGER, allowNull: false },
  studentId: { type: DataTypes.INTEGER, allowNull: false }
}, {
  tableName: 'attendance',
  indexes: [{ unique: true, fields: ['liveClassId', 'studentId'] }]   // counted once per class
});

module.exports = Attendance;
