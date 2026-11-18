/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Examination, Schedules, Marks & GPA Calculation Service
 */

const { withTransaction } = require('../config/database');
const examinationRepository = require('../repositories/examinationRepository');
const examinationScheduleRepository = require('../repositories/examinationScheduleRepository');
const marksRepository = require('../repositories/marksRepository');
const academicRepository = require('../repositories/academicRepository');
const subjectRepository = require('../repositories/subjectRepository');
const facultyRepository = require('../repositories/facultyRepository');
const studentRepository = require('../repositories/studentRepository');
const auditRepository = require('../repositories/auditRepository');
const { NotFoundError, ConflictError, BadRequestError, ForbiddenError } = require('../utils/errors');

/**
 * Standard UGC / Anna University / PSG 10-point Scale Grading Engine.
 *
 * @param {number|null} marksObtained
 * @param {number} maxMarks
 * @param {number} passingMarks
 * @param {boolean} isAbsent
 * @returns {{ gradeLetter: string, gradePoint: number }}
 */
function computeGrade(marksObtained, maxMarks, passingMarks, isAbsent = false) {
  if (isAbsent) {
    return { gradeLetter: 'AB', gradePoint: 0.0 };
  }

  if (marksObtained === null || marksObtained === undefined || isNaN(marksObtained)) {
    return { gradeLetter: 'RA', gradePoint: 0.0 };
  }

  if (marksObtained < passingMarks) {
    return { gradeLetter: 'RA', gradePoint: 0.0 };
  }

  const percentage = (marksObtained / maxMarks) * 100.0;

  if (percentage >= 90.0) return { gradeLetter: 'O', gradePoint: 10.0 };
  if (percentage >= 80.0) return { gradeLetter: 'A+', gradePoint: 9.0 };
  if (percentage >= 70.0) return { gradeLetter: 'A', gradePoint: 8.0 };
  if (percentage >= 60.0) return { gradeLetter: 'B+', gradePoint: 7.0 };
  if (percentage >= 50.0) return { gradeLetter: 'B', gradePoint: 6.0 };
  if (percentage >= 40.0) return { gradeLetter: 'C', gradePoint: 5.0 };

  return { gradeLetter: 'RA', gradePoint: 0.0 };
}

// -----------------------------------------------------------------------------
// 1. EXAMINATION SERIES LIFECYCLE
// -----------------------------------------------------------------------------

async function getAllExaminations(options) {
  return await examinationRepository.findAll(options);
}

async function getExaminationById(id) {
  const exam = await examinationRepository.findById(id);
  if (!exam) throw new NotFoundError('Examination Series');

  const schedules = await examinationScheduleRepository.findSchedulesByExamId(id);

  return {
    ...exam,
    schedules
  };
}

async function createExamination(data, actorUserId, ipAddress = '127.0.0.1') {
  const ay = await academicRepository.findAcademicYearById(data.academicYearId);
  if (!ay) throw new BadRequestError('Specified academic year does not exist.');

  const sem = await academicRepository.findSemesterById(data.semesterId);
  if (!sem) throw new BadRequestError('Specified semester does not exist.');

  const examId = await examinationRepository.create(data);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'EXAM_CREATE',
    entityType: 'EXAMINATION',
    entityId: examId,
    ipAddress,
    details: { name: data.name, type: data.type, semesterId: data.semesterId }
  });

  return await examinationRepository.findById(examId);
}

async function updateExamination(id, updates, actorUserId, ipAddress = '127.0.0.1') {
  const exam = await examinationRepository.findById(id);
  if (!exam) throw new NotFoundError('Examination Series');

  await examinationRepository.update(id, updates);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'EXAM_UPDATE',
    entityType: 'EXAMINATION',
    entityId: id,
    ipAddress,
    details: updates
  });

  return await examinationRepository.findById(id);
}

async function transitionStatus(id, newStatus, actorUserId, ipAddress = '127.0.0.1') {
  const exam = await examinationRepository.findById(id);
  if (!exam) throw new NotFoundError('Examination Series');

  await examinationRepository.updateStatus(id, newStatus);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'EXAM_STATUS_TRANSITION',
    entityType: 'EXAMINATION',
    entityId: id,
    ipAddress,
    details: { previousStatus: exam.status, newStatus }
  });

  return await examinationRepository.findById(id);
}

async function deleteExamination(id, actorUserId, ipAddress = '127.0.0.1') {
  const exam = await examinationRepository.findById(id);
  if (!exam) throw new NotFoundError('Examination Series');

  if (exam.status === 'PUBLISHED') {
    throw new BadRequestError('Cannot delete an officially published examination series.');
  }

  await examinationRepository.softDelete(id);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'EXAM_DELETE',
    entityType: 'EXAMINATION',
    entityId: id,
    ipAddress,
    details: { name: exam.name }
  });

  return { message: `Examination series [${exam.name}] successfully deleted.` };
}

// -----------------------------------------------------------------------------
// 2. EXAMINATION SCHEDULES (PAPERS)
// -----------------------------------------------------------------------------

async function addSchedule(examinationId, data, actorUserId, ipAddress = '127.0.0.1') {
  const exam = await examinationRepository.findById(examinationId);
  if (!exam) throw new NotFoundError('Examination Series');

  if (exam.status === 'PUBLISHED' || exam.status === 'ARCHIVED') {
    throw new BadRequestError(`Cannot add papers to an examination with status [${exam.status}].`);
  }

  const subject = await subjectRepository.findById(data.subjectId);
  if (!subject) throw new BadRequestError('Specified subject does not exist.');

  // Uniqueness check: uq_exam_subject
  const existing = await examinationScheduleRepository.findByExamAndSubject(examinationId, data.subjectId);
  if (existing) {
    throw new ConflictError(`Subject [${subject.code}] is already scheduled in this examination series.`);
  }

  if (data.passingMarks > data.maxMarks) {
    throw new BadRequestError('Passing marks cannot exceed maximum marks.');
  }

  const scheduleId = await examinationScheduleRepository.createSchedule({
    examinationId,
    ...data
  });

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'EXAM_SCHEDULE_CREATE',
    entityType: 'EXAMINATION_SCHEDULE',
    entityId: scheduleId,
    ipAddress,
    details: {
      examinationId,
      subjectCode: subject.code,
      examDate: data.examDate,
      maxMarks: data.maxMarks,
      passingMarks: data.passingMarks
    }
  });

  return await examinationScheduleRepository.findById(scheduleId);
}

async function updateSchedule(scheduleId, updates, actorUserId, ipAddress = '127.0.0.1') {
  const schedule = await examinationScheduleRepository.findById(scheduleId);
  if (!schedule) throw new NotFoundError('Examination Schedule');

  const maxMarks = updates.maxMarks !== undefined ? updates.maxMarks : schedule.max_marks;
  const passingMarks = updates.passingMarks !== undefined ? updates.passingMarks : schedule.passing_marks;

  if (passingMarks > maxMarks) {
    throw new BadRequestError('Passing marks cannot exceed maximum marks.');
  }

  await examinationScheduleRepository.updateSchedule(scheduleId, updates);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'EXAM_SCHEDULE_UPDATE',
    entityType: 'EXAMINATION_SCHEDULE',
    entityId: scheduleId,
    ipAddress,
    details: updates
  });

  return await examinationScheduleRepository.findById(scheduleId);
}

async function deleteSchedule(scheduleId, actorUserId, ipAddress = '127.0.0.1') {
  const schedule = await examinationScheduleRepository.findById(scheduleId);
  if (!schedule) throw new NotFoundError('Examination Schedule');

  if (schedule.evaluated_students_count > 0) {
    throw new BadRequestError('Cannot delete examination paper with evaluated student marks.');
  }

  await examinationScheduleRepository.deleteSchedule(scheduleId);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'EXAM_SCHEDULE_DELETE',
    entityType: 'EXAMINATION_SCHEDULE',
    entityId: scheduleId,
    ipAddress,
    details: { subjectCode: schedule.subject_code, examDate: schedule.exam_date }
  });

  return { message: 'Examination paper schedule successfully removed.' };
}

// -----------------------------------------------------------------------------
// 3. MARKS ENTRY, MODERATION & GPA ENGINE
// -----------------------------------------------------------------------------

async function submitMarks(scheduleId, payload, actorUserId, ipAddress = '127.0.0.1') {
  const schedule = await examinationScheduleRepository.findById(scheduleId);
  if (!schedule) throw new NotFoundError('Examination Schedule');

  if (schedule.examination_status === 'ARCHIVED') {
    throw new BadRequestError('Cannot submit marks for an archived examination series.');
  }

  if (payload.evaluatorFacultyId) {
    const faculty = await facultyRepository.findById(payload.evaluatorFacultyId);
    if (!faculty) throw new BadRequestError('Specified evaluator faculty member does not exist.');
  }

  const processedEntries = [];
  for (const entry of payload.entries) {
    if (!entry.isAbsent && entry.marksObtained !== undefined && entry.marksObtained !== null) {
      if (entry.marksObtained > schedule.max_marks) {
        throw new BadRequestError(
          `Marks obtained (${entry.marksObtained}) cannot exceed paper maximum marks (${schedule.max_marks}).`
        );
      }
    }

    const { gradeLetter, gradePoint } = computeGrade(
      entry.marksObtained,
      schedule.max_marks,
      schedule.passing_marks,
      entry.isAbsent
    );

    processedEntries.push({
      ...entry,
      gradeLetter,
      gradePoint
    });
  }

  await withTransaction(async (conn) => {
    await marksRepository.createOrUpdateBulk(
      scheduleId,
      processedEntries,
      payload.evaluatorFacultyId,
      conn
    );
  });

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'MARKS_SUBMIT',
    entityType: 'EXAMINATION_SCHEDULE',
    entityId: scheduleId,
    ipAddress,
    details: {
      candidatesSubmitted: processedEntries.length,
      evaluatorFacultyId: payload.evaluatorFacultyId
    }
  });

  const performance = await marksRepository.getSectionExamPerformance(scheduleId);
  return {
    scheduleId,
    submittedCount: processedEntries.length,
    performance
  };
}

async function getScheduleMarks(scheduleId) {
  const schedule = await examinationScheduleRepository.findById(scheduleId);
  if (!schedule) throw new NotFoundError('Examination Schedule');

  const marks = await marksRepository.findMarksByScheduleId(scheduleId);
  const performance = await marksRepository.getSectionExamPerformance(scheduleId);

  return {
    schedule,
    performance,
    marks
  };
}

async function getStudentScorecard(studentId, examinationId, requesterRole = 'SUPER_ADMIN') {
  const student = await studentRepository.findById(studentId);
  if (!student) throw new NotFoundError('Student');

  const exam = await examinationRepository.findById(examinationId);
  if (!exam) throw new NotFoundError('Examination Series');

  // Publication Shield: Students cannot view un-published examination results
  if (requesterRole === 'STUDENT' && exam.status !== 'PUBLISHED') {
    throw new ForbiddenError('Marks for this examination series have not been officially published yet.');
  }

  const scorecard = await marksRepository.findStudentScorecard(studentId, examinationId);
  const gpa = await marksRepository.calculateStudentSemesterGPA(studentId, exam.semester_id);

  return {
    student: {
      id: student.id,
      registrationNumber: student.registration_number,
      fullName: `${student.first_name} ${student.last_name}`,
      department: student.department_name,
      course: student.course_name
    },
    examination: {
      id: exam.id,
      name: exam.name,
      type: exam.type,
      status: exam.status
    },
    sgpa: gpa.sgpa,
    totalCredits: gpa.totalCredits,
    earnedCredits: gpa.earnedCredits,
    papers: scorecard
  };
}

async function getStudentCumulativePerformance(studentId) {
  const student = await studentRepository.findById(studentId);
  if (!student) throw new NotFoundError('Student');

  const cgpa = await marksRepository.calculateStudentCumulativeGPA(studentId);

  return {
    student: {
      id: student.id,
      registrationNumber: student.registration_number,
      fullName: `${student.first_name} ${student.last_name}`
    },
    cumulative: cgpa
  };
}

module.exports = {
  computeGrade,
  getAllExaminations,
  getExaminationById,
  createExamination,
  updateExamination,
  transitionStatus,
  deleteExamination,
  addSchedule,
  updateSchedule,
  deleteSchedule,
  submitMarks,
  getScheduleMarks,
  getStudentScorecard,
  getStudentCumulativePerformance
};

