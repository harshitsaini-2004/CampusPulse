const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../server');
const { User, Complaint, Booking, Notification, Resource } = require('../models');
const { connectDB } = require('../config/db');
const { generateTokens } = require('../services/token.service');

describe('Main Admin user deletion', () => {
  let mainAdmin;
  let createdMainAdmin = false;
  let mainAdminToken;
  const users = {};
  const actorUsers = {};
  const tokens = {};
  let complaintId;
  let bookingId;
  let resourceId;

  const createUser = async (role, suffix, collection = users) => {
    const user = await User.create({
      name: `${role} deletion test user`,
      email: `user-delete-${suffix}-${Date.now()}@campuspulse.edu`,
      passwordHash: 'Password123!',
      role,
    });
    collection[role] = user;
    tokens[role] = generateTokens(user).accessToken;
    return user;
  };

  beforeAll(async () => {
    await connectDB();
    mainAdmin = await User.findOne({ email: 'admin@campuspulse.edu' });
    if (!mainAdmin) {
      mainAdmin = await User.create({
        name: 'Protected Main Admin',
        email: 'admin@campuspulse.edu',
        passwordHash: 'Password123!',
        role: 'admin',
      });
      createdMainAdmin = true;
    }
    mainAdminToken = generateTokens(mainAdmin).accessToken;

    await createUser('student', 'student');
    await createUser('staff', 'staff');
    await createUser('subadmin', 'subadmin');
    await createUser('admin', 'admin');
    await createUser('staff', 'actor-staff', actorUsers);
    await createUser('student', 'actor-student', actorUsers);
    await createUser('subadmin', 'actor-subadmin', actorUsers);

    const resource = await Resource.create({
      name: 'Deletion Test Room',
      type: 'Other',
      location: { building: 'Test Block', floor: '1', room: '101' },
      capacity: 1,
    });
    resourceId = resource._id;

    const complaint = await Complaint.create({
      title: 'Complaint retained after user deletion',
      description: 'Historical record',
      category: 'Other',
      location: { building: 'Test Block', floor: '1', room: '101' },
      createdBy: users.student._id,
      slaDueAt: new Date(Date.now() + 86400000),
    });
    complaintId = complaint._id;

    const booking = await Booking.create({
      resource: resourceId,
      user: users.student._id,
      date: new Date(),
      startTime: '10:00',
      endTime: '11:00',
      purpose: 'Historical booking',
    });
    bookingId = booking._id;

    await Notification.create({
      user: users.student._id,
      message: 'Deletion test notification',
    });
  });

  afterAll(async () => {
    await Complaint.deleteMany({ _id: complaintId });
    await Booking.deleteMany({ _id: bookingId });
    await Notification.deleteMany({ user: { $in: Object.values(users).map((u) => u._id) } });
    await Resource.deleteMany({ _id: resourceId });
    await User.deleteMany({
      _id: [...Object.values(users), ...Object.values(actorUsers)].map((u) => u._id),
    });
    if (createdMainAdmin) await User.deleteOne({ _id: mainAdmin._id });
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });

  it('allows the Main Admin to delete a student and retain campus history', async () => {
    const response = await request(app)
      .delete(`/api/v1/users/${users.student._id}`)
      .set('Authorization', `Bearer ${mainAdminToken}`);

    expect(response.statusCode).toBe(200);
    expect(await User.findById(users.student._id)).toBeNull();
    expect(await Complaint.findById(complaintId)).not.toBeNull();
    expect(await Booking.findById(bookingId)).not.toBeNull();
    expect(await Notification.findOne({ user: users.student._id })).toBeNull();
  });

  it('allows the Main Admin to delete staff', async () => {
    const response = await request(app)
      .delete(`/api/v1/users/${users.staff._id}`)
      .set('Authorization', `Bearer ${mainAdminToken}`);

    expect(response.statusCode).toBe(200);
    expect(await User.findById(users.staff._id)).toBeNull();
  });

  it.each(['staff', 'subadmin', 'student'])(
    'returns 403 when a %s attempts deletion',
    async (role) => {
      const response = await request(app)
        .delete(`/api/v1/users/${users.admin._id}`)
        .set('Authorization', `Bearer ${generateTokens(actorUsers[role]).accessToken}`);

      expect(response.statusCode).toBe(403);
    }
  );

  it('prevents the Main Admin from deleting their own account', async () => {
    const response = await request(app)
      .delete(`/api/v1/users/${mainAdmin._id}`)
      .set('Authorization', `Bearer ${mainAdminToken}`);

    expect(response.statusCode).toBe(403);
    expect(response.body.message).toMatch(/own account/i);
  });

  it('keeps the protected Main Admin account undeletable', async () => {
    const response = await request(app)
      .delete(`/api/v1/users/${mainAdmin._id}`)
      .set('Authorization', `Bearer ${mainAdminToken}`);

    expect(response.statusCode).toBe(403);
    expect(response.body.message).toMatch(/own account|protected/i);
  });

  it('rejects invalid user IDs', async () => {
    const response = await request(app)
      .delete('/api/v1/users/not-an-object-id')
      .set('Authorization', `Bearer ${mainAdminToken}`);

    expect(response.statusCode).toBe(400);
  });
});
