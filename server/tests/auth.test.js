const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../server');
const { User } = require('../models');
const { connectDB } = require('../config/db');

describe('CampusPulse Phase 2 - Auth & RBAC Integration Tests', () => {
  let studentToken;
  let adminToken;
  let refreshTokenCookie;

  const testStudent = {
    name: 'Rahul Sharma',
    email: `student_${Date.now()}@campuspulse.edu`,
    password: 'Password123!',
    department: 'Computer Science',
    phone: '9876543210',
  };

  const testAdmin = {
    name: 'Campus Admin',
    email: `admin_${Date.now()}@campuspulse.edu`,
    password: 'AdminPassword123!',
    role: 'admin',
    department: 'Administration',
  };
  const testStaff = {
    name: 'Campus Staff',
    email: `staff_${Date.now()}@campuspulse.edu`,
    password: 'StaffPassword123!',
    role: 'staff',
    department: 'Maintenance',
  };
  const createdStaffEmail = `created_staff_${Date.now()}@campuspulse.edu`;

  beforeAll(async () => {
    await connectDB();
    // Clean up test users if existing
    await User.deleteMany({
      email: { $in: [testStudent.email, testAdmin.email, testStaff.email] },
    });

    await User.create([
      {
        name: testAdmin.name,
        email: testAdmin.email,
        passwordHash: testAdmin.password,
        role: 'admin',
        department: testAdmin.department,
      },
      {
        name: testStaff.name,
        email: testStaff.email,
        passwordHash: testStaff.password,
        role: testStaff.role,
        department: testStaff.department,
      },
    ]);
  });

  afterAll(async () => {
    await User.deleteMany({
      email: {
        $in: [
          testStudent.email,
          testAdmin.email,
          testStaff.email,
          createdStaffEmail,
        ],
      },
    });
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });

  describe('1. Registration Flow', () => {
    it('rejects registration with the reserved Main Admin email', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Imposter',
          email: 'admin@campuspulse.edu',
          password: 'Password123!',
        });

      expect(res.statusCode).toBe(409);
      expect(res.body.message).toMatch(/reserved/i);
    });

    it('should register a new student and return access token + httpOnly cookie', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(testStudent);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toHaveProperty('id');
      expect(res.body.data.user.role).toBe('student');
      expect(res.body.data).toHaveProperty('accessToken');
      expect(res.headers['set-cookie']).toBeDefined();

      studentToken = res.body.data.accessToken;
      refreshTokenCookie = res.headers['set-cookie'];
    });

    it('stores the student password as a bcrypt hash and compares it correctly', async () => {
      const student = await User.findOne({ email: testStudent.email }).select('+passwordHash');

      expect(student.passwordHash).not.toBe(testStudent.password);
      expect(student.passwordHash).toMatch(/^\$2[aby]\$/);
      await expect(student.comparePassword(testStudent.password)).resolves.toBe(true);
      await expect(student.comparePassword('WrongPassword!')).resolves.toBe(false);
    });

    it('should reject registration with duplicate email (409 Conflict)', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(testStudent);

      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/already exists/i);
    });

    it('should reject registration with invalid input (400 Bad Request)', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'A',
          email: 'not-an-email',
          password: '123', // less than 6 chars
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors).toBeDefined();
    });
  });

  describe('2. Login & Authentication Flow', () => {
    it('should reject login with wrong password (401)', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: testStudent.email,
        password: 'WrongPassword!',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject login for an email that does not exist (401)', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: `missing_${Date.now()}@campuspulse.edu`,
        password: 'Password123!',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.message).toMatch(/invalid email or password/i);
    });

    it('should login student successfully with normalized email and valid credentials', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: ` ${testStudent.email.toUpperCase()} `,
        password: testStudent.password,
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('accessToken');
      studentToken = res.body.data.accessToken;
      if (res.headers['set-cookie']) {
        refreshTokenCookie = res.headers['set-cookie'];
      }
    });

    it('should login admin successfully and capture admin token', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: testAdmin.email,
        password: testAdmin.password,
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.role).toBe('admin');
      adminToken = res.body.data.accessToken;
    });

    it('should login staff successfully with valid credentials', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: testStaff.email,
        password: testStaff.password,
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.user.role).toBe('staff');
    });

    it('keeps registered and provisioned users login-capable after reconnecting to MongoDB', async () => {
      await mongoose.disconnect();
      await connectDB();

      const credentials = [
        { email: testStudent.email, password: testStudent.password, role: 'student' },
        { email: testAdmin.email, password: testAdmin.password, role: 'admin' },
        { email: testStaff.email, password: testStaff.password, role: 'staff' },
      ];

      for (const credential of credentials) {
        const res = await request(app).post('/api/v1/auth/login').send(credential);
        expect(res.statusCode).toBe(200);
        expect(res.body.data.user.role).toBe(credential.role);
        if (credential.role === 'student') {
          refreshTokenCookie = res.headers['set-cookie'];
        }
      }
    });
  });

  describe('3. Protected Route & Self Profile', () => {
    it('should reject GET /api/v1/auth/me without token (401)', async () => {
      const res = await request(app).get('/api/v1/auth/me');
      expect(res.statusCode).toBe(401);
    });

    it('should allow GET /api/v1/auth/me with valid Bearer token', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe(testStudent.email);
    });
  });

  describe('4. RBAC (Role-Based Access Control) Enforcement', () => {
    it('should forbid Student from accessing Admin users list (403 Forbidden)', async () => {
      const res = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Access denied/i);
    });

    it('should allow Admin to access users list (200 OK)', async () => {
      const res = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data.users)).toBe(true);
    });

    it('should allow Admin to create a Staff account', async () => {
      const res = await request(app)
        .post('/api/v1/users/create-staff')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Priya Verma',
          email: createdStaffEmail,
          password: 'StaffPassword123!',
          role: 'staff',
          department: 'Electrical Maintenance',
          phone: '9123456780',
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.role).toBe('staff');
    });
  });

  describe('5. Refresh Token & Logout', () => {
    it('should rotate access token via refresh token cookie', async () => {
      const oldRefreshTokenCookie = refreshTokenCookie;
      const res = await request(app)
        .post('/api/v1/auth/refresh-token')
        .set('Cookie', refreshTokenCookie);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('accessToken');
      refreshTokenCookie = res.headers['set-cookie'];

      const reused = await request(app)
        .post('/api/v1/auth/refresh-token')
        .set('Cookie', oldRefreshTokenCookie);
      expect(reused.statusCode).toBe(401);
    });

    it('should logout cleanly and clear refresh cookie', async () => {
      const res = await request(app)
        .post('/api/v1/auth/logout')
        .set('Cookie', refreshTokenCookie);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('rejects refresh after logout', async () => {
      const res = await request(app)
        .post('/api/v1/auth/refresh-token')
        .set('Cookie', refreshTokenCookie);

      expect(res.statusCode).toBe(401);
    });
  });
});
