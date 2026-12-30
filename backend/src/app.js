/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Express Application Configuration
 */

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const logger = require('./config/logger');
const requestIdMiddleware = require('./middleware/requestId');
const errorHandler = require('./middleware/errorHandler');
const { NotFoundError, ForbiddenError } = require('./utils/errors');
const apiV1Router = require('./routes');

const app = express();

// Trust first reverse-proxy hop when deployed behind nginx/IIS (accurate rate-limit IP & audit IP)
if (process.env.TRUST_PROXY === 'true' || process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// 1. Security Headers (Helmet)
app.use(helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
  crossOriginEmbedderPolicy: false
}));

// 2. Cross-Origin Resource Sharing (CORS)
// Security Rule: NEVER allow wildcard '*' origin when credentials: true.
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:3000')
  .split(',')
  .map((o) => o.trim())
  .filter((o) => o && o !== '*');

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (curl, server-to-server) or explicitly allow-listed origins
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new ForbiddenError(`Origin ${origin} not permitted by CORS policy.`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID', 'X-Idempotency-Key']
}));

// 3. Request Correlation Tracking
app.use(requestIdMiddleware);

// 4. HTTP Access Logging (Morgan + Winston)
morgan.token('request-id', (req) => req.id || '-');
const morganFormat = ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" [ReqId: :request-id] - :response-time ms';

app.use(morgan(morganFormat, {
  stream: {
    write: (message) => logger.http(message.trim())
  },
  skip: (req) => req.url === '/api/v1/health' && process.env.NODE_ENV === 'production'
}));

// 5. Body Parsing Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// 6. Global API Rate Limiter
const globalRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: parseInt(process.env.RATE_LIMIT_GLOBAL || '120', 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests received. Please retry after some time.'
    }
  }
});
app.use('/api/', globalRateLimiter);

// 7. Root API Info
app.get('/', (req, res) => {
  res.json({
    success: true,
    statusCode: 200,
    message: 'Welcome to Student Module API — AI-Powered Student Management System',
    data: {
      version: '1.0.0',
      apiBase: '/api/v1',
      healthCheck: '/api/v1/health',
      docs: '/api/v1/docs'
    },
    meta: {
      requestId: req.id,
      timestamp: new Date().toISOString()
    }
  });
});

// 8. Mount API v1 Routes
app.use('/api/v1', apiV1Router);

// 9. 404 Catch-All Handler
app.use((req, res, next) => {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl}`));
});

// 10. Centralized Error Handler
app.use(errorHandler);

module.exports = app;

