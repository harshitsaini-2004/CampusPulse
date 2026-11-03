const request = require('supertest');
const { app } = require('../server');
const mongoose = require('mongoose');

describe('CampusPulse Phase 1 - Server & Health API Tests', () => {
  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });

  describe('GET /', () => {
    it('should return server metadata and status online', async () => {
      const res = await request(app).get('/');
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('status', 'online');
      expect(res.body).toHaveProperty('name', 'CampusPulse API Server');
    });
  });

  describe('GET /api/v1', () => {
    it('should return welcome message with active endpoints roadmap', async () => {
      const res = await request(app).get('/api/v1');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('phase');
      expect(res.body.data.endpoints).toHaveProperty('health');
    });
  });

  describe('GET /api/v1/health', () => {
    it('should respond with health report structure', async () => {
      const res = await request(app).get('/api/v1/health');
      // Health returns 200 if connected or 503 if DB is not yet running
      expect([200, 503]).toContain(res.statusCode);
      expect(res.body).toHaveProperty('success');
      expect(res.body.data).toHaveProperty('service', 'CampusPulse API');
      expect(res.body.data).toHaveProperty('database');
      expect(res.body.data.collectionsReady).toEqual(
        expect.arrayContaining([
          'User',
          'Complaint',
          'Equipment',
          'Resource',
          'Booking',
          'Notification',
          'SLAConfig',
        ])
      );
    });
  });

  describe('404 Route Handling', () => {
    it('should return standard 404 response for unknown routes', async () => {
      const res = await request(app).get('/api/v1/non-existent-route');
      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/not found/i);
    });
  });
});

