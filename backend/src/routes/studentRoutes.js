/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Student Demographic & Academic Life-Cycle Routes
 */

const express = require('express');
const studentController = require('../controllers/studentController');
const { requireAuth, requirePermission } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createStudentSchema,
  updateStudentSchema,
  updateStudentStatusSchema,
  enrollTermSchema,
  linkParentSchema,
  extractStudentRecordSchema
} = require('../validators/studentValidators');

const router = express.Router();

router.use(requireAuth);

// 1. Master Student Demographic CRUD
router.get('/students', requirePermission('STUDENT_READ'), studentController.listStudents);
router.post('/students/extract-from-image', requirePermission('STUDENT_CREATE'), validate(extractStudentRecordSchema), studentController.extractStudentFromImage);
router.post('/students', requirePermission('STUDENT_CREATE'), validate(createStudentSchema), studentController.createStudent);
router.get('/students/:id', requirePermission('STUDENT_READ'), studentController.getStudent);
router.put('/students/:id', requirePermission('STUDENT_UPDATE'), validate(updateStudentSchema), studentController.updateStudent);
router.patch('/students/:id/status', requirePermission('STUDENT_UPDATE'), validate(updateStudentStatusSchema), studentController.updateStudentStatus);

// 2. Term Progression & Enrollments
router.post('/students/:id/enrollments', requirePermission('STUDENT_PROMOTED_SIGN'), validate(enrollTermSchema), studentController.enrollStudentTerm);
router.get('/students/:id/enrollments', requirePermission('STUDENT_ENROLLMENT_READ'), studentController.getStudentEnrollments);

// 3. Parent / Guardian Relationships
router.post('/students/:id/parents', requirePermission('STUDENT_UPDATE'), validate(linkParentSchema), studentController.addStudentParent);
router.get('/students/:id/parents', requirePermission('STUDENT_READ'), studentController.getStudentParents);

module.exports = router;

