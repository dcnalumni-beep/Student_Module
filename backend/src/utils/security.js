/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Cryptographic & Token Security Utilities
 *
 * Phase A Hardening:
 *   • ZERO hardcoded JWT secret fallbacks.
 *   • In production, missing/short (<32 char) JWT secrets fail fast at startup.
 *   • In non-production dev/test, generates ephemeral CSPRNG secrets per process
 *     (never static/predictable) so tokens cannot be forged from source code.
 *   • Constant-time comparison helper for bootstrap key verification.
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10);
const MIN_SECRET_LENGTH = 32;

const ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
const REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

// Ephemeral dev-only CSPRNG fallback (never static, invalidated on restart)
let ephemeralAccessSecret = null;
let ephemeralRefreshSecret = null;

function resolveSecret(envNames, kind) {
  const isProd = process.env.NODE_ENV === 'production';
  for (const name of envNames) {
    const val = String(process.env[name] || '').trim();
    if (val) {
      if (isProd && val.length < MIN_SECRET_LENGTH) {
        const err = new Error(`${name} must be at least ${MIN_SECRET_LENGTH} characters in production.`);
        err.code = 'AUTH_SECRET_WEAK';
        throw err;
      }
      return val;
    }
  }

  if (isProd) {
    const err = new Error(`Missing required production secret: ${envNames[0]} is not configured.`);
    err.code = 'AUTH_SECRET_MISSING';
    throw err;
  }

  if (kind === 'access') {
    if (!ephemeralAccessSecret) ephemeralAccessSecret = crypto.randomBytes(48).toString('hex');
    return ephemeralAccessSecret;
  }
  if (!ephemeralRefreshSecret) ephemeralRefreshSecret = crypto.randomBytes(48).toString('hex');
  return ephemeralRefreshSecret;
}

function getAccessSecret() {
  return resolveSecret(['JWT_ACCESS_SECRET', 'SESSION_SECRET'], 'access');
}

function getRefreshSecret() {
  return resolveSecret(['JWT_REFRESH_SECRET'], 'refresh');
}

/**
 * Validates authentication secrets at server startup.
 * Throws in production if missing or weak; reports whether persistent env secrets are loaded.
 */
function validateAuthSecrets() {
  const hasAccess = Boolean(String(process.env.JWT_ACCESS_SECRET || process.env.SESSION_SECRET || '').trim());
  const hasRefresh = Boolean(String(process.env.JWT_REFRESH_SECRET || '').trim());
  const hasBootstrap = Boolean(String(process.env.BOOTSTRAP_SETUP_KEY || '').trim());

  // Always resolve so production fails fast on missing/weak secrets
  getAccessSecret();
  getRefreshSecret();

  return {
    persistentAccessSecret: hasAccess,
    persistentRefreshSecret: hasRefresh,
    bootstrapKeyConfigured: hasBootstrap,
  };
}

/**
 * Constant-time string comparison using SHA-256 digests so input lengths never leak.
 */
function timingSafeEqualString(a, b) {
  const sA = String(a ?? '');
  const sB = String(b ?? '');
  if (!sA || !sB) return false;
  const hA = crypto.createHash('sha256').update(sA, 'utf8').digest();
  const hB = crypto.createHash('sha256').update(sB, 'utf8').digest();
  return crypto.timingSafeEqual(hA, hB);
}

/**
 * Hash a plain-text password using bcrypt.
 */
async function hashPassword(password) {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Compare plain-text password with bcrypt hash.
 */
async function comparePassword(password, hash) {
  if (!hash || hash.startsWith('!LOCKED_BOOTSTRAP_ACCOUNT')) {
    return false;
  }
  return await bcrypt.compare(password, hash);
}

/**
 * Sign a short-lived access JWT (default 15 minutes).
 */
function signAccessToken(payload) {
  return jwt.sign(payload, getAccessSecret(), {
    expiresIn: ACCESS_EXPIRES_IN,
    algorithm: 'HS256'
  });
}

/**
 * Sign a refresh JWT (default 7 days).
 */
function signRefreshToken(payload) {
  return jwt.sign(payload, getRefreshSecret(), {
    expiresIn: REFRESH_EXPIRES_IN,
    algorithm: 'HS256'
  });
}

/**
 * Verify access token signature and expiration.
 */
function verifyAccessToken(token) {
  return jwt.verify(token, getAccessSecret(), { algorithms: ['HS256'] });
}

/**
 * Verify refresh token signature and expiration.
 */
function verifyRefreshToken(token) {
  return jwt.verify(token, getRefreshSecret(), { algorithms: ['HS256'] });
}

/**
 * Compute SHA-256 hash of a string for secure database lookup.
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
  hashToken,
  timingSafeEqualString,
  validateAuthSecrets,
  getAccessSecret,
  getRefreshSecret,
};
