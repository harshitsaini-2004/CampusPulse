const express = require('express');
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const ApiResponse = require('../utils/apiResponse');

const router = express.Router();

// Mount active routes
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);

// Phase roadmap status endpoint
router.get('/', (req, res) => {
  return ApiResponse.success(res, 'Welcome to CampusPulse REST API v1', {
    version: '1.0.0',
    phase: 'Phase 2: Authentication & RBAC Active',
    endpoints: {
      health: '/api/v1/health',
      auth: {
        register: 'POST /api/v1/auth/register',
        login: 'POST /api/v1/auth/login',
        logout: 'POST /api/v1/auth/logout',
        refreshToken: 'POST /api/v1/auth/refresh-token',
        me: 'GET /api/v1/auth/me',
        forgotPassword: 'POST /api/v1/auth/forgot-password',
        resetPassword: 'POST /api/v1/auth/reset-password/:token',
        updateProfile: 'PUT /api/v1/auth/update-profile',
        updatePassword: 'PUT /api/v1/auth/update-password',
      },
      users: {
        list: 'GET /api/v1/users (Admin)',
        createStaff: 'POST /api/v1/users/create-staff (Admin)',
        getUser: 'GET /api/v1/users/:id',
        changeRole: 'PUT /api/v1/users/:id/role (Admin)',
        toggleStatus: 'PUT /api/v1/users/:id/status (Admin)',
      },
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
