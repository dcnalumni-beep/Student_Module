/**
 * DCN DEPARTMENT MANAGEMENT SYSTEM
 * Timetable Validation, Free-Hour Finder, CSV Import Parser & Constraint Generator
 *
 * Works live in-browser and mirrors backend/src/services/dcnPolicyEngine.js exactly.
 * Uses ONLY the currently PUBLISHED timetable for Faculty Free-Hour Finder queries.
 */

export function validateTimetableSlots(slots = []) {
  const conflicts = [];
  const classBucket = new Map();
  const facultyBucket = new Map();
  const labBucket = new Map();
  const roomBucket = new Map();

  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    if (!s.day || s.periodIndex === undefined || s.periodIndex === null) {
      conflicts.push({ type: 'INVALID_SLOT', severity: 'HARD', message: `Row ${i + 1}: Missing day or period number.` });
      continue;
    }
    const timeKey = `${String(s.day).trim().toUpperCase()}__P${s.periodIndex}`;

    if (s.classGroupId) {
      const k = `${timeKey}__${s.classGroupId}`;
      if (classBucket.has(k)) {
        conflicts.push({ type: 'CLASS_CONFLICT', severity: 'HARD', day: s.day, periodIndex: s.periodIndex, message: `Class ${s.classCode || s.classGroupId} is double-booked on ${s.day} Period ${s.periodIndex}.` });
      } else classBucket.set(k, s);
    }

    if (s.facultyId) {
      const k = `${timeKey}__${s.facultyId}`;
      if (facultyBucket.has(k)) {
        const prev = facultyBucket.get(k);
        conflicts.push({ type: 'FACULTY_CONFLICT', severity: 'HARD', day: s.day, periodIndex: s.periodIndex, message: `${s.facultyName || s.facultyId} is double-booked on ${s.day} Period ${s.periodIndex} (${prev.subjectName} vs ${s.subjectName}).` });
      } else facultyBucket.set(k, s);
    }

    if (s.labId) {
      const k = `${timeKey}__${s.labId}`;
      if (labBucket.has(k)) {
        conflicts.push({ type: 'LAB_CONFLICT', severity: 'HARD', day: s.day, periodIndex: s.periodIndex, message: `Lab ${s.labName || s.labId} is double-booked on ${s.day} Period ${s.periodIndex}.` });
      } else labBucket.set(k, s);
    } else if (s.roomLabel) {
      const k = `${timeKey}__${String(s.roomLabel).trim().toUpperCase()}`;
      if (roomBucket.has(k)) {
        conflicts.push({ type: 'ROOM_CONFLICT', severity: 'HARD', day: s.day, periodIndex: s.periodIndex, message: `Room ${s.roomLabel} is double-booked on ${s.day} Period ${s.periodIndex}.` });
      } else roomBucket.set(k, s);
    }
  }

  return { isValid: conflicts.length === 0, conflicts };
}

export function findFacultyFreeHours(publishedVersion, facultyList = [], day, periodIndex) {
  if (!publishedVersion || publishedVersion.status !== 'PUBLISHED') {
    return {
      sourceAvailable: false,
      message: 'No timetable is currently Published/Active. Upload or generate and publish a timetable first.',
      results: [],
      freeCount: 0,
      occupiedCount: 0,
    };
  }

  const targetDay = String(day || '').trim().toUpperCase();
  const targetPeriod = Number(periodIndex);
  const matching = (publishedVersion.slots || []).filter(
    (s) => String(s.day || '').trim().toUpperCase() === targetDay && Number(s.periodIndex) === targetPeriod
  );

  const results = facultyList.map((fac) => {
    const busy = matching.find((s) => String(s.facultyId) === String(fac.id));
    if (busy) {
      return {
        facultyId: fac.id,
        facultyName: fac.fullName,
        designation: fac.designation,
        status: 'OCCUPIED',
        classCode: busy.classCode || busy.classGroupId || '—',
        subject: busy.subjectName || '—',
        venue: busy.labName || busy.roomLabel || '—',
      };
    }
    return {
      facultyId: fac.id,
      facultyName: fac.fullName,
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

export function generateConstraintTimetable({ workingDays = [], periods = [], allocations = [], classGroups = [], labs = [] }) {
  if (!workingDays.length || !periods.length || !allocations.length) {
    return {
      ok: false,
      slots: [],
      unplaced: allocations,
      conflicts: [{ type: 'MISSING_INPUTS', severity: 'HARD', message: 'Provide working days, period timings, and at least one subject-faculty allocation before generating.' }],
    };
  }

  const slots = [];
  const unplaced = [];
  const classBusy = new Set();
  const facultyBusy = new Set();
  const labBusy = new Set();
  const roomBusy = new Set();

  const ordered = [...allocations].sort((a, b) => (Number(b.blockDuration) || 1) - (Number(a.blockDuration) || 1));

  for (const alloc of ordered) {
    const weeklyHours = Math.max(1, Number(alloc.weeklyHours) || 1);
    const blockLen = Math.max(1, Number(alloc.blockDuration) || 1);
    let remaining = weeklyHours;
    let safety = 0;

    while (remaining > 0 && safety < 200) {
      safety++;
      const need = Math.min(blockLen, remaining);
      let placed = false;

      // Soft preference: spread same subject across different days
      const dayScores = workingDays
        .map((day) => ({
          day,
          count: slots.filter((s) => s.day === day && s.classGroupId === alloc.classGroupId && s.subjectName === alloc.subjectName).length,
        }))
        .sort((a, b) => a.count - b.count);

      for (const { day } of dayScores) {
        for (let pIdx = 0; pIdx <= periods.length - need; pIdx++) {
          const slice = periods.slice(pIdx, pIdx + need);
          const fits = slice.every((p) => {
            const key = `${day}__P${p.index}`;
            if (alloc.classGroupId && classBusy.has(`${key}__${alloc.classGroupId}`)) return false;
            if (alloc.facultyId && facultyBusy.has(`${key}__${alloc.facultyId}`)) return false;
            if (alloc.labId && labBusy.has(`${key}__${alloc.labId}`)) return false;
            if (!alloc.labId && alloc.roomLabel && roomBusy.has(`${key}__${alloc.roomLabel}`)) return false;
            return true;
          });

          if (fits) {
            const cls = classGroups.find((c) => c.id === alloc.classGroupId || c.code === alloc.classCode);
            const lab = alloc.labId ? labs.find((l) => l.id === alloc.labId) : null;
            for (const p of slice) {
              const key = `${day}__P${p.index}`;
              if (alloc.classGroupId) classBusy.add(`${key}__${alloc.classGroupId}`);
              if (alloc.facultyId) facultyBusy.add(`${key}__${alloc.facultyId}`);
              if (alloc.labId) labBusy.add(`${key}__${alloc.labId}`);
              if (!alloc.labId && alloc.roomLabel) roomBusy.add(`${key}__${alloc.roomLabel}`);

              slots.push({
                id: `TT-SLOT-${slots.length + 1}`,
                day,
                periodIndex: p.index,
                startTime: p.startTime,
                endTime: p.endTime,
                slotScope: lab ? 'LAB' : 'CLASS',
                classGroupId: alloc.classGroupId,
                classCode: cls?.code || alloc.classCode || '',
                facultyId: alloc.facultyId,
                facultyName: alloc.facultyName || '',
                labId: lab?.id || null,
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
        unplaced.push({ ...alloc, unplacedHours: remaining, reason: 'No clash-free consecutive slots remain.' });
        break;
      }
    }
  }

  const validation = validateTimetableSlots(slots);
  return { ok: validation.isValid && unplaced.length === 0, slots, unplaced, conflicts: validation.conflicts };
}

/**
 * Parse a structured CSV timetable upload into draft slots + validation errors.
 * Expected columns: Day,Period,Scope,ClassCode,Subject,FacultyName,LabOrRoom
 */
export function parseTimetableCsv(csvText, { classGroups = [], faculty = [], labs = [], periods = [] } = {}) {
  const lines = String(csvText || '')
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { slots: [], errors: ['CSV file must contain a header row and at least one schedule row.'] };
  }

  const slots = [];
  const errors = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    const [day, periodStr, scopeRaw, classCode, subjectName, facultyName, venueLabel] = cols;
    const periodIndex = parseInt(periodStr, 10);

    if (!day || Number.isNaN(periodIndex) || periodIndex < 1) {
      errors.push(`Row ${i + 1}: Invalid Day ("${day || ''}") or Period ("${periodStr || ''}").`);
      continue;
    }

    const periodObj = periods.find((p) => Number(p.index) === periodIndex);
    const cls = classGroups.find((c) => c.code.toUpperCase() === String(classCode || '').toUpperCase());
    const fac = faculty.find((f) => f.fullName.toLowerCase().includes(String(facultyName || '').toLowerCase()) && facultyName);
    const lab = labs.find((l) => l.name.toLowerCase().includes(String(venueLabel || '').toLowerCase()) && venueLabel);
    const slotScope = ['CLASS', 'LAB', 'NON_TEACHING'].includes(String(scopeRaw || '').toUpperCase())
      ? String(scopeRaw).toUpperCase()
      : lab
      ? 'LAB'
      : 'CLASS';

    slots.push({
      id: `IMP-${i}`,
      day,
      periodIndex,
      startTime: periodObj?.startTime || '',
      endTime: periodObj?.endTime || '',
      slotScope,
      classGroupId: cls?.id || null,
      classCode: cls?.code || classCode || '',
      facultyId: fac?.id || null,
      facultyName: fac?.fullName || facultyName || '',
      labId: lab?.id || null,
      labName: lab?.name || null,
      subjectName: subjectName || '',
      roomLabel: lab ? lab.name : venueLabel || '',
    });
  }

  return { slots, errors };
}

export function buildTimetableCsvTemplate() {
  return [
    'Day,Period,Scope,ClassCode,Subject,FacultyName,LabOrRoom',
    'Monday,1,CLASS,DCN-2A,Computer Networks Basics (DEMO),Meenakshi,Room 201',
    'Monday,2,LAB,DCN-2A,Networking Lab (DEMO),Aravindhan,Computer Networking Lab',
    'Tuesday,3,CLASS,DCN-3A,IoT Fundamentals (DEMO),Prakash,Room 301',
  ].join('\n');
}
