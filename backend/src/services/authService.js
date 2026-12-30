/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Authentication & Identity Service
 */

const { v4: uuidv4 } = require('uuid');
const userRepository = require('../repositories/userRepository');
const userSessionRepository = require('../repositories/userSessionRepository');
const auditRepository = require('../repositories/auditRepository');
const {
  hashPassword,
  comparePassword,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  timingSafeEqualString
} = require('../utils/security');
const {
  UnauthorizedError,
  ForbiddenError,
  BadRequestError,
  NotFoundError
} = require('../utils/errors');

// Valid bcrypt hash of a random non-reusable secret used for uniform timing on unknown emails
const DUMMY_PASSWORD_HASH = '$2a$12$CwTycUXWue0Thq9StjUM0uJ8lA3fJ2l0K5eF9p1rZ4nV6wX8yB0aK';

/**
 * Sanitize user object for API responses (removes password_hash and internal counters).
 */
function sanitizeUser(user) {
  const { password_hash, failed_login_attempts, locked_until, ...clean } = user;
  return clean;
}

/**
 * Authenticate user with credentials, apply lockout rules, and issue tokens.
 */
async function login({ email, password, ipAddress = '127.0.0.1', userAgent = null }) {
  const user = await userRepository.findByEmail(email);

  if (!user) {
    // Perform dummy bcrypt comparison to mitigate email-enumeration timing side-channel
    await comparePassword(password, DUMMY_PASSWORD_HASH);
    await auditRepository.recordAudit({
      action: 'AUTH_LOGIN_FAILED',
      entityType: 'USER',
      ipAddress,
      userAgent,
      details: { email, reason: 'USER_NOT_FOUND' }
    });
    throw new UnauthorizedError('Invalid institutional email or password.');
  }

  // 1. Account Lockout Verification
  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    const remainingMs = new Date(user.locked_until).getTime() - Date.now();
    const remainingMinutes = Math.max(1, Math.ceil(remainingMs / 60000));
    await auditRepository.recordAudit({
      userId: user.id,
      action: 'AUTH_LOGIN_BLOCKED_LOCKED',
      entityType: 'USER',
      entityId: user.id,
      ipAddress,
      userAgent,
      details: { remainingMinutes }
    });
    throw new ForbiddenError(`Account is temporarily locked due to repeated failed login attempts. Please try again in ${remainingMinutes} minute(s).`);
  }

  // 2. Account Status Check
  if (user.status === 'SUSPENDED') {
    throw new ForbiddenError('Your account has been suspended by institution administration. Please contact IT support.');
  }

  if (user.status === 'PENDING_VERIFICATION') {
    if (user.password_hash && user.password_hash.startsWith('!LOCKED_BOOTSTRAP_ACCOUNT')) {
      throw new ForbiddenError('The system administrator account is awaiting initial setup. Please complete the one-time bootstrap activation.');
    }
  }

  // 3. Password Verification
  const isMatch = await comparePassword(password, user.password_hash);
  if (!isMatch) {
    const { newAttempts, isLocked, lockedUntil } = await userRepository.recordLoginFailure(
      user.id,
      user.failed_login_attempts
    );

    await auditRepository.recordAudit({
      userId: user.id,
      action: isLocked ? 'AUTH_ACCOUNT_LOCKED' : 'AUTH_LOGIN_FAILED',
      entityType: 'USER',
      entityId: user.id,
      ipAddress,
      userAgent,
      details: { failedAttempts: newAttempts, isLocked }
    });

    if (isLocked) {
      throw new ForbiddenError('Too many failed login attempts. Your account has been locked for 15 minutes for institutional security.');
    }

    throw new UnauthorizedError('Invalid institutional email or password.');
  }

  // 4. Successful Login
  await userRepository.recordLoginSuccess(user.id);

  // Retrieve user with role and permissions
  const fullUser = await userRepository.findByIdWithPermissions(user.id);

  // Issue Refresh Token & Persist Session
  const sessionId = `sess_${uuidv4().replace(/-/g, '')}`;
  const refreshToken = signRefreshToken({ userId: user.id, sessionId });
  const refreshTokenHash = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  await userSessionRepository.createSession({
    sessionId,
    userId: user.id,
    refreshTokenHash,
    ipAddress,
    userAgent,
    expiresAt
  });

  // Issue Short-Lived Access Token
  const accessToken = signAccessToken({
    userId: user.id,
    email: user.email,
    roleId: user.role_id,
    roleCode: user.role_code
  });

  await auditRepository.recordAudit({
    userId: user.id,
    action: 'AUTH_LOGIN_SUCCESS',
    entityType: 'SESSION',
    entityId: user.id,
    ipAddress,
    userAgent,
    details: { sessionId, roleCode: user.role_code }
  });

  return {
    user: sanitizeUser(fullUser),
    accessToken,
    refreshToken
  };
}

/**
 * Rotate refresh token and issue a fresh access token.
 */
async function refreshToken({ token, ipAddress = '127.0.0.1', userAgent = null }) {
  if (!token) {
    throw new UnauthorizedError('Refresh token required.');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch (err) {
    throw new UnauthorizedError('Refresh token is invalid or expired.');
  }

  const { sessionId, userId } = decoded;
  const session = await userSessionRepository.findSession(sessionId);

  if (!session || session.isExpired || session.isRevoked) {
    throw new UnauthorizedError('Session expired or revoked. Please log in again.');
  }

  const submittedTokenHash = hashToken(token);
  if (session.refreshTokenHash !== submittedTokenHash) {
    // Potential token replay attack detected: invalidate compromised session immediately
    await userSessionRepository.revokeSession(sessionId);
    await auditRepository.recordAudit({
      userId,
      action: 'AUTH_TOKEN_HIJACK_DETECTED',
      entityType: 'SESSION',
      ipAddress,
      userAgent,
      details: { sessionId }
    });
    throw new UnauthorizedError('Invalid session token signature. Session revoked.');
  }

  const user = await userRepository.findByIdWithPermissions(userId);
  if (!user || user.status !== 'ACTIVE') {
    throw new ForbiddenError('User account is inactive or suspended.');
  }

  // Session Token Rotation: Revoke previous session and generate a new one
  await userSessionRepository.revokeSession(sessionId);

  const newSessionId = `sess_${uuidv4().replace(/-/g, '')}`;
  const newRefreshToken = signRefreshToken({ userId: user.id, sessionId: newSessionId });
  const newRefreshTokenHash = hashToken(newRefreshToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await userSessionRepository.createSession({
    sessionId: newSessionId,
    userId: user.id,
    refreshTokenHash: newRefreshTokenHash,
    ipAddress,
    userAgent,
    expiresAt
  });

  const newAccessToken = signAccessToken({
    userId: user.id,
    email: user.email,
    roleId: user.role_id,
    roleCode: user.role_code
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    user: sanitizeUser(user)
  };
}

/**
 * Logout authenticated session.
 */
async function logout({ token, userId = null, ipAddress = '127.0.0.1', userAgent = null }) {
  if (token) {
    try {
      const decoded = verifyRefreshToken(token);
      if (decoded && decoded.sessionId) {
        await userSessionRepository.revokeSession(decoded.sessionId);
      }
    } catch {
      // Invalidate gracefully even if token was partially expired
    }
  }

  await auditRepository.recordAudit({
    userId,
    action: 'AUTH_LOGOUT',
    entityType: 'SESSION',
    ipAddress,
    userAgent
  });

  return { success: true };
}

/**
 * Change authenticated user password.
 */
async function changePassword({ userId, currentPassword, newPassword, ipAddress = '127.0.0.1', userAgent = null }) {
  const user = await userRepository.findByEmail(
    (await userRepository.findByIdWithPermissions(userId))?.email || ''
  );

  if (!user) {
    throw new NotFoundError('User');
  }

  const isCurrentValid = await comparePassword(currentPassword, user.password_hash);
  if (!isCurrentValid) {
    throw new BadRequestError('Current password verification failed.');
  }

  const newHash = await hashPassword(newPassword);
  await userRepository.updatePassword(userId, newHash, 'ACTIVE');

  // Security Policy: Revoke all existing sessions across devices
  await userSessionRepository.revokeAllUserSessions(userId);

  await auditRepository.recordAudit({
    userId,
    action: 'AUTH_PASSWORD_CHANGED',
    entityType: 'USER',
    entityId: userId,
    ipAddress,
    userAgent
  });

  return { success: true, message: 'Password changed successfully. All other sessions have been logged out.' };
}

/**
 * Complete one-time secure initial setup for the bootstrap administrator account.
 */
async function bootstrapInitialAdmin({ email, bootstrapKey, newPassword, ipAddress = '127.0.0.1', userAgent = null }) {
  const configuredKey = String(process.env.BOOTSTRAP_SETUP_KEY || '').trim();
  if (!configuredKey) {
    const err = new ForbiddenError('Bootstrap setup is disabled because BOOTSTRAP_SETUP_KEY is not configured.');
    throw err;
  }

  if (!timingSafeEqualString(bootstrapKey, configuredKey)) {
    await auditRepository.recordAudit({
      action: 'AUTH_BOOTSTRAP_KEY_REJECTED',
      entityType: 'USER',
      ipAddress,
      userAgent,
      details: { email }
    });
    throw new UnauthorizedError('Invalid bootstrap setup authorization key.');
  }

  const user = await userRepository.findByEmail(email);
  if (!user || user.role_code !== 'SUPER_ADMIN') {
    throw new NotFoundError('Target administrator account');
  }

  if (user.status === 'ACTIVE' && !user.password_hash.startsWith('!LOCKED_BOOTSTRAP_ACCOUNT')) {
    throw new BadRequestError('The administrator account has already completed initial bootstrap setup.');
  }

  const newHash = await hashPassword(newPassword);
  await userRepository.updatePassword(user.id, newHash, 'ACTIVE');

  await auditRepository.recordAudit({
    userId: user.id,
    action: 'AUTH_BOOTSTRAP_SETUP_COMPLETED',
    entityType: 'USER',
    entityId: user.id,
    ipAddress,
    userAgent
  });

  return { success: true, message: 'Initial administrator credentials established successfully. You may now log in.' };
}

/**
 * Get current user profile and active permissions.
 */
async function getCurrentUser(userId) {
  const user = await userRepository.findByIdWithPermissions(userId);
  if (!user) {
    throw new NotFoundError('User');
  }
  return sanitizeUser(user);
}

module.exports = {
  login,
  refreshToken,
  logout,
  changePassword,
  bootstrapInitialAdmin,
  getCurrentUser
};

