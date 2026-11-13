const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../server');
const { User, Notification } = require('../models');
const { connectDB } = require('../config/db');

describe('Notifications API', () => {
  let user;
  let otherUser;
  let token;
  let otherToken;
  let notification;

  beforeAll(async () => {
    await connectDB();
    user = await User.create({
      name: 'Notification User',
      email: `notification_${Date.now()}@campuspulse.edu`,
      passwordHash: 'Password123!',
      role: 'student',
    });
    otherUser = await User.create({
      name: 'Other Notification User',
      email: `notification_other_${Date.now()}@campuspulse.edu`,
      passwordHash: 'Password123!',
      role: 'student',
    });
    const [login, otherLogin] = await Promise.all([
      request(app).post('/api/v1/auth/login').send({
        email: user.email,
        password: 'Password123!',
      }),
      request(app).post('/api/v1/auth/login').send({
        email: otherUser.email,
        password: 'Password123!',
      }),
    ]);
    token = login.body.data.accessToken;
    otherToken = otherLogin.body.data.accessToken;
    notification = await Notification.create({
      user: user._id,
      message: 'Test notification',
      type: 'system',
      link: '/notifications',
    });
  });

  afterAll(async () => {
    await Notification.deleteMany({ user: { $in: [user?._id, otherUser?._id] } });
    await User.deleteMany({ _id: { $in: [user?._id, otherUser?._id] } });
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });

  it('rejects unauthenticated notification listing', async () => {
    const res = await request(app).get('/api/v1/notifications');
    expect(res.statusCode).toBe(401);
  });

  it('returns the authenticated user notifications and unread count', async () => {
    const list = await request(app)
      .get('/api/v1/notifications?unread=true&page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);
    expect(list.statusCode).toBe(200);
    expect(list.body.data.notifications).toHaveLength(1);

    const count = await request(app)
      .get('/api/v1/notifications/unread-count')
      .set('Authorization', `Bearer ${token}`);
    expect(count.statusCode).toBe(200);
    expect(count.body.data.count).toBe(1);
  });

  it('rejects invalid pagination input', async () => {
    const res = await request(app)
      .get('/api/v1/notifications?page=0')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(400);
  });

  it('forbids another user from marking a notification as read', async () => {
    const res = await request(app)
      .put(`/api/v1/notifications/${notification._id}/read`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(res.statusCode).toBe(403);
  });

  it('marks one and all notifications as read, then deletes one', async () => {
    const read = await request(app)
      .put(`/api/v1/notifications/${notification._id}/read`)
      .set('Authorization', `Bearer ${token}`);
    expect(read.statusCode).toBe(200);

    const all = await request(app)
      .put('/api/v1/notifications/read-all')
      .set('Authorization', `Bearer ${token}`);
    expect(all.statusCode).toBe(200);

    const deleted = await request(app)
      .delete(`/api/v1/notifications/${notification._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleted.statusCode).toBe(200);
  });
});
