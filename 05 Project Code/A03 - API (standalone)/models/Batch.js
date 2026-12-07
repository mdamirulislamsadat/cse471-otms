// ============================================================
// Model: Batch (Feature: Group Batch with Waitlist)
// ============================================================
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Batch = sequelize.define('Batch', {
  tutorId: { type: DataTypes.INTEGER, allowNull: false },
  subject: { type: DataTypes.STRING, allowNull: false },
  classLevel: { type: DataTypes.STRING, allowNull: false },
  schedule: { type: DataTypes.STRING, allowNull: false },          // e.g. "Sun, Tue - 5:00 PM"
  feePerStudent: { type: DataTypes.INTEGER, allowNull: false },     // taka per month
  maxSeats: { type: DataTypes.INTEGER, allowNull: false }
}, { tableName: 'batches' });

module.exports = Batch;
