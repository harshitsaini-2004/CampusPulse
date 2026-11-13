const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../server');
const { User, Complaint } = require('../models');
const { connectDB } = require('../config/db');

describe('CampusPulse Phase 3 - Complaint Module Integration Tests', () => {
  let studentToken;
  let staffToken;
  let adminToken;
  let subadminToken;
  let otherStudentToken;

  let studentId;
  let staffId;
  let complaintId;

  beforeAll(async () => {
    await connectDB();

    // Create student
    const student = new User({
      name: 'Rohan CS Student',
      email: `rohan_${Date.now()}@campuspulse.edu`,
      passwordHash: 'Password123!',
      role: 'student',
      department: 'Computer Science',
    });
    await student.save();
    studentId = student._id;

    // Create second student
    const otherStudent = new User({
      name: 'Sneha Other Student',
      email: `sneha_${Date.now()}@campuspulse.edu`,
      passwordHash: 'Password123!',
      role: 'student',
    });
    await otherStudent.save();

    // Create staff
    const staff = new User({
      name: 'Kavita Tech Staff',
      email: `kavita_${Date.now()}@campuspulse.edu`,
      passwordHash: 'StaffPassword123!',
      role: 'staff',
      department: 'Network Support',
    });
    await staff.save();
    staffId = staff._id;

    // Create admin
    const admin = new User({
      name: 'Master Admin',
      email: `master_${Date.now()}@campuspulse.edu`,
      passwordHash: 'AdminPassword123!',
      role: 'admin',
    });
    await admin.save();

    const subadmin = new User({
      name: 'Operations Subadmin',
      email: `subadmin_${Date.now()}@campuspulse.edu`,
      passwordHash: 'SubadminPassword123!',
      role: 'subadmin',
    });
    await subadmin.save();

    // Login each to acquire tokens
    const sLogin = await request(app).post('/api/v1/auth/login').send({
      email: student.email,
      password: 'Password123!',
    });
    studentToken = sLogin.body.data.accessToken;

    const oLogin = await request(app).post('/api/v1/auth/login').send({
      email: otherStudent.email,
      password: 'Password123!',
    });
    otherStudentToken = oLogin.body.data.accessToken;

    const stLogin = await request(app).post('/api/v1/auth/login').send({
      email: staff.email,
      password: 'StaffPassword123!',
    });
    staffToken = stLogin.body.data.accessToken;

    const aLogin = await request(app).post('/api/v1/auth/login').send({
      email: admin.email,
      password: 'AdminPassword123!',
    });
    adminToken = aLogin.body.data.accessToken;

    const saLogin = await request(app).post('/api/v1/auth/login').send({
      email: subadmin.email,
      password: 'SubadminPassword123!',
    });
    subadminToken = saLogin.body.data.accessToken;
  });

  afterAll(async () => {
    if (complaintId) {
      await Complaint.findByIdAndDelete(complaintId);
    }
    await User.deleteMany({
      email: { $regex: /@(campuspulse\.edu)$/ },
    });
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });

  describe('1. Complaint Creation & SLA Calculation', () => {
    it('should allow student to create a complaint with automatic SLA due date', async () => {
      const payload = {
        title: 'Ethernet port broken in CS Lab 3',
        description: 'No internet connectivity on system row 2 due to loose wall jack.',
        category: 'Network',
        priority: 'High', // SLA High = 48h
        building: 'Academic Block B',
        floor: '2nd Floor',
        room: 'Lab 304',
      };

      const res = await request(app)
        .post('/api/v1/complaints')
        .set('Authorization', `Bearer ${studentToken}`)
        .send(payload);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.complaint).toHaveProperty('_id');
      expect(res.body.data.complaint.status).toBe('Open');
      expect(res.body.data.complaint.priority).toBe('High');
      expect(res.body.data.complaint).toHaveProperty('slaDueAt');

      // Verify SLA due date is approximately 48 hours in future
      const due = new Date(res.body.data.complaint.slaDueAt).getTime();
      const expectedMin = Date.now() + 47 * 60 * 60 * 1000;
      expect(due).toBeGreaterThan(expectedMin);

      // Verify initial timeline entry
      expect(res.body.data.complaint.timeline.length).toBe(1);
      expect(res.body.data.complaint.timeline[0].status).toBe('Open');

      complaintId = res.body.data.complaint._id;
    });

    it.each([
      ['staff', () => staffToken],
      ['subadmin', () => subadminToken],
      ['admin', () => adminToken],
    ])('should reject %s from creating complaints', async (_role, getToken) => {
      const res = await request(app)
        .post('/api/v1/complaints')
        .set('Authorization', `Bearer ${getToken()}`)
        .send({
          title: 'Unauthorized complaint',
          description: 'This complaint must not be created by an operational user.',
          category: 'Other',
          priority: 'Low',
          building: 'Academic Block',
          floor: '1st Floor',
          room: '101',
        });

      expect(res.statusCode).toBe(403);
      expect(res.body.message).toBe('Only students can report complaints');
    });

    it('should reject complaint creation with missing location details (400)', async () => {
      const res = await request(app)
        .post('/api/v1/complaints')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          title: 'Fan making noise',
          description: 'Hostel fan squeaks loudly every night.',
          category: 'Electrical',
          priority: 'Low',
          // missing building, floor, room
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('2. Query, Filter & Security Checks', () => {
    it('should allow student to view their own complaint details', async () => {
      const res = await request(app)
        .get(`/api/v1/complaints/${complaintId}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.complaint._id).toBe(complaintId);
      expect(res.body.data.complaint.title).toMatch(/Ethernet/i);
    });

    it('should forbid other student from viewing someone else complaint (403 Forbidden)', async () => {
      const res = await request(app)
        .get(`/api/v1/complaints/${complaintId}`)
        .set('Authorization', `Bearer ${otherStudentToken}`);

      expect(res.statusCode).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('should allow Admin to list all complaints with filtering', async () => {
      const res = await request(app)
        .get('/api/v1/complaints?category=Network')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data.complaints)).toBe(true);
      expect(res.body.data.complaints.length).toBeGreaterThanOrEqual(1);
    });

    it('should forbid staff from viewing student complaint history', async () => {
      const res = await request(app)
        .get('/api/v1/complaints/my-complaints')
        .set('Authorization', `Bearer ${staffToken}`);

      expect(res.statusCode).toBe(403);
    });
  });

  describe('3. Admin Assignment & Staff Lifecycle Flow', () => {
    it('should allow Admin to assign complaint to Staff', async () => {
      const res = await request(app)
        .put(`/api/v1/complaints/${complaintId}/assign`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          staffId: staffId.toString(),
          note: 'Assigned to Kavita for network jack replacement',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.complaint.status).toBe('Assigned');
      expect(res.body.data.complaint.assignedTo).toBeDefined();

      // Timeline now has 2 entries (Open + Assigned)
      expect(res.body.data.complaint.timeline.length).toBe(2);
      expect(res.body.data.complaint.timeline[1].status).toBe('Assigned');
    });

    it('should allow Staff to transition status to "In Progress"', async () => {
      const res = await request(app)
        .put(`/api/v1/complaints/${complaintId}/status`)
        .set('Authorization', `Bearer ${staffToken}`)
        .send({
          status: 'In Progress',
          note: 'Technician on-site testing cable continuity',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.complaint.status).toBe('In Progress');
    });

    it('should allow Staff to mark complaint as "Resolved"', async () => {
      const res = await request(app)
        .put(`/api/v1/complaints/${complaintId}/status`)
        .set('Authorization', `Bearer ${staffToken}`)
        .send({
          status: 'Resolved',
          note: 'Replaced RJ-45 keystone jack and verified 1 Gbps link.',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.complaint.status).toBe('Resolved');
      expect(res.body.data.complaint.resolvedAt).toBeDefined();
    });
  });

  describe('4. Student Rating & Closure Audit Trail', () => {
    it('should forbid other student from rating the complaint (403)', async () => {
      const res = await request(app)
        .post(`/api/v1/complaints/${complaintId}/rate`)
        .set('Authorization', `Bearer ${otherStudentToken}`)
        .send({
          rating: 5,
          feedback: 'Great job!',
        });

      expect(res.statusCode).toBe(403);
    });

    it('should allow creator student to submit rating and close complaint', async () => {
      const res = await request(app)
        .post(`/api/v1/complaints/${complaintId}/rate`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          rating: 5,
          feedback: 'Issue was fixed very quickly. Excellent service!',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.complaint.status).toBe('Closed');
      expect(res.body.data.complaint.rating).toBe(5);
      expect(res.body.data.complaint.feedback).toMatch(/Excellent service/i);

      // Verify complete timeline trail
      const finalTimeline = res.body.data.complaint.timeline;
      expect(finalTimeline.length).toBeGreaterThanOrEqual(4);
      expect(finalTimeline.map((t) => t.status)).toEqual(
        expect.arrayContaining(['Open', 'Assigned', 'In Progress', 'Resolved', 'Closed'])
      );
    });

    it('rejects a second rating with a conflict', async () => {
      const res = await request(app)
        .post(`/api/v1/complaints/${complaintId}/rate`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ rating: 4, feedback: 'Changed my mind' });

      expect(res.statusCode).toBe(409);
      expect(res.body.message).toMatch(/already been rated/i);
    });
  });
});
