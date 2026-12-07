// ============================================================
// Model: BatchMember (a student who has a seat in a batch)
// ============================================================
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const BatchMember = sequelize.define('BatchMember', {
  batchId: { type: DataTypes.INTEGER, allowNull: false },
  studentId: { type: DataTypes.INTEGER, allowNull: false }
}, {
  tableName: 'batch_members',
  indexes: [{ unique: true, fields: ['batchId', 'studentId'] }]   // a student can join a batch only once
});

module.exports = BatchMember;
