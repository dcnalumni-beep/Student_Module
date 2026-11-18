/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Examinations, Schedules, Marks & GPA Controller
 */

const examinationService = require('../services/examinationService');

// -----------------------------------------------------------------------------
// EXAMINATION SERIES
// -----------------------------------------------------------------------------

async function listExaminations(req, res, next) {
  try {
    const { academicYearId, semesterId, type, status, page, limit } = req.query;
    const result = await examinationService.getAllExaminations({
      academicYearId: academicYearId ? parseInt(academicYearId, 10) : null,
      semesterId: semesterId ? parseInt(semesterId, 10) : null,
      type,
      status,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Examination series retrieved successfully.',
      data: result.examinations,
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

async function getExamination(req, res, next) {
  try {
    const exam = await examinationService.getExaminationById(req.params.id);
    res.json({
      success: true,
      statusCode: 200,
      data: exam,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function createExamination(req, res, next) {
  try {
    const exam = await examinationService.createExamination(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Examination series created successfully.',
      data: exam,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateExamination(req, res, next) {
  try {
    const exam = await examinationService.updateExamination(req.params.id, req.body, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Examination series updated successfully.',
      data: exam,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function transitionStatus(req, res, next) {
  try {
    const exam = await examinationService.transitionStatus(req.params.id, req.body.status, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: `Examination status transitioned to [${req.body.status}].`,
      data: exam,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function deleteExamination(req, res, next) {
  try {
    const result = await examinationService.deleteExamination(req.params.id, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: result.message,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

// -----------------------------------------------------------------------------
// EXAMINATION SCHEDULES (PAPERS)
// -----------------------------------------------------------------------------

async function addSchedule(req, res, next) {
  try {
    const schedule = await examinationService.addSchedule(req.params.id, req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Subject examination paper scheduled successfully.',
      data: schedule,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateSchedule(req, res, next) {
  try {
    const schedule = await examinationService.updateSchedule(req.params.scheduleId, req.body, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Examination schedule updated successfully.',
      data: schedule,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function deleteSchedule(req, res, next) {
  try {
    const result = await examinationService.deleteSchedule(req.params.scheduleId, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: result.message,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

// -----------------------------------------------------------------------------
// MARKS ENTRY & SCORECARD
// -----------------------------------------------------------------------------

async function submitMarks(req, res, next) {
  try {
    const result = await examinationService.submitMarks(req.params.scheduleId, req.body, req.user.id, req.ip);
    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Student marks and computed grades submitted successfully.',
      data: result,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getScheduleMarks(req, res, next) {
  try {
    const result = await examinationService.getScheduleMarks(req.params.scheduleId);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Examination marks and class performance metrics retrieved.',
      data: result,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getStudentScorecard(req, res, next) {
  try {
    const { studentId, examinationId } = req.params;
    const requesterRole = req.user.roleCode || req.user.roleName || 'STUDENT';
    const scorecard = await examinationService.getStudentScorecard(
      parseInt(studentId, 10),
      parseInt(examinationId, 10),
      requesterRole
    );

    res.json({
      success: true,
      statusCode: 200,
      message: 'Student examination scorecard retrieved.',
      data: scorecard,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getStudentCumulativePerformance(req, res, next) {
  try {
    const { studentId } = req.params;
    const result = await examinationService.getStudentCumulativePerformance(parseInt(studentId, 10));
    res.json({
      success: true,
      statusCode: 200,
      message: 'Student cumulative GPA performance retrieved.',
      data: result,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

module.exports = {
  listExaminations,
  getExamination,
  createExamination,
  updateExamination,
  transitionStatus,
  deleteExamination,
  addSchedule,
  updateSchedule,
  deleteSchedule,
  submitMarks,
  getScheduleMarks,
  getStudentScorecard,
  getStudentCumulativePerformance
};
