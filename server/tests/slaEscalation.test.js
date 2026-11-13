const mongoose = require('mongoose');
const { Complaint, User, Notification } = require('../models');
const { connectDB } = require('../config/db');
const { runEscalationOnce } = require('../jobs/slaEscalation.job');

describe('SLA escalation regression tests', () => {
  let user;
  let complaint;

  beforeAll(async () => {
    await connectDB();
    user = await User.create({
      name: 'SLA Assignee',
      email: `sla_${Date.now()}@campuspulse.edu`,
      passwordHash: 'Password123!',
      role: 'staff',
    });
    complaint = await Complaint.create({
      title: 'Overdue test complaint',
      description: 'SLA regression',
      category: 'Other',
      priority: 'High',
      location: { building: 'A', floor: '1', room: '101' },
      createdBy: user._id,
      assignedTo: user._id,
      slaDueAt: new Date(Date.now() - 60 * 60 * 1000),
      timeline: [{ status: 'Open', note: 'Created', by: user._id }],
    });
  });

  afterAll(async () => {
    await Complaint.deleteMany({ _id: complaint?._id });
    await Notification.deleteMany({ user: user?._id });
    await User.deleteOne({ _id: user?._id });
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });

  it('escalates an overdue complaint without timeline or notification validation errors', async () => {
    const result = await runEscalationOnce();
    const updated = await Complaint.findById(complaint._id);
    const notifications = await Notification.find({ user: user._id, type: 'sla_escalation' });

    expect(result.errors).toBe(0);
    expect(updated.status).toBe('Escalated');
    expect(updated.escalationLevel).toBe(1);
    expect(updated.lastEscalatedAt).toBeTruthy();
    expect(notifications.length).toBeGreaterThan(0);
  });
});
