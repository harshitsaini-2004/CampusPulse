const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../server');
const { User, Equipment } = require('../models');
const { connectDB } = require('../config/db');

describe('CampusPulse Phase 4 - Equipment & QR Flow Integration Tests', () => {
  let adminToken;
  let studentToken;
  let equipmentId;

  const testSerial = `EQ-${Date.now().toString().slice(-6)}`;

  beforeAll(async () => {
    await connectDB();

    // Create Admin
    const admin = new User({
      name: 'Equipment Admin',
      email: `eq_admin_${Date.now()}@campuspulse.edu`,
      passwordHash: 'AdminPassword123!',
      role: 'admin',
    });
    await admin.save();

    // Create Student
    const student = new User({
      name: 'Scan Student',
      email: `scan_student_${Date.now()}@campuspulse.edu`,
      passwordHash: 'Password123!',
      role: 'student',
    });
    await student.save();

    const aLogin = await request(app).post('/api/v1/auth/login').send({
      email: admin.email,
      password: 'AdminPassword123!',
    });
    adminToken = aLogin.body.data.accessToken;

    const sLogin = await request(app).post('/api/v1/auth/login').send({
      email: student.email,
      password: 'Password123!',
    });
    studentToken = sLogin.body.data.accessToken;
  });

  afterAll(async () => {
    if (equipmentId) {
      await Equipment.findByIdAndDelete(equipmentId);
    }
    await User.deleteMany({
      email: { $regex: /^(eq_admin_|scan_student_)/ },
    });
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });

  describe('1. Equipment Creation & QR Generation', () => {
    it('should forbid student from creating equipment (403 Forbidden)', async () => {
      const res = await request(app)
        .post('/api/v1/equipment')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          name: 'Epson Projector',
          type: 'Projector',
          serialNo: testSerial,
          building: 'Main Academic Block',
          floor: 'Ground Floor',
          room: 'Seminar Hall 1',
        });

      expect(res.statusCode).toBe(403);
    });

    it('should allow Admin to create equipment and automatically generate QR code', async () => {
      const res = await request(app)
        .post('/api/v1/equipment')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Dell OptiPlex 7090 Desktop',
          type: 'Desktop PC',
          serialNo: testSerial,
          building: 'Computer Science Block',
          floor: '2nd Floor',
          room: 'Lab 201',
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.equipment).toHaveProperty('_id');
      expect(res.body.data.equipment.serialNo).toBe(testSerial);
      expect(res.body.data.equipment.qrCodeUrl).toMatch(/^data:image\/png;base64,/);
      expect(res.body.data.qrTargetUrl).toContain('student/new-complaint');

      equipmentId = res.body.data.equipment._id;
    });

    it('should reject duplicate serial number (409 Conflict)', async () => {
      const res = await request(app)
        .post('/api/v1/equipment')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Another Desktop',
          type: 'Desktop PC',
          serialNo: testSerial,
          building: 'Computer Science Block',
          floor: '2nd Floor',
          room: 'Lab 201',
        });

      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
    });
  });

  describe('2. Querying & QR Download', () => {
    it('should allow authenticated users to list equipment', async () => {
      const res = await request(app)
        .get('/api/v1/equipment')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data.equipment)).toBe(true);
      expect(res.body.data.equipment.some((e) => e.serialNo === testSerial)).toBe(true);
    });

    it('should lookup equipment by serial number (for scanner pre-fill)', async () => {
      const res = await request(app)
        .get(`/api/v1/equipment/by-serial/${testSerial}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.equipment._id).toBe(equipmentId);
      expect(res.body.data.equipment.location.room).toBe('Lab 201');
    });

    it('should download printable PNG QR code image', async () => {
      const res = await request(app)
        .get(`/api/v1/equipment/${equipmentId}/qr`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toBe('image/png');
      expect(res.headers['content-disposition']).toMatch(/attachment; filename=/);
      expect(Buffer.isBuffer(res.body)).toBe(true);
    });
  });

  describe('3. Update & Deletion', () => {
    it('should allow Admin to update equipment and refresh QR code', async () => {
      const res = await request(app)
        .put(`/api/v1/equipment/${equipmentId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Dell OptiPlex 7090 (Upgraded 32GB RAM)',
          room: 'Lab 202',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.equipment.name).toContain('Upgraded');
      expect(res.body.data.equipment.location.room).toBe('Lab 202');
    });

    it('should allow Admin to delete equipment', async () => {
      const res = await request(app)
        .delete(`/api/v1/equipment/${equipmentId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      equipmentId = null; // Marked deleted
    });
  });
});

