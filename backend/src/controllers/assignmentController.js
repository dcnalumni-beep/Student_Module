/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Coursework & Assignment Submissions Controller
 */

const assignmentService = require('../services/assignmentService');

// -----------------------------------------------------------------------------
// ASSIGNMENTS
// -----------------------------------------------------------------------------

async function listAssignments(req, res, next) {
  try {
    const { subjectId, facultyId, sectionId, page, limit } = req.query;
    const result = await assignmentService.getAllAssignments({
      subjectId: subjectId ? parseInt(subjectId, 10) : null,
      facultyId: facultyId ? parseInt(facultyId, 10) : null,
      sectionId: sectionId ? parseInt(sectionId, 10) : null,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Coursework assignments retrieved successfully.',
      data: result.assignments,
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

async function getAssignment(req, res, next) {
  try {
    const assignment = await assignmentService.getAssignmentById(req.params.id);
    res.json({
      success: true,
      statusCode: 200,
      data: assignment,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function createAssignment(req, res, next) {
  try {
    const assignment = await assignmentService.createAssignment(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Coursework assignment published successfully.',
      data: assignment,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateAssignment(req, res, next) {
  try {
    const assignment = await assignmentService.updateAssignment(req.params.id, req.body, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Coursework assignment updated successfully.',
      data: assignment,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function deleteAssignment(req, res, next) {
  try {
    const result = await assignmentService.deleteAssignment(req.params.id, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: result.message,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

// -----------------------------------------------------------------------------
// SUBMISSIONS & GRADING
// -----------------------------------------------------------------------------

async function submitCoursework(req, res, next) {
  try {
    const { id } = req.params;
    const studentId = req.body.studentId || req.user.studentId || req.user.id;
    const submission = await assignmentService.submitCoursework(
      parseInt(id, 10),
      parseInt(studentId, 10),
      req.body,
      req.user.id,
      req.ip
    );

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Coursework submitted successfully.',
      data: submission,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function gradeSubmission(req, res, next) {
  try {
    const submission = await assignmentService.gradeSubmission(
      req.params.submissionId,
      req.body,
      req.user.id,
      req.ip
    );

    res.json({
      success: true,
      statusCode: 200,
      message: 'Coursework submission evaluated and feedback recorded.',
      data: submission,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getAssignmentSubmissions(req, res, next) {
  try {
    const result = await assignmentService.getAssignmentSubmissions(req.params.id);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Assignment submissions and performance analytics retrieved.',
      data: result,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getStudentSubmissions(req, res, next) {
  try {
    const result = await assignmentService.getStudentSubmissions(parseInt(req.params.studentId, 10));
    res.json({
      success: true,
      statusCode: 200,
      message: 'Student coursework submissions retrieved.',
      data: result,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

module.exports = {
  listAssignments,
  getAssignment,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  submitCoursework,
  gradeSubmission,
  getAssignmentSubmissions,
  getStudentSubmissions
};

