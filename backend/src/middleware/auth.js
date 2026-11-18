/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Authentication & RBAC Authorization Middleware
 */

const { verifyAccessToken } = require('../utils/security');
const userRepository = require('../repositories/userRepository');
const { UnauthorizedError, ForbiddenError } = require('../utils/errors');

/**
 * Validates JWT access token, loads current user and assigned permissions.
 */
async function requireAuth(req, res, next) {
  try {
    let token = null;

    // 1. Check Authorization Header (Bearer <token>)
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7).trim();
    } else if (req.cookies && req.cookies.access_token) {
      // Fallback: Secure HTTP-only access cookie
      token = req.cookies.access_token;
    }

    if (!token) {
      return next(new UnauthorizedError('Authentication token missing. Please log in to access this resource.'));
    }

    // 2. Cryptographic Token Verification
    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return next(new UnauthorizedError('Session token has expired. Please refresh your token.'));
      }
      return next(new UnauthorizedError('Invalid session token signature.'));
    }

    // 3. Database User Validation (ensures immediate lockout/suspension enforcement)
    const user = await userRepository.findByIdWithPermissions(decoded.userId);
    if (!user || user.status !== 'ACTIVE') {
      return next(new UnauthorizedError('User account is inactive, suspended, or no longer exists.'));
    }

    req.user = {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      roleId: user.role_id,
      roleCode: user.role_code,
      roleName: user.role_name,
      permissions: user.permissions || []
    };

    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Guard endpoint with granular capability permission code.
 *
 * @param {string} permissionCode - e.g. 'STUDENT_CREATE', 'MARKS_ENTRY'
 */
function requirePermission(permissionCode) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required.'));
    }

    // SUPER_ADMIN role bypasses individual checks
    if (req.user.roleCode === 'SUPER_ADMIN') {
      return next();
    }

    if (!req.user.permissions || !req.user.permissions.includes(permissionCode)) {
      return next(new ForbiddenError(`Access denied: Missing required permission [${permissionCode}].`));
    }

    next();
  };
}

/**
 * Guard endpoint with allowed role codes.
 *
 * @param {...string} allowedRoles - e.g. 'SUPER_ADMIN', 'HOD', 'PRINCIPAL'
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required.'));
    }

    if (req.user.roleCode === 'SUPER_ADMIN') {
      return next();
    }

    if (!allowedRoles.includes(req.user.roleCode)) {
      return next(new ForbiddenError(`Access denied: Role [${req.user.roleCode}] is not authorized.`));
    }

    next();
  };
}

module.exports = {
  requireAuth,
  requirePermission,
  requireRole
};

