/**
 * DCN DEPARTMENT MANAGEMENT SYSTEM
 * Service & Data Access Layer (MySQL — Migrations 014 & 015)
 *
 * Security Guarantees:
 *   • Parameterized queries everywhere (zero SQL string interpolation of values).
 *   • Sensitive Aadhaar/Bank/IFSC encrypted at rest (AES-256-GCM) via dcnEncryption.js.
 *   • Immutable `original_values_json` preserved on every update & field verification.
 *   • Every sensitive reveal, private parent photo view & audited export records to
 *     `dcn_sensitive_access_logs` (NEVER storing decrypted values in logs).
 *   • User management NEVER selects or returns `password_hash`.
 */

const { pool, query } = require('../config/database');
const { hashPassword } = require('../utils/security');
const {
  isEncryptedValue,
  encryptPiiValue,
  buildMaskedPreview,
  getConfiguredKey,
} = require('../utils/dcnEncryption');
const { NotFoundError, BadRequestError, ConflictError } = require('../utils/errors');

function normalizeClassCodeInput(val) {
  const s = String(val || '').trim().toUpperCase();
  if (s === 'CG-1A') return 'DCN-1A';
  if (s === 'CG-2A') return 'DCN-2A';
  if (s === 'CG-3A') return 'DCN-3A';
  return s;
}

async function resolveClassGroupId(input, conn = null) {
  const q = conn ? conn.query.bind(conn) : query;
  if (typeof input === 'number' || /^\d+$/.test(String(input || '').trim())) {
    const id = Number(input);
    const [rows] = await q('SELECT id, code, year_of_study FROM `dcn_class_groups` WHERE id = ? LIMIT 1;', [id]);
    if (!rows.length) throw new BadRequestError(`Class group ID [${id}] not found.`);
    return rows[0];
  }
  const code = normalizeClassCodeInput(input);
  const [rows] = await q('SELECT id, code, year_of_study FROM `dcn_class_groups` WHERE UPPER(code) = ? LIMIT 1;', [code]);
  if (!rows.length) {
    throw new BadRequestError(`Class group code [${input}] not found (expected DCN-1A/2A/3A or numeric ID).`);
  }
  return rows[0];
}

async function recordDcnAudit({ actorUserId = null, actorName, actorRole, module, action, entityId = null, summary, metadata = null }, conn = null) {
  const q = conn ? conn.query.bind(conn) : query;
  try {
    await q(
      'INSERT INTO `dcn_audit_logs` (actor_user_id, actor_name, actor_role, module, action, entity_id, summary, metadata_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
      [actorUserId, String(actorName || actorRole || 'SYSTEM').slice(0, 150), String(actorRole || 'SYSTEM').slice(0, 30), module, action, entityId ? String(entityId).slice(0, 80) : null, String(summary || '').slice(0, 500), metadata ? JSON.stringify(metadata) : null]
    );
  } catch {
    // Non-blocking audit insert
  }
}

async function recordSensitiveAccessLog({ actorUserId = null, actorName, actorRole, studentId, fieldOrAsset, accessReason = '', accessType, ipAddress = '' }) {
  // Never store plaintext decrypted values in sensitive access logs!
  await query(
    'INSERT INTO `dcn_sensitive_access_logs` (actor_user_id, actor_name, actor_role, student_id, field_or_asset, access_reason, access_type, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
    [actorUserId, String(actorName || actorRole || 'SYSTEM').slice(0, 150), String(actorRole || 'SYSTEM').slice(0, 30), Number(studentId) || 0, String(fieldOrAsset).slice(0, 100), String(accessReason || '').slice(0, 255), accessType, String(ipAddress || '').slice(0, 64)]
  );
}

async function getSettingValue(key, fallback = null) {
  const [rows] = await query('SELECT setting_value FROM `dcn_settings` WHERE setting_key = ? LIMIT 1;', [key]);
  if (!rows.length) return fallback;
  const v = rows[0].setting_value;
  if (typeof v === 'string') {
    try { return JSON.parse(v); } catch { return v; }
  }
  return v;
}

function getAllSettings() {
  return query('SELECT setting_key, setting_value, is_confirmed_policy, description, updated_at FROM `dcn_settings` ORDER BY setting_key;');
}

async function updateSettings(patch, actor) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (const [k, v] of Object.entries(patch || {})) {
      await conn.query(
        'INSERT INTO `dcn_settings` (setting_key, setting_value, updated_by) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_by = VALUES(updated_by);',
        [String(k).slice(0, 100), JSON.stringify(v), actor.id || null]
      );
    }
    await recordDcnAudit({
      actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole,
      module: 'SETTINGS', action: 'UPDATE', entityId: 'DCN_SETTINGS',
      summary: `Updated settings keys: ${Object.keys(patch || {}).join(', ')}`,
    }, conn);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
  const [rows] = await getAllSettings();
  return rows;
}

function prepareEncryptedField(rawVal, kind) {
  const s = String(rawVal ?? '').trim();
  if (!s) return { cipher: null, masked: null };
  if (isEncryptedValue(s)) {
    return { cipher: s, masked: buildMaskedPreview(s, kind) };
  }
  const key = getConfiguredKey();
  return {
    cipher: encryptPiiValue(s, key),
    masked: buildMaskedPreview(s, kind),
  };
}

function photoStorageFromRef(ref) {
  if (!ref) return null;
  if (typeof ref === 'string') return ref;
  return ref.storageFile || ref.apiUrl || null;
}

function normalizeVerificationStatus(val) {
  return String(val || '').toUpperCase().includes('REVIEW') ? 'REVIEW_NEEDED' : 'VERIFIED';
}

function normalizeGender(val) {
  const g = String(val || '').trim().toUpperCase();
  if (g === 'M' || g === 'MALE') return 'MALE';
  if (g === 'F' || g === 'FEMALE') return 'FEMALE';
  if (g) return 'OTHER';
  return null;
}

// =============================================================================
// STUDENTS (62-Column Authoritative Contract + Soft Delete + Recycle Bin)
// =============================================================================

async function createStudent(payload, actor) {
  const grp = await resolveClassGroupId(payload.classGroupId);
  const regNo = String(payload.registerNumber || payload.rollNo).trim().toUpperCase();
  const [dup] = await query('SELECT id FROM `dcn_students` WHERE register_number = ? LIMIT 1;', [regNo]);
  if (dup.length) throw new ConflictError(`Register number [${regNo}] already exists.`);

  const aad = prepareEncryptedField(payload.aadhaarNumber, 'aadhaar');
  const bank = prepareEncryptedField(payload.bankAccountNumber, 'bank');
  const ifsc = prepareEncryptedField(payload.bankBranchIfsc, 'ifsc');
  const srcFiles = Array.isArray(payload.sourceImageFiles)
    ? payload.sourceImageFiles
    : payload.sourceImageFiles ? [payload.sourceImageFiles] : [];

  const [res] = await query(
    `INSERT INTO \`dcn_students\` (
      source_serial_no, register_number, roll_number, full_name, class_group_id, year_of_study,
      admission_type, entry_category_label, form_type, course, branch, period_of_study,
      academic_batch, date_of_birth_raw, gender, blood_group, religion, community_category,
      differently_abled, aadhaar_number, aadhaar_masked, emis_id, umis_id,
      bank_account_number, bank_account_masked, bank_branch_ifsc, bank_ifsc_masked,
      mother_tongue, nationality, day_scholar_hostel, email, phone,
      parent_name, father_mobile, mother_name, mother_mobile, other_phone, occupation_and_income,
      current_address, residential_pin, change_of_address, change_pin,
      permanent_address, permanent_pin, address_at_leaving,
      student_photo_path, father_photo_path, mother_photo_path,
      sslc_json, iti_json, hsc_json, special_achievements, source_files_json,
      verification_status, verification_notes, original_values_json,
      status, is_demo_data, created_by, updated_by
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?);`,
    [
      payload.sourceSerialNo ? Number(payload.sourceSerialNo) : null,
      regNo,
      payload.rollNo || null,
      payload.studentName,
      grp.id,
      payload.yearOfStudy || grp.year_of_study,
      payload.admissionType || 'REGULAR',
      payload.entryCategory || null,
      payload.formType || null,
      payload.course || 'Diploma',
      payload.branch || 'DCN',
      payload.periodOfStudy || null,
      payload.academicBatch,
      payload.dateOfBirth || null,
      normalizeGender(payload.gender),
      payload.bloodGroup || null,
      payload.religion || null,
      payload.communityCaste || null,
      payload.differentlyAbled || null,
      aad.cipher,
      payload.aadhaarMaskedPreview || aad.masked,
      payload.emisId || null,
      payload.umisId || null,
      bank.cipher,
      payload.bankAccountMaskedPreview || bank.masked,
      ifsc.cipher,
      payload.bankIfscMaskedPreview || ifsc.masked,
      payload.motherTongue || null,
      payload.nationality || null,
      payload.dayScholarHostel || null,
      payload.emailId || null,
      payload.studentMobile || null,
      payload.fatherGuardianName || null,
      payload.fatherMobile || null,
      payload.motherName || null,
      payload.motherMobile || null,
      payload.otherMobilePhone || null,
      payload.occupationAndIncome || null,
      payload.residentialAddress || null,
      payload.residentialPin || null,
      payload.changeOfAddress || null,
      payload.changePin || null,
      payload.permanentAddress || null,
      payload.permanentPin || null,
      payload.addressAtLeaving || null,
      photoStorageFromRef(payload.studentPhotoRef),
      photoStorageFromRef(payload.fatherPhotoRef),
      photoStorageFromRef(payload.motherPhotoRef),
      JSON.stringify(payload.sslc || {}),
      JSON.stringify(payload.iti || {}),
      JSON.stringify(payload.hsc || {}),
      payload.specialAchievements || null,
      JSON.stringify(srcFiles),
      normalizeVerificationStatus(payload.verificationStatus),
      payload.verificationNotes || null,
      payload.originalValues ? JSON.stringify(payload.originalValues) : null,
      payload.status || 'ACTIVE',
      payload.isDemoData ? 1 : 0,
      actor.id || null,
      actor.id || null,
    ]
  );

  await query(
    'INSERT INTO `dcn_student_history` (student_id, event_type, summary, actor_name, actor_role) VALUES (?, ?, ?, ?, ?);',
    [res.insertId, 'CREATED', `Created student record ${regNo}.`, actor.email, actor.dcnRole]
  );
  await recordDcnAudit({
    actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole,
    module: 'STUDENT_DATABASE', action: 'CREATE', entityId: res.insertId,
    summary: `Created student ${regNo}.`,
  });
  return { id: res.insertId, registerNumber: regNo, classGroupId: grp.id };
}

async function updateStudent(studentId, payload, actor) {
  const [existingRows] = await query('SELECT id, register_number, class_group_id, aadhaar_number, aadhaar_masked, bank_account_number, bank_account_masked, bank_branch_ifsc, bank_ifsc_masked FROM `dcn_students` WHERE id = ? AND deleted_at IS NULL LIMIT 1;', [studentId]);
  if (!existingRows.length) throw new NotFoundError('Student');
  const existing = existingRows[0];

  const grp = payload.classGroupId ? await resolveClassGroupId(payload.classGroupId) : { id: existing.class_group_id };
  const aad = payload.aadhaarNumber !== undefined && !String(payload.aadhaarNumber).includes('XXXX')
    ? prepareEncryptedField(payload.aadhaarNumber, 'aadhaar')
    : { cipher: existing.aadhaar_number, masked: existing.aadhaar_masked };
  const bank = payload.bankAccountNumber !== undefined && !String(payload.bankAccountNumber).includes('XXXX')
    ? prepareEncryptedField(payload.bankAccountNumber, 'bank')
    : { cipher: existing.bank_account_number, masked: existing.bank_account_masked };
  const ifsc = payload.bankBranchIfsc !== undefined && !String(payload.bankBranchIfsc).startsWith('Masked')
    ? prepareEncryptedField(payload.bankBranchIfsc, 'ifsc')
    : { cipher: existing.bank_branch_ifsc, masked: existing.bank_ifsc_masked };

  // Explicitly NEVER overwrites `original_values_json`!
  await query(
    `UPDATE \`dcn_students\` SET
      roll_number = ?, full_name = ?, class_group_id = ?, year_of_study = ?, admission_type = ?,
      entry_category_label = ?, form_type = ?, course = ?, branch = ?, period_of_study = ?,
      academic_batch = ?, date_of_birth_raw = ?, gender = ?, blood_group = ?, religion = ?,
      community_category = ?, differently_abled = ?,
      aadhaar_number = ?, aadhaar_masked = ?, emis_id = ?, umis_id = ?,
      bank_account_number = ?, bank_account_masked = ?, bank_branch_ifsc = ?, bank_ifsc_masked = ?,
      mother_tongue = ?, nationality = ?, day_scholar_hostel = ?, email = ?, phone = ?,
      parent_name = ?, father_mobile = ?, mother_name = ?, mother_mobile = ?, other_phone = ?,
      occupation_and_income = ?, current_address = ?, residential_pin = ?,
      change_of_address = ?, change_pin = ?, permanent_address = ?, permanent_pin = ?,
      address_at_leaving = ?, sslc_json = ?, iti_json = ?, hsc_json = ?,
      special_achievements = ?, verification_status = ?, verification_notes = ?,
      status = ?, updated_by = ?
     WHERE id = ? AND deleted_at IS NULL;`,
    [
      payload.rollNo || null, payload.studentName, grp.id, payload.yearOfStudy, payload.admissionType,
      payload.entryCategory || null, payload.formType || null, payload.course || 'Diploma', payload.branch || 'DCN', payload.periodOfStudy || null,
      payload.academicBatch, payload.dateOfBirth || null, normalizeGender(payload.gender), payload.bloodGroup || null, payload.religion || null,
      payload.communityCaste || null, payload.differentlyAbled || null,
      aad.cipher, aad.masked, payload.emisId || null, payload.umisId || null,
      bank.cipher, bank.masked, ifsc.cipher, ifsc.masked,
      payload.motherTongue || null, payload.nationality || null, payload.dayScholarHostel || null, payload.emailId || null, payload.studentMobile || null,
      payload.fatherGuardianName || null, payload.fatherMobile || null, payload.motherName || null, payload.motherMobile || null, payload.otherMobilePhone || null,
      payload.occupationAndIncome || null, payload.residentialAddress || null, payload.residentialPin || null,
      payload.changeOfAddress || null, payload.changePin || null, payload.permanentAddress || null, payload.permanentPin || null,
      payload.addressAtLeaving || null, JSON.stringify(payload.sslc || {}), JSON.stringify(payload.iti || {}), JSON.stringify(payload.hsc || {}),
      payload.specialAchievements || null, normalizeVerificationStatus(payload.verificationStatus), payload.verificationNotes || null,
      payload.status || 'ACTIVE', actor.id || null, studentId,
    ]
  );

  await query(
    'INSERT INTO `dcn_student_history` (student_id, event_type, summary, actor_name, actor_role) VALUES (?, ?, ?, ?, ?);',
    [studentId, 'UPDATED', `Updated student record ${existing.register_number}.`, actor.email, actor.dcnRole]
  );
  await recordDcnAudit({
    actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole,
    module: 'STUDENT_DATABASE', action: 'UPDATE', entityId: studentId,
    summary: `Updated student ${existing.register_number}.`,
  });
  return { id: Number(studentId), registerNumber: existing.register_number };
}

async function softDeleteStudent(studentId, reason, actor) {
  const [rows] = await query('SELECT id, register_number FROM `dcn_students` WHERE id = ? AND deleted_at IS NULL LIMIT 1;', [studentId]);
  if (!rows.length) throw new NotFoundError('Student');
  await query(
    'UPDATE `dcn_students` SET deleted_at = CURRENT_TIMESTAMP, deleted_by = ?, delete_reason = ?, updated_by = ? WHERE id = ?;',
    [actor.email || actor.dcnRole, reason, actor.id || null, studentId]
  );
  await query(
    'INSERT INTO `dcn_student_history` (student_id, event_type, summary, actor_name, actor_role) VALUES (?, ?, ?, ?, ?);',
    [studentId, 'SOFT_DELETED', `Moved to Recycle Bin: ${reason}`, actor.email, actor.dcnRole]
  );
  await recordDcnAudit({
    actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole,
    module: 'RECYCLE_BIN', action: 'SOFT_DELETE', entityId: studentId,
    summary: `Soft-deleted student ${rows[0].register_number}.`,
  });
  return { id: Number(studentId), deleted: true };
}

async function listRecycleBin(scopeClassIds = null) {
  if (Array.isArray(scopeClassIds)) {
    if (scopeClassIds.length === 0) return [];
    const [rows] = await query(
      `SELECT id, register_number, roll_number, full_name, class_group_id, year_of_study, admission_type, academic_batch, deleted_at, deleted_by, delete_reason FROM \`dcn_students\` WHERE deleted_at IS NOT NULL AND class_group_id IN (${scopeClassIds.map(() => '?').join(',')}) ORDER BY deleted_at DESC LIMIT 200;`,
      scopeClassIds
    );
    return rows;
  }
  const [rows] = await query(
    'SELECT id, register_number, roll_number, full_name, class_group_id, year_of_study, admission_type, academic_batch, deleted_at, deleted_by, delete_reason FROM `dcn_students` WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC LIMIT 200;'
  );
  return rows;
}

async function restoreStudent(studentId, actor) {
  const [rows] = await query('SELECT id, register_number FROM `dcn_students` WHERE id = ? AND deleted_at IS NOT NULL LIMIT 1;', [studentId]);
  if (!rows.length) throw new NotFoundError('Deleted student');
  await query('UPDATE `dcn_students` SET deleted_at = NULL, deleted_by = NULL, delete_reason = NULL, updated_by = ? WHERE id = ?;', [actor.id || null, studentId]);
  await query(
    'INSERT INTO `dcn_student_history` (student_id, event_type, summary, actor_name, actor_role) VALUES (?, ?, ?, ?, ?);',
    [studentId, 'RESTORED', 'Restored from Recycle Bin.', actor.email, actor.dcnRole]
  );
  await recordDcnAudit({
    actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole,
    module: 'RECYCLE_BIN', action: 'RESTORE', entityId: studentId,
    summary: `Restored student ${rows[0].register_number}.`,
  });
  return { id: Number(studentId), restored: true };
}

async function purgeStudent(studentId, actor) {
  const policy = await getSettingValue('permanentDeletePolicy', 'ADMIN_ONLY');
  if (policy !== 'HOD_AND_ADMIN' && actor.dcnRole !== 'ADMIN') {
    const err = new Error('Permanent deletion is restricted to ADMIN by policy.');
    err.statusCode = 403;
    throw err;
  }
  const [rows] = await query('SELECT id, register_number FROM `dcn_students` WHERE id = ? AND deleted_at IS NOT NULL LIMIT 1;', [studentId]);
  if (!rows.length) throw new NotFoundError('Deleted student (soft-delete first before permanent purge)');

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('DELETE FROM `dcn_admissions` WHERE student_id = ?;', [studentId]);
    await conn.query('DELETE FROM `dcn_ward_meetings` WHERE student_id = ?;', [studentId]);
    await conn.query('DELETE FROM `dcn_placements` WHERE student_id = ?;', [studentId]);
    await conn.query('DELETE FROM `dcn_higher_studies` WHERE student_id = ?;', [studentId]);
    await conn.query('DELETE FROM `dcn_iv_participants` WHERE student_id = ?;', [studentId]);
    await conn.query('DELETE FROM `dcn_project_members` WHERE student_id = ?;', [studentId]);
    await conn.query('DELETE FROM `dcn_students` WHERE id = ?;', [studentId]);
    await recordDcnAudit({
      actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole,
      module: 'RECYCLE_BIN', action: 'PERMANENT_DELETE', entityId: studentId,
      summary: `Permanently purged soft-deleted student ${rows[0].register_number}.`,
    }, conn);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
  return { id: Number(studentId), purged: true };
}

async function confirmFieldVerification(studentId, { fieldName, excelColumn, confirmedValue, notes }, actor) {
  const [rows] = await query('SELECT id, original_values_json FROM `dcn_students` WHERE id = ? AND deleted_at IS NULL LIMIT 1;', [studentId]);
  if (!rows.length) throw new NotFoundError('Student');
  const origJson = typeof rows[0].original_values_json === 'string'
    ? JSON.parse(rows[0].original_values_json || '{}')
    : (rows[0].original_values_json || {});
  const originalValue = origJson[excelColumn] ?? null;

  await query(
    `INSERT INTO \`dcn_student_field_verifications\`
      (student_id, field_name, excel_column, original_value, confirmed_value, verification_status, verification_notes, verified_by_user_id, verified_by_name, verified_at)
     VALUES (?, ?, ?, ?, ?, 'CONFIRMED', ?, ?, ?, CURRENT_TIMESTAMP);`,
    [studentId, fieldName, excelColumn, originalValue !== null ? String(originalValue) : null, confirmedValue, notes || '', actor.id || null, actor.email || actor.dcnRole]
  );
  await recordDcnAudit({
    actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole,
    module: 'STUDENT_VERIFICATION', action: 'CONFIRM_FIELD', entityId: studentId,
    summary: `Confirmed field [${excelColumn}] (original preserved).`,
  });
  return { studentId: Number(studentId), fieldName, excelColumn, confirmed: true };
}

async function getDbStudentForSecretAccess(studentIdOrReg) {
  const [rows] = await query(
    `SELECT id, register_number, class_group_id, aadhaar_number, bank_account_number, bank_branch_ifsc,
            community_category, religion, differently_abled, occupation_and_income,
            current_address, residential_pin, change_of_address, change_pin,
            permanent_address, permanent_pin, address_at_leaving,
            student_photo_path, father_photo_path, mother_photo_path
     FROM \`dcn_students\` WHERE (id = ? OR register_number = ?) AND deleted_at IS NULL LIMIT 1;`,
    [studentIdOrReg, studentIdOrReg]
  );
  return rows[0] || null;
}

// =============================================================================
// TRANSACTIONAL EXCEL IMPORT COMMIT (Code ready; NOT auto-executed!)
// =============================================================================

function fitColumnPreserveOriginal(rawVal, maxLen) {
  const s = String(rawVal ?? '').trim();
  if (!s) return { value: null, extractedNote: null };
  if (s.length <= maxLen) return { value: s, extractedNote: null };
  const bracketIdx = s.indexOf('[');
  if (bracketIdx > 0) {
    const base = s.slice(0, bracketIdx).trim();
    const note = s.slice(bracketIdx).trim();
    return { value: base.slice(0, maxLen), extractedNote: note };
  }
  return { value: s.slice(0, maxLen), extractedNote: s };
}

async function commitImportBatch(payload, actor) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const grp = await resolveClassGroupId(payload.targetClassGroupId, conn);
    const ambiguous = (payload.photoAuditEntries || []).filter((e) => String(e.mappingStatus || e.status || '').toUpperCase() === 'AMBIGUOUS');
    if (ambiguous.length > 0 && !payload.humanPhotoSignOff) {
      throw new BadRequestError(`Cannot commit: ${ambiguous.length} ambiguous photograph mapping(s) require humanPhotoSignOff=true.`);
    }

    const [batchRes] = await conn.query(
      `INSERT INTO \`dcn_import_batches\`
        (batch_code, source_workbook, target_class_group_id, total_rows, status, committed_by, committed_at)
       VALUES (?, ?, ?, ?, 'COMMITTED', ?, CURRENT_TIMESTAMP);`,
      [payload.batchCode, payload.sourceWorkbook, grp.id, payload.records.length, actor.email || actor.dcnRole]
    );
    const batchId = batchRes.insertId;
    let added = 0;
    let updated = 0;
    let reviewNeededCount = 0;
    let potentialDupCount = 0;
    let photosMapped = 0;
    let photosMissing = 0;

    for (let idx = 0; idx < payload.records.length; idx++) {
      const rec = payload.records[idx];
      const regNo = String(rec.registerNumber || rec.id || rec.rollNo).trim().toUpperCase();
      const [existing] = await conn.query('SELECT id FROM `dcn_students` WHERE register_number = ? LIMIT 1;', [regNo]);
      const aad = prepareEncryptedField(rec.aadhaarNumber, 'aadhaar');
      const bank = prepareEncryptedField(rec.bankAccountNumber, 'bank');
      const ifsc = prepareEncryptedField(rec.bankBranchIfsc, 'ifsc');

      const rollFit = fitColumnPreserveOriginal(rec.rollNo, 30);
      const batchFit = fitColumnPreserveOriginal(rec.academicBatch || '2024-2027', 20);
      const commFit = fitColumnPreserveOriginal(rec.communityCaste, 30);
      const pinFit = fitColumnPreserveOriginal(rec.residentialPin, 40);
      const extraNotes = [
        rollFit.extractedNote && `Roll No note: ${rollFit.extractedNote}`,
        batchFit.extractedNote && `Batch note: ${batchFit.extractedNote}`,
        commFit.extractedNote && `Community note: ${commFit.extractedNote}`,
        pinFit.extractedNote && `Residential PIN note: ${pinFit.extractedNote}`,
      ].filter(Boolean);
      const baseNotes = String(rec.verificationNotes || '').trim();
      const mergedNotes = [baseNotes, ...extraNotes.filter((n) => !baseNotes.includes(n.split(': ')[1]))].filter(Boolean).join(' | ') || null;
      const verStatus = normalizeVerificationStatus(rec.verificationStatus);
      if (verStatus === 'REVIEW_NEEDED') reviewNeededCount += 1;
      if (rec.potentialDuplicateRoll) potentialDupCount += 1;

      const values = [
        rec.sourceSerialNo || null, rollFit.value, rec.studentName || rec.fullName,
        grp.id, payload.targetYearOfStudy || grp.year_of_study, rec.admissionType || 'REGULAR',
        rec.entryCategory || null, rec.formType || null, rec.course || 'Diploma', rec.branch || 'DCN',
        rec.periodOfStudy || null, batchFit.value || '2024-2027', rec.dateOfBirth || null,
        normalizeGender(rec.gender), rec.bloodGroup || null, rec.religion || null,
        commFit.value, rec.differentlyAbled || null,
        aad.cipher, rec.aadhaarMaskedPreview || aad.masked, rec.emisId || null, rec.umisId || null,
        bank.cipher, rec.bankAccountMaskedPreview || bank.masked, ifsc.cipher, rec.bankIfscMaskedPreview || ifsc.masked,
        rec.motherTongue || null, rec.nationality || null, rec.dayScholarHostel || null,
        rec.emailId || null, rec.studentMobile || null, rec.fatherGuardianName || null,
        rec.fatherMobile || null, rec.motherName || null, rec.motherMobile || null, rec.otherMobilePhone || null,
        rec.occupationAndIncome || null, rec.residentialAddress || null, pinFit.value,
        rec.changeOfAddress || null, rec.changePin || null, rec.permanentAddress || null, rec.permanentPin || null,
        rec.addressAtLeaving || null,
        photoStorageFromRef(rec.studentPhotoRef), photoStorageFromRef(rec.fatherPhotoRef), photoStorageFromRef(rec.motherPhotoRef),
        JSON.stringify(rec.sslc || {}), JSON.stringify(rec.iti || {}), JSON.stringify(rec.hsc || {}),
        rec.specialAchievements || null,
        JSON.stringify(Array.isArray(rec.sourceImageFiles) ? rec.sourceImageFiles : (rec.sourceImageFiles ? [rec.sourceImageFiles] : [])),
        verStatus, mergedNotes,
        rec.originalValues ? JSON.stringify(rec.originalValues) : null,
      ];

      let studentDbId = existing.length ? existing[0].id : null;
      if (existing.length) {
        updated += 1;
      } else {
        const [ins] = await conn.query(
          `INSERT INTO \`dcn_students\` (
            register_number, source_serial_no, roll_number, full_name, class_group_id, year_of_study,
            admission_type, entry_category_label, form_type, course, branch, period_of_study,
            academic_batch, date_of_birth_raw, gender, blood_group, religion, community_category,
            differently_abled, aadhaar_number, aadhaar_masked, emis_id, umis_id,
            bank_account_number, bank_account_masked, bank_branch_ifsc, bank_ifsc_masked,
            mother_tongue, nationality, day_scholar_hostel, email, phone,
            parent_name, father_mobile, mother_name, mother_mobile, other_phone, occupation_and_income,
            current_address, residential_pin, change_of_address, change_pin, permanent_address, permanent_pin,
            address_at_leaving, student_photo_path, father_photo_path, mother_photo_path,
            sslc_json, iti_json, hsc_json, special_achievements, source_files_json,
            verification_status, verification_notes, original_values_json, status, is_demo_data, created_by, updated_by
          ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'ACTIVE',0,?,?);`,
          [regNo, ...values, actor.id || null, actor.id || null]
        );
        studentDbId = ins.insertId;
        await conn.query(
          'INSERT INTO `dcn_student_history` (student_id, event_type, summary, actor_name, actor_role) VALUES (?, ?, ?, ?, ?);',
          [studentDbId, 'OCR_IMPORT', `Imported from ${payload.sourceWorkbook} (batch ${payload.batchCode}, status=${verStatus}).`, actor.email || actor.dcnRole, actor.dcnRole]
        );
        added += 1;
      }

      // Record per-slot photograph mapping audit (student, father, mother)
      const excelRow = Number(rec.excelRowNumber || idx + 5);
      for (const [photoRole, refKey] of [['student', 'studentPhotoRef'], ['father', 'fatherPhotoRef'], ['mother', 'motherPhotoRef']]) {
        const ref = rec[refKey];
        const hasFile = Boolean(ref && ref.storageFile);
        const mappingStatus = hasFile ? (String(ref.status || 'MAPPED').toUpperCase() === 'AMBIGUOUS' ? 'AMBIGUOUS' : 'MAPPED') : 'MISSING';
        if (mappingStatus === 'MAPPED') photosMapped += 1;
        else if (mappingStatus === 'MISSING') photosMissing += 1;
        await conn.query(
          `INSERT INTO \`dcn_import_photo_audit\`
            (import_batch_id, student_id, excel_row, roll_no, student_name, photo_role, excel_anchor, source_image_ref, private_storage_path, mapping_status, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
          [
            batchId, studentDbId, excelRow,
            rollFit.value ? String(rollFit.value).slice(0, 80) : null,
            String(rec.studentName || rec.fullName || '').slice(0, 150),
            photoRole,
            ref?.excelAnchor ? String(ref.excelAnchor).slice(0, 40) : null,
            ref?.storageFile ? String(ref.storageFile).slice(0, 255) : null,
            ref?.storageFile ? `private_storage/student_photos/${ref.storageFile}`.slice(0, 500) : null,
            mappingStatus,
            mappingStatus === 'MISSING' ? 'No embedded photo found in source workbook cell.' : null,
          ]
        );
      }
    }

    await conn.query(
      'UPDATE `dcn_import_batches` SET new_records = ?, existing_matches = ?, potential_duplicates = ?, review_needed_count = ?, photos_mapped = ?, photos_missing = ?, photos_ambiguous = ?, report_json = ? WHERE id = ?;',
      [added, updated, potentialDupCount, reviewNeededCount, photosMapped, photosMissing, ambiguous.length, JSON.stringify({ targetClassCode: grp.code, optionUsed: 'OPTION_1_PRESERVE_RAW_IN_ORIGINAL_JSON' }), batchId]
    );
    await recordDcnAudit({
      actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole,
      module: 'EXCEL_IMPORT', action: 'COMMIT_BATCH', entityId: payload.batchCode,
      summary: `Committed batch ${payload.batchCode}: ${added} new, ${updated} existing skipped, ${reviewNeededCount} review-needed, ${photosMapped} photos mapped, ${photosMissing} missing.`,
    }, conn);
    await conn.commit();
    return { batchId, batchCode: payload.batchCode, added, existingMatches: updated, reviewNeededCount, photosMapped, photosMissing, photosAmbiguous: ambiguous.length };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// =============================================================================
// USERS MANAGEMENT (Over existing `users` + `roles` — NEVER returns password_hash!)
// =============================================================================

async function listDcnUsers() {
  const [rows] = await query(
    `SELECT u.id, u.email, u.first_name, u.last_name, u.phone_number, u.status, u.last_login_at, u.created_at, r.code AS role_code, r.name AS role_name
     FROM \`users\` u JOIN \`roles\` r ON r.id = u.role_id
     WHERE u.deleted_at IS NULL AND r.code IN ('SUPER_ADMIN','ADMIN','HOD','TUTOR','FACULTY','STUDENT')
     ORDER BY FIELD(r.code,'SUPER_ADMIN','ADMIN','HOD','TUTOR','FACULTY','STUDENT'), u.id DESC LIMIT 200;`
  );
  return rows;
}

async function createDcnUser(payload, actor) {
  const [roleRows] = await query('SELECT id FROM `roles` WHERE code = ? LIMIT 1;', [payload.roleCode]);
  if (!roleRows.length) throw new BadRequestError(`Role [${payload.roleCode}] not found.`);
  const email = payload.email.toLowerCase().trim();
  const [dup] = await query('SELECT id FROM `users` WHERE email = ? LIMIT 1;', [email]);
  if (dup.length) throw new ConflictError(`Email [${email}] is already registered.`);
  const pwHash = await hashPassword(payload.password);
  const [res] = await query(
    'INSERT INTO `users` (role_id, email, password_hash, first_name, last_name, phone_number, status) VALUES (?, ?, ?, ?, ?, ?, ?);',
    [roleRows[0].id, email, pwHash, payload.firstName, payload.lastName, payload.phoneNumber || null, payload.status || 'ACTIVE']
  );
  await recordDcnAudit({
    actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole,
    module: 'USER_ACCOUNTS', action: 'CREATE', entityId: res.insertId,
    summary: `Provisioned user ${email} with role ${payload.roleCode}.`,
  });
  return { id: res.insertId, email, roleCode: payload.roleCode, status: payload.status || 'ACTIVE' };
}

async function updateDcnUser(userId, payload, actor) {
  const [existing] = await query('SELECT id, email FROM `users` WHERE id = ? AND deleted_at IS NULL LIMIT 1;', [userId]);
  if (!existing.length) throw new NotFoundError('User');
  const sets = [];
  const params = [];
  if (payload.roleCode) {
    const [r] = await query('SELECT id FROM `roles` WHERE code = ? LIMIT 1;', [payload.roleCode]);
    if (!r.length) throw new BadRequestError(`Role [${payload.roleCode}] not found.`);
    sets.push('role_id = ?');
    params.push(r[0].id);
  }
  if (payload.status) { sets.push('status = ?'); params.push(payload.status); }
  if (payload.firstName) { sets.push('first_name = ?'); params.push(payload.firstName); }
  if (payload.lastName) { sets.push('last_name = ?'); params.push(payload.lastName); }
  if (!sets.length) throw new BadRequestError('No valid fields supplied for update.');
  params.push(userId);
  await query(`UPDATE \`users\` SET ${sets.join(', ')} WHERE id = ?;`, params);
  await recordDcnAudit({
    actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole,
    module: 'USER_ACCOUNTS', action: 'UPDATE', entityId: userId,
    summary: `Updated account ${existing[0].email}.`,
  });
  return { id: Number(userId), updated: true };
}

// =============================================================================
// DASHBOARD SUMMARY, CLASS GROUPS, FACULTY, TUTORS, MEETINGS, LABS & TIMETABLES
// =============================================================================

async function getDashboardSummary(scopeClassIds = null) {
  let whereStu = 'deleted_at IS NULL';
  const params = [];
  let wherePrj = '1=1';
  const prjParams = [];
  if (Array.isArray(scopeClassIds)) {
    if (!scopeClassIds.length) {
      return {
        students: { total: 0, y1: 0, y2: 0, y3: 0, regular: 0, lateral: 0, male: 0, female: 0 },
        facultyTotal: 0, labsTotal: 0, projectsTotal: 0, projectsCompleted: 0,
        eventsTotal: 0, eventsUpcoming: 0, placementsTotal: 0, placementsPlaced: 0,
        higherStudiesTotal: 0, industrialVisitsTotal: 0, technicalItemsTotal: 0,
      };
    }
    const ph = scopeClassIds.map(() => '?').join(',');
    whereStu += ` AND class_group_id IN (${ph})`;
    params.push(...scopeClassIds);
    wherePrj = `class_group_id IN (${ph})`;
    prjParams.push(...scopeClassIds);
  }
  const [[stu]] = await query(
    `SELECT COUNT(*) AS total,
            SUM(year_of_study=1) AS y1,
            SUM(year_of_study=2) AS y2,
            SUM(year_of_study=3) AS y3,
            SUM(admission_type='REGULAR') AS regular,
            SUM(admission_type='LATERAL_ENTRY') AS \`lateral\`,
            SUM(gender='MALE') AS male,
            SUM(gender='FEMALE') AS female
     FROM \`dcn_students\` WHERE ${whereStu};`,
    params
  );
  const [[fac]] = await query('SELECT COUNT(*) AS cnt FROM `dcn_faculty` WHERE deleted_at IS NULL AND is_active = 1;');
  const [[lab]] = await query('SELECT COUNT(*) AS cnt FROM `dcn_labs`;');
  const [[prj]] = await query(`SELECT COUNT(*) AS total, SUM(status="COMPLETED") AS completed FROM \`dcn_projects\` WHERE ${wherePrj};`, prjParams);
  const [[ev]] = await query('SELECT COUNT(*) AS total, SUM(status="UPCOMING") AS upcoming FROM `dcn_events`;');
  const [[pl]] = Array.isArray(scopeClassIds)
    ? await query(
      `SELECT COUNT(*) AS total, SUM(p.placement_status IN ("PLACED","OFFERED")) AS placed
       FROM \`dcn_placements\` p JOIN \`dcn_students\` s ON s.id = p.student_id
       WHERE s.deleted_at IS NULL AND s.class_group_id IN (${scopeClassIds.map(() => '?').join(',')});`,
      scopeClassIds
    )
    : await query('SELECT COUNT(*) AS total, SUM(placement_status IN ("PLACED","OFFERED")) AS placed FROM `dcn_placements`;');
  const [[hs]] = Array.isArray(scopeClassIds)
    ? await query(
      `SELECT COUNT(*) AS total FROM \`dcn_higher_studies\` h JOIN \`dcn_students\` s ON s.id = h.student_id
       WHERE s.deleted_at IS NULL AND s.class_group_id IN (${scopeClassIds.map(() => '?').join(',')});`,
      scopeClassIds
    )
    : await query('SELECT COUNT(*) AS total FROM `dcn_higher_studies`;');
  const [[iv]] = await query('SELECT COUNT(*) AS total FROM `dcn_industrial_visits`;');
  const [[ti]] = await query('SELECT COUNT(*) AS total FROM `dcn_technical_items`;');
  const [[ib]] = await query('SELECT COUNT(*) AS total FROM `dcn_import_batches`;');
  return {
    students: {
      total: Number(stu.total || 0),
      y1: Number(stu.y1 || 0),
      y2: Number(stu.y2 || 0),
      y3: Number(stu.y3 || 0),
      regular: Number(stu.regular || 0),
      lateral: Number(stu.lateral || 0),
      male: Number(stu.male || 0),
      female: Number(stu.female || 0),
    },
    facultyTotal: Number(fac.cnt || 0),
    labsTotal: Number(lab.cnt || 0),
    projectsTotal: Number(prj.total || 0),
    projectsCompleted: Number(prj.completed || 0),
    eventsTotal: Number(ev.total || 0),
    eventsUpcoming: Number(ev.upcoming || 0),
    placementsTotal: Number(pl.total || 0),
    placementsPlaced: Number(pl.placed || 0),
    higherStudiesTotal: Number(hs.total || 0),
    industrialVisitsTotal: Number(iv.total || 0),
    technicalItemsTotal: Number(ti.total || 0),
    importBatchesTotal: Number(ib.total || 0),
  };
}

async function listClassGroups() {
  const [rows] = await query('SELECT * FROM `dcn_class_groups` WHERE is_active = 1 ORDER BY year_of_study ASC, section_label ASC;');
  return rows;
}

async function createClassGroup(payload, actor) {
  const code = payload.code.toUpperCase();
  const [dup] = await query('SELECT id FROM `dcn_class_groups` WHERE code = ? LIMIT 1;', [code]);
  if (dup.length) throw new ConflictError(`Class group [${code}] already exists.`);
  const [res] = await query(
    'INSERT INTO `dcn_class_groups` (code, name, year_of_study, section_label, academic_batch, projects_enabled) VALUES (?, ?, ?, ?, ?, ?);',
    [code, payload.name, payload.yearOfStudy, payload.sectionLabel, payload.academicBatch, payload.projectsEnabled ? 1 : 0]
  );
  await recordDcnAudit({
    actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole,
    module: 'CLASS_GROUPS', action: 'CREATE', entityId: res.insertId, summary: `Created class group ${code}.`,
  });
  return { id: res.insertId, code };
}

async function createFaculty(payload, actor) {
  const [res] = await query(
    `INSERT INTO \`dcn_faculty\` (user_id, employee_code, full_name, gender, designation, email, phone, qualification, experience_years, specializations, responsibilities, certifications, publications_summary, is_active, is_demo_data)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [payload.userId || null, payload.employeeCode, payload.fullName, payload.gender || null, payload.designation, payload.email || null, payload.phone || null, payload.qualification || null, payload.experienceYears ?? null, JSON.stringify(payload.specializations || []), JSON.stringify(payload.responsibilities || []), JSON.stringify(payload.certifications || []), payload.publicationsSummary || null, payload.isActive ? 1 : 0, payload.isDemoData ? 1 : 0]
  );
  await recordDcnAudit({ actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole, module: 'FACULTY', action: 'CREATE', entityId: res.insertId, summary: `Added faculty ${payload.employeeCode}.` });
  return { id: res.insertId, employeeCode: payload.employeeCode };
}

async function updateFaculty(id, payload, actor) {
  const [exists] = await query('SELECT id FROM `dcn_faculty` WHERE id = ? AND deleted_at IS NULL LIMIT 1;', [id]);
  if (!exists.length) throw new NotFoundError('Faculty');
  await query(
    `UPDATE \`dcn_faculty\` SET full_name=?, gender=?, designation=?, email=?, phone=?, qualification=?, experience_years=?, specializations=?, responsibilities=?, certifications=?, publications_summary=?, is_active=? WHERE id=?;`,
    [payload.fullName, payload.gender || null, payload.designation, payload.email || null, payload.phone || null, payload.qualification || null, payload.experienceYears ?? null, JSON.stringify(payload.specializations || []), JSON.stringify(payload.responsibilities || []), JSON.stringify(payload.certifications || []), payload.publicationsSummary || null, payload.isActive ? 1 : 0, id]
  );
  await recordDcnAudit({ actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole, module: 'FACULTY', action: 'UPDATE', entityId: id, summary: `Updated faculty #${id}.` });
  return { id: Number(id), updated: true };
}

async function deleteFaculty(id, actor) {
  const [exists] = await query('SELECT id FROM `dcn_faculty` WHERE id = ? AND deleted_at IS NULL LIMIT 1;', [id]);
  if (!exists.length) throw new NotFoundError('Faculty');
  await query('UPDATE `dcn_faculty` SET deleted_at = CURRENT_TIMESTAMP, is_active = 0 WHERE id = ?;', [id]);
  await recordDcnAudit({ actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole, module: 'FACULTY', action: 'SOFT_DELETE', entityId: id, summary: `Soft-deleted faculty #${id}.` });
  return { id: Number(id), deleted: true };
}

async function assignTutor(payload, actor) {
  const grp = await resolveClassGroupId(payload.classGroupId);
  const facId = Number(payload.facultyId);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      'UPDATE `dcn_tutor_assignments` SET is_active = 0, effective_to = ? WHERE class_group_id = ? AND assignment_role = ? AND is_active = 1;',
      [payload.effectiveFrom, grp.id, payload.assignmentRole]
    );
    const [res] = await conn.query(
      'INSERT INTO `dcn_tutor_assignments` (faculty_id, class_group_id, assignment_role, effective_from, is_active, assigned_by_user_id, change_reason) VALUES (?, ?, ?, ?, 1, ?, ?);',
      [facId, grp.id, payload.assignmentRole, payload.effectiveFrom, actor.id || null, payload.reason || 'Updated tutor assignment']
    );
    await recordDcnAudit({ actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole, module: 'TUTOR_MANAGEMENT', action: 'ASSIGN', entityId: res.insertId, summary: `Assigned faculty #${facId} as ${payload.assignmentRole} tutor for ${grp.code}.` }, conn);
    await conn.commit();
    return { id: res.insertId, facultyId: facId, classGroupId: grp.id };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function createClassCommittee(payload, actor) {
  const grp = await resolveClassGroupId(payload.classGroupId);
  const [res] = await query(
    `INSERT INTO \`dcn_class_committees\` (class_group_id, tutor_faculty_id, meeting_date, semester_label, participants_json, student_reps_json, discussion_points, decisions, action_owner, deadline_date, follow_up_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [grp.id, actor.facultyId || null, payload.meetingDate, payload.semesterLabel || null, JSON.stringify(payload.participants || []), JSON.stringify(payload.studentReps || []), payload.discussionPoints, payload.decisions || null, payload.actionOwner || null, payload.deadlineDate || null, payload.followUpStatus || 'OPEN']
  );
  return { id: res.insertId, classGroupId: grp.id };
}

async function createWardMeeting(payload, actor) {
  const grp = await resolveClassGroupId(payload.classGroupId);
  const [res] = await query(
    `INSERT INTO \`dcn_ward_meetings\` (student_id, class_group_id, tutor_faculty_id, meeting_date, guardian_participated, guardian_name, meeting_mode, purpose, confidential_discussion, action_plan, next_review_date, follow_up_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [Number(payload.studentId), grp.id, actor.facultyId || null, payload.meetingDate, payload.guardianParticipated ? 1 : 0, payload.guardianName || null, payload.meetingMode, payload.purpose, payload.confidentialDiscussion, payload.actionPlan || null, payload.nextReviewDate || null, payload.followUpStatus || 'PENDING']
  );
  await recordDcnAudit({ actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole, module: 'WARD_MEETINGS', action: 'CREATE_CONFIDENTIAL', entityId: res.insertId, summary: 'Recorded confidential ward meeting (content redacted).' });
  return { id: res.insertId, classGroupId: grp.id };
}

async function saveTimetableDraft(payload, conflicts, actor) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const status = conflicts.length === 0 ? 'VALIDATED' : 'DRAFT';
    const [verRes] = await conn.query(
      `INSERT INTO \`dcn_timetable_versions\` (version_label, academic_term, status, source_type, source_file_name, working_days_json, periods_json, conflict_summary_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
      [payload.versionLabel, payload.academicTerm, status, payload.sourceType, payload.sourceFileName || null, JSON.stringify(payload.workingDays || []), JSON.stringify(payload.periods || []), JSON.stringify(conflicts)]
    );
    const versionId = verRes.insertId;
    for (const s of payload.slots) {
      await conn.query(
        `INSERT INTO \`dcn_timetable_slots\` (version_id, day_name, period_index, start_time, end_time, slot_scope, class_group_id, faculty_id, non_teaching_staff_id, lab_id, subject_name, room_label)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [versionId, s.day, Number(s.periodIndex), s.startTime || null, s.endTime || null, s.slotScope || 'CLASS', s.classGroupId ? Number(s.classGroupId) : null, s.facultyId ? Number(s.facultyId) : null, s.nonTeachingStaffId ? Number(s.nonTeachingStaffId) : null, s.labId ? Number(s.labId) : null, s.subjectName || null, s.roomLabel || null]
      );
    }
    await recordDcnAudit({ actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole, module: 'TIMETABLE', action: 'SAVE_DRAFT', entityId: versionId, summary: `Saved timetable draft "${payload.versionLabel}" (${conflicts.length} conflicts).` }, conn);
    await conn.commit();
    return { id: versionId, status, conflictCount: conflicts.length };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function publishTimetableVersion(versionId, actor) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [vers] = await conn.query('SELECT id, conflict_summary_json, version_label FROM `dcn_timetable_versions` WHERE id = ? LIMIT 1;', [versionId]);
    if (!vers.length) throw new NotFoundError('Timetable version');
    const conflicts = typeof vers[0].conflict_summary_json === 'string' ? JSON.parse(vers[0].conflict_summary_json || '[]') : (vers[0].conflict_summary_json || []);
    if (conflicts.length > 0) throw new BadRequestError(`Cannot publish version with ${conflicts.length} unresolved hard conflict(s).`);
    await conn.query("UPDATE `dcn_timetable_versions` SET status = 'ARCHIVED' WHERE status = 'PUBLISHED';");
    await conn.query("UPDATE `dcn_timetable_versions` SET status = 'PUBLISHED', published_by = ?, published_at = CURRENT_TIMESTAMP WHERE id = ?;", [actor.id || null, versionId]);
    await recordDcnAudit({ actorUserId: actor.id, actorName: actor.email, actorRole: actor.dcnRole, module: 'TIMETABLE', action: 'PUBLISH', entityId: versionId, summary: `Published timetable "${vers[0].version_label}".` }, conn);
    await conn.commit();
    return { id: Number(versionId), status: 'PUBLISHED' };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function createSimpleRecord(table, columns, values, auditInfo = null) {
  const placeholders = columns.map(() => '?').join(', ');
  const [res] = await query(`INSERT INTO \`${table}\` (${columns.map((c) => `\`${c}\``).join(', ')}) VALUES (${placeholders});`, values);
  if (auditInfo) await recordDcnAudit({ ...auditInfo, entityId: res.insertId });
  return { id: res.insertId };
}

module.exports = {
  resolveClassGroupId,
  recordDcnAudit,
  recordSensitiveAccessLog,
  getSettingValue,
  getAllSettings,
  updateSettings,
  createStudent,
  updateStudent,
  softDeleteStudent,
  listRecycleBin,
  restoreStudent,
  purgeStudent,
  confirmFieldVerification,
  getDbStudentForSecretAccess,
  commitImportBatch,
  listDcnUsers,
  createDcnUser,
  updateDcnUser,
  getDashboardSummary,
  listClassGroups,
  createClassGroup,
  createFaculty,
  updateFaculty,
  deleteFaculty,
  assignTutor,
  createClassCommittee,
  createWardMeeting,
  saveTimetableDraft,
  publishTimetableVersion,
  createSimpleRecord,
};
