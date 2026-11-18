/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Faculty Employee & Department Allocation Routes
 */

const express = require('express');
const facultyController = require('../controllers/facultyController');
const { requireAuth, requirePermission } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createFacultySchema,
  updateFacultySchema,
  updateFacultyStatusSchema,
  allocateDepartmentSchema
} = require('../validators/facultyValidators');

const router = express.Router();

router.use(requireAuth);

// 1. Master Faculty Employee CRUD
router.get('/faculty', requirePermission('FACULTY_READ'), facultyController.listFaculty);
router.post('/faculty', requirePermission('FACULTY_CREATE'), validate(createFacultySchema), facultyController.createFaculty);
router.get('/faculty/:id', requirePermission('FACULTY_READ'), facultyController.getFaculty);
router.put('/faculty/:id', requirePermission('FACULTY_UPDATE'), validate(updateFacultySchema), facultyController.updateFaculty);
router.patch('/faculty/:id/status', requirePermission('FACULTY_UPDATE'), validate(updateFacultyStatusSchema), facultyController.updateFacultyStatus);

// 2. Department Affiliations & Workload Allocations
router.post('/faculty/:id/departments', requirePermission('FACULTY_ALLOCATION_MANAGE'), validate(allocateDepartmentSchema), facultyController.allocateDepartment);
router.get('/faculty/:id/departments', requirePermission('FACULTY_ALLOCATION_READ'), facultyController.getFacultyDepartments);

module.exports = router;

