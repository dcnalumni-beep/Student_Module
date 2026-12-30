/**
 * DCN DEPARTMENT MANAGEMENT SYSTEM
 * Pure Business Logic Engine (Timetable Validation, Free-Hour Finder & Generator)
 *
 * Designed as pure, deterministic, unit-testable functions with ZERO fabricated data.
 * Hard constraints are strictly separated from soft preferences.
 */

/**
 * Validate a timetable slot list against HARD constraints.
 * Returns { isValid, conflicts[] }.
 */
function validateTimetableSlots(slots = []) {
  const conflicts = [];
  const classBucket = new Map();
  const facultyBucket = new Map();
  const labBucket = new Map();
  const roomBucket = new Map();

  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    if (!s.day || s.periodIndex === undefined || s.periodIndex === null) {
      conflicts.push({
        type: 'INVALID_SLOT',
        severity: 'HARD',
        message: `Row ${i + 1}: Missing day or period index.`,
      });
      continue;
    }
    const timeKey = `${String(s.day).trim().toUpperCase()}__P${s.periodIndex}`;

    if (s.classGroupId) {
      const k = `${timeKey}__${s.classGroupId}`;
      if (classBucket.has(k)) {
        conflicts.push({
          type: 'CLASS_CONFLICT',
          severity: 'HARD',
          day: s.day,
          periodIndex: s.periodIndex,
          message: `Class ${s.classCode || s.classGroupId} is double-booked on ${s.day} Period ${s.periodIndex}.`,
        });
      } else {
        classBucket.set(k, s);
      }
    }

    if (s.facultyId) {
      const k = `${timeKey}__${s.facultyId}`;
      if (facultyBucket.has(k)) {
        const prev = facultyBucket.get(k);
        conflicts.push({
          type: 'FACULTY_CONFLICT',
          severity: 'HARD',
          day: s.day,
          periodIndex: s.periodIndex,
          message: `Faculty ${s.facultyName || s.facultyId} is double-booked on ${s.day} Period ${s.periodIndex} (${prev.subjectName || prev.subject} vs ${s.subjectName || s.subject}).`,
        });
      } else {
        facultyBucket.set(k, s);
      }
    }

    if (s.labId) {
      const k = `${timeKey}__${s.labId}`;
      if (labBucket.has(k)) {
        conflicts.push({
          type: 'LAB_CONFLICT',
          severity: 'HARD',
          day: s.day,
          periodIndex: s.periodIndex,
          message: `Lab ${s.labName || s.labId} is double-booked on ${s.day} Period ${s.periodIndex}.`,
        });
      } else {
        labBucket.set(k, s);
      }
    } else if (s.roomLabel) {
      const k = `${timeKey}__${String(s.roomLabel).trim().toUpperCase()}`;
      if (roomBucket.has(k)) {
        conflicts.push({
          type: 'ROOM_CONFLICT',
          severity: 'HARD',
          day: s.day,
          periodIndex: s.periodIndex,
          message: `Room ${s.roomLabel} is double-booked on ${s.day} Period ${s.periodIndex}.`,
        });
      } else {
        roomBucket.set(k, s);
      }
    }
  }

  return {
    isValid: conflicts.length === 0,
    conflicts,
  };
}

/**
 * Faculty Free-Hour Finder using ONLY the currently published timetable version.
 */
function findFacultyFreeHours(publishedVersion, facultyList = [], day, periodIndex) {
  if (!publishedVersion || publishedVersion.status !== 'PUBLISHED') {
    return {
      sourceAvailable: false,
      message: 'No published timetable is active yet. Publish a timetable to inspect faculty availability.',
      results: [],
    };
  }

  const targetDay = String(day || '').trim().toUpperCase();
  const targetPeriod = Number(periodIndex);
  const matchingSlots = (publishedVersion.slots || []).filter(
    (s) => String(s.day || '').trim().toUpperCase() === targetDay && Number(s.periodIndex) === targetPeriod
  );

  const results = facultyList.map((fac) => {
    const busySlot = matchingSlots.find((s) => String(s.facultyId) === String(fac.id));
    if (busySlot) {
      return {
        facultyId: fac.id,
        facultyName: fac.fullName || fac.name,
        designation: fac.designation,
        status: 'OCCUPIED',
        classCode: busySlot.classCode || busySlot.classGroupId || '—',
        subject: busySlot.subjectName || '—',
        venue: busySlot.labName || busySlot.roomLabel || '—',
      };
    }
    return {
      facultyId: fac.id,
      facultyName: fac.fullName || fac.name,
      designation: fac.designation,
      status: 'FREE',
      classCode: '—',
      subject: '—',
      venue: '—',
    };
  });

  return {
    sourceAvailable: true,
    versionLabel: publishedVersion.versionLabel,
    day,
    periodIndex: targetPeriod,
    freeCount: results.filter((r) => r.status === 'FREE').length,
    occupiedCount: results.filter((r) => r.status === 'OCCUPIED').length,
    results,
  };
}

/**
 * Constraint-based timetable generator (Draft only — never auto-publishes!).
 * Enforces HARD constraints (no class, faculty, lab, or room clash) and respects
 * SOFT preference (avoid scheduling the same theory subject twice consecutively).
 */
function generateConstraintTimetable({
  workingDays = [],
  periods = [],
  allocations = [],
  classGroups = [],
  labs = [],
}) {
  if (!workingDays.length || !periods.length || !allocations.length) {
    return {
      ok: false,
      slots: [],
      unplaced: allocations,
      conflicts: [
        {
          type: 'MISSING_INPUTS',
          severity: 'HARD',
          message: 'Working days, period timings, and subject-faculty allocations are required before generating a timetable.',
        },
      ],
    };
  }

  const slots = [];
  const unplaced = [];
  const classBusy = new Set();
  const facultyBusy = new Set();
  const labBusy = new Set();
  const roomBusy = new Set();

  const findClass = (id) => classGroups.find((c) => c.id === id || c.code === id);
  const findLab = (id) => labs.find((l) => l.id === id || l.slug === id);

  // Place multi-period lab blocks FIRST (harder to fit)
  const ordered = [...allocations].sort(
    (a, b) => (Number(b.blockDuration) || 1) - (Number(a.blockDuration) || 1)
  );

  for (const alloc of ordered) {
    const weeklyHours = Math.max(1, Number(alloc.weeklyHours) || 1);
    const blockLen = Math.max(1, Number(alloc.blockDuration) || 1);
    let remaining = weeklyHours;
    let safety = 0;

    while (remaining > 0 && safety < 200) {
      safety++;
      const need = Math.min(blockLen, remaining);
      let placed = false;

      // Prefer spreading sessions across different days (soft preference)
      const dayScores = workingDays.map((day) => {
        const sameDayCount = slots.filter(
          (s) =>
            s.day === day &&
            s.classGroupId === alloc.classGroupId &&
            s.subjectName === alloc.subjectName
        ).length;
        return { day, score: sameDayCount };
      });
      dayScores.sort((a, b) => a.score - b.score);

      for (const { day } of dayScores) {
        for (let pIdx = 0; pIdx <= periods.length - need; pIdx++) {
          const candidatePeriods = periods.slice(pIdx, pIdx + need);
          let fits = true;

          for (const p of candidatePeriods) {
            const key = `${day}__P${p.index}`;
            if (alloc.classGroupId && classBusy.has(`${key}__${alloc.classGroupId}`)) fits = false;
            if (alloc.facultyId && facultyBusy.has(`${key}__${alloc.facultyId}`)) fits = false;
            if (alloc.labId && labBusy.has(`${key}__${alloc.labId}`)) fits = false;
            if (!alloc.labId && alloc.roomLabel && roomBusy.has(`${key}__${alloc.roomLabel}`)) fits = false;
            if (!fits) break;
          }

          if (fits) {
            const cls = findClass(alloc.classGroupId);
            const lab = alloc.labId ? findLab(alloc.labId) : null;
            for (const p of candidatePeriods) {
              const key = `${day}__P${p.index}`;
              if (alloc.classGroupId) classBusy.add(`${key}__${alloc.classGroupId}`);
              if (alloc.facultyId) facultyBusy.add(`${key}__${alloc.facultyId}`);
              if (alloc.labId) labBusy.add(`${key}__${alloc.labId}`);
              if (!alloc.labId && alloc.roomLabel) roomBusy.add(`${key}__${alloc.roomLabel}`);

              slots.push({
                id: `GEN-${slots.length + 1}`,
                day,
                periodIndex: p.index,
                startTime: p.startTime,
                endTime: p.endTime,
                slotScope: lab ? 'LAB' : 'CLASS',
                classGroupId: alloc.classGroupId,
                classCode: cls?.code || alloc.classCode || '',
                facultyId: alloc.facultyId,
                facultyName: alloc.facultyName || '',
                labId: alloc.labId || null,
                labName: lab?.name || null,
                subjectName: alloc.subjectName,
                roomLabel: lab ? lab.name : alloc.roomLabel || '',
              });
            }
            remaining -= need;
            placed = true;
            break;
          }
        }
        if (placed) break;
      }

      if (!placed) {
        unplaced.push({
          ...alloc,
          unplacedHours: remaining,
          reason: 'Insufficient clash-free consecutive slots available.',
        });
        break;
      }
    }
  }

  const validation = validateTimetableSlots(slots);
  return {
    ok: validation.isValid && unplaced.length === 0,
    slots,
    unplaced,
    conflicts: validation.conflicts,
  };
}

module.exports = {
  validateTimetableSlots,
  findFacultyFreeHours,
  generateConstraintTimetable,
};
