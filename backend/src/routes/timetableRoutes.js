/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Timetable & Room Scheduling Routes
 */

const express = require('express');
const timetableController = require('../controllers/timetableController');
const { requireAuth, requirePermission } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createTimetableSchema,
  updateTimetableSchema,
  createSlotSchema,
  updateSlotSchema
} = require('../validators/timetableValidators');

const router = express.Router();

router.use(requireAuth);

// 1. Timetable Headers & Versioning
router.get('/timetables', requirePermission('TIMETABLE_READ'), timetableController.listTimetables);
router.get('/timetables/active/section/:sectionId', requirePermission('TIMETABLE_READ'), timetableController.getActiveSectionTimetable);
router.get('/timetables/:id', requirePermission('TIMETABLE_READ'), timetableController.getTimetable);
router.post('/timetables', requirePermission('TIMETABLE_CREATE'), validate(createTimetableSchema), timetableController.createTimetable);
router.put('/timetables/:id', requirePermission('TIMETABLE_CREATE'), validate(updateTimetableSchema), timetableController.updateTimetable);
router.patch('/timetables/:id/activate', requirePermission('TIMETABLE_APPROVE'), timetableController.activateTimetable);
router.delete('/timetables/:id', requirePermission('TIMETABLE_CREATE'), timetableController.deleteTimetable);

// 2. Weekly Period Slots
router.post('/timetables/:id/slots', requirePermission('TIMETABLE_CREATE'), validate(createSlotSchema), timetableController.addSlot);
router.put('/timetables/slots/:slotId', requirePermission('TIMETABLE_CREATE'), validate(updateSlotSchema), timetableController.updateSlot);
router.delete('/timetables/slots/:slotId', requirePermission('TIMETABLE_CREATE'), timetableController.deleteSlot);

// 3. Faculty & Room Schedule Lookups
router.get('/timetables/schedule/faculty/:facultyId', requirePermission('TIMETABLE_READ'), timetableController.getFacultySchedule);
router.get('/timetables/schedule/room/:roomNumber', requirePermission('TIMETABLE_READ'), timetableController.getRoomSchedule);

module.exports = router;

