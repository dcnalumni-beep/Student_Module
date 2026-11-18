/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Academic Hierarchy Routes (Departments, Courses, Years, Terms, Batches, Sections)
 */

const express = require('express');
const academicHierarchyController = require('../controllers/academicHierarchyController');
const { requireAuth, requirePermission } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createDepartmentSchema,
  updateDepartmentSchema,
  createCourseSchema,
  updateCourseSchema,
  createAcademicYearSchema,
  createSemesterSchema,
  updateSemesterStatusSchema,
  createBatchSchema,
  createSectionSchema,
  updateSectionSchema
} = require('../validators/academicValidators');

const router = express.Router();

// Apply authentication guard to all academic hierarchy routes
router.use(requireAuth);

// -----------------------------------------------------------------------------
// 1. DEPARTMENT ROUTES
// -----------------------------------------------------------------------------
router.get('/departments', requirePermission('DEPT_READ'), academicHierarchyController.listDepartments);
router.get('/departments/:id', requirePermission('DEPT_READ'), academicHierarchyController.getDepartment);
router.post('/departments', requirePermission('DEPT_MANAGE'), validate(createDepartmentSchema), academicHierarchyController.createDepartment);
router.put('/departments/:id', requirePermission('DEPT_MANAGE'), validate(updateDepartmentSchema), academicHierarchyController.updateDepartment);
router.delete('/departments/:id', requirePermission('DEPT_MANAGE'), academicHierarchyController.deleteDepartment);

// -----------------------------------------------------------------------------
// 2. COURSE ROUTES
// -----------------------------------------------------------------------------
router.get('/courses', requirePermission('COURSE_READ'), academicHierarchyController.listCourses);
router.get('/courses/:id', requirePermission('COURSE_READ'), academicHierarchyController.getCourse);
router.post('/courses', requirePermission('COURSE_MANAGE'), validate(createCourseSchema), academicHierarchyController.createCourse);
router.put('/courses/:id', requirePermission('COURSE_MANAGE'), validate(updateCourseSchema), academicHierarchyController.updateCourse);
router.delete('/courses/:id', requirePermission('COURSE_MANAGE'), academicHierarchyController.deleteCourse);

// -----------------------------------------------------------------------------
// 3. ACADEMIC YEAR ROUTES
// -----------------------------------------------------------------------------
router.get('/academic-years', requirePermission('CALENDAR_READ'), academicHierarchyController.listAcademicYears);
router.post('/academic-years', requirePermission('CALENDAR_MANAGE'), validate(createAcademicYearSchema), academicHierarchyController.createAcademicYear);
router.patch('/academic-years/:id/set-current', requirePermission('CALENDAR_MANAGE'), academicHierarchyController.setCurrentAcademicYear);

// -----------------------------------------------------------------------------
// 4. SEMESTER TERM ROUTES
// -----------------------------------------------------------------------------
router.get('/semesters', requirePermission('CALENDAR_READ'), academicHierarchyController.listSemesters);
router.post('/semesters', requirePermission('CALENDAR_MANAGE'), validate(createSemesterSchema), academicHierarchyController.createSemester);
router.patch('/semesters/:id/status', requirePermission('CALENDAR_MANAGE'), validate(updateSemesterStatusSchema), academicHierarchyController.updateSemesterStatus);

// -----------------------------------------------------------------------------
// 5. BATCH & SECTION ROUTES
// -----------------------------------------------------------------------------
router.get('/batches', requirePermission('CALENDAR_READ'), academicHierarchyController.listBatches);
router.post('/batches', requirePermission('CALENDAR_MANAGE'), validate(createBatchSchema), academicHierarchyController.createBatch);

router.get('/sections', requirePermission('CALENDAR_READ'), academicHierarchyController.listSections);
router.post('/sections', requirePermission('CALENDAR_MANAGE'), validate(createSectionSchema), academicHierarchyController.createSection);
router.put('/sections/:id', requirePermission('CALENDAR_MANAGE'), validate(updateSectionSchema), academicHierarchyController.updateSection);

module.exports = router;

