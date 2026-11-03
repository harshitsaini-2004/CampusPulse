const express = require('express');
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const complaintRoutes = require('./complaint.routes');
const ApiResponse = require('../utils/apiResponse');

const router = express.Router();

// Mount active routes
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/complaints', complaintRoutes);

// Phase roadmap status endpoint
router.get('/', (req, res) => {
  return ApiResponse.success(res, 'Welcome to CampusPulse REST API v1', {
    version: '1.0.0',
    phase: 'Phase 3: Complaint Module, Uploads & Timeline Active',
    endpoints: {
      health: '/api/v1/health',
      auth: '/api/v1/auth (Register, Login, Refresh, Password Reset)',
      users: '/api/v1/users (RBAC Management)',
      complaints: {
        create: 'POST /api/v1/complaints (with photo upload max 5MB)',
        list: 'GET /api/v1/complaints (search, filter, pagination)',
        myComplaints: 'GET /api/v1/complaints/my-complaints',
        assignedToMe: 'GET /api/v1/complaints/assigned-to-me (Staff)',
        detail: 'GET /api/v1/complaints/:id',
        assign: 'PUT /api/v1/complaints/:id/assign (Admin)',
        updateStatus: 'PUT /api/v1/complaints/:id/status (Staff/Admin)',
        remark: 'POST /api/v1/complaints/:id/remark',
        rate: 'POST /api/v1/complaints/:id/rate (Student 1-5 stars)',
      },
      equipment: '/api/v1/equipment (Phase 4)',
      resources: '/api/v1/resources (Phase 6)',
      bookings: '/api/v1/bookings (Phase 6)',
      notifications: '/api/v1/notifications (Phase 7)',
      analytics: '/api/v1/analytics (Phase 8)',
    },
  });
});

module.exports = router;
