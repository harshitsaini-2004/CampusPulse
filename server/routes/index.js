const express = require('express');
const healthRoutes = require('./health.routes');
const ApiResponse = require('../utils/apiResponse');

const router = express.Router();

// Mount active routes
router.use('/health', healthRoutes);

// Phase roadmap status endpoint
router.get('/', (req, res) => {
  return ApiResponse.success(res, 'Welcome to CampusPulse REST API v1', {
    version: '1.0.0',
    phase: 'Phase 1: Setup and Database Connection',
    endpoints: {
      health: '/api/v1/health',
      auth: '/api/v1/auth (Phase 2)',
      users: '/api/v1/users (Phase 2)',
      complaints: '/api/v1/complaints (Phase 3)',
      equipment: '/api/v1/equipment (Phase 4)',
      resources: '/api/v1/resources (Phase 6)',
      bookings: '/api/v1/bookings (Phase 6)',
      notifications: '/api/v1/notifications (Phase 7)',
      analytics: '/api/v1/analytics (Phase 8)',
    },
  });
});

module.exports = router;
