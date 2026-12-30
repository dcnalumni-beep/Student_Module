/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Authentication & RBAC Authorization Middleware
 */

const { verifyAccessToken } = require('../utils/security');
const { query } = require('../config/database');
const userRepository = require('../repositories/userRepository');
const { UnauthorizedError, ForbiddenError } = require('../utils/errors');

/**
 * Resolves trusted DCN departmental scope strictly from DB relationships using the
 * authenticated user's ID (NEVER trusts frontend-supplied role/class/student headers).
 * Gracefully degrades to empty fail-closed scope if migration 014 tables do not exist yet.
 */
async function resolveTrustedDcnContext(userId, roleCode) {
  const ctx = {
    facultyId: null,
    assignedClassIds: [],
    studentId: null,
    registerNumber: null,
  };
  const code = String(roleCode || '').toUpperCase();

  try {
    if (['HOD', 'TUTOR', 'FACULTY'].includes(code)) {
      const [facRows] = await query(
        'SELECT id FROM `dcn_faculty` WHERE user_id = ? AND is_active = 1 AND deleted_at IS NULL LIMIT 1;',
        [userId]
      );
      if (Array.isArray(facRows) && facRows.length > 0) {
        ctx.facultyId = facRows[0].id;
        if (code === 'TUTOR') {
          const [taRows] = await query(
            'SELECT class_group_id FROM `dcn_tutor_assignments` WHERE faculty_id = ? AND is_active = 1 AND (effective_to IS NULL OR effective_to >= CURDATE());',
            [ctx.facultyId]
          );
          if (Array.isArray(taRows)) {
            ctx.assignedClassIds = taRows.map((r) => String(r.class_group_id));
          }
        }
      }
    } else if (code === 'STUDENT') {
      const [stuRows] = await query(
        'SELECT id, register_number FROM `dcn_students` WHERE user_id = ? AND deleted_at IS NULL LIMIT 1;',
        [userId]
      );
      if (Array.isArray(stuRows) && stuRows.length > 0) {
        ctx.studentId = stuRows[0].id;
        ctx.registerNumber = stuRows[0].register_number || null;
      }
    }
  } catch (err) {
    // Pre-migration 014 compatibility: fail closed (empty scope) without crashing legacy auth
    if (err.code !== 'ER_NO_SUCH_TABLE' && err.code !== 'ECONNREFUSED') {
      // Unknown DB error still fails closed with empty scope
    }
  }

  return ctx;
}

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

    // 4. Trusted DCN Scope Resolution (fails closed on missing/inactive assignments)
    const dcnScope = await resolveTrustedDcnContext(user.id, user.role_code);

    req.user = {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      status: user.status,
      roleId: user.role_id,
      roleCode: user.role_code,
      roleName: user.role_name,
      permissions: user.permissions || [],
      facultyId: dcnScope.facultyId,
      assignedClassIds: dcnScope.assignedClassIds,
      studentId: dcnScope.studentId,
      registerNumber: dcnScope.registerNumber,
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
  requireRole,
  resolveTrustedDcnContext,
};

