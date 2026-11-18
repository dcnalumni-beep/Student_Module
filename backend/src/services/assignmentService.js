/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Coursework & Assignment Submission Management Service
 */

const assignmentRepository = require('../repositories/assignmentRepository');
const submissionRepository = require('../repositories/submissionRepository');
const subjectRepository = require('../repositories/subjectRepository');
const facultyRepository = require('../repositories/facultyRepository');
const sectionRepository = require('../repositories/sectionRepository');
const studentRepository = require('../repositories/studentRepository');
const auditRepository = require('../repositories/auditRepository');
const { NotFoundError, BadRequestError } = require('../utils/errors');

// -----------------------------------------------------------------------------
// 1. ASSIGNMENT MANAGEMENT
// -----------------------------------------------------------------------------

async function getAllAssignments(options) {
  return await assignmentRepository.findAll(options);
}

async function getAssignmentById(id) {
  const assignment = await assignmentRepository.findById(id);
  if (!assignment) throw new NotFoundError('Assignment');

  const stats = await submissionRepository.getAssignmentStats(id);

  return {
    ...assignment,
    stats
  };
}

async function createAssignment(data, actorUserId, ipAddress = '127.0.0.1') {
  const subject = await subjectRepository.findById(data.subjectId);
  if (!subject) throw new BadRequestError('Specified subject does not exist.');

  const faculty = await facultyRepository.findById(data.facultyId);
  if (!faculty) throw new BadRequestError('Specified faculty member does not exist.');

  const section = await sectionRepository.findSectionById(data.sectionId);
  if (!section) throw new BadRequestError('Specified section does not exist.');

  const assignmentId = await assignmentRepository.create(data);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'ASSIGNMENT_CREATE',
    entityType: 'ASSIGNMENT',
    entityId: assignmentId,
    ipAddress,
    details: {
      title: data.title,
      subjectCode: subject.code,
      sectionId: data.sectionId,
      maxMarks: data.maxMarks,
      dueDate: data.dueDate
    }
  });

  return await assignmentRepository.findById(assignmentId);
}

async function updateAssignment(id, updates, actorUserId, ipAddress = '127.0.0.1') {
  const assignment = await assignmentRepository.findById(id);
  if (!assignment) throw new NotFoundError('Assignment');

  await assignmentRepository.update(id, updates);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'ASSIGNMENT_UPDATE',
    entityType: 'ASSIGNMENT',
    entityId: id,
    ipAddress,
    details: updates
  });

  return await assignmentRepository.findById(id);
}

async function deleteAssignment(id, actorUserId, ipAddress = '127.0.0.1') {
  const assignment = await assignmentRepository.findById(id);
  if (!assignment) throw new NotFoundError('Assignment');

  await assignmentRepository.softDelete(id);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'ASSIGNMENT_DELETE',
    entityType: 'ASSIGNMENT',
    entityId: id,
    ipAddress,
    details: { title: assignment.title }
  });

  return { message: `Assignment [${assignment.title}] successfully deleted.` };
}

// -----------------------------------------------------------------------------
// 2. SUBMISSION & LATE POLICY WORKFLOW
// -----------------------------------------------------------------------------

async function submitCoursework(assignmentId, studentId, data, actorUserId, ipAddress = '127.0.0.1') {
  const assignment = await assignmentRepository.findById(assignmentId);
  if (!assignment) throw new NotFoundError('Assignment');

  const student = await studentRepository.findById(studentId);
  if (!student) throw new NotFoundError('Student');

  // Automated Late Policy Engine
  const now = new Date();
  const dueDate = new Date(assignment.due_date);
  const isLate = now > dueDate;
  const status = isLate ? 'LATE' : 'SUBMITTED';

  const submissionDate = now.toISOString().slice(0, 19).replace('T', ' ');

  const submissionId = await submissionRepository.createOrUpdate({
    assignmentId,
    studentId,
    submissionDate,
    filePath: data.filePath,
    fileName: data.fileName,
    status
  });

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'ASSIGNMENT_SUBMIT',
    entityType: 'SUBMISSION',
    entityId: submissionId,
    ipAddress,
    details: {
      assignmentId,
      studentId,
      fileName: data.fileName,
      status,
      isLate
    }
  });

  return await submissionRepository.findById(submissionId);
}

async function gradeSubmission(submissionId, data, actorUserId, ipAddress = '127.0.0.1') {
  const submission = await submissionRepository.findById(submissionId);
  if (!submission) throw new NotFoundError('Coursework Submission');

  if (data.marksAwarded > submission.max_marks) {
    throw new BadRequestError(
      `Marks awarded (${data.marksAwarded}) cannot exceed maximum marks (${submission.max_marks}).`
    );
  }

  await submissionRepository.gradeSubmission(submissionId, data);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'ASSIGNMENT_GRADE',
    entityType: 'SUBMISSION',
    entityId: submissionId,
    ipAddress,
    details: {
      marksAwarded: data.marksAwarded,
      maxMarks: submission.max_marks
    }
  });

  return await submissionRepository.findById(submissionId);
}

async function getAssignmentSubmissions(assignmentId) {
  const assignment = await assignmentRepository.findById(assignmentId);
  if (!assignment) throw new NotFoundError('Assignment');

  const submissions = await submissionRepository.findSubmissionsByAssignmentId(assignmentId);
  const stats = await submissionRepository.getAssignmentStats(assignmentId);

  return {
    assignment,
    stats,
    submissions
  };
}

async function getStudentSubmissions(studentId) {
  const student = await studentRepository.findById(studentId);
  if (!student) throw new NotFoundError('Student');

  const submissions = await submissionRepository.findSubmissionsByStudentId(studentId);

  return {
    student: {
      id: student.id,
      registrationNumber: student.registration_number,
      fullName: `${student.first_name} ${student.last_name}`
    },
    totalSubmitted: submissions.length,
    submissions
  };
}

module.exports = {
  getAllAssignments,
  getAssignmentById,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  submitCoursework,
  gradeSubmission,
  getAssignmentSubmissions,
  getStudentSubmissions
};

