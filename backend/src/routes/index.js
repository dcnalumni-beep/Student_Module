/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Main API v1 Router Aggregator
 */

const express = require('express');
const healthRoutes = require('./healthRoutes');
const authRoutes = require('./authRoutes');
const academicRoutes = require('./academicRoutes');
const studentRoutes = require('./studentRoutes');
const facultyRoutes = require('./facultyRoutes');
const curriculumRoutes = require('./curriculumRoutes');
const timetableRoutes = require('./timetableRoutes');
const attendanceRoutes = require('./attendanceRoutes');
const examinationRoutes = require('./examinationRoutes');
const assignmentRoutes = require('./assignmentRoutes');
const feeRoutes = require('./feeRoutes');
const libraryRoutes = require('./libraryRoutes');
const documentRoutes = require('./documentRoutes');
const notificationRoutes = require('./notificationRoutes');
const auditRoutes = require('./auditRoutes');
const aiRoutes = require('./aiRoutes');
const dcnRoutes = require('./dcnRoutes');

const router = express.Router();

// Mount Health Check Routes
router.use('/health', healthRoutes);

// Mount Authentication & Identity Routes
router.use('/auth', authRoutes);

// Mount DCN Department Management System Routes (Primary Active API)
router.use('/dcn', dcnRoutes);

// Legacy Institution-Wide ERP Routes: DISABLED by default in DCN-only mode so student
// records cannot be accessed through routes lacking DCN Tutor/Student row isolation.
// Set ENABLE_LEGACY_ERP_ROUTES=true only if legacy modules are intentionally required.
if (process.env.ENABLE_LEGACY_ERP_ROUTES === 'true') {
  router.use('/', academicRoutes);
  router.use('/', studentRoutes);
  router.use('/', facultyRoutes);
  router.use('/', curriculumRoutes);
  router.use('/', timetableRoutes);
  router.use('/', attendanceRoutes);
  router.use('/', examinationRoutes);
  router.use('/', assignmentRoutes);
  router.use('/fees', feeRoutes);
  router.use('/library', libraryRoutes);
  router.use('/', documentRoutes);
  router.use('/notifications', notificationRoutes);
  router.use('/audit-logs', auditRoutes);
  router.use('/ai', aiRoutes);
} else {
  const blockLegacy = (req, res) => {
    return res.status(403).json({
      success: false,
      statusCode: 403,
      error: {
        code: 'LEGACY_ROUTE_DISABLED',
        message: 'This legacy institution-wide route is disabled in DCN department mode. Use /api/v1/dcn/* endpoints.',
      },
      meta: { requestId: req.id },
    });
  };
  router.use('/students', blockLegacy);
  router.use('/faculty', blockLegacy);
  router.use('/departments', blockLegacy);
  router.use('/courses', blockLegacy);
  router.use('/attendance', blockLegacy);
  router.use('/examinations', blockLegacy);
  router.use('/assignments', blockLegacy);
  router.use('/fees', blockLegacy);
  router.use('/library', blockLegacy);
  router.use('/ai', blockLegacy);
  router.use('/audit-logs', blockLegacy);
  router.use('/notifications', blockLegacy);
}

module.exports = router;

