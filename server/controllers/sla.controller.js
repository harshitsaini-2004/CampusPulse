const { Complaint } = require('../models');
const SLAConfig = require('../models/SLAConfig');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { runEscalationOnce, getSLAStatus } = require('../jobs/slaEscalation.job');

const VALID_PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];

/**
 * GET /api/v1/sla/config
 * Returns all SLA configs (any authenticated user can view)
 */
const getSLAConfig = asyncHandler(async (req, res) => {
  let configs = await SLAConfig.find({}).sort({ hours: 1 }).lean();

  // If DB is empty for some reason, return env-based defaults
  if (!configs || configs.length === 0) {
    configs = VALID_PRIORITIES.map((p) => ({
      priority: p,
      hours:
        p === 'Critical'
          ? Number(process.env.SLA_CRITICAL_HOURS) || 24
          : p === 'High'
          ? Number(process.env.SLA_HIGH_HOURS) || 48
          : p === 'Medium'
          ? Number(process.env.SLA_MEDIUM_HOURS) || 72
          : Number(process.env.SLA_LOW_HOURS) || 120,
    }));
  }

  // Return as an object map for easy lookup on the frontend
  const configMap = {};
  configs.forEach((c) => {
    configMap[c.priority] = { hours: c.hours, updatedAt: c.updatedAt };
  });

  return ApiResponse.success(res, 'SLA configuration retrieved', { configs, configMap });
});

/**
 * PUT /api/v1/sla/config/:priority
 * Admin only — update SLA hours for a given priority level
 */
const updateSLAConfig = asyncHandler(async (req, res) => {
  const { priority } = req.params;
  const { hours, recalculateOpen } = req.body;

  if (!VALID_PRIORITIES.includes(priority)) {
    throw new ApiError(400, `Invalid priority. Must be one of: ${VALID_PRIORITIES.join(', ')}`);
  }

  const updated = await SLAConfig.findOneAndUpdate(
    { priority },
    { hours, updatedBy: req.user._id },
    { new: true, upsert: true, runValidators: true }
  );

  if (recalculateOpen) {
    const openComplaints = await Complaint.find({
      priority,
      status: { $nin: ['Resolved', 'Closed'] },
    });
    await Promise.all(openComplaints.map((complaint) => {
      complaint.slaDueAt = new Date(complaint.createdAt.getTime() + hours * 60 * 60 * 1000);
      return complaint.save();
    }));
  }

  return ApiResponse.success(res, `SLA for ${priority} updated to ${hours} hours`, {
    config: updated,
  });
});

/**
 * POST /api/v1/sla/run-now
 * Admin only — manually trigger the escalation job (useful for demo/testing)
 */
const runEscalationNow = asyncHandler(async (req, res) => {
  console.log(`[SLA] Manual escalation triggered by admin: ${req.user.email}`);
  const result = await runEscalationOnce();
  return ApiResponse.success(res, 'Escalation job completed', {
    result,
    triggeredBy: req.user.email,
    triggeredAt: new Date().toISOString(),
  });
});

const getSLAStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const priorities = VALID_PRIORITIES;
  const complaints = await Complaint.find({}, 'priority status createdAt slaDueAt resolvedAt').lean();
  const stats = priorities.map((priority) => {
    const matching = complaints.filter((complaint) => complaint.priority === priority);
    const active = matching.filter((complaint) => !['Resolved', 'Closed'].includes(complaint.status));
    const withinSla = active.filter((complaint) => complaint.slaDueAt >= now);
    const atRisk = active.filter((complaint) => {
      const total = complaint.slaDueAt - complaint.createdAt;
      return complaint.slaDueAt >= now && total > 0 && (complaint.slaDueAt - now) / total < 0.25;
    });
    const resolved = matching.filter((complaint) => complaint.resolvedAt);
    const averageResolutionHours = resolved.length
      ? resolved.reduce((sum, complaint) => sum + (complaint.resolvedAt - complaint.createdAt) / 3600000, 0) / resolved.length
      : 0;
    return {
      priority,
      withinSla: withinSla.length,
      atRisk: atRisk.length,
      breached: active.filter((complaint) => complaint.slaDueAt < now).length,
      averageResolutionHours: Number(averageResolutionHours.toFixed(2)),
    };
  });
  return ApiResponse.success(res, 'SLA statistics retrieved', { stats });
});

const getSLAJobStatus = asyncHandler(async (req, res) => (
  ApiResponse.success(res, 'SLA job status retrieved', getSLAStatus())
));

module.exports = {
  getSLAConfig,
  updateSLAConfig,
  runEscalationNow,
  getSLAStats,
  getSLAJobStatus,
};
