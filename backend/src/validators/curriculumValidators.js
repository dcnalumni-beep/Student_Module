/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Curriculum & Teaching Allocation Zod Validation Schemas
 */

const { z } = require('zod');

const createSubjectSchema = z.object({
  departmentId: z.number().int().positive('Valid department ID required.'),
  courseId: z.number().int().positive('Valid course ID required.'),
  code: z.string().trim().min(2).max(30).regex(/^[A-Za-z0-9_-]+$/, 'Subject code must be alphanumeric with optional hyphens or underscores.'),
  name: z.string().trim().min(3, 'Subject name must be at least 3 characters.').max(150),
  semesterNumber: z.number().int().min(1, 'Semester number must be between 1 and 12.').max(12),
  credits: z.number().positive('Credits must be greater than zero.').max(30),
  type: z.enum(['THEORY', 'LABORATORY', 'ELECTIVE', 'PROJECT']),
  maxInternalMarks: z.number().int().min(0).max(500).default(40),
  maxExternalMarks: z.number().int().min(0).max(500).default(60),
  syllabusSummary: z.string().trim().max(5000).optional().nullable()
});

const updateSubjectSchema = z.object({
  name: z.string().trim().min(3).max(150).optional(),
  semesterNumber: z.number().int().min(1).max(12).optional(),
  credits: z.number().positive().max(30).optional(),
  type: z.enum(['THEORY', 'LABORATORY', 'ELECTIVE', 'PROJECT']).optional(),
  maxInternalMarks: z.number().int().min(0).max(500).optional(),
  maxExternalMarks: z.number().int().min(0).max(500).optional(),
  syllabusSummary: z.string().trim().max(5000).optional().nullable()
});

const allocateTeachingSchema = z.object({
  facultyId: z.number().int().positive('Valid faculty ID required.'),
  subjectId: z.number().int().positive('Valid subject ID required.'),
  semesterId: z.number().int().positive('Valid semester ID required.'),
  sectionId: z.number().int().positive('Valid section ID required.'),
  isCoordinator: z.boolean().default(false)
});

const updateAllocationSchema = z.object({
  isCoordinator: z.boolean()
});

module.exports = {
  createSubjectSchema,
  updateSubjectSchema,
  allocateTeachingSchema,
  updateAllocationSchema
};

