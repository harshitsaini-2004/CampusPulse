const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');
const cookieParser = require('cookie-parser');

const env = require('./config/env');
const { connectDB, getDBStatus } = require('./config/db');
const { initDefaultSLAs } = require('./models');
const { apiLimiter } = require('./middleware/rateLimiter');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const apiRoutes = require('./routes');

const app = express();
const server = http.createServer(app);

// 1. Security & Protection Middlewares
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);
      const allowedOrigins = [env.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'];
      if (allowedOrigins.includes(origin) || env.NODE_ENV === 'development') {
        return callback(null, true);
      }
      return callback(new Error('CORS policy: Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

// Prevent NoSQL query injection
app.use(mongoSanitize());

// 2. Request Parsing & Cookies
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
app.use(cookieParser());

// 3. HTTP Request Logging (morgan)
if (env.NODE_ENV !== 'test') {
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// 4. Rate Limiting on API routes
app.use('/api', apiLimiter);

// 5. Static files for uploads (Multer files in Phase 3)
const uploadsPath = path.join(__dirname, 'uploads');
app.use('/uploads', express.static(uploadsPath));

// 6. Mount API routes
app.use('/api/v1', apiRoutes);

// Root landing message
app.get('/', (req, res) => {
  res.json({
    name: 'CampusPulse API Server',
    description: 'Smart Campus Issue and Resource Tracker',
    status: 'online',
    version: '1.0.0',
    documentation: '/api/v1',
    healthCheck: '/api/v1/health',
  });
});

// 7. Error Handling Middlewares
app.use(notFound);
app.use(errorHandler);

// Function to start server with DB connection
const startServer = async () => {
  try {
    // Attempt DB connection
    await connectDB();
    // Initialize default SLAs if DB is up
    await initDefaultSLAs().catch((err) =>
      console.warn('[Setup] Default SLA init skipped:', err.message)
    );
  } catch (err) {
    console.warn('[Database] Initial connection attempt failed. Running in degraded state.');
  }

  const PORT = env.PORT;
  server.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(`  🚀 CampusPulse Server running on port ${PORT}`);
    console.log(`  🌐 Environment: ${env.NODE_ENV}`);
    console.log(`  🏥 Health Check: http://localhost:${PORT}/api/v1/health`);
    console.log(`===============================================`);
  });

  return server;
};

// Graceful shutdown
const shutdown = async () => {
  console.log('\n[Server] Gracefully shutting down...');
  server.close(() => {
    console.log('[Server] HTTP server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// If file executed directly (node server.js), start listening
if (require.main === module) {
  startServer();
}

module.exports = { app, server, startServer };

