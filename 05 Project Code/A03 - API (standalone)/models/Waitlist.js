// ============================================================
// Model: Waitlist (students waiting for a seat in a full batch)
// The smallest id is the student who has been waiting longest.
// ============================================================
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Waitlist = sequelize.define('Waitlist', {
  batchId: { type: DataTypes.INTEGER, allowNull: false },
  studentId: { type: DataTypes.INTEGER, allowNull: false }
}, {
  tableName: 'waitlist',
  indexes: [{ unique: true, fields: ['batchId', 'studentId'] }]
});

module.exports = Waitlist;
