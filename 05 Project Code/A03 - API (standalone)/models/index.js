// ============================================================
// Loads every model and connects them (relationships)
// ============================================================
const User = require('./User');
const Batch = require('./Batch');
const BatchMember = require('./BatchMember');
const Waitlist = require('./Waitlist');
const LiveClass = require('./LiveClass');
const Attendance = require('./Attendance');

// A tutor owns many batches
User.hasMany(Batch, { foreignKey: 'tutorId' });
Batch.belongsTo(User, { as: 'tutor', foreignKey: 'tutorId' });

// A batch has students (members) and a waitlist; deleting a batch deletes them too
Batch.hasMany(BatchMember, { as: 'members', foreignKey: 'batchId', onDelete: 'CASCADE' });
BatchMember.belongsTo(Batch, { foreignKey: 'batchId' });
BatchMember.belongsTo(User, { as: 'student', foreignKey: 'studentId' });

Batch.hasMany(Waitlist, { as: 'waitlist', foreignKey: 'batchId', onDelete: 'CASCADE' });
Waitlist.belongsTo(Batch, { foreignKey: 'batchId' });
Waitlist.belongsTo(User, { as: 'student', foreignKey: 'studentId' });

// A batch has live classes, and each live class has attendance records
Batch.hasMany(LiveClass, { foreignKey: 'batchId', onDelete: 'CASCADE' });
LiveClass.belongsTo(Batch, { foreignKey: 'batchId' });
LiveClass.belongsTo(User, { as: 'tutor', foreignKey: 'tutorId' });

LiveClass.hasMany(Attendance, { foreignKey: 'liveClassId', onDelete: 'CASCADE' });
Attendance.belongsTo(LiveClass, { foreignKey: 'liveClassId' });
Attendance.belongsTo(User, { as: 'student', foreignKey: 'studentId' });

module.exports = { User, Batch, BatchMember, Waitlist, LiveClass, Attendance };
