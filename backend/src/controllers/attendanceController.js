/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Attendance Recording & Concurrency Control Controller
 */

const attendanceService = require('../services/attendanceService');

async function submitSession(req, res, next) {
  try {
    const session = await attendanceService.submitAttendanceSession(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Attendance roll-call session submitted successfully.',
      data: session,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function listSessions(req, res, next) {
  try {
    const { sectionId, semesterId, subjectId, facultyId, sessionDate, page, limit } = req.query;
    const result = await attendanceService.getAllSessions({
      sectionId: sectionId ? parseInt(sectionId, 10) : null,
      semesterId: semesterId ? parseInt(semesterId, 10) : null,
      subjectId: subjectId ? parseInt(subjectId, 10) : null,
      facultyId: facultyId ? parseInt(facultyId, 10) : null,
      sessionDate,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Attendance sessions retrieved successfully.',
      data: result.sessions,
      meta: {
        totalRecords: result.total,
        page: page ? parseInt(page, 10) : 1,
        limit: limit ? parseInt(limit, 10) : 20,
        totalPages: Math.ceil(result.total / (limit ? parseInt(limit, 10) : 20)),
        requestId: req.id
      }
    });
  } catch (err) { next(err); }
}

async function getSession(req, res, next) {
  try {
    const session = await attendanceService.getSessionById(req.params.id);
    res.json({
      success: true,
      statusCode: 200,
      data: session,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateRecord(req, res, next) {
  try {
    const record = await attendanceService.updateAttendanceRecord(req.params.id, req.body, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Student attendance record updated successfully.',
      data: record,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getStudentAttendance(req, res, next) {
  try {
    const { studentId } = req.params;
    const { semesterId } = req.query;
    const report = await attendanceService.getStudentAttendanceReport(
      parseInt(studentId, 10),
      semesterId ? parseInt(semesterId, 10) : null
    );

    res.json({
      success: true,
      statusCode: 200,
      message: 'Student attendance report retrieved.',
      data: report,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getSectionAttendance(req, res, next) {
  try {
    const { sectionId } = req.params;
    const { semesterId, subjectId } = req.query;
    const report = await attendanceService.getSectionAttendanceReport(
      parseInt(sectionId, 10),
      parseInt(semesterId, 10),
      subjectId ? parseInt(subjectId, 10) : null
    );

    res.json({
      success: true,
      statusCode: 200,
      message: 'Section attendance ledger retrieved.',
      data: report,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getShortageAudit(req, res, next) {
  try {
    const { sectionId, semesterId, threshold } = req.query;
    const report = await attendanceService.getShortageAudit(
      parseInt(sectionId, 10),
      parseInt(semesterId, 10),
      threshold ? parseFloat(threshold) : 75.0
    );

    res.json({
      success: true,
      statusCode: 200,
      message: 'Attendance shortage audit report generated.',
      data: report,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

module.exports = {
  submitSession,
  listSessions,
  getSession,
  updateRecord,
  getStudentAttendance,
  getSectionAttendance,
  getShortageAudit
};

