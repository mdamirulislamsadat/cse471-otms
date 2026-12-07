// ============================================================
// Controller: Group Batch with Waitlist (Feature 13)
// ============================================================
const { User, Batch, BatchMember, Waitlist } = require('../models');

// Moves students from the waitlist into free seats (first come, first served).
// Used after a student leaves and after a tutor adds more seats.
async function fillFreeSeats(batch) {
  const movedIn = [];
  let members = await BatchMember.count({ where: { batchId: batch.id } });

  while (members < batch.maxSeats) {
    const next = await Waitlist.findOne({ where: { batchId: batch.id }, order: [['id', 'ASC']] });
    if (!next) break;
    await BatchMember.create({ batchId: batch.id, studentId: next.studentId });
    await next.destroy();
    movedIn.push(next.studentId);
    members++;
  }
  return movedIn;
}

// POST /api/batches  -> tutor creates a batch
exports.createBatch = async (req, res) => {
  const { tutorId, subject, classLevel, schedule, feePerStudent, maxSeats } = req.body;
  if (!tutorId || !subject || !classLevel || !schedule || !feePerStudent || !maxSeats) {
    return res.status(400).json({ message: 'tutorId, subject, classLevel, schedule, feePerStudent and maxSeats are required' });
  }
  if (maxSeats < 1 || feePerStudent < 0) {
    return res.status(400).json({ message: 'maxSeats must be at least 1 and feePerStudent cannot be negative' });
  }
  try {
    const tutor = await User.findByPk(tutorId);
    if (!tutor || tutor.role !== 'tutor') {
      return res.status(404).json({ message: 'Tutor not found' });
    }
    const batch = await Batch.create({ tutorId, subject, classLevel, schedule, feePerStudent, maxSeats });
    res.status(201).json({ message: 'Batch created', batch });
  } catch (err) {
    console.error('Create batch error:', err);
    res.status(500).json({ message: 'Failed to create batch' });
  }
};

// GET /api/batches  -> all batches with seats left (optional ?subject=Physics)
exports.getBatches = async (req, res) => {
  try {
    const where = req.query.subject ? { subject: req.query.subject } : {};
    const batches = await Batch.findAll({
      where,
      include: [{ model: User, as: 'tutor', attributes: ['id', 'name'] }],
      order: [['id', 'ASC']]
    });

    const result = [];
    for (const batch of batches) {
      const seatsFilled = await BatchMember.count({ where: { batchId: batch.id } });
      const waiting = await Waitlist.count({ where: { batchId: batch.id } });
      result.push({
        ...batch.toJSON(),
        seatsFilled,
        seatsLeft: batch.maxSeats - seatsFilled,
        isFull: seatsFilled >= batch.maxSeats,
        waitingStudents: waiting
      });
    }
    res.json(result);
  } catch (err) {
    console.error('Get batches error:', err);
    res.status(500).json({ message: 'Failed to load batches' });
  }
};

// GET /api/batches/:id  -> one batch with its students and waitlist
exports.getBatchById = async (req, res) => {
  try {
    const batch = await Batch.findByPk(req.params.id, {
      include: [
        { model: User, as: 'tutor', attributes: ['id', 'name'] },
        { model: BatchMember, as: 'members', include: [{ model: User, as: 'student', attributes: ['id', 'name'] }] },
        { model: Waitlist, as: 'waitlist', include: [{ model: User, as: 'student', attributes: ['id', 'name'] }] }
      ],
      order: [[{ model: Waitlist, as: 'waitlist' }, 'id', 'ASC']]
    });
    if (!batch) return res.status(404).json({ message: 'Batch not found' });

    res.json({
      id: batch.id,
      subject: batch.subject,
      classLevel: batch.classLevel,
      schedule: batch.schedule,
      feePerStudent: batch.feePerStudent,
      maxSeats: batch.maxSeats,
      tutor: batch.tutor,
      seatsFilled: batch.members.length,
      seatsLeft: batch.maxSeats - batch.members.length,
      students: batch.members.map(m => m.student),
      waitlist: batch.waitlist.map((w, i) => ({ position: i + 1, student: w.student, joinedWaitlistAt: w.createdAt }))
    });
  } catch (err) {
    console.error('Get batch error:', err);
    res.status(500).json({ message: 'Failed to load batch' });
  }
};

// PUT /api/batches/:id  -> tutor edits a batch
exports.updateBatch = async (req, res) => {
  const { tutorId, subject, classLevel, schedule, feePerStudent, maxSeats } = req.body;
  try {
    const batch = await Batch.findByPk(req.params.id);
    if (!batch) return res.status(404).json({ message: 'Batch not found' });
    if (Number(tutorId) !== batch.tutorId) {
      return res.status(403).json({ message: 'Only the tutor of this batch can edit it' });
    }

    const seatsFilled = await BatchMember.count({ where: { batchId: batch.id } });
    if (maxSeats !== undefined && maxSeats < seatsFilled) {
      return res.status(400).json({ message: `maxSeats cannot be less than the ${seatsFilled} students already in the batch` });
    }

    await batch.update({
      subject: subject ?? batch.subject,
      classLevel: classLevel ?? batch.classLevel,
      schedule: schedule ?? batch.schedule,
      feePerStudent: feePerStudent ?? batch.feePerStudent,
      maxSeats: maxSeats ?? batch.maxSeats
    });

    // If the tutor added seats, students waiting can move in now
    const movedInStudentIds = await fillFreeSeats(batch);
    res.json({ message: 'Batch updated', batch, movedInStudentIds });
  } catch (err) {
    console.error('Update batch error:', err);
    res.status(500).json({ message: 'Failed to update batch' });
  }
};

// DELETE /api/batches/:id  -> tutor deletes a batch (members and waitlist are deleted too)
exports.deleteBatch = async (req, res) => {
  try {
    const batch = await Batch.findByPk(req.params.id);
    if (!batch) return res.status(404).json({ message: 'Batch not found' });
    if (Number(req.query.tutorId) !== batch.tutorId) {
      return res.status(403).json({ message: 'Only the tutor of this batch can delete it' });
    }
    await batch.destroy();
    res.json({ message: 'Batch deleted' });
  } catch (err) {
    console.error('Delete batch error:', err);
    res.status(500).json({ message: 'Failed to delete batch' });
  }
};

// POST /api/batches/:id/join  -> student joins, or goes to the waitlist if the batch is full
exports.joinBatch = async (req, res) => {
  const { studentId } = req.body;
  if (!studentId) return res.status(400).json({ message: 'studentId is required' });
  try {
    const batch = await Batch.findByPk(req.params.id);
    if (!batch) return res.status(404).json({ message: 'Batch not found' });

    const student = await User.findByPk(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    const alreadyMember = await BatchMember.findOne({ where: { batchId: batch.id, studentId } });
    if (alreadyMember) return res.status(409).json({ message: 'Student is already in this batch' });

    const alreadyWaiting = await Waitlist.findOne({ where: { batchId: batch.id, studentId } });
    if (alreadyWaiting) return res.status(409).json({ message: 'Student is already on the waitlist' });

    const seatsFilled = await BatchMember.count({ where: { batchId: batch.id } });
    if (seatsFilled < batch.maxSeats) {
      await BatchMember.create({ batchId: batch.id, studentId });
      return res.status(201).json({ message: 'Joined the batch', status: 'enrolled', seatsLeft: batch.maxSeats - seatsFilled - 1 });
    }

    await Waitlist.create({ batchId: batch.id, studentId });
    const position = await Waitlist.count({ where: { batchId: batch.id } });
    res.status(201).json({ message: 'Batch is full, added to the waitlist', status: 'waitlisted', position });
  } catch (err) {
    console.error('Join batch error:', err);
    res.status(500).json({ message: 'Failed to join batch' });
  }
};

// DELETE /api/batches/:id/members/:studentId  -> student leaves; first waiting student moves in
exports.leaveBatch = async (req, res) => {
  try {
    const batch = await Batch.findByPk(req.params.id);
    if (!batch) return res.status(404).json({ message: 'Batch not found' });

    const member = await BatchMember.findOne({ where: { batchId: batch.id, studentId: req.params.studentId } });
    if (!member) return res.status(404).json({ message: 'This student is not in the batch' });

    await member.destroy();
    const movedInStudentIds = await fillFreeSeats(batch);
    res.json({ message: 'Student left the batch', movedInStudentIds });
  } catch (err) {
    console.error('Leave batch error:', err);
    res.status(500).json({ message: 'Failed to leave batch' });
  }
};

// DELETE /api/batches/:id/waitlist/:studentId  -> student leaves the waitlist
exports.leaveWaitlist = async (req, res) => {
  try {
    const entry = await Waitlist.findOne({ where: { batchId: req.params.id, studentId: req.params.studentId } });
    if (!entry) return res.status(404).json({ message: 'This student is not on the waitlist' });

    await entry.destroy();
    res.json({ message: 'Student left the waitlist' });
  } catch (err) {
    console.error('Leave waitlist error:', err);
    res.status(500).json({ message: 'Failed to leave waitlist' });
  }
};
