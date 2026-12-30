/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Authentication Routes (Phase A Hardened)
 *
 * Includes strict per-endpoint rate limiters and optional access-token
 * attribution on /logout without blocking logout when access tokens expire.
 */

const express = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { verifyAccessToken } = require('../utils/security');
const validate = require('../middleware/validate');
const {
  loginSchema,
  refreshTokenSchema,
  changePasswordSchema,
  bootstrapSetupSchema
} = require('../validators/authValidators');

const router = express.Router();

function makeAuthLimiter({ windowMs, max, message }) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      statusCode: 429,
      error: {
        code: 'AUTH_RATE_LIMIT_EXCEEDED',
        message,
      },
    },
  });
}

const loginLimiter = makeAuthLimiter({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_LOGIN || '15', 10),
  message: 'Too many login attempts from this IP. Please try again after 15 minutes.',
});

const refreshLimiter = makeAuthLimiter({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_REFRESH || '30', 10),
  message: 'Too many token refresh requests. Please retry shortly.',
});

const bootstrapLimiter = makeAuthLimiter({
  windowMs: 60 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_BOOTSTRAP || '5', 10),
  message: 'Too many bootstrap setup attempts. Please wait before retrying.',
});

/**
 * Extracts req.user.id if a valid Bearer access token is present,
 * without failing logout when the access token has already expired.
 */
function optionalAuthAttribution(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const decoded = verifyAccessToken(authHeader.substring(7).trim());
      if (decoded && decoded.userId) {
        req.user = { id: decoded.userId, roleCode: decoded.roleCode };
      }
    }
  } catch {
    // Graceful fallback: logout still revokes refresh_token cookie
  }
  next();
}

// 1. One-Time Initial Bootstrap Setup (Public, strictly rate-limited, requires env BOOTSTRAP_SETUP_KEY)
router.post('/bootstrap-setup', bootstrapLimiter, validate(bootstrapSetupSchema), authController.setupInitialAdmin);

// 2. Public Login Endpoint (Strictly rate-limited)
router.post('/login', loginLimiter, validate(loginSchema), authController.login);

// 3. Public Refresh Token Rotation Endpoint (Strictly rate-limited)
router.post('/refresh-token', refreshLimiter, validate(refreshTokenSchema), authController.refreshToken);

// 4. Logout Endpoint (Revokes active session + attributes userId when token present)
router.post('/logout', optionalAuthAttribution, authController.logout);

// 5. Authenticated Profile & Permissions Handshake
router.get('/me', requireAuth, authController.getCurrentUser);

// 6. Authenticated Password Change
router.post('/change-password', requireAuth, validate(changePasswordSchema), authController.changePassword);

module.exports = router;
