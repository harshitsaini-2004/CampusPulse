const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../server');
const { User, Complaint, SLAConfig } = require('../models');
const { connectDB } = require('../config/db');

describe('SLA configuration API', () => {
  let admin;
  let subadmin;
  let student;
  let adminToken;
  let subadminToken;
  let complaint;

  beforeAll(async () => {
    await connectDB();
    [admin, subadmin, student] = await Promise.all([
      User.create({ name: 'SLA Admin', email: `sla_admin_${Date.now()}@campuspulse.edu`, passwordHash: 'Password123!', role: 'admin' }),
      User.create({ name: 'SLA Subadmin', email: `sla_subadmin_${Date.now()}@campuspulse.edu`, passwordHash: 'Password123!', role: 'subadmin' }),
      User.create({ name: 'SLA Student', email: `sla_student_${Date.now()}@campuspulse.edu`, passwordHash: 'Password123!', role: 'student' }),
    ]);
    const [adminLogin, subadminLogin] = await Promise.all([
      request(app).post('/api/v1/auth/login').send({ email: admin.email, password: 'Password123!' }),
      request(app).post('/api/v1/auth/login').send({ email: subadmin.email, password: 'Password123!' }),
    ]);
    adminToken = adminLogin.body.data.accessToken;
    subadminToken = subadminLogin.body.data.accessToken;
    complaint = await Complaint.create({
      title: 'SLA config test',
      description: 'SLA config test',
      category: 'Other',
      priority: 'Low',
      location: { building: 'A', floor: '1', room: '1' },
      createdBy: admin._id,
      slaDueAt: new Date(Date.now() + 100000),
    });
  });

  afterAll(async () => {
    await Complaint.deleteOne({ _id: complaint?._id });
    await SLAConfig.deleteMany({ priority: 'Low' });
    await User.deleteMany({ _id: { $in: [admin?._id, subadmin?._id, student?._id] } });
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });

  it('requires authentication for SLA stats', async () => {
    const response = await request(app).get('/api/v1/sla/stats');
    expect(response.statusCode).toBe(401);
  });

  it('allows admins and subadmins to view stats and status', async () => {
    const [stats, status] = await Promise.all([
      request(app).get('/api/v1/sla/stats').set('Authorization', `Bearer ${subadminToken}`),
      request(app).get('/api/v1/sla/status').set('Authorization', `Bearer ${adminToken}`),
    ]);
    expect(stats.statusCode).toBe(200);
    expect(stats.body.data.stats).toHaveLength(4);
    expect(status.statusCode).toBe(200);
    expect(status.body.data).toHaveProperty('cronRunning');
  });

  it('rejects invalid SLA hours', async () => {
    const response = await request(app)
      .put('/api/v1/sla/config/Low')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ hours: 721 });
    expect(response.statusCode).toBe(400);
  });

  it('forbids subadmins from changing SLA configuration', async () => {
    const response = await request(app)
      .put('/api/v1/sla/config/Low')
      .set('Authorization', `Bearer ${subadminToken}`)
      .send({ hours: 48 });
    expect(response.statusCode).toBe(403);
  });

  it('forbids students from SLA administration endpoints', async () => {
    const login = await request(app).post('/api/v1/auth/login').send({
      email: student.email,
      password: 'Password123!',
    });
    const [stats, status] = await Promise.all([
      request(app).get('/api/v1/sla/stats').set('Authorization', `Bearer ${login.body.data.accessToken}`),
      request(app).get('/api/v1/sla/status').set('Authorization', `Bearer ${login.body.data.accessToken}`),
    ]);
    expect(stats.statusCode).toBe(403);
    expect(status.statusCode).toBe(403);
  });

  it('updates SLA hours and recalculates open complaints', async () => {
    const response = await request(app)
      .put('/api/v1/sla/config/Low')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ hours: 48, recalculateOpen: true });
    const updatedComplaint = await Complaint.findById(complaint._id);
    expect(response.statusCode).toBe(200);
    expect(response.body.data.config.updatedBy.toString()).toBe(admin._id.toString());
    expect(updatedComplaint.slaDueAt.getTime()).toBe(complaint.createdAt.getTime() + 48 * 3600000);
  });
});
