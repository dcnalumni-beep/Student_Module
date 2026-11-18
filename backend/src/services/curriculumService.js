/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Curriculum & Faculty Teaching Allocation Service
 */

const subjectRepository = require('../repositories/subjectRepository');
const facultySubjectAllocationRepository = require('../repositories/facultySubjectAllocationRepository');
const facultyRepository = require('../repositories/facultyRepository');
const departmentRepository = require('../repositories/departmentRepository');
const courseRepository = require('../repositories/courseRepository');
const academicRepository = require('../repositories/academicRepository');
const sectionRepository = require('../repositories/sectionRepository');
const auditRepository = require('../repositories/auditRepository');
const { NotFoundError, ConflictError, BadRequestError } = require('../utils/errors');

// -----------------------------------------------------------------------------
// 1. CURRICULUM SUBJECTS MANAGEMENT
// -----------------------------------------------------------------------------

/**
 * List curriculum subjects with optional filters.
 */
async function getAllSubjects(options) {
  return await subjectRepository.findAll(options);
}

/**
 * Retrieve a single subject by ID.
 */
async function getSubjectById(id) {
  const subject = await subjectRepository.findById(id);
  if (!subject) throw new NotFoundError('Curriculum Subject');
  return subject;
}

/**
 * Create a new curriculum subject.
 */
async function createSubject(subjectData, actorUserId, ipAddress = '127.0.0.1') {
  // 1. Validate department
  const dept = await departmentRepository.findById(subjectData.departmentId);
  if (!dept) {
    throw new BadRequestError('Specified department does not exist.');
  }

  // 2. Validate course
  const course = await courseRepository.findById(subjectData.courseId);
  if (!course) {
    throw new BadRequestError('Specified course does not exist.');
  }

  // 3. Check duplicate subject code
  const existingCode = await subjectRepository.findByCode(subjectData.code);
  if (existingCode) {
    throw new ConflictError(`Subject with code [${subjectData.code.toUpperCase()}] already exists.`);
  }

  // 4. Create subject
  const subjectId = await subjectRepository.create(subjectData);

  // 5. Audit log
  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'SUBJECT_CREATE',
    entityType: 'SUBJECT',
    entityId: subjectId,
    ipAddress,
    details: {
      code: subjectData.code.toUpperCase(),
      name: subjectData.name,
      credits: subjectData.credits,
      semesterNumber: subjectData.semesterNumber
    }
  });

  return await subjectRepository.findById(subjectId);
}

/**
 * Update an existing subject definition.
 */
async function updateSubject(id, updates, actorUserId, ipAddress = '127.0.0.1') {
  await getSubjectById(id);

  await subjectRepository.update(id, updates);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'SUBJECT_UPDATE',
    entityType: 'SUBJECT',
    entityId: id,
    ipAddress,
    details: updates
  });

  return await subjectRepository.findById(id);
}

/**
 * Soft-delete a subject.
 * Blocks if active teaching allocations exist.
 */
async function deleteSubject(id, actorUserId, ipAddress = '127.0.0.1') {
  const subject = await getSubjectById(id);

  const activeAllocations = await subjectRepository.countActiveAllocations(id);
  if (activeAllocations > 0) {
    throw new ConflictError(
      `Cannot delete subject [${subject.code}]. It has ${activeAllocations} active teaching allocations.`
    );
  }

  await subjectRepository.softDelete(id);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'SUBJECT_DELETE',
    entityType: 'SUBJECT',
    entityId: id,
    ipAddress,
    details: { code: subject.code, name: subject.name }
  });

  return { message: `Subject [${subject.code}] successfully deleted.` };
}

// -----------------------------------------------------------------------------
// 2. FACULTY SUBJECT ALLOCATIONS
// -----------------------------------------------------------------------------

/**
 * List faculty teaching allocations with pagination and filters.
 */
async function getAllAllocations(options) {
  return await facultySubjectAllocationRepository.findAll(options);
}

/**
 * Get teaching allocation by ID.
 */
async function getAllocationById(id) {
  const allocation = await facultySubjectAllocationRepository.findById(id);
  if (!allocation) throw new NotFoundError('Faculty Subject Allocation');
  return allocation;
}

/**
 * Allocate a faculty member to teach a subject in a specific semester and section.
 */
async function allocateTeaching(allocationData, actorUserId, ipAddress = '127.0.0.1') {
  const { facultyId, subjectId, semesterId, sectionId, isCoordinator = false } = allocationData;

  // 1. Verify faculty exists and is ACTIVE
  const faculty = await facultyRepository.findById(facultyId);
  if (!faculty) {
    throw new BadRequestError('Specified faculty member does not exist.');
  }
  if (faculty.status !== 'ACTIVE') {
    throw new BadRequestError(`Cannot allocate teaching to faculty with status [${faculty.status}].`);
  }

  // 2. Verify subject exists
  const subject = await subjectRepository.findById(subjectId);
  if (!subject) {
    throw new BadRequestError('Specified curriculum subject does not exist.');
  }

  // 3. Verify semester exists
  const semester = await academicRepository.findSemesterById(semesterId);
  if (!semester) {
    throw new BadRequestError('Specified academic semester does not exist.');
  }

  // 4. Verify section exists
  const section = await sectionRepository.findSectionById(sectionId);
  if (!section) {
    throw new BadRequestError('Specified student section does not exist.');
  }

  // 5. Check duplicate allocation
  const existing = await facultySubjectAllocationRepository.findByCompositeKey(
    facultyId,
    subjectId,
    semesterId,
    sectionId
  );
  if (existing) {
    throw new ConflictError(
      `Faculty member is already allocated to teach subject [${subject.code}] for section [${section.name}].`
    );
  }

  // 6. Create teaching allocation
  const allocationId = await facultySubjectAllocationRepository.create({
    facultyId,
    subjectId,
    semesterId,
    sectionId,
    isCoordinator
  });

  // 7. Audit log
  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'TEACHING_ALLOCATION_CREATE',
    entityType: 'FACULTY_SUBJECT_ALLOCATION',
    entityId: allocationId,
    ipAddress,
    details: {
      facultyId,
      employeeId: faculty.employee_id,
      subjectCode: subject.code,
      sectionId,
      semesterId,
      isCoordinator
    }
  });

  return await facultySubjectAllocationRepository.findById(allocationId);
}

/**
 * Update an existing teaching allocation (e.g. toggle course coordinator).
 */
async function updateAllocation(id, updates, actorUserId, ipAddress = '127.0.0.1') {
  await getAllocationById(id);

  await facultySubjectAllocationRepository.update(id, updates);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'TEACHING_ALLOCATION_UPDATE',
    entityType: 'FACULTY_SUBJECT_ALLOCATION',
    entityId: id,
    ipAddress,
    details: updates
  });

  return await facultySubjectAllocationRepository.findById(id);
}

/**
 * Remove a teaching allocation.
 */
async function removeAllocation(id, actorUserId, ipAddress = '127.0.0.1') {
  const allocation = await getAllocationById(id);

  await facultySubjectAllocationRepository.deleteById(id);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'TEACHING_ALLOCATION_REMOVE',
    entityType: 'FACULTY_SUBJECT_ALLOCATION',
    entityId: id,
    ipAddress,
    details: {
      facultyId: allocation.faculty_id,
      subjectCode: allocation.subject_code,
      sectionName: allocation.section_name
    }
  });

  return { message: 'Faculty teaching allocation successfully removed.' };
}

/**
 * Get faculty teaching workload and credit metrics.
 */
async function getFacultyWorkload(facultyId, semesterId) {
  const faculty = await facultyRepository.findById(facultyId);
  if (!faculty) throw new NotFoundError('Faculty member');

  const metrics = await facultySubjectAllocationRepository.getTeachingWorkload(facultyId, semesterId);
  const allocations = await facultySubjectAllocationRepository.findAllByFaculty(facultyId, semesterId);

  return {
    faculty: {
      id: faculty.id,
      employeeId: faculty.employee_id,
      fullName: `${faculty.first_name} ${faculty.last_name}`,
      designation: faculty.designation
    },
    workload: metrics,
    allocations
  };
}

module.exports = {
  getAllSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
  getAllAllocations,
  getAllocationById,
  allocateTeaching,
  updateAllocation,
  removeAllocation,
  getFacultyWorkload
};
