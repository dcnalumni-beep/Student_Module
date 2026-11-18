/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Cryptographic & Token Security Utilities
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10);
const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || process.env.SESSION_SECRET || 'student_module_access_secret_2026_super_secure';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'student_module_refresh_secret_2026_ultra_secure';

const ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
const REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

/**
 * Hash a plain-text password using bcrypt.
 *
 * @param {string} password - Plain text password.
 * @returns {Promise<string>} - Hashed password.
 */
async function hashPassword(password) {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Compare plain-text password with bcrypt hash.
 *
 * @param {string} password - Plain text password.
 * @param {string} hash - Stored bcrypt hash.
 * @returns {Promise<boolean>}
 */
async function comparePassword(password, hash) {
  if (!hash || hash.startsWith('!LOCKED_BOOTSTRAP_ACCOUNT')) {
    return false;
  }
  return await bcrypt.compare(password, hash);
}

/**
 * Sign a short-lived access JWT (15 minutes).
 *
 * @param {object} payload - Claims: { userId, email, roleId, roleCode }.
 * @returns {string} - Signed JWT.
 */
function signAccessToken(payload) {
  return jwt.sign(payload, ACCESS_SECRET, {
    expiresIn: ACCESS_EXPIRES_IN,
    algorithm: 'HS256'
  });
}

/**
 * Sign a refresh JWT (7 days).
 *
 * @param {object} payload - Claims: { userId, sessionId }.
 * @returns {string} - Signed JWT.
 */
function signRefreshToken(payload) {
  return jwt.sign(payload, REFRESH_SECRET, {
    expiresIn: REFRESH_EXPIRES_IN,
    algorithm: 'HS256'
  });
}

/**
 * Verify access token signature and expiration.
 *
 * @param {string} token - Bearer JWT.
 * @returns {object} - Decoded claims.
 */
function verifyAccessToken(token) {
  return jwt.verify(token, ACCESS_SECRET, { algorithms: ['HS256'] });
}

/**
 * Verify refresh token signature and expiration.
 *
 * @param {string} token - Refresh JWT.
 * @returns {object} - Decoded claims.
 */
function verifyRefreshToken(token) {
  return jwt.verify(token, REFRESH_SECRET, { algorithms: ['HS256'] });
}

/**
 * Compute SHA-256 hash of a string for secure database lookup.
 *
 * @param {string} tokenString
 * @returns {string} Hex encoded SHA-256 hash.
 */
function hashToken(tokenString) {
  return crypto.createHash('sha256').update(tokenString).digest('hex');
}

module.exports = {
  hashPassword,
  comparePassword,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken
};

