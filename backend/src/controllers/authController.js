/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Authentication Controller
 */

const authService = require('../services/authService');

const isProduction = process.env.NODE_ENV === 'production';
// Allow COOKIE_SECURE=false explicitly ONLY for internal college LAN HTTP deployments.
// Default remains true in production (HTTPS recommended).
const useSecureCookie =
  process.env.COOKIE_SECURE !== undefined
    ? String(process.env.COOKIE_SECURE).toLowerCase() === 'true'
    : isProduction;

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: useSecureCookie,
  sameSite: 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

/**
 * Handle user login.
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const ipAddress = req.ip || req.connection.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || null;

    const result = await authService.login({
      email,
      password,
      ipAddress,
      userAgent
    });

    // Set secure HTTP-only cookie for refresh token
    res.cookie('refresh_token', result.refreshToken, COOKIE_OPTIONS);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Authentication successful.',
      data: {
        user: result.user,
        accessToken: result.accessToken
      },
      meta: {
        requestId: req.id,
        timestamp: new Date().toISOString()
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Handle refresh token rotation.
 */
async function refreshToken(req, res, next) {
  try {
    const token = req.body.refreshToken || (req.cookies && req.cookies.refresh_token);
    const ipAddress = req.ip || req.connection.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || null;

    const result = await authService.refreshToken({
      token,
      ipAddress,
      userAgent
    });

    res.cookie('refresh_token', result.refreshToken, COOKIE_OPTIONS);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Access token refreshed successfully.',
      data: {
        user: result.user,
        accessToken: result.accessToken
      },
      meta: {
        requestId: req.id,
        timestamp: new Date().toISOString()
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Handle user logout.
 */
async function logout(req, res, next) {
  try {
    const token = req.body.refreshToken || (req.cookies && req.cookies.refresh_token);
    const userId = req.user ? req.user.id : null;
    const ipAddress = req.ip || req.connection.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || null;

    await authService.logout({
      token,
      userId,
      ipAddress,
      userAgent
    });

    res.clearCookie('refresh_token', { ...COOKIE_OPTIONS, maxAge: 0 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Logged out successfully. Active session revoked.',
      data: null,
      meta: {
        requestId: req.id,
        timestamp: new Date().toISOString()
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Retrieve authenticated user profile and permissions.
 */
async function getCurrentUser(req, res, next) {
  try {
    const user = await authService.getCurrentUser(req.user.id);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Authenticated profile retrieved successfully.',
      data: user,
      meta: {
        requestId: req.id,
        timestamp: new Date().toISOString()
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Handle password change for authenticated user.
 */
async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const ipAddress = req.ip || req.connection.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || null;

    const result = await authService.changePassword({
      userId: req.user.id,
      currentPassword,
      newPassword,
      ipAddress,
      userAgent
    });

    res.clearCookie('refresh_token', { ...COOKIE_OPTIONS, maxAge: 0 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: result.message,
      data: null,
      meta: {
        requestId: req.id,
        timestamp: new Date().toISOString()
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * One-time setup endpoint for initial bootstrap administrator account.
 */
async function setupInitialAdmin(req, res, next) {
  try {
    const { email, bootstrapKey, newPassword } = req.body;
    const ipAddress = req.ip || req.connection.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || null;

    const result = await authService.bootstrapInitialAdmin({
      email,
      bootstrapKey,
      newPassword,
      ipAddress,
      userAgent
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: result.message,
      data: null,
      meta: {
        requestId: req.id,
        timestamp: new Date().toISOString()
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  login,
  refreshToken,
  logout,
  getCurrentUser,
  changePassword,
  setupInitialAdmin
};

