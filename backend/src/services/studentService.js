/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Student Demographic & Academic Life-Cycle Service
 */

const { withTransaction } = require('../config/database');
const studentRepository = require('../repositories/studentRepository');
const parentRepository = require('../repositories/parentRepository');
const enrollmentRepository = require('../repositories/enrollmentRepository');
const userRepository = require('../repositories/userRepository');
const departmentRepository = require('../repositories/departmentRepository');
const courseRepository = require('../repositories/courseRepository');
const sectionRepository = require('../repositories/sectionRepository');
const academicRepository = require('../repositories/academicRepository');
const auditRepository = require('../repositories/auditRepository');
const { hashPassword } = require('../utils/security');
const { NotFoundError, ConflictError, BadRequestError } = require('../utils/errors');

/**
 * List students with pagination and query filters.
 */
async function getAllStudents(options) {
  return await studentRepository.findAll(options);
}

/**
 * Get comprehensive student profile by ID.
 */
async function getStudentById(id) {
  const student = await studentRepository.findById(id);
  if (!student) throw new NotFoundError('Student profile');
  return student;
}

/**
 * Register a new student admission.
 * Orchestrates user credential provisioning, master student demographic record,
 * and optional initial semester/section enrollment within an atomic transaction.
 */
async function registerStudentAdmission(studentData, actorUserId, ipAddress = '127.0.0.1') {
  // 1. Uniqueness Checks
  const existingReg = await studentRepository.findByRegistrationNumber(studentData.registrationNumber);
  if (existingReg) {
    throw new ConflictError(`Student with registration number / USN [${studentData.registrationNumber}] already exists.`);
  }

  const existingEmail = await userRepository.findByEmail(studentData.email);
  if (existingEmail) {
    throw new ConflictError(`User account with email [${studentData.email}] already exists.`);
  }

  // 2. Institutional Hierarchy Validation
  const dept = await departmentRepository.findById(studentData.departmentId);
  if (!dept) throw new BadRequestError('Specified department does not exist.');

  const course = await courseRepository.findById(studentData.courseId);
  if (!course) throw new BadRequestError('Specified course does not exist.');
  if (course.department_id !== dept.id) {
    throw new BadRequestError(`Course [${course.code}] does not belong to department [${dept.code}].`);
  }

  const batch = await sectionRepository.findBatchById(studentData.batchId);
  if (!batch) throw new BadRequestError('Specified cohort batch does not exist.');
  if (batch.course_id !== course.id) {
    throw new BadRequestError(`Batch [${batch.name}] is not associated with course [${course.code}].`);
  }

  // 3. Atomic Multi-Table Provisioning
  const studentId = await withTransaction(async (conn) => {
    // A. Provision Student User Account (role_id = 5 for STUDENT)
    const initialPassword = `Psg@${studentData.registrationNumber.slice(-4)}2026!`;
    const initialHash = await hashPassword(initialPassword);

    const [userRes] = await conn.query(`
      INSERT INTO users (role_id, email, password_hash, first_name, last_name, phone_number, status)
      VALUES (5, ?, ?, ?, ?, ?, 'ACTIVE');
    `, [
      studentData.email.toLowerCase().trim(),
      initialHash,
      studentData.firstName.trim(),
      studentData.lastName.trim(),
      studentData.primaryContactPhone.trim()
    ]);
    const userId = userRes.insertId;

    // B. Create Master Student Demographic Record
    const sId = await studentRepository.create({
      ...studentData,
      userId
    }, conn);

    // C. Optional Initial Term Enrollment
    if (studentData.initialEnrollment) {
      const init = studentData.initialEnrollment;
      await enrollmentRepository.enrollStudentTerm({
        studentId: sId,
        academicYearId: init.academicYearId,
        semesterId: init.semesterId,
        sectionId: init.sectionId,
        rollNumber: init.rollNumber,
        attemptNumber: 1,
        enrollmentStatus: 'ENROLLED',
        remarks: 'Initial admission enrollment'
      }, conn);
    }

    return sId;
  });

  // 4. Audit Log
  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'STUDENT_ADMISSION_CREATE',
    entityType: 'STUDENT',
    entityId: studentId,
    ipAddress,
    details: {
      registrationNumber: studentData.registrationNumber,
      departmentId: studentData.departmentId,
      courseId: studentData.courseId
    }
  });

  return await studentRepository.findById(studentId);
}

/**
 * Update editable student profile data.
 */
async function updateStudentProfile(id, updates, actorUserId, ipAddress = '127.0.0.1') {
  await getStudentById(id);
  await studentRepository.update(id, updates);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'STUDENT_PROFILE_UPDATE',
    entityType: 'STUDENT',
    entityId: id,
    ipAddress,
    details: updates
  });

  return await studentRepository.findById(id);
}

/**
 * Transition admission status lifecycle.
 */
async function updateAdmissionStatus(id, status, actorUserId, ipAddress = '127.0.0.1') {
  const student = await getStudentById(id);
  await studentRepository.updateStatus(id, status);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'STUDENT_STATUS_TRANSITION',
    entityType: 'STUDENT',
    entityId: id,
    ipAddress,
    details: { previousStatus: student.admission_status, newStatus: status }
  });

  return await studentRepository.findById(id);
}

/**
 * Enroll student in a new academic semester term.
 */
async function enrollInTerm(studentId, termData, actorUserId, ipAddress = '127.0.0.1') {
  const student = await getStudentById(studentId);

  if (['DISCONTINUED', 'SUSPENDED'].includes(student.admission_status)) {
    throw new BadRequestError(`Cannot enroll student: Status is [${student.admission_status}].`);
  }

  // Validate academic entities
  const ay = await academicRepository.findAcademicYearById(termData.academicYearId);
  if (!ay) throw new BadRequestError('Specified academic year does not exist.');

  const sem = await academicRepository.findSemesterById(termData.semesterId);
  if (!sem) throw new BadRequestError('Specified semester does not exist.');

  const sec = await sectionRepository.findSectionById(termData.sectionId);
  if (!sec) throw new BadRequestError('Specified section does not exist.');

  const enrollmentId = await enrollmentRepository.enrollStudentTerm({
    studentId,
    ...termData
  });

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'STUDENT_TERM_ENROLL',
    entityType: 'STUDENT_ENROLLMENT',
    entityId: enrollmentId,
    ipAddress,
    details: { studentId, termNumber: sem.semester_number, sectionName: sec.name }
  });

  return await enrollmentRepository.findCurrentEnrollment(studentId);
}

/**
 * Retrieve complete progression history for a student.
 */
async function getStudentEnrollments(studentId) {
  await getStudentById(studentId);
  return await enrollmentRepository.findEnrollmentHistory(studentId);
}

/**
 * Add a parent profile and link to student.
 */
async function addParentAndLink(studentId, parentData, actorUserId, ipAddress = '127.0.0.1') {
  await getStudentById(studentId);

  await withTransaction(async (conn) => {
    const parentId = await parentRepository.createParent(parentData, conn);
    await parentRepository.linkStudentParent({
      studentId,
      parentId,
      relationshipType: parentData.relationshipType,
      isPrimaryContact: parentData.isPrimaryContact,
      canAccessPortal: parentData.canAccessPortal,
      emergencyPriority: parentData.emergencyPriority
    }, conn);
  });

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'STUDENT_PARENT_LINK',
    entityType: 'PARENT',
    entityId: studentId,
    ipAddress,
    details: { studentId, relationshipType: parentData.relationshipType }
  });

  return await parentRepository.findParentsByStudentId(studentId);
}

/**
 * List parents linked to student.
 */
async function getStudentParents(studentId) {
  await getStudentById(studentId);
  return await parentRepository.findParentsByStudentId(studentId);
}

module.exports = {
  getAllStudents,
  getStudentById,
  registerStudentAdmission,
  updateStudentProfile,
  updateAdmissionStatus,
  enrollInTerm,
  getStudentEnrollments,
  addParentAndLink,
  getStudentParents
};

