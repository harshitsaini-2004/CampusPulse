const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT, 10) || 5001,
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campuspulse',
  
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || 'campuspulse_jwt_access_super_secret_key_2026',
  JWT_ACCESS_EXPIRY: process.env.JWT_ACCESS_EXPIRY || '15m',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'campuspulse_jwt_refresh_super_secret_key_2026',
  JWT_REFRESH_EXPIRY: process.env.JWT_REFRESH_EXPIRY || '7d',
  
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE, 10) || 5 * 1024 * 1024,
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  RATE_LIMIT_MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  
  SMTP: {
    HOST: process.env.SMTP_HOST || 'smtp.ethereal.email',
    PORT: parseInt(process.env.SMTP_PORT, 10) || 587,
    USER: process.env.SMTP_USER || '',
    PASS: process.env.SMTP_PASS || '',
    FROM: process.env.SMTP_FROM || '"CampusPulse Admin" <no-reply@campuspulse.edu>',
  },
  
  SLA_HOURS: {
    Critical: parseInt(process.env.SLA_CRITICAL_HOURS, 10) || 24, // 1 day
    High: parseInt(process.env.SLA_HIGH_HOURS, 10) || 48,         // 2 days
    Medium: parseInt(process.env.SLA_MEDIUM_HOURS, 10) || 72,     // 3 days
    Low: parseInt(process.env.SLA_LOW_HOURS, 10) || 120,          // 5 days
  },
};

module.exports = env;

