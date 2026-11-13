/**
 * SLA Escalation Job — Phase 5
 *
 * Runs hourly via node-cron.
 * Finds all non-terminal complaints whose slaDueAt has passed,
 * marks them Escalated, increments escalationLevel, creates
 * in-app Notifications, and sends escalation emails.
 */

const cron = require('node-cron');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { sendEscalationEmail } = require('../services/email.service');
const { notify } = require('../services/notification.service');
const env = require('../config/env');

// Statuses that are considered "done" — never escalate these
const TERMINAL_STATUSES = ['Resolved', 'Closed'];
let cronTask = null;
let lastRunAt = null;
let lastResult = null;

/**
 * Core escalation logic — run once per invocation.
 * Exported separately so tests can call it directly without scheduling.
 *
 * @returns {{ processed: number, escalated: number, errors: number }}
 */
const runEscalationOnce = async () => {
  const now = new Date();
  const result = { processed: 0, escalated: 0, errors: 0 };

  try {
    // Find all overdue complaints that are not yet terminal
    const overdueComplaints = await Complaint.find({
      status: { $nin: TERMINAL_STATUSES },
      slaDueAt: { $lt: now },
    }).populate('assignedTo createdBy', 'name email role');

    result.processed = overdueComplaints.length;

    if (overdueComplaints.length === 0) {
      console.log('[SLA Job] No overdue complaints found.');
      lastRunAt = now;
      lastResult = { ...result };
      return result;
    }

    console.log(`[SLA Job] Found ${overdueComplaints.length} overdue complaint(s). Processing...`);

    // Fetch all active admins for level-2+ escalation
    const admins = await User.find({ role: { $in: ['admin', 'subadmin'] }, isActive: true }, 'name email role');

    for (const complaint of overdueComplaints) {
      try {
        const prevLevel = complaint.escalationLevel || 0;
        const newLevel = Math.min(3, prevLevel + 1);
        const hoursSinceLast = complaint.lastEscalatedAt
          ? (now - complaint.lastEscalatedAt) / (60 * 60 * 1000)
          : Infinity;
        if (newLevel <= prevLevel || hoursSinceLast < (env.SLA_ESCALATION_INTERVAL_HOURS || 1)) continue;

        // Determine who to notify this round
        const notifyTargets = []; // { user/email, name, isUser }

        if (newLevel === 1 && complaint.assignedTo) {
          // Level 1: notify the assigned staff member
          notifyTargets.push({
            userId: complaint.assignedTo._id,
            name: complaint.assignedTo.name,
            email: complaint.assignedTo.email,
          });
        } else if (newLevel === 1) {
          admins.filter((admin) => admin.role === 'admin').forEach((admin) => {
            notifyTargets.push({ userId: admin._id, name: admin.name, email: admin.email });
          });
        } else if (newLevel === 2) {
          admins.forEach((admin) => notifyTargets.push({ userId: admin._id, name: admin.name, email: admin.email }));
        } else {
          admins.filter((admin) => admin.role === 'admin' && admin.email.toLowerCase() === 'admin@campuspulse.edu')
            .forEach((admin) => notifyTargets.push({ userId: admin._id, name: admin.name, email: admin.email }));
        }

        // Update complaint atomically
        complaint.status = 'Escalated';
        complaint.escalationLevel = newLevel;
        complaint.timeline.push({
          status: 'Escalated',
          note: `Auto-escalated by SLA system. Level ${newLevel}. SLA due at ${complaint.slaDueAt.toISOString()} has passed.`,
          by: null,
          isSystem: true,
          at: now,
        });
        complaint.lastEscalatedAt = now;
        await complaint.save();

        // Create in-app notifications and send emails
        const notifMessage = `Complaint "${complaint.title}" has been escalated to Level ${newLevel} due to SLA breach.`;
        const notifLink = `/complaints/${complaint._id}`;

        const uniqueTargets = [...new Map(notifyTargets.map((t) => [String(t.userId), t])).values()];

        for (const target of uniqueTargets) {
          await notify(target.userId, {
            message: notifMessage,
            type: 'sla_escalation',
            link: notifLink,
          });

          // Email (simulated in dev)
          await sendEscalationEmail(target.email, target.name, complaint, newLevel).catch((err) =>
            console.error(`[SLA Job] Email failed for ${target.email}:`, err.message)
          );
        }

        result.escalated += 1;
        console.log(
          `[SLA Job] ✓ Complaint "${complaint.title}" → Escalated (Level ${newLevel})`
        );
      } catch (compErr) {
        result.errors += 1;
        console.error(`[SLA Job] ✗ Error processing complaint ${complaint._id}:`, compErr.message);
      }
    }
  } catch (err) {
    console.error('[SLA Job] Fatal error during escalation run:', err.message);
    result.errors += 1;
  }

  console.log(
    `[SLA Job] Done. Processed: ${result.processed}, Escalated: ${result.escalated}, Errors: ${result.errors}`
  );
  lastRunAt = now;
  lastResult = { ...result };
  return result;
};

/**
 * Schedule the SLA escalation job.
 * Runs every hour at minute 0 (e.g., 09:00, 10:00, 11:00 ...).
 * Only starts in non-test environments.
 */
const startSLACron = () => {
  if (process.env.NODE_ENV === 'test') {
    console.log('[SLA Job] Skipping cron schedule in test environment.');
    return null;
  }

  console.log('[SLA Job] Scheduling hourly SLA escalation cron (0 * * * *)...');

  cronTask = cron.schedule(
    '0 * * * *', // every hour, on the hour
    async () => {
      console.log(`[SLA Job] ⏰ Cron triggered at ${new Date().toISOString()}`);
      await runEscalationOnce();
    },
    {
      scheduled: true,
      timezone: 'Asia/Kolkata',
    }
  );

  console.log('[SLA Job] ✅ SLA escalation cron started successfully.');
  return cronTask;
};

const getSLAStatus = () => ({
  cronRunning: Boolean(cronTask),
  lastRunAt,
  lastResult,
});

module.exports = { startSLACron, runEscalationOnce, getSLAStatus };
