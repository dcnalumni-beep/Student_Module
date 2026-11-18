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

const router = express.Router();

// Mount Health Check Routes
router.use('/health', healthRoutes);

// Mount Authentication & Identity Routes
router.use('/auth', authRoutes);

// Mount Academic Hierarchy Routes (departments, courses, academic-years, semesters, batches, sections)
router.use('/', academicRoutes);

// Mount Student Demographic & Progression Routes
router.use('/', studentRoutes);

// Mount Faculty & Workload Allocation Routes
router.use('/', facultyRoutes);

// Mount Curriculum & Teaching Assignment Routes
router.use('/', curriculumRoutes);

// Mount Timetable & Room Scheduling Routes
router.use('/', timetableRoutes);

// Mount Attendance Recording & Concurrency Routes
router.use('/', attendanceRoutes);

// Mount Examination & Marks Management Routes
router.use('/', examinationRoutes);

// Mount Coursework & Assignment Routes
router.use('/', assignmentRoutes);

// Mount Fee Structure & Double-Entry Ledger Routes
router.use('/fees', feeRoutes);

// Mount Library Management & Circulation Routes
router.use('/library', libraryRoutes);

// Mount Student Digital Document Vault Routes
router.use('/', documentRoutes);

// Mount Notification & Live Alert Broadcasting Routes
router.use('/notifications', notificationRoutes);

// Mount System Audit Trail & Security Ledger Routes
router.use('/audit-logs', auditRoutes);

// Mount AI Academic Assistant & Predictive Analytics Routes
router.use('/ai', aiRoutes);

module.exports = router;

