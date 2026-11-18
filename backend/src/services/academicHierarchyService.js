/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Academic Hierarchy Business Logic Service
 */

const departmentRepository = require('../repositories/departmentRepository');
const courseRepository = require('../repositories/courseRepository');
const academicRepository = require('../repositories/academicRepository');
const sectionRepository = require('../repositories/sectionRepository');
const userRepository = require('../repositories/userRepository');
const auditRepository = require('../repositories/auditRepository');
const { NotFoundError, ConflictError, BadRequestError } = require('../utils/errors');

// -----------------------------------------------------------------------------
// 1. DEPARTMENT MANAGEMENT
// -----------------------------------------------------------------------------

async function getAllDepartments(filters) {
  return await departmentRepository.findAll(filters);
}

async function getDepartmentById(id) {
  const dept = await departmentRepository.findById(id);
  if (!dept) throw new NotFoundError('Department');
  return dept;
}

async function createDepartment(deptData, actorUserId, ipAddress = '127.0.0.1') {
  const existing = await departmentRepository.findByCode(deptData.code);
  if (existing) {
    throw new ConflictError(`Department with code [${deptData.code}] already exists.`);
  }

  if (deptData.hodUserId) {
    const user = await userRepository.findByIdWithPermissions(deptData.hodUserId);
    if (!user) throw new BadRequestError('Specified HOD user account does not exist.');
  }

  const deptId = await departmentRepository.create(deptData);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'DEPARTMENT_CREATE',
    entityType: 'DEPARTMENT',
    entityId: deptId,
    ipAddress,
    details: { code: deptData.code, name: deptData.name }
  });

  return await departmentRepository.findById(deptId);
}

async function updateDepartment(id, updates, actorUserId, ipAddress = '127.0.0.1') {
  await getDepartmentById(id);

  if (updates.hodUserId) {
    const user = await userRepository.findByIdWithPermissions(updates.hodUserId);
    if (!user) throw new BadRequestError('Specified HOD user account does not exist.');
  }

  await departmentRepository.update(id, updates);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'DEPARTMENT_UPDATE',
    entityType: 'DEPARTMENT',
    entityId: id,
    ipAddress,
    details: updates
  });

  return await departmentRepository.findById(id);
}

async function deleteDepartment(id, actorUserId, ipAddress = '127.0.0.1') {
  const dept = await getDepartmentById(id);
  const activeCourses = await departmentRepository.countActiveCourses(id);
  if (activeCourses > 0) {
    throw new ConflictError(`Cannot delete department [${dept.code}]: ${activeCourses} active courses are linked.`);
  }

  await departmentRepository.softDelete(id);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'DEPARTMENT_DELETE',
    entityType: 'DEPARTMENT',
    entityId: id,
    ipAddress,
    details: { code: dept.code }
  });

  return { success: true, message: `Department [${dept.code}] deactivated successfully.` };
}

// -----------------------------------------------------------------------------
// 2. COURSE MANAGEMENT
// -----------------------------------------------------------------------------

async function getAllCourses(filters) {
  return await courseRepository.findAll(filters);
}

async function getCourseById(id) {
  const course = await courseRepository.findById(id);
  if (!course) throw new NotFoundError('Course');
  return course;
}

async function createCourse(courseData, actorUserId, ipAddress = '127.0.0.1') {
  await getDepartmentById(courseData.departmentId);

  const existing = await courseRepository.findByCode(courseData.code);
  if (existing) {
    throw new ConflictError(`Course with code [${courseData.code}] already exists.`);
  }

  const courseId = await courseRepository.create(courseData);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'COURSE_CREATE',
    entityType: 'COURSE',
    entityId: courseId,
    ipAddress,
    details: { code: courseData.code, name: courseData.name }
  });

  return await courseRepository.findById(courseId);
}

async function updateCourse(id, updates, actorUserId, ipAddress = '127.0.0.1') {
  await getCourseById(id);
  await courseRepository.update(id, updates);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'COURSE_UPDATE',
    entityType: 'COURSE',
    entityId: id,
    ipAddress,
    details: updates
  });

  return await courseRepository.findById(id);
}

async function deleteCourse(id, actorUserId, ipAddress = '127.0.0.1') {
  const course = await getCourseById(id);
  const activeBatches = await courseRepository.countActiveBatches(id);
  if (activeBatches > 0) {
    throw new ConflictError(`Cannot delete course [${course.code}]: ${activeBatches} student cohorts/batches are linked.`);
  }

  await courseRepository.softDelete(id);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'COURSE_DELETE',
    entityType: 'COURSE',
    entityId: id,
    ipAddress,
    details: { code: course.code }
  });

  return { success: true, message: `Course [${course.code}] deactivated successfully.` };
}

// -----------------------------------------------------------------------------
// 3. ACADEMIC YEAR & CALENDAR MANAGEMENT
// -----------------------------------------------------------------------------

async function getAllAcademicYears() {
  return await academicRepository.findAllAcademicYears();
}

async function getAcademicYearById(id) {
  const year = await academicRepository.findAcademicYearById(id);
  if (!year) throw new NotFoundError('Academic Year');
  return year;
}

async function createAcademicYear(yearData, actorUserId, ipAddress = '127.0.0.1') {
  const existing = await academicRepository.findAcademicYearByCode(yearData.code);
  if (existing) {
    throw new ConflictError(`Academic year [${yearData.code}] already exists.`);
  }

  const yearId = await academicRepository.createAcademicYear(yearData);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'ACADEMIC_YEAR_CREATE',
    entityType: 'ACADEMIC_YEAR',
    entityId: yearId,
    ipAddress,
    details: yearData
  });

  return await academicRepository.findAcademicYearById(yearId);
}

async function setCurrentAcademicYear(id, actorUserId, ipAddress = '127.0.0.1') {
  const year = await getAcademicYearById(id);
  await academicRepository.setCurrentAcademicYear(id);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'ACADEMIC_YEAR_SET_CURRENT',
    entityType: 'ACADEMIC_YEAR',
    entityId: id,
    ipAddress,
    details: { code: year.code }
  });

  return await academicRepository.findAcademicYearById(id);
}

// -----------------------------------------------------------------------------
// 4. SEMESTER TERM MANAGEMENT
// -----------------------------------------------------------------------------

async function getSemesters(filters) {
  return await academicRepository.findSemesters(filters);
}

async function getSemesterById(id) {
  const semester = await academicRepository.findSemesterById(id);
  if (!semester) throw new NotFoundError('Semester');
  return semester;
}

async function createSemester(semesterData, actorUserId, ipAddress = '127.0.0.1') {
  const ay = await getAcademicYearById(semesterData.academicYearId);
  const course = await getCourseById(semesterData.courseId);

  if (semesterData.semesterNumber > course.total_semesters) {
    throw new BadRequestError(`Semester number ${semesterData.semesterNumber} exceeds course maximum (${course.total_semesters}).`);
  }

  const semesterId = await academicRepository.createSemester(semesterData);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'SEMESTER_CREATE',
    entityType: 'SEMESTER',
    entityId: semesterId,
    ipAddress,
    details: { courseCode: course.code, term: semesterData.semesterNumber }
  });

  return await academicRepository.findSemesterById(semesterId);
}

async function updateSemesterStatus(id, status, actorUserId, ipAddress = '127.0.0.1') {
  await getSemesterById(id);
  await academicRepository.updateSemesterStatus(id, status);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'SEMESTER_STATUS_UPDATE',
    entityType: 'SEMESTER',
    entityId: id,
    ipAddress,
    details: { status }
  });

  return await academicRepository.findSemesterById(id);
}

// -----------------------------------------------------------------------------
// 5. BATCH & SECTION MANAGEMENT
// -----------------------------------------------------------------------------

async function getBatches(filters) {
  return await sectionRepository.findBatches(filters);
}

async function getBatchById(id) {
  const batch = await sectionRepository.findBatchById(id);
  if (!batch) throw new NotFoundError('Batch');
  return batch;
}

async function createBatch(batchData, actorUserId, ipAddress = '127.0.0.1') {
  await getCourseById(batchData.courseId);

  const batchId = await sectionRepository.createBatch(batchData);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'BATCH_CREATE',
    entityType: 'BATCH',
    entityId: batchId,
    ipAddress,
    details: batchData
  });

  return await sectionRepository.findBatchById(batchId);
}

async function getSections(filters) {
  return await sectionRepository.findSections(filters);
}

async function getSectionById(id) {
  const section = await sectionRepository.findSectionById(id);
  if (!section) throw new NotFoundError('Section');
  return section;
}

async function createSection(sectionData, actorUserId, ipAddress = '127.0.0.1') {
  await getBatchById(sectionData.batchId);

  const sectionId = await sectionRepository.createSection(sectionData);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'SECTION_CREATE',
    entityType: 'SECTION',
    entityId: sectionId,
    ipAddress,
    details: sectionData
  });

  return await sectionRepository.findSectionById(sectionId);
}

async function updateSection(id, updates, actorUserId, ipAddress = '127.0.0.1') {
  await getSectionById(id);
  await sectionRepository.updateSection(id, updates);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'SECTION_UPDATE',
    entityType: 'SECTION',
    entityId: id,
    ipAddress,
    details: updates
  });

  return await sectionRepository.findSectionById(id);
}

module.exports = {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getAllAcademicYears,
  getAcademicYearById,
  createAcademicYear,
  setCurrentAcademicYear,
  getSemesters,
  getSemesterById,
  createSemester,
  updateSemesterStatus,
  getBatches,
  getBatchById,
  createBatch,
  getSections,
  getSectionById,
  createSection,
  updateSection
};

