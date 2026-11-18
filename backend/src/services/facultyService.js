/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Faculty Employee & Department Allocation Service
 */

const { withTransaction } = require('../config/database');
const facultyRepository = require('../repositories/facultyRepository');
const facultyDepartmentAllocationRepository = require('../repositories/facultyDepartmentAllocationRepository');
const userRepository = require('../repositories/userRepository');
const departmentRepository = require('../repositories/departmentRepository');
const auditRepository = require('../repositories/auditRepository');
const { hashPassword } = require('../utils/security');
const { NotFoundError, ConflictError, BadRequestError } = require('../utils/errors');

/**
 * List faculty members with pagination and department/designation filters.
 */
async function getAllFaculty(options) {
  return await facultyRepository.findAll(options);
}

/**
 * Retrieve faculty profile and department affiliations by ID.
 */
async function getFacultyById(id) {
  const faculty = await facultyRepository.findById(id);
  if (!faculty) throw new NotFoundError('Faculty member');
  return faculty;
}

/**
 * Onboard a new faculty member.
 * Atomically provisions institutional user account (FACULTY role), inserts master
 * faculty employment record, and assigns primary department affiliation.
 */
async function onboardFaculty(facultyData, actorUserId, ipAddress = '127.0.0.1') {
  // 1. Uniqueness Checks
  const existingEmp = await facultyRepository.findByEmployeeId(facultyData.employeeId);
  if (existingEmp) {
    throw new ConflictError(`Faculty with Employee ID [${facultyData.employeeId}] already exists.`);
  }

  const existingEmail = await userRepository.findByEmail(facultyData.email);
  if (existingEmail) {
    throw new ConflictError(`User account with email [${facultyData.email}] already exists.`);
  }

  // 2. Department Existence Check
  const dept = await departmentRepository.findById(facultyData.primaryDepartmentId);
  if (!dept) {
    throw new BadRequestError('Specified primary department does not exist.');
  }

  // 3. Atomic Multi-Table Provisioning
  const facultyId = await withTransaction(async (conn) => {
    // Provision User Account (role_id = 4 for FACULTY)
    const initialPassword = `Psg@${facultyData.employeeId.replace(/[^A-Z0-9]/gi, '').slice(-4)}2026!`;
    const initialHash = await hashPassword(initialPassword);

    const [userRes] = await conn.query(`
      INSERT INTO users (role_id, email, password_hash, first_name, last_name, phone_number, status)
      VALUES (4, ?, ?, ?, ?, ?, 'ACTIVE');
    `, [
      facultyData.email.toLowerCase().trim(),
      initialHash,
      facultyData.firstName.trim(),
      facultyData.lastName.trim(),
      facultyData.phoneNumber ? facultyData.phoneNumber.trim() : null
    ]);
    const userId = userRes.insertId;

    // Create Faculty Master Record
    const fId = await facultyRepository.create({
      ...facultyData,
      userId
    }, conn);

    // Assign Primary Department Allocation
    await facultyDepartmentAllocationRepository.allocate({
      facultyId: fId,
      departmentId: facultyData.primaryDepartmentId,
      isPrimary: true,
      assignedDate: facultyData.joiningDate
    }, conn);

    return fId;
  });

  // 4. Audit Log
  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'FACULTY_ONBOARD_CREATE',
    entityType: 'FACULTY',
    entityId: facultyId,
    ipAddress,
    details: {
      employeeId: facultyData.employeeId,
      primaryDepartmentId: facultyData.primaryDepartmentId,
      designation: facultyData.designation
    }
  });

  return await facultyRepository.findById(facultyId);
}

/**
 * Update editable faculty professional details.
 */
async function updateFacultyProfile(id, updates, actorUserId, ipAddress = '127.0.0.1') {
  await getFacultyById(id);
  await facultyRepository.update(id, updates);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'FACULTY_PROFILE_UPDATE',
    entityType: 'FACULTY',
    entityId: id,
    ipAddress,
    details: updates
  });

  return await facultyRepository.findById(id);
}

/**
 * Transition faculty employment status.
 */
async function updateFacultyStatus(id, status, actorUserId, ipAddress = '127.0.0.1') {
  const member = await getFacultyById(id);
  await facultyRepository.updateStatus(id, status);

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'FACULTY_STATUS_TRANSITION',
    entityType: 'FACULTY',
    entityId: id,
    ipAddress,
    details: { previousStatus: member.status, newStatus: status }
  });

  return await facultyRepository.findById(id);
}

/**
 * Allocate faculty member to an additional or primary department.
 */
async function allocateDepartment(facultyId, allocationData, actorUserId, ipAddress = '127.0.0.1') {
  await getFacultyById(facultyId);

  const dept = await departmentRepository.findById(allocationData.departmentId);
  if (!dept) {
    throw new BadRequestError('Specified department does not exist.');
  }

  await facultyDepartmentAllocationRepository.allocate({
    facultyId,
    ...allocationData
  });

  await auditRepository.recordAudit({
    userId: actorUserId,
    action: 'FACULTY_DEPT_ALLOCATE',
    entityType: 'FACULTY_ALLOCATION',
    entityId: facultyId,
    ipAddress,
    details: { departmentId: allocationData.departmentId, isPrimary: allocationData.isPrimary }
  });

  return await facultyDepartmentAllocationRepository.findAllByFacultyId(facultyId);
}

/**
 * Get all department affiliations for a faculty member.
 */
async function getFacultyDepartments(facultyId) {
  await getFacultyById(facultyId);
  return await facultyDepartmentAllocationRepository.findAllByFacultyId(facultyId);
}

module.exports = {
  getAllFaculty,
  getFacultyById,
  onboardFaculty,
  updateFacultyProfile,
  updateFacultyStatus,
  allocateDepartment,
  getFacultyDepartments
};

