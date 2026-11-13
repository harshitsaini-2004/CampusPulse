const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../server');
const { User } = require('../models');
const { connectDB } = require('../config/db');
const { generateTokens } = require('../services/token.service');

describe('Indian mobile number validation', () => {
  let admin;
  let adminToken;
  const createdIds = [];

  beforeAll(async () => {
    await connectDB();
    admin = await User.create({
      name: 'Phone Validation Admin',
      email: `phone-validation-admin-${Date.now()}@campuspulse.edu`,
      passwordHash: 'Password123!',
      role: 'admin',
    });
    adminToken = generateTokens(admin).accessToken;
  });

  afterAll(async () => {
    await User.deleteMany({
      _id: { $in: [admin._id, ...createdIds] },
    });
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });

  it.each([
    '987654321',
    '98765432101',
    '98765abc10',
    '98765@3210',
    '1234567890',
  ])('rejects invalid registration mobile number %s', async (phone) => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Invalid Phone Student',
        email: `invalid-phone-${Date.now()}-${Math.random()}@campuspulse.edu`,
        password: 'Password123!',
        phone,
      });

    expect(response.statusCode).toBe(400);
  });

  it.each(['9876543210', '6123456789'])(
    'accepts valid registration mobile number %s',
    async (phone) => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Valid Phone Student',
          email: `valid-phone-${Date.now()}-${Math.random()}@campuspulse.edu`,
          password: 'Password123!',
          phone,
        });

      expect(response.statusCode).toBe(201);
      createdIds.push(response.body.data.user.id);
      expect(response.body.data.user.phone).toBe(phone);
    }
  );

  it('requires a mobile number during registration', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Missing Phone Student',
        email: `missing-phone-${Date.now()}@campuspulse.edu`,
        password: 'Password123!',
      });

    expect(response.statusCode).toBe(400);
  });

  it('rejects invalid phone numbers in staff creation and profile updates', async () => {
    const staffResponse = await request(app)
      .post('/api/v1/users/create-staff')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Invalid Phone Staff',
        email: `invalid-phone-staff-${Date.now()}@campuspulse.edu`,
        password: 'Password123!',
        role: 'staff',
        phone: '5123456789',
      });

    expect(staffResponse.statusCode).toBe(400);

    const profileResponse = await request(app)
      .put('/api/v1/auth/update-profile')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ phone: '98765abc10' });

    expect(profileResponse.statusCode).toBe(400);
  });
});
