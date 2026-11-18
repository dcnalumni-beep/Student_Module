/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Coursework & Assignment Submission Routes
 */

const express = require('express');
const assignmentController = require('../controllers/assignmentController');
const { requireAuth, requirePermission } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createAssignmentSchema,
  updateAssignmentSchema,
  createSubmissionSchema,
  gradeSubmissionSchema
} = require('../validators/assignmentValidators');

const router = express.Router();

router.use(requireAuth);

// 1. Coursework Assignments CRUD
router.get('/assignments', requirePermission('ASSIGNMENT_READ'), assignmentController.listAssignments);
router.get('/assignments/:id', requirePermission('ASSIGNMENT_READ'), assignmentController.getAssignment);
router.post('/assignments', requirePermission('ASSIGNMENT_CREATE'), validate(createAssignmentSchema), assignmentController.createAssignment);
router.put('/assignments/:id', requirePermission('ASSIGNMENT_CREATE'), validate(updateAssignmentSchema), assignmentController.updateAssignment);
router.delete('/assignments/:id', requirePermission('ASSIGNMENT_CREATE'), assignmentController.deleteAssignment);

// 2. Student Submissions & Grading
router.post('/assignments/:id/submissions', requirePermission('ASSIGNMENT_SUBMIT'), validate(createSubmissionSchema), assignmentController.submitCoursework);
router.get('/assignments/:id/submissions', requirePermission('ASSIGNMENT_READ'), assignmentController.getAssignmentSubmissions);
router.patch('/assignments/submissions/:submissionId/grade', requirePermission('ASSIGNMENT_GRADE'), validate(gradeSubmissionSchema), assignmentController.gradeSubmission);
router.get('/assignments/student/:studentId', requirePermission('ASSIGNMENT_READ'), assignmentController.getStudentSubmissions);

module.exports = router;

