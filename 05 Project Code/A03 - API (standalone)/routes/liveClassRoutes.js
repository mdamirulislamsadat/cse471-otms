// ============================================================
// Routes: Online Live Class & Attendance (Feature 14)
// ============================================================
const express = require('express');
const router = express.Router();
const liveClassController = require('../controllers/liveClassController');

router.post('/live-classes', liveClassController.startClass);
router.get('/live-classes', liveClassController.getClasses);
router.post('/live-classes/:id/join', liveClassController.joinClass);
router.put('/live-classes/:id/end', liveClassController.endClass);
router.get('/live-classes/:id/attendance', liveClassController.getClassAttendance);
router.get('/batches/:id/attendance-summary', liveClassController.getAttendanceSummary);

module.exports = router;
