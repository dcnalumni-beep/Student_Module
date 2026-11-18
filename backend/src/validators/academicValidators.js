/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Academic Hierarchy Zod Validation Schemas
 */

const { z } = require('zod');

const createDepartmentSchema = z.object({
  code: z.string().trim().min(2).max(20).regex(/^[A-Z0-9_-]+$/, 'Department code must be alphanumeric uppercase.'),
  name: z.string().trim().min(3).max(150),
  hodUserId: z.number().int().positive().nullable().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE')
});

const updateDepartmentSchema = z.object({
  name: z.string().trim().min(3).max(150).optional(),
  hodUserId: z.number().int().positive().nullable().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional()
});

const createCourseSchema = z.object({
  departmentId: z.number().int().positive('Valid department ID required.'),
  code: z.string().trim().min(2).max(20).regex(/^[A-Z0-9_-]+$/, 'Course code must be alphanumeric uppercase.'),
  name: z.string().trim().min(3).max(150),
  durationYears: z.number().int().min(1).max(6),
  totalSemesters: z.number().int().min(1).max(12),
  degreeLevel: z.enum(['UNDERGRADUATE', 'POSTGRADUATE', 'DIPLOMA'])
});

const updateCourseSchema = z.object({
  name: z.string().trim().min(3).max(150).optional(),
  durationYears: z.number().int().min(1).max(6).optional(),
  totalSemesters: z.number().int().min(1).max(12).optional(),
  degreeLevel: z.enum(['UNDERGRADUATE', 'POSTGRADUATE', 'DIPLOMA']).optional()
});

const createAcademicYearSchema = z.object({
  code: z.string().trim().min(4).max(20).regex(/^[0-9]{4}-[0-9]{4}$/, 'Format must be YYYY-YYYY (e.g. 2026-2027).'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be YYYY-MM-DD.'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be YYYY-MM-DD.'),
  isCurrent: z.boolean().default(false)
}).refine((data) => new Date(data.startDate) < new Date(data.endDate), {
  message: 'Academic year start date must precede end date.',
  path: ['endDate']
});

const createSemesterSchema = z.object({
  academicYearId: z.number().int().positive('Academic year ID required.'),
  courseId: z.number().int().positive('Course ID required.'),
  semesterNumber: z.number().int().min(1).max(12),
  type: z.enum(['ODD', 'EVEN']),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be YYYY-MM-DD.'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be YYYY-MM-DD.'),
  status: z.enum(['UPCOMING', 'ACTIVE', 'COMPLETED']).default('UPCOMING')
}).refine((data) => new Date(data.startDate) < new Date(data.endDate), {
  message: 'Semester start date must precede end date.',
  path: ['endDate']
});

const updateSemesterStatusSchema = z.object({
  status: z.enum(['UPCOMING', 'ACTIVE', 'COMPLETED'])
});

const createBatchSchema = z.object({
  courseId: z.number().int().positive('Course ID required.'),
  name: z.string().trim().min(3).max(50),
  admissionYear: z.number().int().min(2000).max(2100),
  graduationYear: z.number().int().min(2000).max(2100),
  currentSemesterId: z.number().int().positive().nullable().optional()
}).refine((data) => data.admissionYear < data.graduationYear, {
  message: 'Graduation year must be greater than admission year.',
  path: ['graduationYear']
});

const createSectionSchema = z.object({
  batchId: z.number().int().positive('Batch ID required.'),
  name: z.string().trim().min(1).max(20),
  capacity: z.number().int().min(1).max(200).default(60)
});

const updateSectionSchema = z.object({
  name: z.string().trim().min(1).max(20).optional(),
  capacity: z.number().int().min(1).max(200).optional()
});

module.exports = {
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
};

