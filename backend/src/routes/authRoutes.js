/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Authentication Routes
 */

const express = require('express');
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  loginSchema,
  refreshTokenSchema,
  changePasswordSchema,
  bootstrapSetupSchema
} = require('../validators/authValidators');

const router = express.Router();

// 1. One-Time Initial Bootstrap Setup (Public, requires secret bootstrap key)
router.post('/bootstrap-setup', validate(bootstrapSetupSchema), authController.setupInitialAdmin);

// 2. Public Login Endpoint
router.post('/login', validate(loginSchema), authController.login);

// 3. Public Refresh Token Rotation Endpoint
router.post('/refresh-token', validate(refreshTokenSchema), authController.refreshToken);

// 4. Logout Endpoint (Invalidates active session)
router.post('/logout', authController.logout);

// 5. Authenticated Profile & Permissions Handshake
router.get('/me', requireAuth, authController.getCurrentUser);

// 6. Authenticated Password Change
router.post('/change-password', requireAuth, validate(changePasswordSchema), authController.changePassword);

module.exports = router;

