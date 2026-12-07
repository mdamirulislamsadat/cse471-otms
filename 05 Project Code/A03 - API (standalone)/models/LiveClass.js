// ============================================================
// Model: LiveClass (Feature: Online Live Class & Attendance)
// ============================================================
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const LiveClass = sequelize.define('LiveClass', {
  batchId: { type: DataTypes.INTEGER, allowNull: false },
  tutorId: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  roomName: { type: DataTypes.STRING, allowNull: false },   // Daily.co room name
  roomUrl: { type: DataTypes.STRING, allowNull: false },    // link students open to join
  status: { type: DataTypes.ENUM('live', 'ended'), defaultValue: 'live' },
  endedAt: { type: DataTypes.DATE }
}, { tableName: 'live_classes' });

module.exports = LiveClass;
