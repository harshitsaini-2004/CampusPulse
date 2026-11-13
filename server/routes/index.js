const express = require('express');
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const complaintRoutes = require('./complaint.routes');
const equipmentRoutes = require('./equipment.routes');
const slaRoutes = require('./sla.routes');
const notificationRoutes = require('./notification.routes');
const ApiResponse = require('../utils/apiResponse');

const router = express.Router();

// Mount active routes
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/complaints', complaintRoutes);
router.use('/equipment', equipmentRoutes);
router.use('/sla', slaRoutes);
router.use('/notifications', notificationRoutes);

// Phase roadmap status endpoint
router.get('/', (req, res) => {
  return ApiResponse.success(res, 'Welcome to CampusPulse REST API v1', {
    version: '1.0.0',
    phase: 'Phase 4: Equipment & QR Flow Active',
    endpoints: {
      health: '/api/v1/health',
      auth: '/api/v1/auth (Register, Login, Refresh, Password Reset)',
      users: '/api/v1/users (RBAC User Management)',
      complaints: '/api/v1/complaints (Create, Photo Upload, Lifecycle, Timeline, Rating)',
      equipment: {
        create: 'POST /api/v1/equipment (Admin + QR Generation)',
        list: 'GET /api/v1/equipment (Search, filter, pagination)',
        detail: 'GET /api/v1/equipment/:id',
        bySerial: 'GET /api/v1/equipment/by-serial/:serialNo',
        downloadQR: 'GET /api/v1/equipment/:id/qr (Download PNG)',
        update: 'PUT /api/v1/equipment/:id (Admin)',
        delete: 'DELETE /api/v1/equipment/:id (Admin)',
      },
      sla: {
        config: 'GET /api/v1/sla/config (view all SLA thresholds)',
        update: 'PUT /api/v1/sla/config/:priority (Admin – update hours)',
        stats: 'GET /api/v1/sla/stats (Admin/Subadmin – SLA metrics)',
        status: 'GET /api/v1/sla/status (Admin/Subadmin – cron status)',
        runNow: 'POST /api/v1/sla/run-now (Admin – trigger escalation manually)',
      },
      notifications: {
        base: '/api/v1/notifications',
        list: 'GET /api/v1/notifications',
        unreadCount: 'GET /api/v1/notifications/unread-count',
        markRead: 'PUT /api/v1/notifications/:id/read',
        markAllRead: 'PUT /api/v1/notifications/read-all',
        delete: 'DELETE /api/v1/notifications/:id',
      },
      resources: '/api/v1/resources (Phase 6)',
      bookings: '/api/v1/bookings (Phase 6)',
      analytics: '/api/v1/analytics (Phase 8)',
    },
  });
});

module.exports = router;
