const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProduction = NODE_ENV === 'production';
const DEV_JWT_ACCESS_SECRET = 'dev-only-insecure-access-secret-change-me';
const DEV_JWT_REFRESH_SECRET = 'dev-only-insecure-refresh-secret-change-me';
const DEV_MAIN_ADMIN_PASSWORD = 'AdminPassword123!';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const developmentCorsDefaults = [...new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  CLIENT_URL,
])];
const configuredCorsOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const isKnownInsecureValue = (value) => {
  const normalized = String(value || '').trim().toLowerCase();
  return [
    'campuspulse_jwt_access_super_secret_key_2026',
    'campuspulse_jwt_refresh_super_secret_key_2026',
    DEV_JWT_ACCESS_SECRET,
    DEV_JWT_REFRESH_SECRET,
    'change-me-run-openssl-rand-hex-32',
    'adminpassword123!',
    'mongodb://127.0.0.1:27017/campuspulse',
    'mongodb://localhost:27017/campuspulse',
    'http://localhost:5173',
  ].includes(normalized) || /^(change-me|replace-me|your-|placeholder)/i.test(normalized);
};

const validateProductionEnv = (values) => {
  if (values.NODE_ENV !== 'production') return;

  const requiredValues = [
    ['JWT_ACCESS_SECRET', values.JWT_ACCESS_SECRET],
    ['JWT_REFRESH_SECRET', values.JWT_REFRESH_SECRET],
    ['MONGODB_URI', values.MONGODB_URI],
    ['CLIENT_URL', values.CLIENT_URL],
    ['MAIN_ADMIN_PASSWORD', values.MAIN_ADMIN_PASSWORD],
  ];
  const errors = [];

  requiredValues.forEach(([name, value]) => {
    if (!value) {
      errors.push(`${name} is missing`);
    } else if (value.length < 32) {
      errors.push(`${name} must be at least 32 characters`);
    } else if (isKnownInsecureValue(value)) {
      errors.push(`${name} uses a known default or placeholder`);
    }
  });

  if (
    values.JWT_ACCESS_SECRET &&
    values.JWT_ACCESS_SECRET === values.JWT_REFRESH_SECRET
  ) {
    errors.push('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different');
  }

  if (errors.length > 0) {
    throw new Error(
      `[Config] Production startup refused: ${errors.join('; ')}.`
    );
  }
};

const getConfiguredValue = (name, developmentDefault) => {
  const configuredValue = process.env[name];
  if (configuredValue) return configuredValue;
  if (!isProduction) {
    console.warn(`[Config] WARNING: ${name} is not set; using a development-only default.`);
  }
  return isProduction ? '' : developmentDefault;
};

const env = {
  NODE_ENV,
  PORT: parseInt(process.env.PORT, 10) || 5001,
  CLIENT_URL,
  CORS_ORIGINS: configuredCorsOrigins.length > 0
    ? configuredCorsOrigins
    : (NODE_ENV === 'development' ? developmentCorsDefaults : []),
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campuspulse',
  MAIN_ADMIN_EMAIL: (process.env.MAIN_ADMIN_EMAIL || 'admin@campuspulse.edu').trim().toLowerCase(),
  MAIN_ADMIN_PASSWORD: getConfiguredValue('MAIN_ADMIN_PASSWORD', DEV_MAIN_ADMIN_PASSWORD),
  CLOUDINARY_URL: process.env.CLOUDINARY_URL || '',
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',
  
  JWT_ACCESS_SECRET: getConfiguredValue('JWT_ACCESS_SECRET', DEV_JWT_ACCESS_SECRET),
  JWT_ACCESS_EXPIRY: process.env.JWT_ACCESS_EXPIRY || '15m',
  JWT_REFRESH_SECRET: getConfiguredValue('JWT_REFRESH_SECRET', DEV_JWT_REFRESH_SECRET),
  JWT_REFRESH_EXPIRY: process.env.JWT_REFRESH_EXPIRY || '7d',
  
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE, 10) || 5 * 1024 * 1024,
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  RATE_LIMIT_MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 300,
  SLA_ESCALATION_INTERVAL_HOURS: parseInt(process.env.SLA_ESCALATION_INTERVAL_HOURS, 10) || 1,
  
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

validateProductionEnv(env);

module.exports = env;
module.exports.validateProductionEnv = validateProductionEnv;
