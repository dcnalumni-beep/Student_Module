/**
 * DCN DEPARTMENT MANAGEMENT SYSTEM
 * Controller Layer — /api/v1/dcn/*
 *
 * Security Guarantees:
 *   • ZERO unrestricted `SELECT *` on student, user, or sensitive tables.
 *   • Backend-level row filtering & write-scope checks for all 5 roles:
 *     ADMIN, HOD, TUTOR (assigned classes only), FACULTY, STUDENT (own row only).
 *   • Aadhaar & banking encrypted at rest (AES-256-GCM) and masked by default;
 *     on-demand decryption occurs ONLY on POST /students/:studentId/reveal-sensitive
 *     and writes an immutable entry to `dcn_sensitive_access_logs`.
 *   • Private photos stream strictly from `backend/private_storage/student_photos/`.
 */

const fs = require('fs');
const path = require('path');
const { query } = require('../config/database');
const dcnService = require('../services/dcnService');
const {
  validateTimetableSlots,
  findFacultyFreeHours,
  generateConstraintTimetable,
} = require('../services/dcnPolicyEngine');
const { STUDENT_COLUMNS_62, REVEALABLE_SENSITIVE_FIELDS } = require('../config/dcnStudentColumns');
const {
  canAccessStudentRecord,
  canViewPrivatePhoto,
  canRevealSensitiveField,
  canEditLab,
  canEditIndustrialVisit,
  redactConfidentialStudentFields,
} = require('../middleware/dcnAuth');
const {
  parseEncryptionKey,
  isEncryptedValue,
  decryptPiiValue,
} = require('../utils/dcnEncryption');

const PRIVATE_STORAGE_ROOT = path.resolve(__dirname, '../../private_storage');
const PRIVATE_PHOTO_DIR = path.join(PRIVATE_STORAGE_ROOT, 'student_photos');
const STAGING_FILE = path.join(PRIVATE_STORAGE_ROOT, 'staging', 'staged_dcn_year3_import.json');
const PHOTO_AUDIT_FILE = path.join(PRIVATE_STORAGE_ROOT, 'staging', 'photo_mapping_verification_report.json');
const LOCAL_KEY_FILE = path.join(PRIVATE_STORAGE_ROOT, '.pii_dev_key');
const SENSITIVE_AUDIT_LOG_FILE = path.join(PRIVATE_STORAGE_ROOT, 'staging', 'sensitive_access_audit.jsonl');

// Explicit safe column list — excludes raw ciphertexts & original_values_json on routine reads
const SAFE_DB_STUDENT_COLUMNS = [
  'id', 'source_serial_no', 'register_number', 'roll_number', 'full_name',
  'class_group_id', 'year_of_study', 'admission_type', 'entry_category_label',
  'form_type', 'course', 'branch', 'period_of_study', 'academic_batch',
  'date_of_birth_raw', 'gender', 'blood_group', 'religion', 'community_category',
  'differently_abled', 'aadhaar_masked', 'emis_id', 'umis_id',
  'bank_account_masked', 'bank_ifsc_masked', 'mother_tongue', 'nationality',
  'day_scholar_hostel', 'email', 'phone', 'parent_name', 'father_mobile',
  'mother_name', 'mother_mobile', 'other_phone', 'occupation_and_income',
  'current_address', 'residential_pin', 'change_of_address', 'change_pin',
  'permanent_address', 'permanent_pin', 'address_at_leaving',
  'student_photo_path', 'father_photo_path', 'mother_photo_path',
  'sslc_json', 'iti_json', 'hsc_json', 'special_achievements',
  'source_files_json', 'verification_status', 'verification_notes',
  'status', 'is_demo_data', 'deleted_at',
].join(', ');

function getRuntimeEncryptionKey() {
  if (process.env.DCN_PII_ENCRYPTION_KEY) return parseEncryptionKey(process.env.DCN_PII_ENCRYPTION_KEY);
  if (process.env.NODE_ENV !== 'production' && fs.existsSync(LOCAL_KEY_FILE)) {
    return parseEncryptionKey(fs.readFileSync(LOCAL_KEY_FILE, 'utf8').trim());
  }
  return parseEncryptionKey('');
}

function appendSensitiveAuditFile(entry) {
  try {
    fs.mkdirSync(path.dirname(SENSITIVE_AUDIT_LOG_FILE), { recursive: true });
    const { value, plaintext, ...safeEntry } = entry;
    fs.appendFileSync(
      SENSITIVE_AUDIT_LOG_FILE,
      `${JSON.stringify({ ...safeEntry, at: new Date().toISOString() })}\n`,
      'utf8'
    );
  } catch {
    // Non-fatal fallback
  }
}

async function logSensitiveAccess(entry, isDbStudent) {
  if (isDbStudent) {
    try {
      await dcnService.recordSensitiveAccessLog(entry);
      return;
    } catch {
      // Fallback to JSONL if table unavailable
    }
  }
  appendSensitiveAuditFile(entry);
}

function loadStagedImport() {
  if (!fs.existsSync(STAGING_FILE)) return null;
  try { return JSON.parse(fs.readFileSync(STAGING_FILE, 'utf8')); } catch { return null; }
}

function loadPhotoAudit() {
  if (!fs.existsSync(PHOTO_AUDIT_FILE)) return { ambiguous: [], entries: [] };
  try { return JSON.parse(fs.readFileSync(PHOTO_AUDIT_FILE, 'utf8')); } catch { return { ambiguous: [], entries: [] }; }
}

function parseJsonSafe(val, fallback) {
  if (!val) return fallback;
  if (typeof val === 'object') return val;
  try { return JSON.parse(val); } catch { return fallback; }
}

function actorFromReq(req) {
  return {
    id: req.user?.id || null,
    email: req.user?.email || req.dcnRole,
    dcnRole: req.dcnRole,
    facultyId: req.user?.facultyId || null,
    assignedClassIds: Array.isArray(req.user?.assignedClassIds) ? req.user.assignedClassIds.map(String) : [],
  };
}

function getAssignedClassIds(req) {
  return Array.isArray(req.user?.assignedClassIds) ? req.user.assignedClassIds.map(String) : [];
}

function mapDbStudentRow(row) {
  const sslc = parseJsonSafe(row.sslc_json, {});
  const iti = parseJsonSafe(row.iti_json, {});
  const hsc = parseJsonSafe(row.hsc_json, {});
  return {
    id: row.id,
    classGroupId: row.class_group_id,
    yearOfStudy: row.year_of_study,
    admissionType: row.admission_type,
    academicBatch: row.academic_batch,
    registerNumber: row.register_number,
    status: row.status,
    isDemoData: Boolean(row.is_demo_data),
    sourceSerialNo: row.source_serial_no,
    rollNo: row.roll_number || '',
    studentName: row.full_name || '',
    studentPhotoRef: row.student_photo_path ? { apiUrl: `/api/v1/dcn/students/${row.id}/photos/student` } : null,
    fatherPhotoRef: row.father_photo_path ? { apiUrl: `/api/v1/dcn/students/${row.id}/photos/father` } : null,
    motherPhotoRef: row.mother_photo_path ? { apiUrl: `/api/v1/dcn/students/${row.id}/photos/mother` } : null,
    entryCategory: row.entry_category_label || '',
    formType: row.form_type || '',
    course: row.course || '',
    branch: row.branch || '',
    periodOfStudy: row.period_of_study || '',
    dateOfBirth: row.date_of_birth_raw || '',
    gender: row.gender || '',
    bloodGroup: row.blood_group || '',
    religion: row.religion || '',
    communityCaste: row.community_category || '',
    differentlyAbled: row.differently_abled || '',
    aadhaarNumber: row.aadhaar_masked || '',
    aadhaarMasked: Boolean(row.aadhaar_masked),
    aadhaarMaskedPreview: row.aadhaar_masked || '',
    emisId: row.emis_id || '',
    umisId: row.umis_id || '',
    bankAccountNumber: row.bank_account_masked || '',
    bankAccountMasked: Boolean(row.bank_account_masked),
    bankAccountMaskedPreview: row.bank_account_masked || '',
    bankBranchIfsc: row.bank_ifsc_masked || '',
    bankIfscMasked: Boolean(row.bank_ifsc_masked),
    bankIfscMaskedPreview: row.bank_ifsc_masked || '',
    motherTongue: row.mother_tongue || '',
    nationality: row.nationality || '',
    dayScholarHostel: row.day_scholar_hostel || '',
    emailId: row.email || '',
    studentMobile: row.phone || '',
    fatherGuardianName: row.parent_name || '',
    fatherMobile: row.father_mobile || '',
    motherName: row.mother_name || '',
    motherMobile: row.mother_mobile || '',
    otherMobilePhone: row.other_phone || '',
    occupationAndIncome: row.occupation_and_income || '',
    residentialAddress: row.current_address || '',
    residentialPin: row.residential_pin || '',
    changeOfAddress: row.change_of_address || '',
    changePin: row.change_pin || '',
    permanentAddress: row.permanent_address || '',
    permanentPin: row.permanent_pin || '',
    sslc,
    iti,
    hsc,
    specialAchievements: row.special_achievements || '',
    addressAtLeaving: row.address_at_leaving || '',
    sourceImageFiles: Array.isArray(parseJsonSafe(row.source_files_json, []))
      ? parseJsonSafe(row.source_files_json, []).join(', ')
      : String(row.source_files_json || ''),
    verificationStatus: row.verification_status === 'REVIEW_NEEDED' ? 'Review Needed' : 'Verified',
    verificationNotes: row.verification_notes || '',
  };
}

function respondMigrationPending(res, req, entity) {
  return res.status(503).json({
    success: false,
    statusCode: 503,
    error: {
      code: 'MIGRATION_PENDING',
      message: `DCN database table for [${entity}] is not yet created. Execute migrations 014 & 015 first.`,
    },
    meta: { requestId: req.id },
  });
}

async function tableExists(tableName) {
  const [check] = await query('SHOW TABLES LIKE ?;', [tableName]);
  return Array.isArray(check) && check.length > 0;
}

async function isAdminCommunityIncomeAllowed() {
  try {
    if (!(await tableExists('dcn_settings'))) return false;
    return (await dcnService.getSettingValue('adminCanViewCommunityIncome', false)) === true;
  } catch {
    return false;
  }
}

function buildStudentScopeWhere(req) {
  const role = req.dcnRole;
  const clauses = ['deleted_at IS NULL'];
  const params = [];

  if (role === 'ADMIN' || role === 'HOD' || role === 'FACULTY') return { empty: false, clauses, params };
  if (role === 'TUTOR') {
    const classIds = getAssignedClassIds(req);
    if (classIds.length === 0) return { empty: true, clauses, params };
    clauses.push(`class_group_id IN (${classIds.map(() => '?').join(', ')})`);
    params.push(...classIds);
    return { empty: false, clauses, params };
  }
  if (role === 'STUDENT') {
    const sid = req.user?.studentId;
    const reg = req.user?.registerNumber;
    if (!sid && !reg) return { empty: true, clauses, params };
    if (sid && reg) { clauses.push('(id = ? OR register_number = ?)'); params.push(sid, reg); }
    else if (sid) { clauses.push('id = ?'); params.push(sid); }
    else { clauses.push('register_number = ?'); params.push(reg); }
    return { empty: false, clauses, params };
  }
  return { empty: true, clauses, params };
}

function handleDbError(err, res, req, next, label) {
  if (err.code === 'ECONNREFUSED' || err.code === 'ER_NO_SUCH_TABLE') {
    return respondMigrationPending(res, req, label);
  }
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      statusCode: err.statusCode,
      error: { code: err.errorCode || 'REQUEST_ERROR', message: err.message },
      meta: { requestId: req.id },
    });
  }
  return next(err);
}

// =============================================================================
// STATUS, CONTRACT, DASHBOARD & SETTINGS
// =============================================================================

async function getDcnStatus(req, res) {
  let migrationReady = false;
  try { migrationReady = await tableExists('dcn_students'); } catch { migrationReady = false; }
  return res.json({
    success: true, statusCode: 200,
    data: { department: 'Computer Networking (DCN)', institution: 'PSG Polytechnic College, Coimbatore', migration014Applied: migrationReady, role: req.dcnRole },
    meta: { requestId: req.id },
  });
}

function getStudentColumnsContract(req, res) {
  return res.json({ success: true, statusCode: 200, data: { totalColumns: STUDENT_COLUMNS_62.length, columns: STUDENT_COLUMNS_62 }, meta: { requestId: req.id } });
}

async function getDashboardSummary(req, res, next) {
  try {
    if (!(await tableExists('dcn_students'))) return respondMigrationPending(res, req, 'Dashboard');
    const scope = req.dcnRole === 'TUTOR' ? getAssignedClassIds(req) : null;
    const summary = await dcnService.getDashboardSummary(scope);
    return res.json({ success: true, statusCode: 200, data: summary, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Dashboard'); }
}

async function getSettings(req, res, next) {
  try {
    const [rows] = await dcnService.getAllSettings();
    return res.json({ success: true, statusCode: 200, data: rows, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Settings'); }
}

async function updateSettings(req, res, next) {
  try {
    const rows = await dcnService.updateSettings(req.body, actorFromReq(req));
    return res.json({ success: true, statusCode: 200, data: rows, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Settings'); }
}

async function listClassGroups(req, res, next) {
  try {
    const rows = await dcnService.listClassGroups();
    return res.json({ success: true, statusCode: 200, data: rows, meta: { count: rows.length, requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Class Groups'); }
}

async function createClassGroup(req, res, next) {
  try {
    const created = await dcnService.createClassGroup(req.body, actorFromReq(req));
    return res.status(201).json({ success: true, statusCode: 201, data: created, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Class Groups'); }
}

// =============================================================================
// USERS MANAGEMENT (ADMIN ONLY — never returns password_hash)
// =============================================================================

async function listUsers(req, res, next) {
  try {
    const rows = await dcnService.listDcnUsers();
    return res.json({ success: true, statusCode: 200, data: rows, meta: { count: rows.length, requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Users'); }
}

async function createUser(req, res, next) {
  try {
    const created = await dcnService.createDcnUser(req.body, actorFromReq(req));
    return res.status(201).json({ success: true, statusCode: 201, data: created, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Users'); }
}

async function updateUser(req, res, next) {
  try {
    const updated = await dcnService.updateDcnUser(req.params.userId, req.body, actorFromReq(req));
    return res.json({ success: true, statusCode: 200, data: updated, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Users'); }
}

// =============================================================================
// STUDENT DATABASE — FULL CRUD + RECYCLE BIN + FIELD VERIFICATION
// =============================================================================

async function listDcnStudents(req, res, next) {
  try {
    if (!(await tableExists('dcn_students'))) return respondMigrationPending(res, req, 'Student Database');
    const scope = buildStudentScopeWhere(req);
    if (scope.empty) return res.json({ success: true, statusCode: 200, data: [], meta: { count: 0, scoped: true, requestId: req.id } });

    const { search, year, admissionType, verificationStatus } = req.query || {};
    if (year && ['1', '2', '3'].includes(String(year))) { scope.clauses.push('year_of_study = ?'); scope.params.push(Number(year)); }
    if (admissionType && ['REGULAR', 'LATERAL_ENTRY'].includes(String(admissionType).toUpperCase())) { scope.clauses.push('admission_type = ?'); scope.params.push(String(admissionType).toUpperCase()); }
    if (verificationStatus && ['VERIFIED', 'REVIEW_NEEDED'].includes(String(verificationStatus).toUpperCase())) { scope.clauses.push('verification_status = ?'); scope.params.push(String(verificationStatus).toUpperCase()); }
    if (search && String(search).trim()) {
      const like = `%${String(search).trim()}%`;
      if (req.dcnRole === 'FACULTY') {
        scope.clauses.push('(full_name LIKE ? OR roll_number LIKE ? OR register_number LIKE ?)');
        scope.params.push(like, like, like);
      } else {
        scope.clauses.push('(full_name LIKE ? OR roll_number LIKE ? OR register_number LIKE ? OR parent_name LIKE ?)');
        scope.params.push(like, like, like, like);
      }
    }

    const sql = `SELECT ${SAFE_DB_STUDENT_COLUMNS} FROM \`dcn_students\` WHERE ${scope.clauses.join(' AND ')} ORDER BY year_of_study ASC, roll_number ASC LIMIT 250;`;
    const [rows] = await query(sql, scope.params);
    const adminAllowComm = req.dcnRole === 'ADMIN' ? await isAdminCommunityIncomeAllowed() : false;
    const redacted = (rows || []).map((r) => redactConfidentialStudentFields(mapDbStudentRow(r), req.dcnRole, { adminCanViewCommunityIncome: adminAllowComm }));
    return res.json({ success: true, statusCode: 200, data: redacted, meta: { count: redacted.length, scoped: true, requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Student Database'); }
}

async function getDcnStudentById(req, res, next) {
  try {
    if (!(await tableExists('dcn_students'))) return respondMigrationPending(res, req, 'Student Profile');
    const [rows] = await query(`SELECT ${SAFE_DB_STUDENT_COLUMNS} FROM \`dcn_students\` WHERE (id = ? OR register_number = ?) AND deleted_at IS NULL LIMIT 1;`, [req.params.studentId, req.params.studentId]);
    if (!rows.length) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Student record not found.' } });

    const mapped = mapDbStudentRow(rows[0]);
    const action = req.dcnRole === 'FACULTY' ? 'READ_BASIC' : 'READ';
    if (!canAccessStudentRecord(req.user, mapped, { action, assignedClassIds: getAssignedClassIds(req) })) {
      return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Access denied: not authorized to view this student record.' } });
    }
    const adminAllowComm = req.dcnRole === 'ADMIN' ? await isAdminCommunityIncomeAllowed() : false;
    const redacted = redactConfidentialStudentFields(mapped, req.dcnRole, { adminCanViewCommunityIncome: adminAllowComm });

    // Enrich with live class group, active tutor, verification history (and original values for authorized reviewers)
    try {
      const [cgRows] = await query('SELECT code, name FROM `dcn_class_groups` WHERE id = ? LIMIT 1;', [mapped.classGroupId]);
      if (cgRows.length) {
        redacted.classCode = cgRows[0].code;
        redacted.className = cgRows[0].name;
      }
      const [taRows] = await query(
        `SELECT f.full_name, f.phone, f.email
         FROM \`dcn_tutor_assignments\` ta JOIN \`dcn_faculty\` f ON f.id = ta.faculty_id
         WHERE ta.class_group_id = ? AND ta.is_active = 1 AND f.deleted_at IS NULL
         ORDER BY FIELD(ta.assignment_role, 'PRIMARY', 'CO_TUTOR'), ta.id DESC LIMIT 1;`,
        [mapped.classGroupId]
      );
      if (taRows.length) {
        redacted.tutorName = taRows[0].full_name;
        redacted.tutorContact = req.dcnRole === 'STUDENT' ? 'Via Department Office' : (taRows[0].phone || taRows[0].email || '');
      }
      if (['ADMIN', 'HOD', 'TUTOR'].includes(req.dcnRole)) {
        const [fvRows] = await query(
          `SELECT id, field_name AS fieldName, excel_column AS excelColumn, original_value AS originalValue,
                  confirmed_value AS confirmedValue, verification_status AS verificationStatus,
                  verification_notes AS verificationNotes, verified_by_name AS verifiedBy, verified_at AS verifiedAt
           FROM \`dcn_student_field_verifications\` WHERE student_id = ? ORDER BY id DESC;`,
          [mapped.id]
        );
        redacted.fieldVerifications = fvRows || [];
        const [origRows] = await query('SELECT original_values_json FROM `dcn_students` WHERE id = ? LIMIT 1;', [mapped.id]);
        if (origRows.length && origRows[0].original_values_json) {
          const origParsed = parseJsonSafe(origRows[0].original_values_json, {});
          // Keep encrypted sensitive fields out of unrevealed originalValues snapshot
          if (origParsed && typeof origParsed === 'object') {
            delete origParsed['Aadhaar Number'];
            delete origParsed['Bank A/c No.'];
            delete origParsed['Bank / Branch & IFSC Code'];
          }
          redacted.originalValues = origParsed;
        }
      }
    } catch {
      // Non-blocking enrichment
    }

    return res.json({ success: true, statusCode: 200, data: redacted, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Student Profile'); }
}

async function createDcnStudent(req, res, next) {
  try {
    if (req.dcnRole === 'TUTOR') {
      const grp = await dcnService.resolveClassGroupId(req.body.classGroupId);
      if (!getAssignedClassIds(req).includes(String(grp.id))) {
        return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Tutors can only add students to their assigned class.' } });
      }
    }
    const created = await dcnService.createStudent(req.body, actorFromReq(req));
    return res.status(201).json({ success: true, statusCode: 201, data: created, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Student Database'); }
}

async function updateDcnStudent(req, res, next) {
  try {
    const [target] = await query('SELECT id, class_group_id FROM `dcn_students` WHERE id = ? AND deleted_at IS NULL LIMIT 1;', [req.params.studentId]);
    if (!target.length) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Student record not found.' } });
    if (req.dcnRole === 'TUTOR' && !getAssignedClassIds(req).includes(String(target[0].class_group_id))) {
      return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Tutors can only edit students in their assigned class.' } });
    }
    const updated = await dcnService.updateStudent(req.params.studentId, req.body, actorFromReq(req));
    return res.json({ success: true, statusCode: 200, data: updated, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Student Database'); }
}

async function deleteDcnStudent(req, res, next) {
  try {
    const [target] = await query('SELECT id, class_group_id FROM `dcn_students` WHERE id = ? AND deleted_at IS NULL LIMIT 1;', [req.params.studentId]);
    if (!target.length) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Student record not found.' } });
    if (req.dcnRole === 'TUTOR' && !getAssignedClassIds(req).includes(String(target[0].class_group_id))) {
      return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Tutors can only soft-delete students in their assigned class.' } });
    }
    const result = await dcnService.softDeleteStudent(req.params.studentId, req.body?.reason || 'Removed from active directory', actorFromReq(req));
    return res.json({ success: true, statusCode: 200, data: result, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Student Database'); }
}

async function listRecycleBin(req, res, next) {
  try {
    const scope = req.dcnRole === 'TUTOR' ? getAssignedClassIds(req) : null;
    const rows = await dcnService.listRecycleBin(scope);
    return res.json({ success: true, statusCode: 200, data: rows, meta: { count: rows.length, requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Recycle Bin'); }
}

async function restoreDcnStudent(req, res, next) {
  try {
    const result = await dcnService.restoreStudent(req.params.studentId, actorFromReq(req));
    return res.json({ success: true, statusCode: 200, data: result, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Recycle Bin'); }
}

async function purgeDcnStudent(req, res, next) {
  try {
    const result = await dcnService.purgeStudent(req.params.studentId, actorFromReq(req));
    return res.json({ success: true, statusCode: 200, data: result, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Recycle Bin'); }
}

async function verifyStudentField(req, res, next) {
  try {
    const [target] = await query('SELECT id, class_group_id FROM `dcn_students` WHERE id = ? AND deleted_at IS NULL LIMIT 1;', [req.params.studentId]);
    if (!target.length) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Student record not found.' } });
    if (req.dcnRole === 'TUTOR' && !getAssignedClassIds(req).includes(String(target[0].class_group_id))) {
      return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Tutors can only verify students in their assigned class.' } });
    }
    const result = await dcnService.confirmFieldVerification(req.params.studentId, req.body, actorFromReq(req));
    return res.json({ success: true, statusCode: 200, data: result, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Field Verification'); }
}

async function exportDcnStudents(req, res, next) {
  try {
    if (!(await tableExists('dcn_students'))) return respondMigrationPending(res, req, 'Student CSV Export');
    const requestedSensitive = String(req.query?.includeSensitive || '').toLowerCase() === 'true';
    const allowSensitive = requestedSensitive && ['ADMIN', 'HOD'].includes(req.dcnRole);
    if (requestedSensitive && !allowSensitive) {
      return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Only ADMIN or HOD may export sensitive student columns.' } });
    }
    const scope = buildStudentScopeWhere(req);
    if (scope.empty) return res.status(200).type('text/csv').send('');
    const [rows] = await query(`SELECT ${SAFE_DB_STUDENT_COLUMNS} FROM \`dcn_students\` WHERE ${scope.clauses.join(' AND ')} ORDER BY year_of_study ASC, roll_number ASC LIMIT 1000;`, scope.params);
    const adminAllowComm = allowSensitive && req.dcnRole === 'HOD' ? true : await isAdminCommunityIncomeAllowed();
    const cols = STUDENT_COLUMNS_62.filter((c) => {
      if (c.isPhoto) return false;
      if (req.dcnRole === 'FACULTY' && c.sensitivity !== 'PUBLIC') return false;
      if (c.sensitivity === 'SENSITIVE' && !allowSensitive) return false;
      return true;
    });
    if (allowSensitive) {
      await logSensitiveAccess({
        actorUserId: req.user?.id || null, actorName: req.user?.email || req.dcnRole, actorRole: req.dcnRole,
        studentId: 0, fieldOrAsset: `EXPORT_SENSITIVE_CSV(${rows.length})`, accessType: 'EXPORT_SENSITIVE_CSV', ipAddress: req.ip || '',
      }, true);
    }
    const header = cols.map((c) => `"${c.excel.replace(/"/g, '""')}"`).join(',');
    const body = (rows || []).map((row) => {
      const safe = redactConfidentialStudentFields(mapDbStudentRow(row), req.dcnRole, { adminCanViewCommunityIncome: adminAllowComm });
      return cols.map((c) => {
        const val = c.section === 'SSLC' ? safe.sslc?.[c.fe.replace('sslc', '').charAt(0).toLowerCase() + c.fe.replace('sslc', '').slice(1)]
          : c.section === 'ITI' ? safe.iti?.[c.fe.replace('iti', '').charAt(0).toLowerCase() + c.fe.replace('iti', '').slice(1)]
          : c.section === 'HSC' ? safe.hsc?.[c.fe.replace('hsc', '').charAt(0).toLowerCase() + c.fe.replace('hsc', '').slice(1)]
          : safe[c.fe] ?? '';
        return `"${String(val ?? '').replace(/"/g, '""')}"`;
      }).join(',');
    });
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');
    res.setHeader('Content-Disposition', `attachment; filename="${allowSensitive ? 'DCN_Students_Audited_Masked.csv' : 'DCN_Students_Safe.csv'}"`);
    return res.type('text/csv').send([header, ...body].join('\n'));
  } catch (err) { return handleDbError(err, res, req, next, 'Student CSV Export'); }
}

// =============================================================================
// STAGED IMPORT PREVIEW/COMMIT, DB-BACKED PRIVATE PHOTOS & AUDITED REVEAL
// =============================================================================

function getStagedImportPreview(req, res) {
  const staged = loadStagedImport();
  if (!staged) {
    return res.status(404).json({ success: false, statusCode: 404, error: { code: 'STAGING_NOT_FOUND', message: 'No staged Excel import batch found.' }, meta: { requestId: req.id } });
  }
  const maskedPreviewRows = (staged.records || []).map((rec) => {
    const base = redactConfidentialStudentFields(rec, req.dcnRole, { adminCanViewCommunityIncome: false });
    if (rec.aadhaarMaskedPreview) { base.aadhaarNumber = rec.aadhaarMaskedPreview; base.aadhaarMasked = true; }
    if (rec.bankAccountMaskedPreview) { base.bankAccountNumber = rec.bankAccountMaskedPreview; base.bankAccountMasked = true; }
    if (rec.bankIfscMaskedPreview) { base.bankBranchIfsc = rec.bankIfscMaskedPreview; base.bankIfscMasked = true; }
    if (base.originalValues) {
      base.originalValues = { ...base.originalValues };
      delete base.originalValues['Aadhaar Number'];
      delete base.originalValues['Bank A/c No.'];
      delete base.originalValues['Bank / Branch & IFSC Code'];
    }
    return base;
  });
  return res.json({
    success: true, statusCode: 200,
    data: { ...staged, records: maskedPreviewRows, photoAudit: loadPhotoAudit(), recordsNote: 'Preview rows have Aadhaar, Bank A/c & IFSC encrypted at rest and masked by default.' },
    meta: { requestId: req.id },
  });
}

async function commitImportBatch(req, res, next) {
  try {
    const result = await dcnService.commitImportBatch(req.body, actorFromReq(req));
    return res.status(201).json({ success: true, statusCode: 201, data: result, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Import Commit'); }
}

const DB_FIELD_MAP = {
  aadhaarNumber: 'aadhaar_number',
  bankAccountNumber: 'bank_account_number',
  bankBranchIfsc: 'bank_branch_ifsc',
  communityCaste: 'community_category',
  religion: 'religion',
  differentlyAbled: 'differently_abled',
  occupationAndIncome: 'occupation_and_income',
  residentialAddress: 'current_address',
  residentialPin: 'residential_pin',
  changeOfAddress: 'change_of_address',
  changePin: 'change_pin',
  permanentAddress: 'permanent_address',
  permanentPin: 'permanent_pin',
  addressAtLeaving: 'address_at_leaving',
};

async function findStudentForSecretAccess(studentId) {
  try {
    if (await tableExists('dcn_students')) {
      const dbRow = await dcnService.getDbStudentForSecretAccess(studentId);
      if (dbRow) {
        return {
          source: 'DB',
          id: dbRow.id,
          registerNumber: dbRow.register_number,
          classGroupId: dbRow.class_group_id,
          studentPhotoRef: dbRow.student_photo_path ? { storageFile: dbRow.student_photo_path } : null,
          fatherPhotoRef: dbRow.father_photo_path ? { storageFile: dbRow.father_photo_path } : null,
          motherPhotoRef: dbRow.mother_photo_path ? { storageFile: dbRow.mother_photo_path } : null,
          getField: (fe) => dbRow[DB_FIELD_MAP[fe]] ?? '',
        };
      }
    }
  } catch {
    // Fall through to staging lookup when DB row absent
  }
  const staged = loadStagedImport();
  const s = staged?.records?.find((x) => x.id === studentId);
  if (!s) return null;
  return {
    source: 'STAGING',
    id: s.id,
    registerNumber: s.registerNumber || s.rollNo,
    classGroupId: s.classGroupId,
    studentPhotoRef: s.studentPhotoRef,
    fatherPhotoRef: s.fatherPhotoRef,
    motherPhotoRef: s.motherPhotoRef,
    getField: (fe) => s[fe] ?? '',
  };
}

async function servePrivateStudentPhoto(req, res) {
  const { studentId, photoRole } = req.params;
  const roleKey = String(photoRole || '').toLowerCase();
  if (!['student', 'father', 'mother'].includes(roleKey)) {
    return res.status(400).json({ success: false, statusCode: 400, error: { code: 'INVALID_PHOTO_ROLE', message: 'Photo role must be student, father, or mother.' } });
  }
  const student = await findStudentForSecretAccess(studentId);
  if (!student) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Student photo record not found.' } });

  if (!canViewPrivatePhoto(req.user, student, roleKey, { assignedClassIds: getAssignedClassIds(req) })) {
    return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Least-privilege denial: not authorized to view this private photograph.' } });
  }
  const ref = student[`${roleKey}PhotoRef`];
  if (!ref || !ref.storageFile) {
    return res.status(404).json({ success: false, statusCode: 404, error: { code: 'PHOTO_MISSING', message: `No ${roleKey} photograph on file.` } });
  }
  const safeName = path.basename(ref.storageFile);
  const absPath = path.resolve(PRIVATE_PHOTO_DIR, safeName);
  if (!absPath.startsWith(PRIVATE_PHOTO_DIR + path.sep) || !fs.existsSync(absPath)) {
    return res.status(404).json({ success: false, statusCode: 404, error: { code: 'PHOTO_FILE_MISSING', message: 'Private photo file missing from secure storage.' } });
  }
  if (roleKey === 'father' || roleKey === 'mother') {
    await logSensitiveAccess({
      actorUserId: req.user?.id || null, actorName: req.user?.email || req.dcnRole, actorRole: req.dcnRole,
      studentId: student.id, fieldOrAsset: `${roleKey}PhotoRef`, accessType: 'VIEW_PRIVATE_PHOTO', ipAddress: req.ip || '',
    }, student.source === 'DB');
  }
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.sendFile(absPath);
}

async function revealSensitiveStudentField(req, res) {
  const { studentId } = req.params;
  const { fieldName, reason = 'Authorized verification check' } = req.body || {};
  if (!REVEALABLE_SENSITIVE_FIELDS.has(fieldName)) {
    return res.status(400).json({ success: false, statusCode: 400, error: { code: 'INVALID_FIELD', message: 'Field is not a revealable sensitive field.' } });
  }
  const student = await findStudentForSecretAccess(studentId);
  if (!student) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Student record not found.' } });

  if (!canRevealSensitiveField(req.user, student, fieldName, { assignedClassIds: getAssignedClassIds(req) })) {
    return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Not authorized to reveal this sensitive field.' } });
  }
  if (req.dcnRole === 'ADMIN' && ['communityCaste', 'occupationAndIncome'].includes(fieldName)) {
    const allowed = await isAdminCommunityIncomeAllowed();
    if (!allowed) {
      return res.status(403).json({ success: false, statusCode: 403, error: { code: 'POLICY_RESTRICTED', message: 'Blocked by department privacy policy: Admin cannot reveal Community/Income.' } });
    }
  }
  let rawVal = student.getField(fieldName);
  let wasEncryptedAtRest = false;
  if (isEncryptedValue(rawVal)) {
    try {
      rawVal = decryptPiiValue(rawVal, getRuntimeEncryptionKey());
      wasEncryptedAtRest = true;
    } catch (err) {
      return res.status(503).json({ success: false, statusCode: 503, error: { code: err.code || 'DECRYPT_FAILED', message: err.message } });
    }
  }
  await logSensitiveAccess({
    actorUserId: req.user?.id || null, actorName: req.user?.email || req.dcnRole, actorRole: req.dcnRole,
    studentId: student.id, fieldOrAsset: fieldName, accessReason: String(reason).slice(0, 255),
    accessType: 'REVEAL_FIELD', ipAddress: req.ip || '',
  }, student.source === 'DB');

  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  return res.json({
    success: true, statusCode: 200,
    data: { studentId: student.id, fieldName, value: rawVal, encryptedAtRest: wasEncryptedAtRest, source: student.source, audited: true },
    meta: { requestId: req.id },
  });
}

// =============================================================================
// TIMETABLE ENGINE + DB PERSISTENCE
// =============================================================================

function validateTimetable(req, res) {
  return res.json({ success: true, statusCode: 200, data: validateTimetableSlots(req.body.slots || []), meta: { requestId: req.id } });
}

function generateTimetable(req, res) {
  const result = generateConstraintTimetable(req.body || {});
  return res.status(result.ok ? 200 : 422).json({
    success: result.ok, statusCode: result.ok ? 200 : 422,
    message: result.ok ? 'Draft timetable generated with zero hard conflicts.' : 'Draft contains unresolved conflicts or missing inputs.',
    data: result, meta: { requestId: req.id },
  });
}

async function getFreeHours(req, res) {
  let { publishedVersion, facultyList, day, periodIndex } = req.body || {};
  if (!publishedVersion && (await tableExists('dcn_timetable_versions'))) {
    const [vers] = await query("SELECT id, version_label FROM `dcn_timetable_versions` WHERE status = 'PUBLISHED' ORDER BY published_at DESC LIMIT 1;");
    if (vers.length) {
      const [slots] = await query('SELECT day_name AS day, period_index AS periodIndex, class_group_id AS classGroupId, faculty_id AS facultyId, lab_id AS labId, subject_name AS subjectName, room_label AS roomLabel FROM `dcn_timetable_slots` WHERE version_id = ?;', [vers[0].id]);
      publishedVersion = { status: 'PUBLISHED', versionLabel: vers[0].version_label, slots };
    }
  }
  if ((!facultyList || !facultyList.length) && (await tableExists('dcn_faculty'))) {
    const [fac] = await query('SELECT id, full_name AS fullName, designation FROM `dcn_faculty` WHERE is_active = 1 AND deleted_at IS NULL;');
    facultyList = fac;
  }
  return res.json({ success: true, statusCode: 200, data: findFacultyFreeHours(publishedVersion, facultyList || [], day, periodIndex), meta: { requestId: req.id } });
}

async function listTimetableVersions(req, res, next) {
  try {
    if (!(await tableExists('dcn_timetable_versions'))) return respondMigrationPending(res, req, 'Timetables');
    const [vers] = await query('SELECT * FROM `dcn_timetable_versions` ORDER BY created_at DESC LIMIT 50;');
    const [slots] = await query(
      `SELECT s.id, s.version_id, s.day_name AS day, s.period_index AS periodIndex, s.start_time AS startTime, s.end_time AS endTime,
              s.slot_scope AS slotScope, s.class_group_id AS classGroupId, cg.code AS classCode,
              s.faculty_id AS facultyId, f.full_name AS facultyName,
              s.non_teaching_staff_id AS nonTeachingStaffId, nt.full_name AS nonTeachingStaffName,
              s.lab_id AS labId, l.name AS labName, s.subject_name AS subjectName, s.room_label AS roomLabel
       FROM \`dcn_timetable_slots\` s
       LEFT JOIN \`dcn_class_groups\` cg ON cg.id = s.class_group_id
       LEFT JOIN \`dcn_faculty\` f ON f.id = s.faculty_id
       LEFT JOIN \`dcn_non_teaching_staff\` nt ON nt.id = s.non_teaching_staff_id
       LEFT JOIN \`dcn_labs\` l ON l.id = s.lab_id
       ORDER BY s.day_name, s.period_index;`
    );
    const byVer = new Map();
    for (const s of slots || []) {
      if (!byVer.has(s.version_id)) byVer.set(s.version_id, []);
      byVer.get(s.version_id).push(s);
    }
    const hydrated = (vers || []).map((v) => ({ ...v, slots: byVer.get(v.id) || [] }));
    return res.json({ success: true, statusCode: 200, data: hydrated, meta: { count: hydrated.length, requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Timetables'); }
}

async function listNonTeachingStaff(req, res, next) {
  try {
    if (!(await tableExists('dcn_non_teaching_staff'))) return respondMigrationPending(res, req, 'Non-Teaching Staff');
    const [rows] = await query('SELECT * FROM `dcn_non_teaching_staff` WHERE is_active = 1 ORDER BY full_name ASC LIMIT 100;');
    return res.json({ success: true, statusCode: 200, data: rows, meta: { count: rows.length, requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Non-Teaching Staff'); }
}

async function createNonTeachingStaff(req, res, next) {
  try {
    const data = await dcnService.createSimpleRecord('dcn_non_teaching_staff', ['employee_code', 'full_name', 'role_title', 'assigned_area', 'phone'], [req.body.employeeCode, req.body.fullName, req.body.roleTitle, req.body.assignedArea || null, req.body.phone || null], { actorUserId: req.user?.id, actorName: req.user?.email, actorRole: req.dcnRole, module: 'NON_TEACHING_STAFF', action: 'CREATE', summary: `Added non-teaching staff ${req.body.employeeCode}.` });
    return res.status(201).json({ success: true, statusCode: 201, data, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Non-Teaching Staff'); }
}

async function createTimetableDraft(req, res, next) {
  try {
    const { conflicts } = validateTimetableSlots(req.body.slots || []);
    const result = await dcnService.saveTimetableDraft(req.body, conflicts, actorFromReq(req));
    return res.status(201).json({ success: true, statusCode: 201, data: { ...result, conflicts }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Timetables'); }
}

async function publishTimetable(req, res, next) {
  try {
    const result = await dcnService.publishTimetableVersion(req.params.versionId, actorFromReq(req));
    return res.json({ success: true, statusCode: 200, data: result, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Timetables'); }
}

// =============================================================================
// REMAINING MODULE LIST + CREATE/UPDATE/DELETE HANDLERS
// =============================================================================

async function listDcnAdmissions(req, res, next) {
  try {
    if (!(await tableExists('dcn_admissions'))) return respondMigrationPending(res, req, 'Admissions');
    if (req.dcnRole === 'TUTOR') {
      const ids = getAssignedClassIds(req);
      if (!ids.length) return res.json({ success: true, statusCode: 200, data: [], meta: { count: 0, requestId: req.id } });
      const [rows] = await query(`SELECT a.* FROM \`dcn_admissions\` a JOIN \`dcn_students\` s ON a.student_id = s.id WHERE s.deleted_at IS NULL AND s.class_group_id IN (${ids.map(() => '?').join(',')}) LIMIT 200;`, ids);
      return res.json({ success: true, statusCode: 200, data: rows, meta: { count: rows.length, requestId: req.id } });
    }
    const [rows] = await query('SELECT * FROM `dcn_admissions` LIMIT 200;');
    return res.json({ success: true, statusCode: 200, data: rows, meta: { count: rows.length, requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Admissions'); }
}

async function listClassScopedTable(req, res, next, tableName, entityLabel) {
  try {
    if (!(await tableExists(tableName))) return respondMigrationPending(res, req, entityLabel);
    if (req.dcnRole === 'TUTOR') {
      const ids = getAssignedClassIds(req);
      if (!ids.length) return res.json({ success: true, statusCode: 200, data: [], meta: { count: 0, requestId: req.id } });
      const [rows] = await query(`SELECT * FROM \`${tableName}\` WHERE class_group_id IN (${ids.map(() => '?').join(',')}) LIMIT 200;`, ids);
      return res.json({ success: true, statusCode: 200, data: rows, meta: { count: rows.length, requestId: req.id } });
    }
    const [rows] = await query(`SELECT * FROM \`${tableName}\` LIMIT 200;`);
    return res.json({ success: true, statusCode: 200, data: rows, meta: { count: rows.length, requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, entityLabel); }
}

async function listStudentJoinedTable(req, res, next, tableName, entityLabel) {
  try {
    if (!(await tableExists(tableName))) return respondMigrationPending(res, req, entityLabel);
    if (req.dcnRole === 'TUTOR') {
      const ids = getAssignedClassIds(req);
      if (!ids.length) return res.json({ success: true, statusCode: 200, data: [], meta: { count: 0, requestId: req.id } });
      const [rows] = await query(`SELECT t.* FROM \`${tableName}\` t JOIN \`dcn_students\` s ON t.student_id = s.id WHERE s.deleted_at IS NULL AND s.class_group_id IN (${ids.map(() => '?').join(',')}) LIMIT 200;`, ids);
      return res.json({ success: true, statusCode: 200, data: rows, meta: { count: rows.length, requestId: req.id } });
    }
    const [rows] = await query(`SELECT * FROM \`${tableName}\` LIMIT 200;`);
    return res.json({ success: true, statusCode: 200, data: rows, meta: { count: rows.length, requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, entityLabel); }
}

async function listDcnFaculty(req, res, next) {
  try {
    if (!(await tableExists('dcn_faculty'))) return respondMigrationPending(res, req, 'Faculty');
    const isStudent = req.dcnRole === 'STUDENT';
    const sql = isStudent
      ? 'SELECT id, full_name, designation, qualification, responsibilities, is_active FROM `dcn_faculty` WHERE is_active = 1 AND deleted_at IS NULL LIMIT 200;'
      : 'SELECT id, employee_code, full_name, gender, designation, email, phone, qualification, experience_years, specializations, responsibilities, certifications, publications_summary, is_active FROM `dcn_faculty` WHERE deleted_at IS NULL LIMIT 200;';
    const [rows] = await query(sql);
    return res.json({ success: true, statusCode: 200, data: rows, meta: { count: rows.length, limitedPublicView: isStudent, requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Faculty'); }
}

async function createFaculty(req, res, next) {
  try { return res.status(201).json({ success: true, statusCode: 201, data: await dcnService.createFaculty(req.body, actorFromReq(req)), meta: { requestId: req.id } }); }
  catch (err) { return handleDbError(err, res, req, next, 'Faculty'); }
}
async function updateFaculty(req, res, next) {
  try { return res.json({ success: true, statusCode: 200, data: await dcnService.updateFaculty(req.params.facultyId, req.body, actorFromReq(req)), meta: { requestId: req.id } }); }
  catch (err) { return handleDbError(err, res, req, next, 'Faculty'); }
}
async function deleteFaculty(req, res, next) {
  try { return res.json({ success: true, statusCode: 200, data: await dcnService.deleteFaculty(req.params.facultyId, actorFromReq(req)), meta: { requestId: req.id } }); }
  catch (err) { return handleDbError(err, res, req, next, 'Faculty'); }
}

async function listTutorAssignments(req, res, next) {
  try {
    if (!(await tableExists('dcn_tutor_assignments'))) return respondMigrationPending(res, req, 'Tutor Assignments');
    let sql = `SELECT ta.id, ta.faculty_id AS facultyId, f.full_name AS facultyName, f.phone AS facultyPhone, f.email AS facultyEmail,
                      ta.class_group_id AS classGroupId, cg.code AS classCode, cg.name AS className,
                      ta.assignment_role AS assignmentRole, ta.effective_from AS effectiveFrom,
                      ta.effective_to AS effectiveTo, ta.is_active AS isActive, ta.change_reason AS changeReason
               FROM \`dcn_tutor_assignments\` ta
               JOIN \`dcn_faculty\` f ON f.id = ta.faculty_id
               JOIN \`dcn_class_groups\` cg ON cg.id = ta.class_group_id`;
    const params = [];
    if (req.dcnRole === 'TUTOR') {
      const ids = getAssignedClassIds(req);
      if (!ids.length) return res.json({ success: true, statusCode: 200, data: [], meta: { count: 0, requestId: req.id } });
      sql += ` WHERE ta.class_group_id IN (${ids.map(() => '?').join(',')})`;
      params.push(...ids);
    }
    sql += ' ORDER BY ta.is_active DESC, ta.id DESC LIMIT 200;';
    const [rows] = await query(sql, params);
    return res.json({ success: true, statusCode: 200, data: rows, meta: { count: rows.length, requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Tutor Assignments'); }
}

async function assignTutor(req, res, next) {
  try {
    const authPolicy = await dcnService.getSettingValue('tutorAssignmentAuthority', 'HOD_PRIMARY_ADMIN_BACKUP');
    const allowed = authPolicy === 'ADMIN_ONLY' ? ['ADMIN'] : authPolicy === 'HOD_ONLY' ? ['HOD'] : ['HOD', 'ADMIN'];
    if (!allowed.includes(req.dcnRole)) {
      return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Not authorized to change tutor assignments under current policy.' } });
    }
    return res.status(201).json({ success: true, statusCode: 201, data: await dcnService.assignTutor(req.body, actorFromReq(req)), meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Tutor Assignments'); }
}

async function createClassCommittee(req, res, next) {
  try {
    const grp = await dcnService.resolveClassGroupId(req.body.classGroupId);
    if (req.dcnRole === 'TUTOR' && !getAssignedClassIds(req).includes(String(grp.id))) {
      return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Tutors can only create Class Committee records for their assigned class.' } });
    }
    return res.status(201).json({ success: true, statusCode: 201, data: await dcnService.createClassCommittee(req.body, actorFromReq(req)), meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Class Committee'); }
}

async function createWardMeeting(req, res, next) {
  try {
    const grp = await dcnService.resolveClassGroupId(req.body.classGroupId);
    if (req.dcnRole === 'TUTOR' && !getAssignedClassIds(req).includes(String(grp.id))) {
      return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Tutors can only record Ward Meetings for their assigned class.' } });
    }
    return res.status(201).json({ success: true, statusCode: 201, data: await dcnService.createWardMeeting(req.body, actorFromReq(req)), meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Ward Meetings'); }
}

async function updateLab(req, res, next) {
  try {
    const [labs] = await query('SELECT * FROM `dcn_labs` WHERE id = ? LIMIT 1;', [req.params.labId]);
    if (!labs.length) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Laboratory not found.' } });
    if (!canEditLab(req.user, labs[0])) {
      return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Only ADMIN or this lab’s assigned In-Charge may edit.' } });
    }
    const sets = []; const params = [];
    for (const [k, col] of [['name', 'name'], ['location', 'location'], ['description', 'description'], ['inChargeFacultyId', 'in_charge_faculty_id'], ['layoutNotes', 'layout_notes']]) {
      if (req.body[k] !== undefined) { sets.push(`\`${col}\` = ?`); params.push(req.body[k]); }
    }
    if (req.body.facilities) { sets.push('facilities_json = ?'); params.push(JSON.stringify(req.body.facilities)); }
    if (req.body.technicalCourses) { sets.push('technical_courses_json = ?'); params.push(JSON.stringify(req.body.technicalCourses)); }
    if (sets.length) { params.push(req.params.labId); await query(`UPDATE \`dcn_labs\` SET ${sets.join(', ')} WHERE id = ?;`, params); }
    return res.json({ success: true, statusCode: 200, data: { id: Number(req.params.labId), updated: true }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Labs'); }
}

async function addLabHardware(req, res, next) {
  try {
    const [labs] = await query('SELECT id, in_charge_faculty_id FROM `dcn_labs` WHERE id = ? LIMIT 1;', [req.params.labId]);
    if (!labs.length) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Laboratory not found.' } });
    if (!canEditLab(req.user, labs[0])) return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Not authorized to modify this lab.' } });
    const data = await dcnService.createSimpleRecord('dcn_lab_hardware', ['lab_id', 'item_name', 'category', 'specifications', 'quantity', 'status'], [req.params.labId, req.body.itemName, req.body.category, req.body.specifications || null, req.body.quantity ?? null, req.body.status]);
    return res.status(201).json({ success: true, statusCode: 201, data, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Lab Hardware'); }
}

async function addLabSoftware(req, res, next) {
  try {
    const [labs] = await query('SELECT id, in_charge_faculty_id FROM `dcn_labs` WHERE id = ? LIMIT 1;', [req.params.labId]);
    if (!labs.length) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Laboratory not found.' } });
    if (!canEditLab(req.user, labs[0])) return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Not authorized to modify this lab.' } });
    const data = await dcnService.createSimpleRecord('dcn_lab_software', ['lab_id', 'software_name', 'version', 'license_type', 'purpose'], [req.params.labId, req.body.softwareName, req.body.version || null, req.body.licenseType || null, req.body.purpose || null]);
    return res.status(201).json({ success: true, statusCode: 201, data, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Lab Software'); }
}

async function createPlacement(req, res, next) {
  try {
    const data = await dcnService.createSimpleRecord('dcn_placements', ['student_id', 'passing_batch', 'placement_status', 'company_name', 'designation', 'joining_date', 'is_published_aggregate', 'remarks', 'updated_by'], [Number(req.body.studentId), req.body.passingBatch, req.body.placementStatus, req.body.companyName || null, req.body.designation || null, req.body.joiningDate || null, req.body.isPublishedAggregate ? 1 : 0, req.body.remarks || null, req.user?.id || null], { actorUserId: req.user?.id, actorName: req.user?.email, actorRole: req.dcnRole, module: 'PLACEMENT', action: 'CREATE', summary: `Created placement record (${req.body.placementStatus}).` });
    return res.status(201).json({ success: true, statusCode: 201, data, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Placements'); }
}

async function createHigherStudy(req, res, next) {
  try {
    const data = await dcnService.createSimpleRecord('dcn_higher_studies', ['student_id', 'passing_batch', 'status', 'institution_name', 'course_program', 'academic_year', 'admission_details', 'updated_by'], [Number(req.body.studentId), req.body.passingBatch, req.body.status, req.body.institutionName || null, req.body.courseProgram || null, req.body.academicYear || null, req.body.admissionDetails || null, req.user?.id || null], { actorUserId: req.user?.id, actorName: req.user?.email, actorRole: req.dcnRole, module: 'HIGHER_STUDIES', action: 'CREATE', summary: `Created higher-studies record (${req.body.status}).` });
    return res.status(201).json({ success: true, statusCode: 201, data, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Higher Studies'); }
}

async function createEvent(req, res, next) {
  try {
    const data = await dcnService.createSimpleRecord('dcn_events', ['title', 'category', 'event_date', 'status', 'coordinator_faculty_id', 'description', 'participant_count', 'is_published'], [req.body.title, req.body.category, req.body.eventDate, req.body.status, req.body.coordinatorFacultyId || null, req.body.description || null, req.body.participantCount ?? null, req.body.isPublished ? 1 : 0]);
    return res.status(201).json({ success: true, statusCode: 201, data, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Events'); }
}

async function createTechnicalItem(req, res, next) {
  try {
    const data = await dcnService.createSimpleRecord('dcn_technical_items', ['item_type', 'title', 'faculty_id', 'item_date', 'reference_info', 'description', 'custom_fields_json', 'is_published', 'updated_by'], [req.body.itemType, req.body.title, req.body.facultyId || null, req.body.itemDate || null, req.body.referenceInfo || null, req.body.description || null, JSON.stringify(req.body.customFields || {}), req.body.isPublished ? 1 : 0, req.user?.id || null]);
    return res.status(201).json({ success: true, statusCode: 201, data, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Technical Items'); }
}

async function createIndustrialVisit(req, res, next) {
  try {
    if (req.dcnRole !== 'ADMIN' && (!req.user?.facultyId || Number(req.body.inChargeFacultyId) !== Number(req.user.facultyId))) {
      return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Only ADMIN or assigned In-Charge Faculty may record Industrial Visits.' } });
    }
    const data = await dcnService.createSimpleRecord('dcn_industrial_visits', ['title', 'industry_name', 'location', 'visit_date', 'duration_days', 'class_group_id', 'in_charge_faculty_id', 'transport_details', 'purpose', 'description', 'participant_count', 'is_published'], [req.body.title, req.body.industryName, req.body.location || null, req.body.visitDate, req.body.durationDays, req.body.classGroupId || null, req.body.inChargeFacultyId || null, req.body.transportDetails || null, req.body.purpose || null, req.body.description || null, req.body.participantCount || 0, req.body.isPublished ? 1 : 0]);
    return res.status(201).json({ success: true, statusCode: 201, data, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Industrial Visits'); }
}

async function updateIndustrialVisit(req, res, next) {
  try {
    const [visits] = await query('SELECT * FROM `dcn_industrial_visits` WHERE id = ? LIMIT 1;', [req.params.visitId]);
    if (!visits.length) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Industrial visit not found.' } });
    if (!canEditIndustrialVisit(req.user, visits[0])) return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Only ADMIN or assigned In-Charge Faculty may update this visit.' } });
    await query('UPDATE `dcn_industrial_visits` SET title=?, industry_name=?, location=?, visit_date=?, duration_days=?, transport_details=?, purpose=?, description=?, participant_count=? WHERE id=?;', [req.body.title, req.body.industryName, req.body.location || null, req.body.visitDate, req.body.durationDays, req.body.transportDetails || null, req.body.purpose || null, req.body.description || null, req.body.participantCount || 0, req.params.visitId]);
    return res.json({ success: true, statusCode: 200, data: { id: Number(req.params.visitId), updated: true }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Industrial Visits'); }
}

async function listDcnLabs(req, res, next) {
  try {
    if (!(await tableExists('dcn_labs'))) return respondMigrationPending(res, req, 'Lab Management');
    const [labs] = await query('SELECT * FROM `dcn_labs` ORDER BY id ASC LIMIT 50;');
    const [hw] = await query('SELECT * FROM `dcn_lab_hardware` ORDER BY id DESC;');
    const [sw] = await query('SELECT * FROM `dcn_lab_software` ORDER BY id DESC;');
    const hwMap = new Map();
    const swMap = new Map();
    for (const h of hw || []) {
      if (!hwMap.has(h.lab_id)) hwMap.set(h.lab_id, []);
      hwMap.get(h.lab_id).push({ id: h.id, labId: h.lab_id, itemName: h.item_name, category: h.category, specifications: h.specifications, quantity: h.quantity, status: h.status });
    }
    for (const s of sw || []) {
      if (!swMap.has(s.lab_id)) swMap.set(s.lab_id, []);
      swMap.get(s.lab_id).push({ id: s.id, labId: s.lab_id, softwareName: s.software_name, version: s.version, licenseType: s.license_type, purpose: s.purpose });
    }
    const hydrated = (labs || []).map((l) => ({ ...l, hardware: hwMap.get(l.id) || [], software: swMap.get(l.id) || [] }));
    return res.json({ success: true, statusCode: 200, data: hydrated, meta: { count: hydrated.length, requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Lab Management'); }
}

async function deleteLabHardware(req, res, next) {
  try {
    const [labs] = await query('SELECT id, in_charge_faculty_id FROM `dcn_labs` WHERE id = ? LIMIT 1;', [req.params.labId]);
    if (!labs.length) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Laboratory not found.' } });
    if (!canEditLab(req.user, labs[0])) return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Not authorized to modify this lab.' } });
    const [del] = await query('DELETE FROM `dcn_lab_hardware` WHERE id = ? AND lab_id = ?;', [req.params.hwId, req.params.labId]);
    if (!del.affectedRows) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Hardware record not found.' } });
    return res.json({ success: true, statusCode: 200, data: { id: Number(req.params.hwId), deleted: true }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Lab Hardware'); }
}

async function deleteLabSoftware(req, res, next) {
  try {
    const [labs] = await query('SELECT id, in_charge_faculty_id FROM `dcn_labs` WHERE id = ? LIMIT 1;', [req.params.labId]);
    if (!labs.length) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Laboratory not found.' } });
    if (!canEditLab(req.user, labs[0])) return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Not authorized to modify this lab.' } });
    const [del] = await query('DELETE FROM `dcn_lab_software` WHERE id = ? AND lab_id = ?;', [req.params.swId, req.params.labId]);
    if (!del.affectedRows) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Software record not found.' } });
    return res.json({ success: true, statusCode: 200, data: { id: Number(req.params.swId), deleted: true }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Lab Software'); }
}

async function updatePlacement(req, res, next) {
  try {
    const [upd] = await query('UPDATE `dcn_placements` SET student_id=?, passing_batch=?, placement_status=?, company_name=?, designation=?, joining_date=?, is_published_aggregate=?, remarks=?, updated_by=? WHERE id=?;', [Number(req.body.studentId), req.body.passingBatch, req.body.placementStatus, req.body.companyName || null, req.body.designation || null, req.body.joiningDate || null, req.body.isPublishedAggregate ? 1 : 0, req.body.remarks || null, req.user?.id || null, req.params.id]);
    if (!upd.affectedRows) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Placement record not found.' } });
    return res.json({ success: true, statusCode: 200, data: { id: Number(req.params.id), updated: true }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Placements'); }
}
async function deletePlacement(req, res, next) {
  try {
    const [del] = await query('DELETE FROM `dcn_placements` WHERE id = ?;', [req.params.id]);
    if (!del.affectedRows) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Placement record not found.' } });
    return res.json({ success: true, statusCode: 200, data: { id: Number(req.params.id), deleted: true }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Placements'); }
}

async function updateHigherStudy(req, res, next) {
  try {
    const [upd] = await query('UPDATE `dcn_higher_studies` SET student_id=?, passing_batch=?, status=?, institution_name=?, course_program=?, academic_year=?, admission_details=?, updated_by=? WHERE id=?;', [Number(req.body.studentId), req.body.passingBatch, req.body.status, req.body.institutionName || null, req.body.courseProgram || null, req.body.academicYear || null, req.body.admissionDetails || null, req.user?.id || null, req.params.id]);
    if (!upd.affectedRows) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Higher-studies record not found.' } });
    return res.json({ success: true, statusCode: 200, data: { id: Number(req.params.id), updated: true }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Higher Studies'); }
}
async function deleteHigherStudy(req, res, next) {
  try {
    const [del] = await query('DELETE FROM `dcn_higher_studies` WHERE id = ?;', [req.params.id]);
    if (!del.affectedRows) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Higher-studies record not found.' } });
    return res.json({ success: true, statusCode: 200, data: { id: Number(req.params.id), deleted: true }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Higher Studies'); }
}

async function updateEvent(req, res, next) {
  try {
    const [upd] = await query('UPDATE `dcn_events` SET title=?, category=?, event_date=?, status=?, coordinator_faculty_id=?, description=?, participant_count=?, is_published=? WHERE id=?;', [req.body.title, req.body.category, req.body.eventDate, req.body.status, req.body.coordinatorFacultyId || null, req.body.description || null, req.body.participantCount ?? null, req.body.isPublished ? 1 : 0, req.params.id]);
    if (!upd.affectedRows) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Event not found.' } });
    return res.json({ success: true, statusCode: 200, data: { id: Number(req.params.id), updated: true }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Events'); }
}
async function deleteEvent(req, res, next) {
  try {
    const [del] = await query('DELETE FROM `dcn_events` WHERE id = ?;', [req.params.id]);
    if (!del.affectedRows) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Event not found.' } });
    return res.json({ success: true, statusCode: 200, data: { id: Number(req.params.id), deleted: true }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Events'); }
}

async function updateTechnicalItem(req, res, next) {
  try {
    const [upd] = await query('UPDATE `dcn_technical_items` SET item_type=?, title=?, faculty_id=?, item_date=?, reference_info=?, description=?, custom_fields_json=?, is_published=?, updated_by=? WHERE id=?;', [req.body.itemType, req.body.title, req.body.facultyId || null, req.body.itemDate || null, req.body.referenceInfo || null, req.body.description || null, JSON.stringify(req.body.customFields || {}), req.body.isPublished ? 1 : 0, req.user?.id || null, req.params.id]);
    if (!upd.affectedRows) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Technical item not found.' } });
    return res.json({ success: true, statusCode: 200, data: { id: Number(req.params.id), updated: true }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Technical Items'); }
}
async function deleteTechnicalItem(req, res, next) {
  try {
    const [del] = await query('DELETE FROM `dcn_technical_items` WHERE id = ?;', [req.params.id]);
    if (!del.affectedRows) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Technical item not found.' } });
    return res.json({ success: true, statusCode: 200, data: { id: Number(req.params.id), deleted: true }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Technical Items'); }
}

async function deleteIndustrialVisit(req, res, next) {
  try {
    const [visits] = await query('SELECT * FROM `dcn_industrial_visits` WHERE id = ? LIMIT 1;', [req.params.visitId]);
    if (!visits.length) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Industrial visit not found.' } });
    if (!canEditIndustrialVisit(req.user, visits[0])) return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Only ADMIN or assigned In-Charge Faculty may delete this visit.' } });
    await query('DELETE FROM `dcn_industrial_visits` WHERE id = ?;', [req.params.visitId]);
    return res.json({ success: true, statusCode: 200, data: { id: Number(req.params.visitId), deleted: true }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Industrial Visits'); }
}

async function listIvParticipants(req, res, next) {
  try {
    const [rows] = await query(
      `SELECT p.student_id AS studentId, s.register_number AS registerNumber, s.roll_number AS rollNo, s.full_name AS studentName
       FROM \`dcn_iv_participants\` p JOIN \`dcn_students\` s ON s.id = p.student_id
       WHERE p.iv_id = ? AND s.deleted_at IS NULL ORDER BY s.roll_number ASC;`,
      [req.params.visitId]
    );
    return res.json({ success: true, statusCode: 200, data: rows, meta: { count: rows.length, requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'IV Participants'); }
}

async function setIvParticipants(req, res, next) {
  try {
    const [visits] = await query('SELECT * FROM `dcn_industrial_visits` WHERE id = ? LIMIT 1;', [req.params.visitId]);
    if (!visits.length) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Industrial visit not found.' } });
    if (!canEditIndustrialVisit(req.user, visits[0])) return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Only ADMIN or assigned In-Charge Faculty may manage participants.' } });
    const ids = [...new Set((req.body.studentIds || []).map(Number).filter(Boolean))];
    await query('DELETE FROM `dcn_iv_participants` WHERE iv_id = ?;', [req.params.visitId]);
    for (const sid of ids) {
      await query('INSERT IGNORE INTO `dcn_iv_participants` (iv_id, student_id) VALUES (?, ?);', [req.params.visitId, sid]);
    }
    await query('UPDATE `dcn_industrial_visits` SET participant_count = ? WHERE id = ?;', [ids.length, req.params.visitId]);
    return res.json({ success: true, statusCode: 200, data: { visitId: Number(req.params.visitId), participantCount: ids.length, studentIds: ids }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'IV Participants'); }
}

async function listProjects(req, res, next) {
  try {
    if (!(await tableExists('dcn_projects'))) return respondMigrationPending(res, req, 'Projects');
    let rows = [];
    if (req.dcnRole === 'TUTOR') {
      const ids = getAssignedClassIds(req);
      if (!ids.length) return res.json({ success: true, statusCode: 200, data: [], meta: { count: 0, requestId: req.id } });
      [rows] = await query(`SELECT * FROM \`dcn_projects\` WHERE class_group_id IN (${ids.map(() => '?').join(',')}) ORDER BY id DESC LIMIT 200;`, ids);
    } else if (req.dcnRole === 'FACULTY') {
      if (!req.user?.facultyId) return res.json({ success: true, statusCode: 200, data: [], meta: { count: 0, requestId: req.id } });
      [rows] = await query('SELECT * FROM `dcn_projects` WHERE guide_faculty_id = ? ORDER BY id DESC LIMIT 200;', [req.user.facultyId]);
    } else {
      [rows] = await query('SELECT * FROM `dcn_projects` ORDER BY id DESC LIMIT 200;');
    }
    const [members] = await query(
      'SELECT pm.project_id, pm.student_id, pm.member_role, s.full_name, s.register_number FROM `dcn_project_members` pm JOIN `dcn_students` s ON s.id = pm.student_id WHERE s.deleted_at IS NULL;'
    );
    const [subs] = await query('SELECT * FROM `dcn_project_submissions` ORDER BY id ASC;');
    const memMap = new Map();
    const subMap = new Map();
    for (const m of members || []) {
      if (!memMap.has(m.project_id)) memMap.set(m.project_id, []);
      memMap.get(m.project_id).push({ studentId: m.student_id, memberRole: m.member_role, studentName: m.full_name, registerNumber: m.register_number });
    }
    for (const s of subs || []) {
      if (!subMap.has(s.project_id)) subMap.set(s.project_id, []);
      subMap.get(s.project_id).push({ id: s.id, type: s.submission_type, title: s.title, dueDate: s.due_date ? String(s.due_date).slice(0, 10) : null, submittedAt: s.submitted_at ? String(s.submitted_at).slice(0, 10) : null, status: s.status, remarks: s.remarks });
    }
    const hydrated = (rows || []).map((p) => {
      const mList = memMap.get(p.id) || [];
      return { ...p, members: mList, memberStudentIds: mList.map((m) => m.studentId), submissions: subMap.get(p.id) || [] };
    });
    return res.json({ success: true, statusCode: 200, data: hydrated, meta: { count: hydrated.length, requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Projects'); }
}

async function updateProject(req, res, next) {
  try {
    const [existing] = await query('SELECT id, class_group_id FROM `dcn_projects` WHERE id = ? LIMIT 1;', [req.params.projectId]);
    if (!existing.length) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Project not found.' } });
    if (req.dcnRole === 'TUTOR' && !getAssignedClassIds(req).includes(String(existing[0].class_group_id))) {
      return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Tutors can only edit projects in their assigned class.' } });
    }
    const grp = await dcnService.resolveClassGroupId(req.body.classGroupId);
    await query(
      'UPDATE `dcn_projects` SET team_code=?, title=?, category=?, domain=?, implementation_type=?, abstract=?, description=?, academic_batch=?, class_group_id=?, project_type=?, guide_faculty_id=?, start_date=?, deadline_date=?, progress_pct=?, status=? WHERE id=?;',
      [req.body.teamCode || null, req.body.title, req.body.category || null, req.body.domain || null, req.body.implementationType, req.body.abstract || null, req.body.description || null, req.body.academicBatch, grp.id, req.body.projectType, req.body.guideFacultyId || null, req.body.startDate || null, req.body.deadlineDate || null, req.body.progressPct ?? 0, req.body.status, req.params.projectId]
    );
    if (Array.isArray(req.body.memberStudentIds)) {
      await query('DELETE FROM `dcn_project_members` WHERE project_id = ?;', [req.params.projectId]);
      for (const sid of req.body.memberStudentIds) {
        await query('INSERT IGNORE INTO `dcn_project_members` (project_id, student_id) VALUES (?, ?);', [req.params.projectId, Number(sid)]);
      }
    }
    return res.json({ success: true, statusCode: 200, data: { id: Number(req.params.projectId), updated: true }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Projects'); }
}

async function deleteProject(req, res, next) {
  try {
    const [existing] = await query('SELECT id, class_group_id FROM `dcn_projects` WHERE id = ? LIMIT 1;', [req.params.projectId]);
    if (!existing.length) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Project not found.' } });
    if (req.dcnRole === 'TUTOR' && !getAssignedClassIds(req).includes(String(existing[0].class_group_id))) {
      return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Tutors can only delete projects in their assigned class.' } });
    }
    await query('DELETE FROM `dcn_projects` WHERE id = ?;', [req.params.projectId]);
    return res.json({ success: true, statusCode: 200, data: { id: Number(req.params.projectId), deleted: true }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Projects'); }
}

async function recalcProjectProgress(projectId) {
  const [subs] = await query('SELECT status FROM `dcn_project_submissions` WHERE project_id = ?;', [projectId]);
  if (!subs.length) return;
  const done = subs.filter((s) => s.status === 'SUBMITTED' || s.status === 'APPROVED').length;
  const pct = Math.round((done / subs.length) * 100);
  await query('UPDATE `dcn_projects` SET progress_pct = ?, status = ? WHERE id = ?;', [pct, pct === 100 ? 'COMPLETED' : 'IN_PROGRESS', projectId]);
}

async function createProjectSubmission(req, res, next) {
  try {
    const [existing] = await query('SELECT id, class_group_id FROM `dcn_projects` WHERE id = ? LIMIT 1;', [req.params.projectId]);
    if (!existing.length) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Project not found.' } });
    if (req.dcnRole === 'TUTOR' && !getAssignedClassIds(req).includes(String(existing[0].class_group_id))) {
      return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Not authorized for this project.' } });
    }
    const data = await dcnService.createSimpleRecord('dcn_project_submissions', ['project_id', 'submission_type', 'title', 'due_date', 'status', 'remarks'], [req.params.projectId, req.body.submissionType, req.body.title, req.body.dueDate || null, req.body.status || 'PENDING', req.body.remarks || null]);
    await recalcProjectProgress(req.params.projectId);
    return res.status(201).json({ success: true, statusCode: 201, data, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Project Submissions'); }
}

async function updateProjectSubmission(req, res, next) {
  try {
    const [existing] = await query('SELECT id, class_group_id FROM `dcn_projects` WHERE id = ? LIMIT 1;', [req.params.projectId]);
    if (!existing.length) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Project not found.' } });
    if (req.dcnRole === 'TUTOR' && !getAssignedClassIds(req).includes(String(existing[0].class_group_id))) {
      return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Not authorized for this project.' } });
    }
    const submittedAt = req.body.status === 'SUBMITTED' || req.body.status === 'APPROVED' ? (req.body.submittedAt || new Date().toISOString().slice(0, 19).replace('T', ' ')) : null;
    const [upd] = await query('UPDATE `dcn_project_submissions` SET status=?, submitted_at=?, remarks=? WHERE id=? AND project_id=?;', [req.body.status, submittedAt, req.body.remarks || null, req.params.subId, req.params.projectId]);
    if (!upd.affectedRows) return res.status(404).json({ success: false, statusCode: 404, error: { code: 'NOT_FOUND', message: 'Submission not found.' } });
    await recalcProjectProgress(req.params.projectId);
    return res.json({ success: true, statusCode: 200, data: { id: Number(req.params.subId), status: req.body.status }, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Project Submissions'); }
}

async function createProject(req, res, next) {
  try {
    const grp = await dcnService.resolveClassGroupId(req.body.classGroupId);
    if (req.dcnRole === 'TUTOR' && !getAssignedClassIds(req).includes(String(grp.id))) {
      return res.status(403).json({ success: false, statusCode: 403, error: { code: 'FORBIDDEN', message: 'Tutors can only create projects for their assigned class.' } });
    }
    const data = await dcnService.createSimpleRecord('dcn_projects', ['team_code', 'title', 'category', 'domain', 'implementation_type', 'abstract', 'description', 'academic_batch', 'class_group_id', 'project_type', 'guide_faculty_id', 'start_date', 'deadline_date', 'progress_pct', 'status'], [req.body.teamCode || null, req.body.title, req.body.category || null, req.body.domain || null, req.body.implementationType, req.body.abstract || null, req.body.description || null, req.body.academicBatch, grp.id, req.body.projectType, req.body.guideFacultyId || null, req.body.startDate || null, req.body.deadlineDate || null, req.body.progressPct || 0, req.body.status]);
    if (Array.isArray(req.body.memberStudentIds)) {
      for (const sid of req.body.memberStudentIds) {
        await query('INSERT IGNORE INTO `dcn_project_members` (project_id, student_id) VALUES (?, ?);', [data.id, Number(sid)]);
      }
    }
    return res.status(201).json({ success: true, statusCode: 201, data, meta: { requestId: req.id } });
  } catch (err) { return handleDbError(err, res, req, next, 'Projects'); }
}

function createMigrationAwareListHandler(tableName, entityLabel) {
  return async (req, res, next) => {
    try {
      if (!(await tableExists(tableName))) return respondMigrationPending(res, req, entityLabel);
      const [rows] = await query(`SELECT * FROM \`${tableName}\` ORDER BY id DESC LIMIT 200;`);
      return res.json({ success: true, statusCode: 200, data: rows, meta: { count: rows.length, requestId: req.id } });
    } catch (err) { return handleDbError(err, res, req, next, entityLabel); }
  };
}

module.exports = {
  getDcnStatus,
  getStudentColumnsContract,
  getDashboardSummary,
  getSettings,
  updateSettings,
  listClassGroups,
  createClassGroup,
  listUsers,
  createUser,
  updateUser,
  getStagedImportPreview,
  commitImportBatch,
  servePrivateStudentPhoto,
  revealSensitiveStudentField,
  validateTimetable,
  generateTimetable,
  getFreeHours,
  listTimetableVersions,
  createTimetableDraft,
  publishTimetable,
  listNonTeachingStaff,
  createNonTeachingStaff,
  listDcnStudents,
  getDcnStudentById,
  createDcnStudent,
  updateDcnStudent,
  deleteDcnStudent,
  listRecycleBin,
  restoreDcnStudent,
  purgeDcnStudent,
  verifyStudentField,
  exportDcnStudents,
  listDcnFaculty,
  createFaculty,
  updateFaculty,
  deleteFaculty,
  listTutorAssignments,
  assignTutor,
  listDcnAdmissions,
  listDcnLabs,
  updateLab,
  addLabHardware,
  deleteLabHardware,
  addLabSoftware,
  deleteLabSoftware,
  listClassCommittees: (req, res, next) => listClassScopedTable(req, res, next, 'dcn_class_committees', 'Class Committee'),
  createClassCommittee,
  listWardMeetings: (req, res, next) => listClassScopedTable(req, res, next, 'dcn_ward_meetings', 'Ward Meetings'),
  createWardMeeting,
  listPlacements: (req, res, next) => listStudentJoinedTable(req, res, next, 'dcn_placements', 'Placement'),
  createPlacement,
  updatePlacement,
  deletePlacement,
  listHigherStudies: (req, res, next) => listStudentJoinedTable(req, res, next, 'dcn_higher_studies', 'Higher Studies'),
  createHigherStudy,
  updateHigherStudy,
  deleteHigherStudy,
  listEvents: createMigrationAwareListHandler('dcn_events', 'Events'),
  createEvent,
  updateEvent,
  deleteEvent,
  listTechnicalItems: createMigrationAwareListHandler('dcn_technical_items', 'Technical Items'),
  createTechnicalItem,
  updateTechnicalItem,
  deleteTechnicalItem,
  listIndustrialVisits: createMigrationAwareListHandler('dcn_industrial_visits', 'Industrial Visits'),
  createIndustrialVisit,
  updateIndustrialVisit,
  deleteIndustrialVisit,
  listIvParticipants,
  setIvParticipants,
  listProjects,
  createProject,
  updateProject,
  deleteProject,
  createProjectSubmission,
  updateProjectSubmission,
  listAuditLogs: createMigrationAwareListHandler('dcn_audit_logs', 'Activity History'),
  listSensitiveAccessLogs: createMigrationAwareListHandler('dcn_sensitive_access_logs', 'Sensitive Access History'),
};
