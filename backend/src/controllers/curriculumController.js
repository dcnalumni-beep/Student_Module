/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Curriculum Subjects & Faculty Teaching Allocations Controller
 */

const curriculumService = require('../services/curriculumService');

// -----------------------------------------------------------------------------
// SUBJECTS ENDPOINTS
// -----------------------------------------------------------------------------

async function listSubjects(req, res, next) {
  try {
    const { departmentId, courseId, semesterNumber, type, search, page, limit } = req.query;
    const result = await curriculumService.getAllSubjects({
      departmentId: departmentId ? parseInt(departmentId, 10) : null,
      courseId: courseId ? parseInt(courseId, 10) : null,
      semesterNumber: semesterNumber ? parseInt(semesterNumber, 10) : null,
      type,
      search,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Curriculum subjects retrieved successfully.',
      data: result.subjects,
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

async function getSubject(req, res, next) {
  try {
    const subject = await curriculumService.getSubjectById(req.params.id);
    res.json({
      success: true,
      statusCode: 200,
      data: subject,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function createSubject(req, res, next) {
  try {
    const subject = await curriculumService.createSubject(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Curriculum subject created successfully.',
      data: subject,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateSubject(req, res, next) {
  try {
    const subject = await curriculumService.updateSubject(req.params.id, req.body, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Curriculum subject updated successfully.',
      data: subject,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function deleteSubject(req, res, next) {
  try {
    const result = await curriculumService.deleteSubject(req.params.id, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: result.message,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

// -----------------------------------------------------------------------------
// TEACHING ALLOCATION ENDPOINTS
// -----------------------------------------------------------------------------

async function listAllocations(req, res, next) {
  try {
    const { facultyId, subjectId, semesterId, sectionId, departmentId, courseId, page, limit } = req.query;
    const result = await curriculumService.getAllAllocations({
      facultyId: facultyId ? parseInt(facultyId, 10) : null,
      subjectId: subjectId ? parseInt(subjectId, 10) : null,
      semesterId: semesterId ? parseInt(semesterId, 10) : null,
      sectionId: sectionId ? parseInt(sectionId, 10) : null,
      departmentId: departmentId ? parseInt(departmentId, 10) : null,
      courseId: courseId ? parseInt(courseId, 10) : null,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20
    });

    res.json({
      success: true,
      statusCode: 200,
      message: 'Teaching allocations retrieved successfully.',
      data: result.allocations,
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

async function getAllocation(req, res, next) {
  try {
    const allocation = await curriculumService.getAllocationById(req.params.id);
    res.json({
      success: true,
      statusCode: 200,
      data: allocation,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function createAllocation(req, res, next) {
  try {
    const allocation = await curriculumService.allocateTeaching(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Faculty teaching assignment allocated successfully.',
      data: allocation,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateAllocation(req, res, next) {
  try {
    const allocation = await curriculumService.updateAllocation(req.params.id, req.body, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Teaching allocation updated successfully.',
      data: allocation,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function deleteAllocation(req, res, next) {
  try {
    const result = await curriculumService.removeAllocation(req.params.id, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: result.message,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getFacultyWorkload(req, res, next) {
  try {
    const { facultyId } = req.params;
    const { semesterId } = req.query;
    const workload = await curriculumService.getFacultyWorkload(
      facultyId,
      semesterId ? parseInt(semesterId, 10) : null
    );

    res.json({
      success: true,
      statusCode: 200,
      message: 'Faculty workload details retrieved successfully.',
      data: workload,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

module.exports = {
  listSubjects,
  getSubject,
  createSubject,
  updateSubject,
  deleteSubject,
  listAllocations,
  getAllocation,
  createAllocation,
  updateAllocation,
  deleteAllocation,
  getFacultyWorkload
};

