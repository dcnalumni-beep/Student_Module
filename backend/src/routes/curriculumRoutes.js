/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Curriculum Subjects & Faculty Teaching Allocation Routes
 */

const express = require('express');
const curriculumController = require('../controllers/curriculumController');
const { requireAuth, requirePermission } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createSubjectSchema,
  updateSubjectSchema,
  allocateTeachingSchema,
  updateAllocationSchema
} = require('../validators/curriculumValidators');

const router = express.Router();

router.use(requireAuth);

// 1. Curriculum Subjects Catalog
router.get('/subjects', requirePermission('SUBJECT_READ'), curriculumController.listSubjects);
router.get('/subjects/:id', requirePermission('SUBJECT_READ'), curriculumController.getSubject);
router.post('/subjects', requirePermission('SUBJECT_MANAGE'), validate(createSubjectSchema), curriculumController.createSubject);
router.put('/subjects/:id', requirePermission('SUBJECT_MANAGE'), validate(updateSubjectSchema), curriculumController.updateSubject);
router.delete('/subjects/:id', requirePermission('SUBJECT_MANAGE'), curriculumController.deleteSubject);

// 2. Faculty Teaching Allocations
router.get('/teaching-allocations', requirePermission('FACULTY_ALLOCATION_READ'), curriculumController.listAllocations);
router.get('/teaching-allocations/:id', requirePermission('FACULTY_ALLOCATION_READ'), curriculumController.getAllocation);
router.post('/teaching-allocations', requirePermission('FACULTY_ALLOCATION_MANAGE'), validate(allocateTeachingSchema), curriculumController.createAllocation);
router.put('/teaching-allocations/:id', requirePermission('FACULTY_ALLOCATION_MANAGE'), validate(updateAllocationSchema), curriculumController.updateAllocation);
router.delete('/teaching-allocations/:id', requirePermission('FACULTY_ALLOCATION_MANAGE'), curriculumController.deleteAllocation);

// 3. Faculty Workload Metrics
router.get('/faculty/:facultyId/workload', requirePermission('FACULTY_ALLOCATION_READ'), curriculumController.getFacultyWorkload);

module.exports = router;

