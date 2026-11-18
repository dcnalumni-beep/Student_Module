/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Faculty Employee & Workload Controller
 */

const facultyService = require('../services/facultyService');

async function listFaculty(req, res, next) {
  try {
    const { departmentId, status, employmentType, search, page, limit } = req.query;
    const result = await facultyService.getAllFaculty({
      departmentId: departmentId ? parseInt(departmentId, 10) : null,
      status,
      employmentType,
      search,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Faculty directory retrieved successfully.',
      data: result.faculty,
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

async function getFaculty(req, res, next) {
  try {
    const member = await facultyService.getFacultyById(req.params.id);
    res.json({ success: true, statusCode: 200, data: member, meta: { requestId: req.id } });
  } catch (err) { next(err); }
}

async function createFaculty(req, res, next) {
  try {
    const member = await facultyService.onboardFaculty(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Faculty member onboarded and user account provisioned.',
      data: member,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateFaculty(req, res, next) {
  try {
    const member = await facultyService.updateFacultyProfile(req.params.id, req.body, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Faculty profile updated successfully.',
      data: member,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateFacultyStatus(req, res, next) {
  try {
    const member = await facultyService.updateFacultyStatus(req.params.id, req.body.status, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: `Faculty employment status updated to [${req.body.status}].`,
      data: member,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function allocateDepartment(req, res, next) {
  try {
    const allocations = await facultyService.allocateDepartment(req.params.id, req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Department allocated to faculty member successfully.',
      data: allocations,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getFacultyDepartments(req, res, next) {
  try {
    const allocations = await facultyService.getFacultyDepartments(req.params.id);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Faculty department affiliations retrieved.',
      data: allocations,
      meta: { count: allocations.length, requestId: req.id }
    });
  } catch (err) { next(err); }
}

module.exports = {
  listFaculty,
  getFaculty,
  createFaculty,
  updateFaculty,
  updateFacultyStatus,
  allocateDepartment,
  getFacultyDepartments
};

