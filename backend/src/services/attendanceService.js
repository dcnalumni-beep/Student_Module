/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Attendance Recording & Concurrency Control Service
 */

const { withTransaction } = require('../config/database');
const attendanceReservationRepository = require('../repositories/attendanceReservationRepository');
const attendanceSessionRepository = require('../repositories/attendanceSessionRepository');
const attendanceRecordRepository = require('../repositories/attendanceRecordRepository');
const academicRepository = require('../repositories/academicRepository');
const sectionRepository = require('../repositories/sectionRepository');
const subjectRepository = require('../repositories/subjectRepository');
const facultyRepository = require('../repositories/facultyRepository');
const studentRepository = require('../repositories/studentRepository');
const auditRepository = require('../repositories/auditRepository');
const { NotFoundError, ConflictError, BadRequestError } = require('../utils/errors');

/**
 * Submit an attendance roll-call session within an atomic managed transaction.
 * Enforces engine-level slot mutual exclusion and reservation scope validation.
 */
async function submitAttendanceSession(data, actorUserId, ipAddress = '127.0.0.1') {
  const {
    sectionId,
    semesterId,
    academicYearId,
    sessionDate,
    slotNumber = 1,
    sessionType = 'SUBJECT_PERIOD',
    reservationScope = 'WHOLE_SECTION',
    subGroup = 'ALL',
    facultySubjectAllocationId = null,
    subjectId = null,
    facultyId,
    timetableSlotId = null,
    topicCovered = null,
    records
  } = data;

  // 1. Scope Invariant Validation
  if (reservationScope === 'WHOLE_SECTION' && subGroup !== 'ALL') {
    throw new BadRequestError('Whole-section reservations require subGroup to be ALL.');
  }
  if (reservationScope === 'SUBGROUP_PARTITIONED' && subGroup === 'ALL') {
    throw new BadRequestError('Subgroup partitioned reservations cannot use ALL as subGroup label.');
  }

  // 2. Pre-transaction validation of foreign entities
  const sec = await sectionRepository.findSectionById(sectionId);
  if (!sec) throw new BadRequestError('Specified student section does not exist.');

  const sem = await academicRepository.findSemesterById(semesterId);
  if (!sem) throw new BadRequestError('Specified semester does not exist.');

  const ay = await academicRepository.findAcademicYearById(academicYearId);
  if (!ay) throw new BadRequestError('Specified academic year does not exist.');

  const faculty = await facultyRepository.findById(facultyId);
  if (!faculty) throw new BadRequestError('Specified faculty member does not exist.');

  if (subjectId) {
    const sub = await subjectRepository.findById(subjectId);
    if (!sub) throw new BadRequestError('Specified subject does not exist.');
  }

  // 3. Managed Transaction: Slot Reservation -> Session -> Attendance Records
  const sessionResult = await withTransaction(async (conn) => {
    // 3.1 Check or create slot reservation
    let reservation = await attendanceReservationRepository.findByUniqueKey({
      sectionId,
      semesterId,
      sessionDate,
      slotNumber,
      sessionType
    }, conn);

    if (reservation) {
      // Incompatible scope check
      if (reservation.reservation_scope !== reservationScope) {
        throw new ConflictError(
          `Slot collision: Slot is already reserved under incompatible scope [${reservation.reservation_scope}].`
        );
      }
      if (reservation.reservation_scope === 'WHOLE_SECTION') {
        throw new ConflictError(
          `Slot collision: Attendance for this whole-section slot has already been claimed on ${sessionDate} (Slot ${slotNumber}).`
        );
      }
      // For SUBGROUP_PARTITIONED, check if this subgroup session already exists
      const existingSubgroupSession = await attendanceSessionRepository.findBySlotAndSubgroup(
        reservation.id,
        subGroup,
        conn
      );
      if (existingSubgroupSession) {
        throw new ConflictError(
          `Subgroup collision: Attendance for subgroup [${subGroup}] has already been recorded for this slot.`
        );
      }
    } else {
      // Create new slot reservation
      reservation = await attendanceReservationRepository.reserveSlot({
        sectionId,
        semesterId,
        sessionDate,
        slotNumber,
        sessionType,
        reservationScope
      }, conn);
    }

    // 3.2 Create Attendance Session
    const sessionId = await attendanceSessionRepository.createSession({
      attendanceSlotId: reservation.id,
      academicYearId,
      semesterId,
      sectionId,
      facultySubjectAllocationId,
      subjectId,
      facultyId,
      timetableSlotId,
      subGroup,
      topicCovered,
      markedByUserId: actorUserId
    }, conn);

    // 3.3 Bulk Insert Attendance Records
    await attendanceRecordRepository.createBulk(sessionId, records, conn);

    return sessionId;
  });

  // 4. Audit Trail Logging
  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'ATTENDANCE_SESSION_CREATE',
    entityType: 'ATTENDANCE_SESSION',
    entityId: sessionResult,
    ipAddress,
    details: {
      sectionId,
      semesterId,
      sessionDate,
      slotNumber,
      reservationScope,
      subGroup,
      studentCount: records.length
    }
  });

  return await attendanceSessionRepository.findById(sessionResult);
}

/**
 * List attendance sessions with pagination and filters.
 */
async function getAllSessions(options) {
  return await attendanceSessionRepository.findAll(options);
}

/**
 * Retrieve an attendance session along with all individual student records.
 */
async function getSessionById(id) {
  const session = await attendanceSessionRepository.findById(id);
  if (!session) throw new NotFoundError('Attendance Session');

  const records = await attendanceRecordRepository.findRecordsBySessionId(id);

  return {
    ...session,
    records
  };
}

/**
 * Update an individual student attendance record during a rectification window.
 */
async function updateAttendanceRecord(recordId, updates, actorUserId, ipAddress = '127.0.0.1') {
  const record = await attendanceRecordRepository.findById(recordId);
  if (!record) throw new NotFoundError('Attendance Record');

  await attendanceRecordRepository.updateRecord(recordId, updates);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'ATTENDANCE_RECORD_UPDATE',
    entityType: 'ATTENDANCE_RECORD',
    entityId: recordId,
    ipAddress,
    details: {
      studentId: record.student_id,
      previousStatus: record.status,
      newStatus: updates.status,
      remarks: updates.remarks
    }
  });

  return await attendanceRecordRepository.findById(recordId);
}

/**
 * Retrieve comprehensive cumulative and subject-wise attendance for a student.
 */
async function getStudentAttendanceReport(studentId, semesterId = null) {
  const student = await studentRepository.findById(studentId);
  if (!student) throw new NotFoundError('Student');

  const summary = await attendanceRecordRepository.getStudentAttendanceSummary(studentId, semesterId);

  return {
    student: {
      id: student.id,
      registrationNumber: student.registration_number,
      fullName: `${student.first_name} ${student.last_name}`,
      department: student.department_name,
      course: student.course_name
    },
    ...summary
  };
}

/**
 * Retrieve section attendance ledger for a semester and optional subject.
 */
async function getSectionAttendanceReport(sectionId, semesterId, subjectId = null) {
  const section = await sectionRepository.findSectionById(sectionId);
  if (!section) throw new NotFoundError('Section');

  const roster = await attendanceRecordRepository.getSectionAttendanceSummary(sectionId, semesterId, subjectId);

  return {
    section: {
      id: section.id,
      name: section.name,
      batchName: section.batch_name
    },
    totalStudents: roster.length,
    roster
  };
}

/**
 * Audit students falling below the mandatory attendance threshold (default 75%).
 */
async function getShortageAudit(sectionId, semesterId, threshold = 75) {
  const section = await sectionRepository.findSectionById(sectionId);
  if (!section) throw new NotFoundError('Section');

  const shortages = await attendanceRecordRepository.getShortageAudit(sectionId, semesterId, threshold);

  return {
    section: {
      id: section.id,
      name: section.name,
      batchName: section.batch_name
    },
    thresholdPercentage: threshold,
    shortageCount: shortages.length,
    shortages
  };
}

module.exports = {
  submitAttendanceSession,
  getAllSessions,
  getSessionById,
  updateAttendanceRecord,
  getStudentAttendanceReport,
  getSectionAttendanceReport,
  getShortageAudit
};

