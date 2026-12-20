/**
 * STUDENT MODULE — Shared Student & Recycle Bin Store
 *
 * Single source of truth for:
 *  - Custom / scanned student records (localStorage: studentmodule_custom_students)
 *  - Soft-deleted records in the Recycle Bin (localStorage: studentmodule_recycle_bin)
 *  - Permanently deleted built-in directory IDs (localStorage: studentmodule_purged_master_ids)
 *
 * Emits a custom browser event ('studentmodule:students-changed') so the Sidebar badge,
 * Student Directory, Department counts, and Recycle Bin update instantly across views.
 */

import { masterStudentsList } from './studentsComparisonData';

export const CUSTOM_STUDENTS_KEY = 'studentmodule_custom_students';
export const RECYCLE_BIN_KEY = 'studentmodule_recycle_bin';
export const PURGED_MASTER_KEY = 'studentmodule_purged_master_ids';
export const STUDENTS_CHANGED_EVENT = 'studentmodule:students-changed';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function emitChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(STUDENTS_CHANGED_EVENT));
  }
}

export function getStudentKey(student) {
  return String(student?.usn || student?.id || '').trim().toUpperCase();
}

export function getCustomStudents() {
  const list = readJson(CUSTOM_STUDENTS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveCustomStudents(list) {
  writeJson(CUSTOM_STUDENTS_KEY, list);
  emitChange();
}

export function getRecycledStudents() {
  const list = readJson(RECYCLE_BIN_KEY, []);
  return Array.isArray(list) ? list : [];
}

function saveRecycledStudents(list) {
  writeJson(RECYCLE_BIN_KEY, list);
}

export function getPurgedMasterKeys() {
  const list = readJson(PURGED_MASTER_KEY, []);
  return Array.isArray(list) ? list : [];
}

function savePurgedMasterKeys(list) {
  writeJson(PURGED_MASTER_KEY, list);
}

/**
 * Returns all active students (custom + built-in directory),
 * excluding any records currently in the Recycle Bin or permanently deleted.
 */
export function getActiveStudents(baseList = masterStudentsList) {
  const custom = getCustomStudents();
  const recycledKeys = new Set(getRecycledStudents().map((entry) => getStudentKey(entry.student)));
  const purgedKeys = new Set(getPurgedMasterKeys());

  const filteredCustom = custom.filter((s) => !recycledKeys.has(getStudentKey(s)));
  const filteredMaster = baseList.filter((s) => {
    const key = getStudentKey(s);
    return !recycledKeys.has(key) && !purgedKeys.has(key);
  });

  return [...filteredCustom, ...filteredMaster];
}

export function getDeletedKeySet() {
  return new Set([
    ...getRecycledStudents().map((entry) => getStudentKey(entry.student)),
    ...getPurgedMasterKeys(),
  ]);
}

export function findRecycledStudent(idOrUsn) {
  const target = String(idOrUsn || '').trim().toUpperCase();
  if (!target) return null;
  return (
    getRecycledStudents().find((entry) => {
      const s = entry.student || {};
      return (
        String(s.usn || '').trim().toUpperCase() === target ||
        String(s.id || '').trim().toUpperCase() === target
      );
    }) || null
  );
}

export function addCustomStudent(newStudent) {
  const custom = getCustomStudents();
  const updated = [newStudent, ...custom];
  writeJson(CUSTOM_STUDENTS_KEY, updated);
  emitChange();
  return updated;
}

/**
 * Move a student record into the Recycle Bin (soft delete).
 * Preserves the full student snapshot (including scanned document thumbnail).
 */
export function moveStudentToRecycleBin(student, { deletedBy = 'System Administrator', reason = '' } = {}) {
  const key = getStudentKey(student);
  if (!key) return null;

  const custom = getCustomStudents();
  const isCustom = custom.some((s) => getStudentKey(s) === key);
  const recycled = getRecycledStudents();

  // Avoid duplicate entries if clicked twice
  if (recycled.some((entry) => getStudentKey(entry.student) === key)) {
    return recycled;
  }

  // Remove from customStudents list if it came from there
  if (isCustom) {
    const remaining = custom.filter((s) => getStudentKey(s) !== key);
    writeJson(CUSTOM_STUDENTS_KEY, remaining);
  }

  const recordType = student?.scannedRecord ? 'scanned' : isCustom ? 'custom' : 'master';

  const entry = {
    binId: `BIN-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    student: { ...student },
    source: isCustom ? 'custom' : 'master',
    recordType,
    deletedAt: new Date().toISOString(),
    deletedBy: deletedBy || 'Staff',
    reason: String(reason || '').trim() || 'Removed from active directory',
  };

  const nextRecycled = [entry, ...recycled];
  saveRecycledStudents(nextRecycled);
  emitChange();
  return entry;
}

/**
 * Restore a student record from the Recycle Bin back to the active directory.
 */
export function restoreStudentFromRecycleBin(idOrUsnOrBinId) {
  const target = String(idOrUsnOrBinId || '').trim().toUpperCase();
  const recycled = getRecycledStudents();
  const idx = recycled.findIndex(
    (entry) =>
      String(entry.binId || '').toUpperCase() === target ||
      String(entry.student?.usn || '').trim().toUpperCase() === target ||
      String(entry.student?.id || '').trim().toUpperCase() === target
  );

  if (idx === -1) return null;

  const [restoredEntry] = recycled.splice(idx, 1);
  saveRecycledStudents(recycled);

  if (restoredEntry.source === 'custom') {
    const custom = getCustomStudents();
    const key = getStudentKey(restoredEntry.student);
    if (!custom.some((s) => getStudentKey(s) === key)) {
      writeJson(CUSTOM_STUDENTS_KEY, [restoredEntry.student, ...custom]);
    }
  } else {
    // Ensure it isn't blocked by purged list
    const key = getStudentKey(restoredEntry.student);
    const purged = getPurgedMasterKeys().filter((k) => k !== key);
    savePurgedMasterKeys(purged);
  }

  emitChange();
  return restoredEntry;
}

/**
 * Permanently delete a single item from the Recycle Bin (cannot be undone).
 */
export function permanentlyDeleteFromRecycleBin(idOrUsnOrBinId) {
  const target = String(idOrUsnOrBinId || '').trim().toUpperCase();
  const recycled = getRecycledStudents();
  const entry = recycled.find(
    (e) =>
      String(e.binId || '').toUpperCase() === target ||
      String(e.student?.usn || '').trim().toUpperCase() === target ||
      String(e.student?.id || '').trim().toUpperCase() === target
  );

  if (!entry) return false;

  const remaining = recycled.filter((e) => e.binId !== entry.binId);
  saveRecycledStudents(remaining);

  if (entry.source === 'master') {
    const purged = new Set(getPurgedMasterKeys());
    purged.add(getStudentKey(entry.student));
    savePurgedMasterKeys([...purged]);
  }

  emitChange();
  return true;
}

/**
 * Permanently empty the entire Recycle Bin (cannot be undone).
 */
export function emptyRecycleBin() {
  const recycled = getRecycledStudents();
  const purged = new Set(getPurgedMasterKeys());

  for (const entry of recycled) {
    if (entry.source === 'master') {
      purged.add(getStudentKey(entry.student));
    }
  }

  savePurgedMasterKeys([...purged]);
  saveRecycledStudents([]);
  emitChange();
  return recycled.length;
}

/**
 * Subscribe to local & cross-tab updates to students or the recycle bin.
 */
export function subscribeToStudentStore(callback) {
  if (typeof window === 'undefined') return () => {};

  const handleStorage = (e) => {
    if (!e.key || [CUSTOM_STUDENTS_KEY, RECYCLE_BIN_KEY, PURGED_MASTER_KEY].includes(e.key)) {
      callback();
    }
  };

  window.addEventListener(STUDENTS_CHANGED_EVENT, callback);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(STUDENTS_CHANGED_EVENT, callback);
    window.removeEventListener('storage', handleStorage);
  };
}
