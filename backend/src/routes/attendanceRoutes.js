/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Attendance Recording & Concurrency Control Routes
 */

const express = require('express');
const attendanceController = require('../controllers/attendanceController');
const { requireAuth, requirePermission } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  submitAttendanceSessionSchema,
  updateAttendanceRecordSchema
} = require('../validators/attendanceValidators');

const router = express.Router();

router.use(requireAuth);

// 1. Roll-Call Sessions
router.post('/attendance/sessions', requirePermission('ATTENDANCE_RECORD_CREATE'), validate(submitAttendanceSessionSchema), attendanceController.submitSession);
router.get('/attendance/sessions', requirePermission('ATTENDANCE_READ'), attendanceController.listSessions);
router.get('/attendance/sessions/:id', requirePermission('ATTENDANCE_READ'), attendanceController.getSession);

// 2. Rectification & Updates
router.patch('/attendance/records/:id', requirePermission('ATTENDANCE_RECORD_UPDATE'), validate(updateAttendanceRecordSchema), attendanceController.updateRecord);

// 3. Attendance Reports & Aggregations
router.get('/attendance/student/:studentId', requirePermission('ATTENDANCE_READ'), attendanceController.getStudentAttendance);
router.get('/attendance/section/:sectionId', requirePermission('ATTENDANCE_READ'), attendanceController.getSectionAttendance);

// 4. Shortage Audit
router.get('/attendance/audit/shortage', requirePermission('ATTENDANCE_AUDIT'), attendanceController.getShortageAudit);

module.exports = router;

