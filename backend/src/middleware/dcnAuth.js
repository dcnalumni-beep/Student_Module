/**
 * DCN DEPARTMENT MANAGEMENT SYSTEM
 * Backend Authorization & Resource-Scope Middleware
 *
 * Enforces the exact 5 application roles (ADMIN, HOD, TUTOR, FACULTY, STUDENT)
 * plus class-level tutor isolation, student ownership checks, confidential
 * field redaction, Lab In-Charge checks, and Industrial Visit In-Charge checks.
 */

const { UnauthorizedError, ForbiddenError } = require('../utils/errors');
const { redactStudentRecord, REVEALABLE_SENSITIVE_FIELDS } = require('../config/dcnStudentColumns');

const DCN_ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  HOD: 'HOD',
  TUTOR: 'TUTOR',
  FACULTY: 'FACULTY',
  STUDENT: 'STUDENT',
});

/**
 * Normalize legacy role codes safely onto the 5 DCN roles.
 * Legacy out-of-scope roles (PRINCIPAL, ACCOUNTANT, LIBRARIAN, etc.) return null.
 */
function normalizeDcnRole(roleCode) {
  const code = String(roleCode || '').trim().toUpperCase();
  if (code === 'SUPER_ADMIN' || code === 'ADMIN') return DCN_ROLES.ADMIN;
  if (code === 'HOD') return DCN_ROLES.HOD;
  if (code === 'TUTOR') return DCN_ROLES.TUTOR;
  if (code === 'FACULTY') return DCN_ROLES.FACULTY;
  if (code === 'STUDENT') return DCN_ROLES.STUDENT;
  return null;
}

/**
 * Require the authenticated user to hold one of the allowed DCN roles.
 */
function requireDcnRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required.'));
    }
    if (req.user.status && req.user.status !== 'ACTIVE') {
      return next(new UnauthorizedError('Inactive accounts cannot access protected resources.'));
    }
    const role = normalizeDcnRole(req.user.roleCode);
    if (!role || !allowedRoles.includes(role)) {
      return next(
        new ForbiddenError(
          `Access denied: Role [${req.user.roleCode}] cannot perform this action on DCN resources.`
        )
      );
    }
    req.dcnRole = role;
    next();
  };
}

/**
 * Evaluates whether a user can access a student record (pure function for API + unit tests).
 */
function canAccessStudentRecord(user, student, { action = 'READ', assignedClassIds = [] } = {}) {
  if (!user || (user.status && user.status !== 'ACTIVE')) return false;
  const role = normalizeDcnRole(user.roleCode);
  if (!role || !student) return false;

  if (role === DCN_ROLES.ADMIN) {
    return ['READ', 'CREATE', 'UPDATE', 'DELETE', 'RESTORE', 'PURGE'].includes(action);
  }
  if (role === DCN_ROLES.HOD) {
    return ['READ', 'PRINT', 'RESTORE', 'UPDATE_TUTOR'].includes(action);
  }
  if (role === DCN_ROLES.TUTOR) {
    const classId = String(student.classGroupId || student.class_group_id || '');
    const inAssignedClass = assignedClassIds.map(String).includes(classId);
    if (!inAssignedClass) return false;
    return ['READ', 'PRINT', 'CREATE', 'UPDATE', 'DELETE', 'WARD_MEETING'].includes(action);
  }
  if (role === DCN_ROLES.FACULTY) {
    return action === 'READ_BASIC';
  }
  if (role === DCN_ROLES.STUDENT) {
    const matchesOwner =
      (user.studentId && String(user.studentId) === String(student.id)) ||
      (user.registerNumber &&
        String(user.registerNumber).toUpperCase() ===
          String(student.registerNumber || student.register_number || '').toUpperCase());
    return action === 'READ' && Boolean(matchesOwner);
  }
  return false;
}

/**
 * Evaluates confidential Ward Meeting visibility.
 * STRICT RULE: ADMIN, FACULTY, unrelated TUTOR, and other STUDENTS are DENIED.
 */
function canAccessWardMeeting(user, meeting, { assignedClassIds = [] } = {}) {
  if (!user || (user.status && user.status !== 'ACTIVE')) return false;
  const role = normalizeDcnRole(user.roleCode);
  if (role === DCN_ROLES.HOD) return true;
  if (role === DCN_ROLES.TUTOR) {
    const classId = String(meeting?.classGroupId || meeting?.class_group_id || '');
    return assignedClassIds.map(String).includes(classId);
  }
  return false;
}

/**
 * Evaluates Placement & Higher Studies write access (ADMIN ONLY).
 */
function canManageProgression(user) {
  return normalizeDcnRole(user?.roleCode) === DCN_ROLES.ADMIN;
}

/**
 * Evaluates Lab editing access (Lab In-Charge for own lab, Admin backup; optional HOD).
 */
function canEditLab(user, lab, { allowInCharge = true } = {}) {
  if (!user || (user.status && user.status !== 'ACTIVE')) return false;
  const role = normalizeDcnRole(user.roleCode);
  if (role === DCN_ROLES.ADMIN) return true;
  if (!allowInCharge) return false;
  if ((role === DCN_ROLES.FACULTY || role === DCN_ROLES.TUTOR) && user.facultyId) {
    return String(lab?.inChargeFacultyId || lab?.in_charge_faculty_id) === String(user.facultyId);
  }
  return false;
}

/**
 * Evaluates Industrial Visit editing access (Assigned In-Charge Faculty + Admin).
 */
function canEditIndustrialVisit(user, visit) {
  if (!user || (user.status && user.status !== 'ACTIVE')) return false;
  const role = normalizeDcnRole(user.roleCode);
  if (role === DCN_ROLES.ADMIN) return true;
  if ((role === DCN_ROLES.FACULTY || role === DCN_ROLES.TUTOR) && user.facultyId) {
    return String(visit?.inChargeFacultyId || visit?.in_charge_faculty_id) === String(user.facultyId);
  }
  return false;
}

/**
 * Evaluates least-privilege authorization for revealing a sensitive field
 * (Aadhaar, Bank A/c & IFSC, Community, Religion, Disability, Income, Addresses, Parent Photos).
 */
function canRevealSensitiveField(user, student, fieldName, { assignedClassIds = [] } = {}) {
  if (!user || (user.status && user.status !== 'ACTIVE')) return false;
  if (!REVEALABLE_SENSITIVE_FIELDS.has(fieldName)) return false;
  const role = normalizeDcnRole(user.roleCode);
  if (role === DCN_ROLES.FACULTY) return false; // Ordinary faculty NEVER allowed!
  if (role === DCN_ROLES.HOD) return true;
  if (role === DCN_ROLES.ADMIN) return true; // Policy check applied per-field in controller
  if (role === DCN_ROLES.TUTOR) {
    const classId = String(student?.classGroupId || student?.class_group_id || '');
    return assignedClassIds.map(String).includes(classId);
  }
  if (role === DCN_ROLES.STUDENT) {
    const matchesOwner =
      (user.studentId && String(user.studentId) === String(student?.id)) ||
      (user.registerNumber &&
        String(user.registerNumber).toUpperCase() ===
          String(student?.registerNumber || student?.rollNo || '').toUpperCase());
    return Boolean(matchesOwner);
  }
  return false;
}

/**
 * Evaluates authorization to view a private student/father/mother photograph.
 * Parent photos (`father`, `mother`) are SENSITIVE — hidden from ordinary FACULTY!
 */
function canViewPrivatePhoto(user, student, photoRole, { assignedClassIds = [] } = {}) {
  if (!user || (user.status && user.status !== 'ACTIVE')) return false;
  const role = normalizeDcnRole(user.roleCode);
  const pr = String(photoRole || '').toLowerCase();
  if (!['student', 'father', 'mother'].includes(pr)) return false;

  if (role === DCN_ROLES.FACULTY) {
    return false; // Least privilege: ordinary faculty directory does not serve private photos
  }
  if (role === DCN_ROLES.HOD || role === DCN_ROLES.ADMIN) return true;
  if (role === DCN_ROLES.TUTOR) {
    const classId = String(student?.classGroupId || student?.class_group_id || '');
    return assignedClassIds.map(String).includes(classId);
  }
  if (role === DCN_ROLES.STUDENT) {
    const matchesOwner =
      (user.studentId && String(user.studentId) === String(student?.id)) ||
      (user.registerNumber &&
        String(user.registerNumber).toUpperCase() ===
          String(student?.registerNumber || student?.rollNo || '').toUpperCase());
    return Boolean(matchesOwner);
  }
  return false;
}

/**
 * Strips confidential fields before returning student data to non-privileged roles.
 */
function redactConfidentialStudentFields(student, roleCode, options = {}) {
  if (!student) return student;
  const role = normalizeDcnRole(roleCode);
  const copy = { ...student };

  // ADMIN & others never receive confidential mentoring / ward / counseling notes
  delete copy.confidentialNotes;
  delete copy.wardMeetingNotes;
  delete copy.counsellingNotes;

  return redactStudentRecord(copy, role, {
    revealedFields: options.revealedFields,
    adminCanViewCommunityIncome: Boolean(options.adminCanViewCommunity ?? options.adminCanViewCommunityIncome),
  });
}

module.exports = {
  DCN_ROLES,
  normalizeDcnRole,
  requireDcnRoles,
  canAccessStudentRecord,
  canAccessWardMeeting,
  canManageProgression,
  canEditLab,
  canEditIndustrialVisit,
  canRevealSensitiveField,
  canViewPrivatePhoto,
  redactConfidentialStudentFields,
};
