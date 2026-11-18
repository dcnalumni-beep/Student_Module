/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Academic Hierarchy Controller
 */

const academicHierarchyService = require('../services/academicHierarchyService');

// -----------------------------------------------------------------------------
// DEPARTMENTS
// -----------------------------------------------------------------------------

async function listDepartments(req, res, next) {
  try {
    const { status, search } = req.query;
    const departments = await academicHierarchyService.getAllDepartments({ status, search });
    res.json({
      success: true,
      statusCode: 200,
      message: 'Departments retrieved successfully.',
      data: departments,
      meta: { count: departments.length, requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getDepartment(req, res, next) {
  try {
    const dept = await academicHierarchyService.getDepartmentById(req.params.id);
    res.json({ success: true, statusCode: 200, data: dept, meta: { requestId: req.id } });
  } catch (err) { next(err); }
}

async function createDepartment(req, res, next) {
  try {
    const dept = await academicHierarchyService.createDepartment(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Department created successfully.',
      data: dept,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateDepartment(req, res, next) {
  try {
    const dept = await academicHierarchyService.updateDepartment(req.params.id, req.body, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Department updated successfully.',
      data: dept,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function deleteDepartment(req, res, next) {
  try {
    const result = await academicHierarchyService.deleteDepartment(req.params.id, req.user.id, req.ip);
    res.json({ success: true, statusCode: 200, message: result.message, meta: { requestId: req.id } });
  } catch (err) { next(err); }
}

// -----------------------------------------------------------------------------
// COURSES
// -----------------------------------------------------------------------------

async function listCourses(req, res, next) {
  try {
    const { departmentId, degreeLevel, search } = req.query;
    const courses = await academicHierarchyService.getAllCourses({ departmentId, degreeLevel, search });
    res.json({
      success: true,
      statusCode: 200,
      message: 'Courses retrieved successfully.',
      data: courses,
      meta: { count: courses.length, requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function getCourse(req, res, next) {
  try {
    const course = await academicHierarchyService.getCourseById(req.params.id);
    res.json({ success: true, statusCode: 200, data: course, meta: { requestId: req.id } });
  } catch (err) { next(err); }
}

async function createCourse(req, res, next) {
  try {
    const course = await academicHierarchyService.createCourse(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Course created successfully.',
      data: course,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateCourse(req, res, next) {
  try {
    const course = await academicHierarchyService.updateCourse(req.params.id, req.body, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Course updated successfully.',
      data: course,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function deleteCourse(req, res, next) {
  try {
    const result = await academicHierarchyService.deleteCourse(req.params.id, req.user.id, req.ip);
    res.json({ success: true, statusCode: 200, message: result.message, meta: { requestId: req.id } });
  } catch (err) { next(err); }
}

// -----------------------------------------------------------------------------
// ACADEMIC YEARS
// -----------------------------------------------------------------------------

async function listAcademicYears(req, res, next) {
  try {
    const years = await academicHierarchyService.getAllAcademicYears();
    res.json({
      success: true,
      statusCode: 200,
      message: 'Academic calendar years retrieved successfully.',
      data: years,
      meta: { count: years.length, requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function createAcademicYear(req, res, next) {
  try {
    const year = await academicHierarchyService.createAcademicYear(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Academic calendar year created successfully.',
      data: year,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function setCurrentAcademicYear(req, res, next) {
  try {
    const year = await academicHierarchyService.setCurrentAcademicYear(req.params.id, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: `Academic year [${year.code}] set as the active institutional year.`,
      data: year,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

// -----------------------------------------------------------------------------
// SEMESTERS
// -----------------------------------------------------------------------------

async function listSemesters(req, res, next) {
  try {
    const { academicYearId, courseId, status } = req.query;
    const semesters = await academicHierarchyService.getSemesters({ academicYearId, courseId, status });
    res.json({
      success: true,
      statusCode: 200,
      message: 'Semesters retrieved successfully.',
      data: semesters,
      meta: { count: semesters.length, requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function createSemester(req, res, next) {
  try {
    const semester = await academicHierarchyService.createSemester(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Semester term created successfully.',
      data: semester,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateSemesterStatus(req, res, next) {
  try {
    const semester = await academicHierarchyService.updateSemesterStatus(req.params.id, req.body.status, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: `Semester status transitioned to [${req.body.status}].`,
      data: semester,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

// -----------------------------------------------------------------------------
// BATCHES & SECTIONS
// -----------------------------------------------------------------------------

async function listBatches(req, res, next) {
  try {
    const { courseId } = req.query;
    const batches = await academicHierarchyService.getBatches({ courseId });
    res.json({
      success: true,
      statusCode: 200,
      message: 'Batches retrieved successfully.',
      data: batches,
      meta: { count: batches.length, requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function createBatch(req, res, next) {
  try {
    const batch = await academicHierarchyService.createBatch(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Student cohort/batch created successfully.',
      data: batch,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function listSections(req, res, next) {
  try {
    const { batchId } = req.query;
    const sections = await academicHierarchyService.getSections({ batchId });
    res.json({
      success: true,
      statusCode: 200,
      message: 'Sections retrieved successfully.',
      data: sections,
      meta: { count: sections.length, requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function createSection(req, res, next) {
  try {
    const section = await academicHierarchyService.createSection(req.body, req.user.id, req.ip);
    res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'Section created successfully.',
      data: section,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

async function updateSection(req, res, next) {
  try {
    const section = await academicHierarchyService.updateSection(req.params.id, req.body, req.user.id, req.ip);
    res.json({
      success: true,
      statusCode: 200,
      message: 'Section updated successfully.',
      data: section,
      meta: { requestId: req.id }
    });
  } catch (err) { next(err); }
}

module.exports = {
  listDepartments,
  getDepartment,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  listCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  listAcademicYears,
  createAcademicYear,
  setCurrentAcademicYear,
  listSemesters,
  createSemester,
  updateSemesterStatus,
  listBatches,
  createBatch,
  listSections,
  createSection,
  updateSection
};

