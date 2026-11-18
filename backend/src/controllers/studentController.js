/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Student Demographic Controller
 */

const studentService = require('../services/studentService');

async function listStudents(req, res, next) {
  try {
    const { departmentId, courseId, batchId, status, search, page, limit } = req.query;
    const result = await studentService.getAllStudents({
      departmentId: departmentId ? parseInt(departmentId, 10) : null,
      courseId: courseId ? parseInt(courseId, 10) : null,
      batchId: batchId ? parseInt(batchId, 10) : null,
      status,
      search,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Student profiles retrieved successfully.',
      data: result.students,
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

async function getStudent(req, res, next) {
  try {
    const student = await studentService.getStudentById(req.params.id);
    res.json({ success: true, statusCode: 200, data: student, meta: { requestId: req.id } });
  } catch (err) { next(err); }
}

async function createStudent(req, res, next) {
  try {
    const student = await studentService.registerStudentAdmission(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Student admission registered successfully.',
      data: student,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateStudent(req, res, next) {
  try {
    const student = await studentService.updateStudentProfile(req.params.id, req.body, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Student profile updated successfully.',
      data: student,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateStudentStatus(req, res, next) {
  try {
    const student = await studentService.updateAdmissionStatus(req.params.id, req.body.status, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: `Student admission status updated to [${req.body.status}].`,
      data: student,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function enrollStudentTerm(req, res, next) {
  try {
    const currentEnrollment = await studentService.enrollInTerm(req.params.id, req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Student enrolled in semester term successfully.',
      data: currentEnrollment,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getStudentEnrollments(req, res, next) {
  try {
    const history = await studentService.getStudentEnrollments(req.params.id);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Student term enrollment history retrieved.',
      data: history,
      meta: { count: history.length, requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function addStudentParent(req, res, next) {
  try {
    const parents = await studentService.addParentAndLink(req.params.id, req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Parent profile linked to student successfully.',
      data: parents,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getStudentParents(req, res, next) {
  try {
    const parents = await studentService.getStudentParents(req.params.id);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Student parent relationships retrieved.',
      data: parents,
      meta: { count: parents.length, requestId: req.id }
    });
  } catch (err) { next(err); }
}

module.exports = {
  listStudents,
  getStudent,
  createStudent,
  updateStudent,
  updateStudentStatus,
  enrollStudentTerm,
  getStudentEnrollments,
  addStudentParent,
  getStudentParents
};

