/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Examination, Schedules & Marks Management Routes
 */

const express = require('express');
const examinationController = require('../controllers/examinationController');
const { requireAuth, requirePermission } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createExaminationSchema,
  updateExaminationSchema,
  createScheduleSchema,
  updateScheduleSchema,
  submitMarksSchema,
  updateStatusSchema
} = require('../validators/examinationValidators');

const router = express.Router();

router.use(requireAuth);

// 1. Examination Series CRUD & Lifecycle
router.get('/examinations', requirePermission('EXAM_READ'), examinationController.listExaminations);
router.get('/examinations/:id', requirePermission('EXAM_READ'), examinationController.getExamination);
router.post('/examinations', requirePermission('EXAM_MANAGE'), validate(createExaminationSchema), examinationController.createExamination);
router.put('/examinations/:id', requirePermission('EXAM_MANAGE'), validate(updateExaminationSchema), examinationController.updateExamination);
router.patch('/examinations/:id/status', requirePermission('EXAM_MANAGE'), validate(updateStatusSchema), examinationController.transitionStatus);
router.delete('/examinations/:id', requirePermission('EXAM_MANAGE'), examinationController.deleteExamination);

// 2. Examination Schedules (Papers)
router.post('/examinations/:id/schedules', requirePermission('EXAM_SCHEDULE_MANAGE'), validate(createScheduleSchema), examinationController.addSchedule);
router.put('/examinations/schedules/:scheduleId', requirePermission('EXAM_SCHEDULE_MANAGE'), validate(updateScheduleSchema), examinationController.updateSchedule);
router.delete('/examinations/schedules/:scheduleId', requirePermission('EXAM_SCHEDULE_MANAGE'), examinationController.deleteSchedule);

// 3. Marks Entry & Performance Analytics
router.post('/examinations/schedules/:scheduleId/marks', requirePermission('MARKS_ENTRY'), validate(submitMarksSchema), examinationController.submitMarks);
router.get('/examinations/schedules/:scheduleId/marks', requirePermission('MARKS_READ'), examinationController.getScheduleMarks);
router.get('/examinations/:examinationId/student/:studentId', requirePermission('MARKS_READ'), examinationController.getStudentScorecard);
router.get('/examinations/student/:studentId/gpa', requirePermission('MARKS_READ'), examinationController.getStudentCumulativePerformance);

module.exports = router;

