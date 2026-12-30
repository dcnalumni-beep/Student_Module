/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Express Application Configuration
 */

const fs = require('fs');
const path = require('path');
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

const isProduction = process.env.NODE_ENV === 'production';
const cookieSecureExplicitFalse = String(process.env.COOKIE_SECURE || '').toLowerCase() === 'false';

// 2. Cross-Origin Resource Sharing (CORS)
// Security Rule: NEVER allow wildcard '*' origin when credentials: true.
const rawCorsEnv = process.env.CORS_ORIGINS || process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:3000';
const allowedOrigins = rawCorsEnv
  .split(',')
  .map((o) => o.trim())
  .filter((o) => o && o !== '*');

// 1. Security Headers (Helmet)
// Explicitly allow `blob:` & `data:` images so authenticated PrivateStudentPhoto blobs render cleanly in production.
// Disable `upgrade-insecure-requests` only when explicitly running internal LAN HTTP (COOKIE_SECURE=false).
app.use(helmet({
  contentSecurityPolicy: isProduction
    ? {
        directives: {
          defaultSrc: ["'self'"],
          baseUri: ["'self'"],
          fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
          formAction: ["'self'"],
          frameAncestors: ["'self'"],
          imgSrc: ["'self'", 'data:', 'blob:'],
          objectSrc: ["'none'"],
          scriptSrc: ["'self'"],
          scriptSrcAttr: ["'none'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          connectSrc: ["'self'", ...allowedOrigins],
          ...(cookieSecureExplicitFalse ? { upgradeInsecureRequests: null } : {}),
        },
      }
    : false,
  crossOriginEmbedderPolicy: false
}));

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

// 7. Mount API v1 Routes
app.use('/api/v1', apiV1Router);

// 8. Single-Port Portable Frontend Hosting (serves built frontend/dist when present)
const frontendDistDir = path.resolve(__dirname, '../../frontend/dist');
const frontendIndexPath = path.join(frontendDistDir, 'index.html');
const shouldServeFrontend =
  String(process.env.SERVE_FRONTEND || 'true').toLowerCase() !== 'false' &&
  fs.existsSync(frontendIndexPath);

if (shouldServeFrontend) {
  app.use(express.static(frontendDistDir, { index: false, maxAge: isProduction ? '7d' : 0 }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(frontendIndexPath);
  });
} else {
  // API-only fallback info
  app.get('/', (req, res) => {
    res.json({
      success: true,
      statusCode: 200,
      message: 'Welcome to Student Module API — DCN Department Management System',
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
}

// 9. 404 Catch-All Handler
app.use((req, res, next) => {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl}`));
});

// 10. Centralized Error Handler
app.use(errorHandler);

module.exports = app;

