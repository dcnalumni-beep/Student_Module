/**
 * DCN DEPARTMENT MANAGEMENT SYSTEM
 * Unified Permission-Enforcing Departmental Store & React Hook
 *
 * Single source of truth for all 11 DCN modules while backend migration 014 awaits execution.
 * Enforces role-based and ownership-based access inside every read/write method
 * (defense in depth — not just hiding sidebar items!) and logs every sensitive change.
 */

import { useState, useEffect } from 'react';
import {
  DEFAULT_DCN_SETTINGS,
  INITIAL_CLASS_GROUPS,
  INITIAL_FACULTY,
  INITIAL_NON_TEACHING_STAFF,
  INITIAL_TUTOR_ASSIGNMENTS,
  INITIAL_STUDENTS,
  INITIAL_LABS,
  INITIAL_CLASS_COMMITTEES,
  INITIAL_WARD_MEETINGS,
  INITIAL_PLACEMENTS,
  INITIAL_HIGHER_STUDIES,
  INITIAL_EVENTS,
  INITIAL_TECHNICAL_ITEMS,
  INITIAL_INDUSTRIAL_VISITS,
  INITIAL_PROJECTS,
  INITIAL_TIMETABLE_VERSIONS,
  INITIAL_USER_ACCOUNTS,
  INITIAL_AUDIT_LOGS,
} from '../data/dcnDemoData';
import { validateTimetableSlots } from './dcnTimetableEngine';
import {
  STUDENT_COLUMNS_62,
  normalizeStudent62,
  maskSensitiveValue,
  extractRollToken,
} from '../data/dcnStudentSchema';

const STORE_KEY = 'dcn_dms_state_v1';
const CHANGE_EVENT = 'dcn:store-changed';

export class DcnPermissionError extends Error {
  constructor(message) {
    super(message);
    this.name = 'DcnPermissionError';
  }
}

function buildInitialState() {
  return {
    settings: DEFAULT_DCN_SETTINGS,
    classGroups: INITIAL_CLASS_GROUPS,
    faculty: INITIAL_FACULTY,
    nonTeachingStaff: INITIAL_NON_TEACHING_STAFF,
    tutorAssignments: INITIAL_TUTOR_ASSIGNMENTS,
    students: INITIAL_STUDENTS,
    recycleBin: [],
    labs: INITIAL_LABS,
    classCommittees: INITIAL_CLASS_COMMITTEES,
    wardMeetings: INITIAL_WARD_MEETINGS,
    placements: INITIAL_PLACEMENTS,
    higherStudies: INITIAL_HIGHER_STUDIES,
    events: INITIAL_EVENTS,
    technicalItems: INITIAL_TECHNICAL_ITEMS,
    industrialVisits: INITIAL_INDUSTRIAL_VISITS,
    projects: INITIAL_PROJECTS,
    timetableVersions: INITIAL_TIMETABLE_VERSIONS,
    userAccounts: INITIAL_USER_ACCOUNTS,
    auditLogs: INITIAL_AUDIT_LOGS,
    importHistory: [],
    sensitiveAccessLogs: [],
  };
}

export function loadDcnState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) {
      const init = buildInitialState();
      init.students = init.students.map((s) => normalizeStudent62(s));
      return init;
    }
    const parsed = JSON.parse(raw);
    const merged = { ...buildInitialState(), ...parsed };

    // Normalize every student onto the authoritative 62-column contract without losing data
    if (Array.isArray(merged.students)) {
      merged.students = merged.students.map((s) => normalizeStudent62(s));
    }

    // Backward-compatible enrichment for older cached projects missing abstract / implementationType / teamCode
    if (Array.isArray(parsed.projects)) {
      const seedById = new Map(INITIAL_PROJECTS.map((p) => [p.id, p]));
      const enriched = parsed.projects.map((p) => {
        const seed = seedById.get(p.id);
        return {
          ...p,
          teamCode: p.teamCode || seed?.teamCode || (p.projectType === 'TEAM' ? `TEAM-${String(p.id).slice(-2)}` : null),
          implementationType: p.implementationType || seed?.implementationType || 'SOFTWARE',
          abstract: p.abstract || seed?.abstract || p.description || '',
        };
      });
      // If cache only contained the single initial PRJ-01 demo seed, include new demo projects cleanly
      const hasOnlyOldSeed =
        parsed.projects.length === 1 && parsed.projects[0]?.id === 'PRJ-01' && !parsed.projects[0]?.implementationType;
      merged.projects = hasOnlyOldSeed ? [...enriched, ...INITIAL_PROJECTS.filter((p) => p.id !== 'PRJ-01')] : enriched;
    }

    return merged;
  } catch {
    return buildInitialState();
  }
}

function saveDcnState(nextState) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(nextState));
  } catch {
    // Gracefully ignore storage quota issues
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }
}

export function subscribeDcnStore(cb) {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e) => {
    if (!e.key || e.key === STORE_KEY) cb();
  };
  window.addEventListener(CHANGE_EVENT, cb);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, cb);
    window.removeEventListener('storage', onStorage);
  };
}

export function useDcnState() {
  const [state, setState] = useState(() => loadDcnState());
  useEffect(() => subscribeDcnStore(() => setState(loadDcnState())), []);
  return state;
}

function makeAudit(user, module, action, entityId, summary) {
  return {
    id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    at: new Date().toISOString(),
    actorName: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username : 'System',
    actorRole: user?.role || 'SYSTEM',
    module,
    action,
    entityId: String(entityId || '—'),
    summary,
  };
}

function assertActiveUser(user) {
  if (!user) throw new DcnPermissionError('You must be signed in to perform this action.');
  if (user.status && user.status !== 'ACTIVE') {
    throw new DcnPermissionError('Inactive accounts cannot access or modify department records.');
  }
}

export function getAssignedClassGroupIds(state, user) {
  if (!user || !user.facultyId) return [];
  return state.tutorAssignments
    .filter((ta) => ta.isActive && String(ta.facultyId) === String(user.facultyId))
    .map((ta) => ta.classGroupId);
}

export function getActiveTutorForClass(state, classGroupId) {
  const active = state.tutorAssignments.find((ta) => ta.isActive && ta.classGroupId === classGroupId && ta.assignmentRole === 'PRIMARY')
    || state.tutorAssignments.find((ta) => ta.isActive && ta.classGroupId === classGroupId);
  if (!active) return null;
  const fac = state.faculty.find((f) => f.id === active.facultyId);
  return fac ? { ...active, faculty: fac } : null;
}

/**
 * Applies least-privilege sensitive field filtering & default masking.
 * Never returns unmasked Aadhaar / Bank A/c / IFSC in default views!
 */
export function applyStudentPrivacyMask(rawStudent, state, user) {
  const s = normalizeStudent62(rawStudent);
  if (!user) return null;

  // Ordinary FACULTY: strictly least-privilege non-sensitive directory view
  if (user.role === 'FACULTY') {
    return {
      id: s.id,
      classGroupId: s.classGroupId,
      yearOfStudy: s.yearOfStudy,
      admissionType: s.admissionType,
      academicBatch: s.academicBatch,
      status: s.status,
      isDemoData: s.isDemoData,
      isBasicViewOnly: true,
      sourceSerialNo: s.sourceSerialNo,
      rollNo: s.rollNo,
      rollNumber: s.rollNo,
      registerNumber: s.registerNumber,
      studentName: s.studentName,
      fullName: s.studentName,
      entryCategory: s.entryCategory,
      course: s.course,
      branch: s.branch,
      periodOfStudy: s.periodOfStudy,
      gender: s.gender,
    };
  }

  const out = { ...s };
  if (out.aadhaarNumber) {
    out.aadhaarNumber = s.aadhaarMaskedPreview || maskSensitiveValue(out.aadhaarNumber, 'aadhaar');
    out.aadhaarMasked = true;
  }
  if (out.bankAccountNumber) {
    out.bankAccountNumber = s.bankAccountMaskedPreview || maskSensitiveValue(out.bankAccountNumber, 'bank');
    out.bankAccountMasked = true;
  }
  if (out.bankBranchIfsc) {
    out.bankBranchIfsc = s.bankIfscMaskedPreview || maskSensitiveValue(out.bankBranchIfsc, 'ifsc');
    out.bankIfscMasked = true;
  }

  if (user.role === 'ADMIN' && !state.settings.adminCanViewCommunityIncome) {
    if (out.communityCaste) {
      out.communityCaste = '[Restricted by policy]';
      out.communityCategory = '[Restricted by policy]';
      out.communityRestricted = true;
    }
    if (out.occupationAndIncome) {
      out.occupationAndIncome = '[Restricted by policy]';
      out.incomeRestricted = true;
    }
  }
  return out;
}

export function getVisibleStudents(state, user) {
  if (!user || (user.status && user.status !== 'ACTIVE')) return [];
  const active = state.students.filter((s) => !s.deletedAt);
  let scoped = [];
  if (user.role === 'ADMIN' || user.role === 'HOD' || user.role === 'FACULTY') {
    scoped = active;
  } else if (user.role === 'TUTOR') {
    const classIds = getAssignedClassGroupIds(state, user);
    scoped = active.filter((s) => classIds.includes(s.classGroupId));
  } else if (user.role === 'STUDENT') {
    scoped = active.filter(
      (s) =>
        s.id === user.studentId ||
        String(s.registerNumber || '').toUpperCase() === String(user.registerNumber || '').toUpperCase()
    );
  }
  return scoped.map((s) => applyStudentPrivacyMask(s, state, user));
}

export function canRevealSensitive(state, user, student) {
  if (!user || !student || (user.status && user.status !== 'ACTIVE')) return false;
  if (user.role === 'FACULTY') return false;
  if (user.role === 'HOD' || user.role === 'ADMIN') return true;
  if (user.role === 'TUTOR') return getAssignedClassGroupIds(state, user).includes(student.classGroupId);
  if (user.role === 'STUDENT') {
    return (
      student.id === user.studentId ||
      String(student.registerNumber || '').toUpperCase() === String(user.registerNumber || '').toUpperCase()
    );
  }
  return false;
}

export function revealSensitiveFieldAudited(user, studentId, fieldName, reason = 'Authorized verification') {
  assertActiveUser(user);
  const state = loadDcnState();
  const raw = state.students.find((s) => s.id === studentId);
  if (!raw) throw new Error('Student record not found.');
  if (!canRevealSensitive(state, user, raw)) {
    throw new DcnPermissionError('Least-privilege denial: not authorized to reveal this sensitive field.');
  }
  if (user.role === 'ADMIN' && !state.settings.adminCanViewCommunityIncome && ['communityCaste', 'occupationAndIncome'].includes(fieldName)) {
    throw new DcnPermissionError('Blocked by department privacy policy (Admin Community/Income access is disabled in Settings).');
  }
  const normalized = normalizeStudent62(raw);
  const rawVal = normalized[fieldName] ?? '';
  const value =
    typeof rawVal === 'string' && rawVal.startsWith('enc:v1:')
      ? '[Encrypted at rest — start Express API with DCN_PII_ENCRYPTION_KEY to decrypt]'
      : rawVal;
  mutate((s) => ({
    ...s,
    sensitiveAccessLogs: [
      {
        id: `SAL-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        at: new Date().toISOString(),
        actorName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username,
        actorRole: user.role,
        studentId,
        fieldName,
        accessType: 'REVEAL_FIELD',
        reason,
      },
      ...(s.sensitiveAccessLogs || []),
    ],
    auditLogs: [
      makeAudit(user, 'SENSITIVE_ACCESS', 'REVEAL_FIELD', studentId, `Revealed sensitive field [${fieldName}] on ${normalized.rollNo || studentId}.`),
      ...s.auditLogs,
    ],
  }));
  return value;
}

export function confirmFieldVerification(user, studentId, { fieldName, excelColumn, confirmedValue, notes = '' }) {
  assertActiveUser(user);
  const state = loadDcnState();
  const target = state.students.find((s) => s.id === studentId);
  if (!target) throw new Error('Student record not found.');
  const allowed =
    user.role === 'ADMIN' ||
    user.role === 'HOD' ||
    (user.role === 'TUTOR' && getAssignedClassGroupIds(state, user).includes(target.classGroupId));
  if (!allowed) {
    throw new DcnPermissionError('Only Admin, HOD, or the assigned class Tutor can confirm field verifications.');
  }

  return mutate((s) => {
    const idx = s.students.findIndex((x) => x.id === studentId);
    if (idx < 0) return s;
    const prev = normalizeStudent62(s.students[idx]);
    const originalSnapshot = prev.originalValues || {};
    const origVal =
      originalSnapshot[excelColumn] !== undefined
        ? originalSnapshot[excelColumn]
        : prev[fieldName] ?? '';
    const actor = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username;
    const now = new Date().toISOString();

    const verificationEntry = {
      id: `VER-${Date.now()}`,
      fieldName,
      excelColumn,
      originalValue: String(origVal ?? ''),
      confirmedValue: String(confirmedValue ?? ''),
      verificationStatus: 'CONFIRMED',
      verificationNotes: notes.trim(),
      verifiedBy: actor,
      verifiedRole: user.role,
      verifiedAt: now,
    };

    const nextFieldMap = { [fieldName]: confirmedValue };
    // Preserve original raw values snapshot immutably!
    const nextStudent = normalizeStudent62({
      ...prev,
      ...nextFieldMap,
      originalValues: { ...originalSnapshot, [excelColumn]: origVal },
      fieldVerifications: [verificationEntry, ...(prev.fieldVerifications || [])],
      verifiedBy: actor,
      verifiedAt: now,
      verificationStatus: 'Verified',
      history: [
        { at: now, event: 'FIELD_VERIFIED', summary: `Confirmed [${excelColumn}] (original preserved).`, actor },
        ...(prev.history || []),
      ],
    });
    const students = [...s.students];
    students[idx] = nextStudent;
    return {
      ...s,
      students,
      auditLogs: [
        makeAudit(user, 'STUDENT_VERIFICATION', 'CONFIRM_FIELD', nextStudent.rollNo || studentId, `Confirmed [${excelColumn}] on ${nextStudent.studentName}. Original value preserved.`),
        ...s.auditLogs,
      ],
    };
  });
}

/**
 * Dynamic Import Preview Analyzer — NEVER modifies state!
 * Computes new records, existing matches, dynamic duplicate Roll Nos, missing fields,
 * review-needed counts, and anchor-based photo mapping summary.
 */
export function computeImportPreview(existingStudents, incomingRecords, targetClassGroupId) {
  const existingIds = new Set(existingStudents.map((s) => s.id));
  const existingRollTokens = new Map();
  for (const s of existingStudents) {
    const tok = extractRollToken(s.rollNo || s.rollNumber || s.registerNumber);
    if (tok) existingRollTokens.set(tok, [...(existingRollTokens.get(tok) || []), s]);
  }

  const incomingTokenCounts = new Map();
  for (const r of incomingRecords) {
    const tok = extractRollToken(r.rollNo || r.rollNumber);
    if (tok) incomingTokenCounts.set(tok, (incomingTokenCounts.get(tok) || 0) + 1);
  }

  let newRecords = 0;
  let existingMatches = 0;
  let reviewNeeded = 0;
  let photosMapped = 0;
  let photosMissing = 0;
  const potentialDuplicates = [];
  const missingCounts = {};

  for (const rec of incomingRecords) {
    const norm = normalizeStudent62(rec);
    const tok = extractRollToken(norm.rollNo);
    if (existingIds.has(norm.id)) existingMatches++;
    else newRecords++;

    if (norm.verificationStatus === 'Review Needed') reviewNeeded++;

    if (tok && ((incomingTokenCounts.get(tok) || 0) > 1 || existingRollTokens.has(tok))) {
      potentialDuplicates.push({
        id: norm.id,
        rollNo: norm.rollNo,
        baseRollToken: tok,
        studentName: norm.studentName,
        reason:
          (incomingTokenCounts.get(tok) || 0) > 1
            ? `Shared base token '${tok}' within import batch`
            : `Matches existing record Roll No '${tok}'`,
      });
    }

    for (const role of ['studentPhotoRef', 'fatherPhotoRef', 'motherPhotoRef']) {
      if (norm[role]) photosMapped++;
      else photosMissing++;
    }

    for (const c of STUDENT_COLUMNS_62) {
      if (c.isPhoto || c.col === 1) continue;
      if (!String(norm[c.fe] || '').trim()) {
        missingCounts[c.excel] = (missingCounts[c.excel] || 0) + 1;
      }
    }
  }

  return {
    targetClassGroupId,
    totalRecords: incomingRecords.length,
    newRecords,
    existingMatches,
    potentialDuplicates,
    reviewNeededCount: reviewNeeded,
    photosMapped,
    photosMissing,
    missingCounts,
  };
}

export function commitStagedImport(user, { batchCode, sourceWorkbook, targetClassGroupId, targetYearOfStudy, records, replaceDemoOnly = false }) {
  assertActiveUser(user);
  if (!['ADMIN', 'HOD'].includes(user.role)) {
    throw new DcnPermissionError('Only Administrator or HOD can commit an imported student batch.');
  }
  return mutate((s) => {
    const baseStudents = replaceDemoOnly ? s.students.filter((x) => !x.isDemoData) : [...s.students];
    const byId = new Map(baseStudents.map((x) => [x.id, x]));
    let added = 0;
    let updated = 0;
    const now = new Date().toISOString();
    const actor = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username;

    for (const rec of records) {
      const normalized = normalizeStudent62({
        ...rec,
        classGroupId: targetClassGroupId,
        yearOfStudy: Number(targetYearOfStudy) || rec.yearOfStudy || 3,
        importedFromBatch: batchCode,
        isDemoData: false,
        history: [
          { at: now, event: 'EXCEL_IMPORT', summary: `Imported from ${sourceWorkbook} (${batchCode}).`, actor },
          ...(rec.history || []),
        ],
      });
      if (byId.has(normalized.id)) updated++;
      else added++;
      byId.set(normalized.id, normalized);
    }

    const batchEntry = {
      batchCode,
      sourceWorkbook,
      targetClassGroupId,
      totalRecords: records.length,
      added,
      updated,
      committedBy: actor,
      committedRole: user.role,
      committedAt: now,
    };

    return {
      ...s,
      students: Array.from(byId.values()),
      importHistory: [batchEntry, ...(s.importHistory || [])],
      auditLogs: [
        makeAudit(user, 'EXCEL_IMPORT', 'COMMIT_BATCH', batchCode, `Committed ${records.length} student records (${added} new, ${updated} updated) into ${targetClassGroupId}.`),
        ...s.auditLogs,
      ],
    };
  });
}

/**
 * Generates CSV with least-privilege column filtering!
 * Ordinary exports exclude all SENSITIVE fields unless ADMIN/HOD explicitly requests audited export.
 */
export function buildStudentCsvExport(user, students, { includeSensitive = false } = {}) {
  const canExportSensitive = includeSensitive && ['ADMIN', 'HOD'].includes(user?.role);
  const cols = STUDENT_COLUMNS_62.filter((c) => {
    if (c.isPhoto) return false;
    if (c.sensitivity === 'SENSITIVE' && !canExportSensitive) return false;
    if (user?.role === 'FACULTY' && c.sensitivity !== 'PUBLIC') return false;
    return true;
  });

  if (canExportSensitive) {
    mutate((s) => ({
      ...s,
      sensitiveAccessLogs: [
        {
          id: `SAL-${Date.now()}`,
          at: new Date().toISOString(),
          actorName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username,
          actorRole: user.role,
          studentId: `BATCH(${students.length})`,
          fieldName: 'ALL_SENSITIVE_COLUMNS',
          accessType: 'EXPORT_SENSITIVE_CSV',
          reason: 'Explicit authorized CSV export',
        },
        ...(s.sensitiveAccessLogs || []),
      ],
      auditLogs: [
        makeAudit(user, 'SENSITIVE_ACCESS', 'EXPORT_SENSITIVE_CSV', `COUNT:${students.length}`, `Exported ${students.length} student records INCLUDING sensitive columns.`),
        ...s.auditLogs,
      ],
    }));
  }

  const rawById = canExportSensitive ? new Map(loadDcnState().students.map((x) => [x.id, normalizeStudent62(x)])) : null;
  const headerLine = cols.map((c) => `"${c.excel.replace(/"/g, '""')}"`).join(',');
  const lines = students.map((row, i) => {
    const src = rawById ? rawById.get(row.id) || normalizeStudent62(row) : normalizeStudent62(row);
    return cols
      .map((c) => {
        const val = c.col === 1 ? (src.sourceSerialNo || i + 1) : src[c.fe] ?? '';
        return `"${String(val).replace(/"/g, '""')}"`;
      })
      .join(',');
  });
  return { csv: [headerLine, ...lines].join('\n'), columnCount: cols.length, includedSensitive: canExportSensitive };
}

export function canViewFullStudentProfile(state, user, student) {
  if (!user || !student || (user.status && user.status !== 'ACTIVE')) return false;
  if (user.role === 'ADMIN' || user.role === 'HOD') return true;
  if (user.role === 'TUTOR') {
    return getAssignedClassGroupIds(state, user).includes(student.classGroupId);
  }
  if (user.role === 'STUDENT') {
    return student.id === user.studentId || student.registerNumber === user.registerNumber;
  }
  return false;
}

export function canEditStudentRecord(state, user, studentOrClassId) {
  if (!user || (user.status && user.status !== 'ACTIVE')) return false;
  if (user.role === 'ADMIN') return true;
  if (user.role === 'TUTOR') {
    const classId = typeof studentOrClassId === 'string' ? studentOrClassId : studentOrClassId?.classGroupId;
    return getAssignedClassGroupIds(state, user).includes(classId);
  }
  return false;
}

export function canManageLab(state, user, lab) {
  if (!user || (user.status && user.status !== 'ACTIVE')) return false;
  if (user.role === 'ADMIN') return true;
  if (state.settings.allowLabInChargeEdit && (user.role === 'FACULTY' || user.role === 'TUTOR')) {
    return Boolean(user.facultyId && lab?.inChargeFacultyId === user.facultyId);
  }
  return false;
}

export function canManageIndustrialVisit(user, visit) {
  if (!user || (user.status && user.status !== 'ACTIVE')) return false;
  if (user.role === 'ADMIN') return true;
  if ((user.role === 'FACULTY' || user.role === 'TUTOR') && user.facultyId) {
    return visit?.inChargeFacultyId === user.facultyId;
  }
  return false;
}

export function canViewWardMeetings(state, user, classGroupId = null) {
  if (!user || (user.status && user.status !== 'ACTIVE')) return false;
  if (user.role === 'HOD') return true;
  if (user.role === 'TUTOR') {
    const ids = getAssignedClassGroupIds(state, user);
    return classGroupId ? ids.includes(classGroupId) : ids.length > 0;
  }
  return false; // Confidential: ADMIN, FACULTY, STUDENT strictly denied
}

// =============================================================================
// MUTATIONS (Enforced + Audited)
// =============================================================================

function mutate(updater) {
  const current = loadDcnState();
  const next = updater(current);
  saveDcnState(next);
  return next;
}

export function upsertStudent(user, payload) {
  assertActiveUser(user);
  const state = loadDcnState();
  if (!canEditStudentRecord(state, user, payload.classGroupId)) {
    throw new DcnPermissionError('You are not authorized to add or edit students in this class.');
  }

  const regUpper = String(payload.registerNumber || '').trim().toUpperCase();
  if (!regUpper || !payload.fullName?.trim()) {
    throw new Error('Register Number and Full Name are required.');
  }

  return mutate((s) => {
    const existsIdx = payload.id ? s.students.findIndex((x) => x.id === payload.id) : -1;
    const duplicate = s.students.find(
      (x) => !x.deletedAt && x.registerNumber.toUpperCase() === regUpper && x.id !== payload.id
    );
    if (duplicate) {
      throw new Error(`Register Number ${regUpper} already belongs to ${duplicate.fullName}.`);
    }

    const actor = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.role;
    const now = new Date().toISOString();

    if (existsIdx >= 0) {
      const prev = normalizeStudent62(s.students[existsIdx]);
      const updated = normalizeStudent62({
        ...prev,
        ...payload,
        id: prev.id,
        registerNumber: regUpper,
        // Never silently overwrite originalValues snapshot from imported records!
        originalValues: prev.originalValues || payload.originalValues || null,
        fieldVerifications: prev.fieldVerifications || [],
        history: [
          { at: now, event: 'UPDATED', summary: `Student record updated by ${actor}.`, actor },
          ...(prev.history || []),
        ],
      });
      const students = [...s.students];
      students[existsIdx] = updated;
      return {
        ...s,
        students,
        auditLogs: [makeAudit(user, 'STUDENT_DATABASE', 'UPDATE', updated.registerNumber, `Updated student ${updated.studentName} (${updated.rollNo || updated.registerNumber}).`), ...s.auditLogs],
      };
    }

    const newRecord = normalizeStudent62({
      ...payload,
      id: payload.id || `STU-${Date.now().toString().slice(-6)}`,
      registerNumber: regUpper,
      status: payload.status || 'ACTIVE',
      documents: payload.documents || [],
      history: [{ at: now, event: payload.scannedRecord ? 'OCR_IMPORT' : 'CREATED', summary: `Student registered by ${actor}.`, actor }],
      isDemoData: Boolean(payload.isDemoData),
    });
    return {
      ...s,
      students: [newRecord, ...s.students],
      auditLogs: [makeAudit(user, 'STUDENT_DATABASE', 'CREATE', newRecord.registerNumber, `Added student ${newRecord.fullName} (${newRecord.registerNumber}).`), ...s.auditLogs],
    };
  });
}

export function softDeleteStudent(user, studentId, reason = '') {
  assertActiveUser(user);
  const state = loadDcnState();
  const target = state.students.find((x) => x.id === studentId);
  if (!target) throw new Error('Student record not found.');
  if (!canEditStudentRecord(state, user, target)) {
    throw new DcnPermissionError('You cannot delete students outside your authorized class.');
  }

  return mutate((s) => {
    const now = new Date().toISOString();
    const actor = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.role;
    const binEntry = {
      binId: `BIN-${Date.now()}`,
      student: { ...target },
      deletedAt: now,
      deletedBy: actor,
      deletedRole: user.role,
      reason: reason.trim() || 'Removed from active directory',
    };
    return {
      ...s,
      students: s.students.filter((x) => x.id !== studentId),
      recycleBin: [binEntry, ...s.recycleBin],
      auditLogs: [makeAudit(user, 'RECYCLE_BIN', 'SOFT_DELETE', target.registerNumber, `Moved ${target.fullName} (${target.registerNumber}) to Recycle Bin. Reason: ${binEntry.reason}`), ...s.auditLogs],
    };
  });
}

export function restoreStudent(user, binId) {
  assertActiveUser(user);
  if (!['ADMIN', 'HOD'].includes(user.role)) {
    throw new DcnPermissionError('Only Administrator or HOD can restore records from the Recycle Bin.');
  }
  return mutate((s) => {
    const entry = s.recycleBin.find((b) => b.binId === binId);
    if (!entry) return s;
    const actor = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.role;
    const restored = {
      ...entry.student,
      history: [{ at: new Date().toISOString(), event: 'RESTORED', summary: `Restored from Recycle Bin by ${actor}.`, actor }, ...(entry.student.history || [])],
    };
    return {
      ...s,
      students: [restored, ...s.students],
      recycleBin: s.recycleBin.filter((b) => b.binId !== binId),
      auditLogs: [makeAudit(user, 'RECYCLE_BIN', 'RESTORE', restored.registerNumber, `Restored ${restored.fullName} (${restored.registerNumber}) from Recycle Bin.`), ...s.auditLogs],
    };
  });
}

export function purgeStudent(user, binId) {
  assertActiveUser(user);
  const state = loadDcnState();
  const allowed = state.settings.permanentDeletePolicy === 'HOD_AND_ADMIN' ? ['ADMIN', 'HOD'] : ['ADMIN'];
  if (!allowed.includes(user.role)) {
    throw new DcnPermissionError('Permanent deletion is restricted under the department deletion policy.');
  }
  return mutate((s) => {
    const entry = s.recycleBin.find((b) => b.binId === binId);
    if (!entry) return s;
    return {
      ...s,
      recycleBin: s.recycleBin.filter((b) => b.binId !== binId),
      auditLogs: [makeAudit(user, 'RECYCLE_BIN', 'PERMANENT_DELETE', entry.student.registerNumber, `Permanently purged ${entry.student.fullName} (${entry.student.registerNumber}) from Recycle Bin.`), ...s.auditLogs],
    };
  });
}

export function assignTutorToClass(user, { facultyId, classGroupId, assignmentRole = 'PRIMARY', reason = '' }) {
  assertActiveUser(user);
  const state = loadDcnState();
  const authPolicy = state.settings.tutorAssignmentAuthority;
  const allowed =
    authPolicy === 'ADMIN_ONLY' ? ['ADMIN'] : authPolicy === 'HOD_ONLY' ? ['HOD'] : ['HOD', 'ADMIN'];
  if (!allowed.includes(user.role)) {
    throw new DcnPermissionError('Only authorized leadership can change tutor-to-class assignments.');
  }
  return mutate((s) => {
    const today = new Date().toISOString().slice(0, 10);
    const fac = s.faculty.find((f) => f.id === facultyId);
    const cls = s.classGroups.find((c) => c.id === classGroupId);
    const updatedAssignments = s.tutorAssignments.map((ta) => {
      if (ta.isActive && ta.classGroupId === classGroupId && ta.assignmentRole === assignmentRole) {
        return { ...ta, isActive: false, effectiveTo: today };
      }
      return ta;
    });
    const newAssignment = {
      id: `TA-${Date.now()}`,
      facultyId,
      classGroupId,
      assignmentRole,
      effectiveFrom: today,
      effectiveTo: null,
      isActive: true,
      assignedBy: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.role,
      reason: reason.trim() || 'Updated tutor assignment',
    };
    return {
      ...s,
      tutorAssignments: [newAssignment, ...updatedAssignments],
      auditLogs: [makeAudit(user, 'TUTOR_MANAGEMENT', 'ASSIGN_TUTOR', cls?.code || classGroupId, `Assigned ${fac?.fullName || facultyId} as ${assignmentRole} tutor for ${cls?.code || classGroupId}.`), ...s.auditLogs],
    };
  });
}

export function saveClassCommittee(user, record) {
  assertActiveUser(user);
  const state = loadDcnState();
  if (user.role === 'TUTOR' && !getAssignedClassGroupIds(state, user).includes(record.classGroupId)) {
    throw new DcnPermissionError('You can only add Class Committee records for your assigned class.');
  }
  if (!['ADMIN', 'HOD', 'TUTOR'].includes(user.role)) {
    throw new DcnPermissionError('Not authorized to record Class Committee minutes.');
  }
  return mutate((s) => {
    const item = { ...record, id: record.id || `CC-${Date.now()}`, tutorFacultyId: user.facultyId || record.tutorFacultyId };
    const others = s.classCommittees.filter((c) => c.id !== item.id);
    return {
      ...s,
      classCommittees: [item, ...others],
      auditLogs: [makeAudit(user, 'TUTOR_MANAGEMENT', 'CLASS_COMMITTEE', item.id, `Saved Class Committee record for ${record.meetingDate}.`), ...s.auditLogs],
    };
  });
}

export function saveWardMeeting(user, record) {
  assertActiveUser(user);
  const state = loadDcnState();
  if (!canViewWardMeetings(state, user, record.classGroupId)) {
    throw new DcnPermissionError('Ward Meeting records are confidential and restricted to HOD and the assigned class Tutor.');
  }
  return mutate((s) => {
    const item = { ...record, id: record.id || `WM-${Date.now()}`, tutorFacultyId: user.facultyId || record.tutorFacultyId };
    const others = s.wardMeetings.filter((w) => w.id !== item.id);
    return {
      ...s,
      wardMeetings: [item, ...others],
      auditLogs: [makeAudit(user, 'WARD_MEETINGS', 'SAVE_CONFIDENTIAL', item.id, `Recorded confidential Ward Meeting (content redacted from log).`), ...s.auditLogs],
    };
  });
}

export function updateLab(user, labId, patch) {
  assertActiveUser(user);
  const state = loadDcnState();
  const lab = state.labs.find((l) => l.id === labId);
  if (!lab) throw new Error('Laboratory not found.');
  if (!canManageLab(state, user, lab)) {
    throw new DcnPermissionError('Only Admin or this laboratory’s assigned In-Charge can update lab details.');
  }
  return mutate((s) => ({
    ...s,
    labs: s.labs.map((l) => (l.id === labId ? { ...l, ...patch, id: l.id, slug: l.slug } : l)),
    auditLogs: [makeAudit(user, 'LAB_MANAGEMENT', 'UPDATE_LAB', lab.name, `Updated ${lab.name} configuration/details.`), ...s.auditLogs],
  }));
}

export function saveFacultyMember(user, member) {
  assertActiveUser(user);
  if (user.role !== 'ADMIN') throw new DcnPermissionError('Only Administrator can add or edit faculty records.');
  return mutate((s) => {
    const item = { ...member, id: member.id || `FAC-${Date.now().toString().slice(-4)}`, isActive: member.isActive !== false };
    const idx = s.faculty.findIndex((f) => f.id === item.id);
    const faculty = idx >= 0 ? s.faculty.map((f) => (f.id === item.id ? item : f)) : [item, ...s.faculty];
    return {
      ...s,
      faculty,
      auditLogs: [makeAudit(user, 'FACULTY_MANAGEMENT', idx >= 0 ? 'UPDATE' : 'CREATE', item.empCode, `${idx >= 0 ? 'Updated' : 'Added'} faculty ${item.fullName}.`), ...s.auditLogs],
    };
  });
}

export function deleteFacultyMember(user, facultyId) {
  assertActiveUser(user);
  if (user.role !== 'ADMIN') throw new DcnPermissionError('Only Administrator can delete faculty records.');
  return mutate((s) => {
    const target = s.faculty.find((f) => f.id === facultyId);
    return {
      ...s,
      faculty: s.faculty.filter((f) => f.id !== facultyId),
      auditLogs: [makeAudit(user, 'FACULTY_MANAGEMENT', 'DELETE', target?.empCode || facultyId, `Removed faculty ${target?.fullName || facultyId}.`), ...s.auditLogs],
    };
  });
}

export function savePlacement(user, record) {
  assertActiveUser(user);
  if (user.role !== 'ADMIN') throw new DcnPermissionError('Only Administrator can modify Placement records.');
  return mutate((s) => {
    const item = { ...record, id: record.id || `PL-${Date.now()}`, updatedBy: user.firstName || 'ADMIN' };
    const placements = [item, ...s.placements.filter((p) => p.id !== item.id)];
    return {
      ...s,
      placements,
      auditLogs: [makeAudit(user, 'PLACEMENT', 'UPSERT', item.studentId, `Updated placement record (${item.placementStatus}).`), ...s.auditLogs],
    };
  });
}

export function deletePlacement(user, id) {
  assertActiveUser(user);
  if (user.role !== 'ADMIN') throw new DcnPermissionError('Only Administrator can delete Placement records.');
  return mutate((s) => ({
    ...s,
    placements: s.placements.filter((p) => p.id !== id),
    auditLogs: [makeAudit(user, 'PLACEMENT', 'DELETE', id, `Deleted placement record ${id}.`), ...s.auditLogs],
  }));
}

export function saveHigherStudy(user, record) {
  assertActiveUser(user);
  if (user.role !== 'ADMIN') throw new DcnPermissionError('Only Administrator can modify Higher Studies records.');
  return mutate((s) => {
    const item = { ...record, id: record.id || `HS-${Date.now()}`, updatedBy: user.firstName || 'ADMIN' };
    const higherStudies = [item, ...s.higherStudies.filter((h) => h.id !== item.id)];
    return {
      ...s,
      higherStudies,
      auditLogs: [makeAudit(user, 'HIGHER_STUDIES', 'UPSERT', item.studentId, `Updated higher studies record (${item.status}).`), ...s.auditLogs],
    };
  });
}

export function deleteHigherStudy(user, id) {
  assertActiveUser(user);
  if (user.role !== 'ADMIN') throw new DcnPermissionError('Only Administrator can delete Higher Studies records.');
  return mutate((s) => ({
    ...s,
    higherStudies: s.higherStudies.filter((h) => h.id !== id),
    auditLogs: [makeAudit(user, 'HIGHER_STUDIES', 'DELETE', id, `Deleted higher studies record ${id}.`), ...s.auditLogs],
  }));
}

export function saveEvent(user, record) {
  assertActiveUser(user);
  if (user.role !== 'ADMIN') throw new DcnPermissionError('Only Administrator can manage Association Events.');
  return mutate((s) => {
    const item = { ...record, id: record.id || `EV-${Date.now()}` };
    return {
      ...s,
      events: [item, ...s.events.filter((e) => e.id !== item.id)],
      auditLogs: [makeAudit(user, 'EVENTS', 'UPSERT', item.id, `Saved event "${item.title}".`), ...s.auditLogs],
    };
  });
}

export function deleteEvent(user, id) {
  assertActiveUser(user);
  if (user.role !== 'ADMIN') throw new DcnPermissionError('Only Administrator can delete Association Events.');
  return mutate((s) => ({
    ...s,
    events: s.events.filter((e) => e.id !== id),
    auditLogs: [makeAudit(user, 'EVENTS', 'DELETE', id, `Deleted event ${id}.`), ...s.auditLogs],
  }));
}

export function saveTechnicalItem(user, record) {
  assertActiveUser(user);
  if (user.role !== 'ADMIN') throw new DcnPermissionError('Only Administrator can manage Technical Courses, MOE & Publications.');
  return mutate((s) => {
    const item = { ...record, id: record.id || `TI-${Date.now()}` };
    return {
      ...s,
      technicalItems: [item, ...s.technicalItems.filter((t) => t.id !== item.id)],
      auditLogs: [makeAudit(user, 'INDUSTRY_INTERACTION', 'UPSERT_TECHNICAL', item.id, `Saved ${item.itemType} "${item.title}".`), ...s.auditLogs],
    };
  });
}

export function deleteTechnicalItem(user, id) {
  assertActiveUser(user);
  if (user.role !== 'ADMIN') throw new DcnPermissionError('Only Administrator can delete Technical Items.');
  return mutate((s) => ({
    ...s,
    technicalItems: s.technicalItems.filter((t) => t.id !== id),
    auditLogs: [makeAudit(user, 'INDUSTRY_INTERACTION', 'DELETE_TECHNICAL', id, `Deleted technical record ${id}.`), ...s.auditLogs],
  }));
}

export function saveIndustrialVisit(user, record) {
  assertActiveUser(user);
  const state = loadDcnState();
  const existing = record.id ? state.industrialVisits.find((v) => v.id === record.id) : null;
  if (existing && !canManageIndustrialVisit(user, existing)) {
    throw new DcnPermissionError('Only Admin or the assigned Industrial Visit In-Charge can update this visit.');
  }
  if (!existing && user.role !== 'ADMIN' && !(user.facultyId && record.inChargeFacultyId === user.facultyId)) {
    throw new DcnPermissionError('Only Admin or the assigned In-Charge Faculty can create an Industrial Visit.');
  }
  return mutate((s) => {
    const item = { ...record, id: record.id || `IV-${Date.now()}` };
    return {
      ...s,
      industrialVisits: [item, ...s.industrialVisits.filter((v) => v.id !== item.id)],
      auditLogs: [makeAudit(user, 'INDUSTRIAL_VISITS', 'UPSERT', item.id, `Saved Industrial Visit "${item.title}".`), ...s.auditLogs],
    };
  });
}

export function saveProject(user, record) {
  assertActiveUser(user);
  const state = loadDcnState();
  const allowedTutor = user.role === 'TUTOR' && getAssignedClassGroupIds(state, user).includes(record.classGroupId);
  if (user.role !== 'ADMIN' && !allowedTutor) {
    throw new DcnPermissionError('Only Admin or the class Tutor can manage project records for this class.');
  }
  return mutate((s) => {
    const item = { ...record, id: record.id || `PRJ-${Date.now()}` };
    return {
      ...s,
      projects: [item, ...s.projects.filter((p) => p.id !== item.id)],
      auditLogs: [makeAudit(user, 'PROJECTS', 'UPSERT', item.id, `Saved project "${item.title}".`), ...s.auditLogs],
    };
  });
}

export function saveTimetableDraft(user, version) {
  assertActiveUser(user);
  if (user.role !== 'ADMIN') throw new DcnPermissionError('Only Administrator can upload or generate timetables.');
  const validation = validateTimetableSlots(version.slots || []);
  return mutate((s) => {
    const item = {
      ...version,
      id: version.id || `TTV-${Date.now()}`,
      status: validation.isValid ? 'VALIDATED' : 'DRAFT',
      conflictSummary: validation.conflicts,
      createdAt: version.createdAt || new Date().toISOString(),
    };
    return {
      ...s,
      timetableVersions: [item, ...s.timetableVersions.filter((v) => v.id !== item.id)],
      auditLogs: [makeAudit(user, 'TIMETABLE', 'SAVE_DRAFT', item.id, `Saved timetable version "${item.versionLabel}" (${validation.isValid ? '0 conflicts' : `${validation.conflicts.length} conflicts`}).`), ...s.auditLogs],
    };
  });
}

export function publishTimetableVersion(user, versionId) {
  assertActiveUser(user);
  if (user.role !== 'ADMIN') throw new DcnPermissionError('Only Administrator can publish timetables.');
  return mutate((s) => {
    const target = s.timetableVersions.find((v) => v.id === versionId);
    if (!target) throw new Error('Timetable version not found.');
    const validation = validateTimetableSlots(target.slots || []);
    if (!validation.isValid) {
      throw new Error(`Cannot publish: ${validation.conflicts.length} hard constraint conflict(s) remain.`);
    }
    const nextVersions = s.timetableVersions.map((v) => {
      if (v.id === versionId) return { ...v, status: 'PUBLISHED', publishedAt: new Date().toISOString(), publishedBy: user.firstName || 'ADMIN', conflictSummary: [] };
      if (v.status === 'PUBLISHED') return { ...v, status: 'ARCHIVED' };
      return v;
    });
    return {
      ...s,
      timetableVersions: nextVersions,
      auditLogs: [makeAudit(user, 'TIMETABLE', 'PUBLISH', versionId, `Published timetable "${target.versionLabel}". Previous active version archived.`), ...s.auditLogs],
    };
  });
}

export function updateSettings(user, patch) {
  assertActiveUser(user);
  if (user.role !== 'ADMIN') throw new DcnPermissionError('Only Administrator can update department configuration.');
  return mutate((s) => ({
    ...s,
    settings: { ...s.settings, ...patch },
    auditLogs: [makeAudit(user, 'SETTINGS', 'UPDATE', 'DCN_SETTINGS', 'Updated configurable DCN department settings.'), ...s.auditLogs],
  }));
}

export function addClassGroup(user, group) {
  assertActiveUser(user);
  if (!['ADMIN', 'HOD'].includes(user.role)) throw new DcnPermissionError('Only Admin or HOD can manage class sections.');
  return mutate((s) => {
    const code = String(group.code || '').trim().toUpperCase();
    if (!code || s.classGroups.some((c) => c.code === code)) throw new Error('Class code must be unique.');
    const newGroup = { ...group, id: `CG-${Date.now()}`, code, isActive: true };
    return {
      ...s,
      classGroups: [...s.classGroups, newGroup],
      auditLogs: [makeAudit(user, 'SETTINGS', 'ADD_CLASS_GROUP', code, `Added class group ${code}.`), ...s.auditLogs],
    };
  });
}

export function saveUserAccount(user, account) {
  assertActiveUser(user);
  if (user.role !== 'ADMIN') throw new DcnPermissionError('Only Administrator can manage user accounts.');
  return mutate((s) => {
    const item = { ...account, id: account.id || `USR-${Date.now()}` };
    const others = s.userAccounts.filter((u) => u.id !== item.id);
    return {
      ...s,
      userAccounts: [item, ...others],
      auditLogs: [makeAudit(user, 'USER_ACCOUNTS', 'UPSERT', item.username, `Updated user account ${item.username} (${item.role}, ${item.status}).`), ...s.auditLogs],
    };
  });
}

export function resetDemoWorkspace(user) {
  assertActiveUser(user);
  if (user.role !== 'ADMIN') throw new DcnPermissionError('Only Administrator can reset demonstration workspace.');
  const fresh = buildInitialState();
  saveDcnState(fresh);
  return fresh;
}
