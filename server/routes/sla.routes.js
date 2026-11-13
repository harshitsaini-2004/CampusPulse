const express = require('express');
const { protect, restrictTo } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate');
const { updateSLASchema, priorityParamSchema } = require('../validators/sla.validator');
const {
  getSLAConfig,
  updateSLAConfig,
  runEscalationNow,
  getSLAStats,
  getSLAJobStatus,
} = require('../controllers/sla.controller');

const router = express.Router();

// All SLA routes require authentication
router.use(protect);

/**
 * GET /api/v1/sla/config
 * View SLA thresholds — accessible by all authenticated users
 */
router.get('/config', getSLAConfig);
router.get('/stats', restrictTo('admin', 'subadmin'), getSLAStats);
router.get('/status', restrictTo('admin', 'subadmin'), getSLAJobStatus);

/**
 * PUT /api/v1/sla/config/:priority
 * Admin only — update SLA hours for a priority level
 */
router.put('/config/:priority', restrictTo('admin'), validate({ params: priorityParamSchema, body: updateSLASchema }), updateSLAConfig);

/**
 * POST /api/v1/sla/run-now
 * Admin only — manually trigger the escalation check (demo / debug)
 */
router.post('/run-now', restrictTo('admin'), runEscalationNow);

module.exports = router;
