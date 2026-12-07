// ============================================================
// Controller: Online Live Class & Attendance (Feature 14)
// ============================================================
const { User, Batch, BatchMember, LiveClass, Attendance } = require('../models');
const dailyService = require('../services/dailyService');

// POST /api/live-classes  -> tutor starts a class; a Daily.co room is created
exports.startClass = async (req, res) => {
  const { tutorId, batchId, title } = req.body;
  if (!tutorId || !batchId || !title) {
    return res.status(400).json({ message: 'tutorId, batchId and title are required' });
  }
  try {
    const batch = await Batch.findByPk(batchId);
    if (!batch) return res.status(404).json({ message: 'Batch not found' });
    if (Number(tutorId) !== batch.tutorId) {
      return res.status(403).json({ message: 'Only the tutor of this batch can start a class' });
    }

    const running = await LiveClass.findOne({ where: { batchId, status: 'live' } });
    if (running) {
      return res.status(409).json({ message: 'This batch already has a live class', liveClass: running });
    }

    // External API call: create the video room
    let room;
    try {
      room = await dailyService.createRoom(`otms-batch${batchId}-${Date.now()}`);
    } catch (apiErr) {
      console.error('Daily.co error:', apiErr.message);
      return res.status(502).json({ message: 'Could not create the video room', error: apiErr.message });
    }

    const liveClass = await LiveClass.create({
      batchId, tutorId, title, roomName: room.name, roomUrl: room.url, status: 'live'
    });
    res.status(201).json({ message: 'Class started', liveClass });
  } catch (err) {
    console.error('Start class error:', err);
    res.status(500).json({ message: 'Failed to start class' });
  }
};

// GET /api/live-classes  -> list classes (optional ?batchId=1&status=live)
exports.getClasses = async (req, res) => {
  try {
    const where = {};
    if (req.query.batchId) where.batchId = req.query.batchId;
    if (req.query.status) where.status = req.query.status;

    const classes = await LiveClass.findAll({
      where,
      include: [{ model: Batch, attributes: ['id', 'subject', 'classLevel'] }],
      order: [['id', 'DESC']]
    });
    res.json(classes);
  } catch (err) {
    console.error('Get classes error:', err);
    res.status(500).json({ message: 'Failed to load classes' });
  }
};

// POST /api/live-classes/:id/join  -> student joins; attendance is saved
exports.joinClass = async (req, res) => {
  const { studentId } = req.body;
  if (!studentId) return res.status(400).json({ message: 'studentId is required' });
  try {
    const liveClass = await LiveClass.findByPk(req.params.id);
    if (!liveClass) return res.status(404).json({ message: 'Class not found' });
    if (liveClass.status !== 'live') return res.status(400).json({ message: 'This class has already ended' });

    const member = await BatchMember.findOne({ where: { batchId: liveClass.batchId, studentId } });
    if (!member) return res.status(403).json({ message: 'Only students of this batch can join' });

    // findOrCreate: joining twice does not count twice
    const [record, created] = await Attendance.findOrCreate({
      where: { liveClassId: liveClass.id, studentId }
    });
    res.json({
      message: created ? 'Joined the class, attendance saved' : 'Already joined, attendance was saved before',
      roomUrl: liveClass.roomUrl,
      joinedAt: record.createdAt
    });
  } catch (err) {
    console.error('Join class error:', err);
    res.status(500).json({ message: 'Failed to join class' });
  }
};

// PUT /api/live-classes/:id/end  -> tutor ends the class
exports.endClass = async (req, res) => {
  const { tutorId } = req.body;
  try {
    const liveClass = await LiveClass.findByPk(req.params.id);
    if (!liveClass) return res.status(404).json({ message: 'Class not found' });
    if (Number(tutorId) !== liveClass.tutorId) {
      return res.status(403).json({ message: 'Only the tutor of this class can end it' });
    }
    if (liveClass.status === 'ended') return res.status(400).json({ message: 'Class already ended' });

    await liveClass.update({ status: 'ended', endedAt: new Date() });
    res.json({ message: 'Class ended', liveClass });
  } catch (err) {
    console.error('End class error:', err);
    res.status(500).json({ message: 'Failed to end class' });
  }
};

// GET /api/live-classes/:id/attendance  -> who joined and who did not
exports.getClassAttendance = async (req, res) => {
  try {
    const liveClass = await LiveClass.findByPk(req.params.id);
    if (!liveClass) return res.status(404).json({ message: 'Class not found' });

    const members = await BatchMember.findAll({
      where: { batchId: liveClass.batchId },
      include: [{ model: User, as: 'student', attributes: ['id', 'name'] }]
    });
    const records = await Attendance.findAll({ where: { liveClassId: liveClass.id } });
    const joinedIds = records.map(r => r.studentId);

    const present = members.filter(m => joinedIds.includes(m.studentId)).map(m => m.student);
    const absent = members.filter(m => !joinedIds.includes(m.studentId)).map(m => m.student);

    res.json({
      classId: liveClass.id,
      title: liveClass.title,
      status: liveClass.status,
      presentCount: present.length,
      absentCount: absent.length,
      present,
      absent
    });
  } catch (err) {
    console.error('Class attendance error:', err);
    res.status(500).json({ message: 'Failed to load attendance' });
  }
};

// GET /api/batches/:id/attendance-summary  -> attendance rate of a batch and each student
exports.getAttendanceSummary = async (req, res) => {
  try {
    const batch = await Batch.findByPk(req.params.id);
    if (!batch) return res.status(404).json({ message: 'Batch not found' });

    const classes = await LiveClass.findAll({ where: { batchId: batch.id } });
    const classIds = classes.map(c => c.id);
    const members = await BatchMember.findAll({
      where: { batchId: batch.id },
      include: [{ model: User, as: 'student', attributes: ['id', 'name'] }]
    });
    const records = classIds.length ? await Attendance.findAll({ where: { liveClassId: classIds } }) : [];

    const students = members.map(m => {
      const attended = records.filter(r => r.studentId === m.studentId).length;
      const rate = classes.length ? Math.round((attended / classes.length) * 100) : 0;
      return { id: m.student.id, name: m.student.name, attended, rate: `${rate}%` };
    });

    const possible = classes.length * members.length;
    const overall = possible ? Math.round((records.length / possible) * 100) : 0;

    res.json({
      batchId: batch.id,
      subject: batch.subject,
      classesHeld: classes.length,
      students: students.length,
      attendanceRate: `${overall}%`,
      perStudent: students
    });
  } catch (err) {
    console.error('Attendance summary error:', err);
    res.status(500).json({ message: 'Failed to load attendance summary' });
  }
};
