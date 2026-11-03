const express = require('express');
const { getDBStatus } = require('../config/db');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const env = require('../config/env');

const router = express.Router();

/**
 * @route   GET /api/v1/health
 * @desc    System health check & MongoDB connection status
 * @access  Public
 */
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const dbStatus = getDBStatus();
    const memory = process.memoryUsage();

    const healthData = {
      status: dbStatus.isConnected ? 'healthy' : 'degraded',
      service: 'CampusPulse API',
      version: '1.0.0',
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
      uptime: `${Math.floor(process.uptime())} seconds`,
      database: dbStatus,
      system: {
        nodeVersion: process.version,
        platform: process.platform,
        memoryUsageMB: {
          rss: Math.round(memory.rss / (1024 * 1024)),
          heapUsed: Math.round(memory.heapUsed / (1024 * 1024)),
          heapTotal: Math.round(memory.heapTotal / (1024 * 1024)),
        },
      },
      collectionsReady: [
        'User',
        'Complaint',
        'Equipment',
        'Resource',
        'Booking',
        'Notification',
        'SLAConfig',
      ],
    };

    const statusCode = dbStatus.isConnected ? 200 : 503;
    const message = dbStatus.isConnected
      ? 'CampusPulse server is fully operational and connected to MongoDB'
      : 'CampusPulse server running; MongoDB is not connected yet';

    return ApiResponse.success(res, message, healthData, statusCode);
  })
);

module.exports = router;

