// ============================================================
// Routes: Group Batch with Waitlist (Feature 13)
// ============================================================
const express = require('express');
const router = express.Router();
const batchController = require('../controllers/batchController');

router.post('/batches', batchController.createBatch);
router.get('/batches', batchController.getBatches);
router.get('/batches/:id', batchController.getBatchById);
router.put('/batches/:id', batchController.updateBatch);
router.delete('/batches/:id', batchController.deleteBatch);

router.post('/batches/:id/join', batchController.joinBatch);
router.delete('/batches/:id/members/:studentId', batchController.leaveBatch);
router.delete('/batches/:id/waitlist/:studentId', batchController.leaveWaitlist);

module.exports = router;
