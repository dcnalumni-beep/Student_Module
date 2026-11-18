/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Timetable & Room Scheduling Engine Service
 */

const timetableRepository = require('../repositories/timetableRepository');
const timetableSlotRepository = require('../repositories/timetableSlotRepository');
const academicRepository = require('../repositories/academicRepository');
const sectionRepository = require('../repositories/sectionRepository');
const subjectRepository = require('../repositories/subjectRepository');
const facultyRepository = require('../repositories/facultyRepository');
const auditRepository = require('../repositories/auditRepository');
const { NotFoundError, ConflictError, BadRequestError } = require('../utils/errors');

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

/**
 * Helper to group slots by day of week into an academic grid.
 */
function buildWeeklyGrid(slots) {
  const grid = {
    MONDAY: [],
    TUESDAY: [],
    WEDNESDAY: [],
    THURSDAY: [],
    FRIDAY: [],
    SATURDAY: []
  };

  for (const slot of slots) {
    if (grid[slot.day_of_week]) {
      grid[slot.day_of_week].push(slot);
    }
  }

  return grid;
}

// -----------------------------------------------------------------------------
// 1. MASTER TIMETABLE LIFECYCLE
// -----------------------------------------------------------------------------

/**
 * List timetables with optional filters and pagination.
 */
async function getAllTimetables(options) {
  return await timetableRepository.findAll(options);
}

/**
 * Retrieve timetable header, slots, and formatted weekly grid by ID.
 */
async function getTimetableById(id) {
  const timetable = await timetableRepository.findById(id);
  if (!timetable) throw new NotFoundError('Timetable');

  const slots = await timetableSlotRepository.findSlotsByTimetableId(id);
  const grid = buildWeeklyGrid(slots);

  return {
    ...timetable,
    slots,
    grid
  };
}

/**
 * Retrieve active timetable and schedule grid for a section and semester.
 */
async function getActiveTimetableForSection(sectionId, semesterId) {
  const timetable = await timetableRepository.findActiveBySectionAndSemester(sectionId, semesterId);
  if (!timetable) throw new NotFoundError('Active Timetable for specified section and semester');

  const slots = await timetableSlotRepository.findSlotsByTimetableId(timetable.id);
  const grid = buildWeeklyGrid(slots);

  return {
    ...timetable,
    slots,
    grid
  };
}

/**
 * Create a new timetable header in DRAFT status.
 */
async function createTimetable(data, actorUserId, ipAddress = '127.0.0.1') {
  // 1. Verify academic year
  const ay = await academicRepository.findAcademicYearById(data.academicYearId);
  if (!ay) throw new BadRequestError('Specified academic year does not exist.');

  // 2. Verify semester
  const sem = await academicRepository.findSemesterById(data.semesterId);
  if (!sem) throw new BadRequestError('Specified semester does not exist.');

  // 3. Verify section
  const sec = await sectionRepository.findSectionById(data.sectionId);
  if (!sec) throw new BadRequestError('Specified section does not exist.');

  // 4. Create timetable
  const timetableId = await timetableRepository.create({
    ...data,
    createdByUserId: actorUserId
  });

  // 5. Audit log
  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'TIMETABLE_CREATE',
    entityType: 'TIMETABLE',
    entityId: timetableId,
    ipAddress,
    details: {
      academicYearId: data.academicYearId,
      semesterId: data.semesterId,
      sectionId: data.sectionId,
      versionCode: data.versionCode
    }
  });

  return await timetableRepository.findById(timetableId);
}

/**
 * Update timetable header metadata.
 */
async function updateTimetable(id, updates, actorUserId, ipAddress = '127.0.0.1') {
  const timetable = await timetableRepository.findById(id);
  if (!timetable) throw new NotFoundError('Timetable');

  if (updates.status === 'ACTIVE' && timetable.status !== 'ACTIVE') {
    return await activateTimetable(id, actorUserId, ipAddress);
  }

  await timetableRepository.update(id, updates);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'TIMETABLE_UPDATE',
    entityType: 'TIMETABLE',
    entityId: id,
    ipAddress,
    details: updates
  });

  return await timetableRepository.findById(id);
}

/**
 * Formally approve and activate a timetable version.
 * Supersedes any previously active timetable for this section and semester.
 */
async function activateTimetable(id, actorUserId, ipAddress = '127.0.0.1') {
  const timetable = await timetableRepository.findById(id);
  if (!timetable) throw new NotFoundError('Timetable');

  // Verify timetable has slots
  const slots = await timetableSlotRepository.findSlotsByTimetableId(id);
  if (slots.length === 0) {
    throw new BadRequestError('Cannot activate an empty timetable with no scheduled period slots.');
  }

  // Cross-check all slots for conflicts against other active timetables
  for (const slot of slots) {
    const roomClash = await timetableSlotRepository.checkRoomClash({
      roomNumber: slot.room_number,
      dayOfWeek: slot.day_of_week,
      startTime: slot.start_time,
      endTime: slot.end_time,
      timetableId: id,
      excludeSlotId: slot.id
    });
    if (roomClash && roomClash.timetable_id !== Number(id)) {
      throw new ConflictError(
        `Activation blocked: Room [${slot.room_number}] is already booked by active timetable (Section: ${roomClash.section_name}) on ${slot.day_of_week} from ${roomClash.start_time} to ${roomClash.end_time}.`
      );
    }

    const facultyClash = await timetableSlotRepository.checkFacultyClash({
      facultyId: slot.faculty_id,
      dayOfWeek: slot.day_of_week,
      startTime: slot.start_time,
      endTime: slot.end_time,
      timetableId: id,
      excludeSlotId: slot.id
    });
    if (facultyClash && facultyClash.timetable_id !== Number(id)) {
      throw new ConflictError(
        `Activation blocked: Faculty member is already scheduled in active timetable (Section: ${facultyClash.section_name}) on ${slot.day_of_week} from ${facultyClash.start_time} to ${facultyClash.end_time}.`
      );
    }
  }

  await timetableRepository.activate(
    id,
    timetable.section_id,
    timetable.semester_id,
    actorUserId
  );

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'TIMETABLE_APPROVE',
    entityType: 'TIMETABLE',
    entityId: id,
    ipAddress,
    details: {
      versionCode: timetable.version_code,
      sectionId: timetable.section_id,
      semesterId: timetable.semester_id
    }
  });

  return await timetableRepository.findById(id);
}

/**
 * Delete a timetable version. Active timetables cannot be deleted directly.
 */
async function deleteTimetable(id, actorUserId, ipAddress = '127.0.0.1') {
  const timetable = await timetableRepository.findById(id);
  if (!timetable) throw new NotFoundError('Timetable');

  if (timetable.status === 'ACTIVE') {
    throw new BadRequestError('Cannot delete an ACTIVE timetable. Please supersede or archive it first.');
  }

  await timetableRepository.deleteById(id);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'TIMETABLE_DELETE',
    entityType: 'TIMETABLE',
    entityId: id,
    ipAddress,
    details: {
      versionCode: timetable.version_code,
      sectionId: timetable.section_id
    }
  });

  return { message: `Timetable version [${timetable.version_code}] successfully deleted.` };
}

// -----------------------------------------------------------------------------
// 2. TIMETABLE PERIOD SLOTS & CONFLICT ENGINE
// -----------------------------------------------------------------------------

/**
 * Add a period slot with full conflict validation.
 */
async function addSlot(timetableId, slotData, actorUserId, ipAddress = '127.0.0.1') {
  const timetable = await timetableRepository.findById(timetableId);
  if (!timetable) throw new NotFoundError('Timetable');

  if (timetable.status === 'ARCHIVED' || timetable.status === 'SUPERSEDED') {
    throw new BadRequestError(`Cannot add slots to a timetable with status [${timetable.status}].`);
  }

  // Time sequence invariant
  if (slotData.startTime >= slotData.endTime) {
    throw new BadRequestError('Period start time must be strictly earlier than end time.');
  }

  // Verify subject
  const subject = await subjectRepository.findById(slotData.subjectId);
  if (!subject) throw new BadRequestError('Specified subject does not exist.');

  // Verify faculty
  const faculty = await facultyRepository.findById(slotData.facultyId);
  if (!faculty) throw new BadRequestError('Specified faculty member does not exist.');
  if (faculty.status !== 'ACTIVE') {
    throw new BadRequestError(`Cannot assign teaching slot to faculty with status [${faculty.status}].`);
  }

  // 1. Conflict Check: Section Collision
  const sectionClash = await timetableSlotRepository.checkSectionClash({
    timetableId,
    dayOfWeek: slotData.dayOfWeek,
    startTime: slotData.startTime,
    endTime: slotData.endTime
  });
  if (sectionClash) {
    throw new ConflictError(
      `Section period conflict: Section already has subject [${sectionClash.subject_code}] scheduled on ${slotData.dayOfWeek} from ${sectionClash.start_time} to ${sectionClash.end_time}.`
    );
  }

  // 2. Conflict Check: Faculty Collision
  const facultyClash = await timetableSlotRepository.checkFacultyClash({
    facultyId: slotData.facultyId,
    dayOfWeek: slotData.dayOfWeek,
    startTime: slotData.startTime,
    endTime: slotData.endTime,
    timetableId
  });
  if (facultyClash) {
    throw new ConflictError(
      `Faculty schedule conflict: Faculty [${faculty.employee_id}] is already teaching subject [${facultyClash.subject_code}] (Section: ${facultyClash.section_name}) on ${slotData.dayOfWeek} from ${facultyClash.start_time} to ${facultyClash.end_time}.`
    );
  }

  // 3. Conflict Check: Room Collision
  const roomClash = await timetableSlotRepository.checkRoomClash({
    roomNumber: slotData.roomNumber,
    dayOfWeek: slotData.dayOfWeek,
    startTime: slotData.startTime,
    endTime: slotData.endTime,
    timetableId
  });
  if (roomClash) {
    throw new ConflictError(
      `Room double-booking conflict: Room [${slotData.roomNumber.toUpperCase()}] is already booked for subject [${roomClash.subject_code}] (Section: ${roomClash.section_name}) on ${slotData.dayOfWeek} from ${roomClash.start_time} to ${roomClash.end_time}.`
    );
  }

  // Insert slot
  const slotId = await timetableSlotRepository.createSlot({
    timetableId,
    ...slotData
  });

  // Audit log
  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'TIMETABLE_SLOT_CREATE',
    entityType: 'TIMETABLE_SLOT',
    entityId: slotId,
    ipAddress,
    details: {
      timetableId,
      subjectCode: subject.code,
      facultyEmployeeId: faculty.employee_id,
      dayOfWeek: slotData.dayOfWeek,
      startTime: slotData.startTime,
      endTime: slotData.endTime,
      roomNumber: slotData.roomNumber.toUpperCase()
    }
  });

  return await timetableSlotRepository.findById(slotId);
}

/**
 * Update an existing period slot with conflict checking.
 */
async function updateSlot(slotId, updates, actorUserId, ipAddress = '127.0.0.1') {
  const currentSlot = await timetableSlotRepository.findById(slotId);
  if (!currentSlot) throw new NotFoundError('Timetable Slot');

  const startTime = updates.startTime || currentSlot.start_time;
  const endTime = updates.endTime || currentSlot.end_time;
  const dayOfWeek = updates.dayOfWeek || currentSlot.day_of_week;
  const facultyId = updates.facultyId || currentSlot.faculty_id;
  const roomNumber = updates.roomNumber || currentSlot.room_number;

  if (startTime >= endTime) {
    throw new BadRequestError('Period start time must be strictly earlier than end time.');
  }

  // Check section clash
  const sectionClash = await timetableSlotRepository.checkSectionClash({
    timetableId: currentSlot.timetable_id,
    dayOfWeek,
    startTime,
    endTime,
    excludeSlotId: slotId
  });
  if (sectionClash) {
    throw new ConflictError(
      `Section conflict: Section already has subject [${sectionClash.subject_code}] on ${dayOfWeek} from ${sectionClash.start_time} to ${sectionClash.end_time}.`
    );
  }

  // Check faculty clash
  const facultyClash = await timetableSlotRepository.checkFacultyClash({
    facultyId,
    dayOfWeek,
    startTime,
    endTime,
    timetableId: currentSlot.timetable_id,
    excludeSlotId: slotId
  });
  if (facultyClash) {
    throw new ConflictError(
      `Faculty conflict: Faculty is already scheduled for subject [${facultyClash.subject_code}] on ${dayOfWeek} from ${facultyClash.start_time} to ${facultyClash.end_time}.`
    );
  }

  // Check room clash
  const roomClash = await timetableSlotRepository.checkRoomClash({
    roomNumber,
    dayOfWeek,
    startTime,
    endTime,
    timetableId: currentSlot.timetable_id,
    excludeSlotId: slotId
  });
  if (roomClash) {
    throw new ConflictError(
      `Room conflict: Room [${roomNumber.toUpperCase()}] is already booked on ${dayOfWeek} from ${roomClash.start_time} to ${roomClash.end_time}.`
    );
  }

  await timetableSlotRepository.updateSlot(slotId, updates);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'TIMETABLE_SLOT_UPDATE',
    entityType: 'TIMETABLE_SLOT',
    entityId: slotId,
    ipAddress,
    details: updates
  });

  return await timetableSlotRepository.findById(slotId);
}

/**
 * Remove a period slot.
 */
async function deleteSlot(slotId, actorUserId, ipAddress = '127.0.0.1') {
  const slot = await timetableSlotRepository.findById(slotId);
  if (!slot) throw new NotFoundError('Timetable Slot');

  await timetableSlotRepository.deleteSlot(slotId);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'TIMETABLE_SLOT_DELETE',
    entityType: 'TIMETABLE_SLOT',
    entityId: slotId,
    ipAddress,
    details: {
      timetableId: slot.timetable_id,
      dayOfWeek: slot.day_of_week,
      startTime: slot.start_time,
      endTime: slot.end_time
    }
  });

  return { message: 'Period slot successfully removed.' };
}

/**
 * Get comprehensive weekly schedule for a faculty member.
 */
async function getFacultySchedule(facultyId, semesterId = null) {
  const faculty = await facultyRepository.findById(facultyId);
  if (!faculty) throw new NotFoundError('Faculty member');

  const slots = await timetableSlotRepository.findSlotsByFaculty(facultyId, semesterId);
  const grid = buildWeeklyGrid(slots);

  return {
    faculty: {
      id: faculty.id,
      employeeId: faculty.employee_id,
      fullName: `${faculty.first_name} ${faculty.last_name}`,
      designation: faculty.designation
    },
    totalWeeklyPeriods: slots.length,
    slots,
    grid
  };
}

/**
 * Get comprehensive weekly schedule for a classroom or laboratory.
 */
async function getRoomSchedule(roomNumber, semesterId = null) {
  const slots = await timetableSlotRepository.findSlotsByRoom(roomNumber, semesterId);
  const grid = buildWeeklyGrid(slots);

  return {
    roomNumber: roomNumber.toUpperCase(),
    totalWeeklyOccupancy: slots.length,
    slots,
    grid
  };
}

module.exports = {
  getAllTimetables,
  getTimetableById,
  getActiveTimetableForSection,
  createTimetable,
  updateTimetable,
  activateTimetable,
  deleteTimetable,
  addSlot,
  updateSlot,
  deleteSlot,
  getFacultySchedule,
  getRoomSchedule
};

