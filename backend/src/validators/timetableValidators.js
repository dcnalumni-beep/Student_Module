/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Timetable & Room Scheduling Zod Validation Schemas
 */

const { z } = require('zod');

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const createTimetableSchema = z.object({
  academicYearId: z.number().int().positive('Academic Year ID is required.'),
  semesterId: z.number().int().positive('Semester ID is required.'),
  sectionId: z.number().int().positive('Section ID is required.'),
  versionCode: z.string().trim().min(2).max(20).default('v1.0'),
  effectiveFrom: z.string().regex(dateRegex, 'Effective from must be YYYY-MM-DD.'),
  effectiveTo: z.string().regex(dateRegex, 'Effective to must be YYYY-MM-DD.').optional().nullable()
});

const updateTimetableSchema = z.object({
  versionCode: z.string().trim().min(2).max(20).optional(),
  effectiveFrom: z.string().regex(dateRegex, 'Effective from must be YYYY-MM-DD.').optional(),
  effectiveTo: z.string().regex(dateRegex, 'Effective to must be YYYY-MM-DD.').optional().nullable(),
  status: z.enum(['DRAFT', 'ACTIVE', 'SUPERSEDED', 'ARCHIVED']).optional()
});

const createSlotSchema = z.object({
  facultySubjectAllocationId: z.number().int().positive().optional().nullable(),
  subjectId: z.number().int().positive('Subject ID is required.'),
  facultyId: z.number().int().positive('Faculty ID is required.'),
  dayOfWeek: z.enum(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']),
  startTime: z.string().regex(timeRegex, 'Start time must be HH:MM or HH:MM:SS.'),
  endTime: z.string().regex(timeRegex, 'End time must be HH:MM or HH:MM:SS.'),
  roomNumber: z.string().trim().min(1, 'Room number is required.').max(50)
});

const updateSlotSchema = z.object({
  facultySubjectAllocationId: z.number().int().positive().optional().nullable(),
  subjectId: z.number().int().positive().optional(),
  facultyId: z.number().int().positive().optional(),
  dayOfWeek: z.enum(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']).optional(),
  startTime: z.string().regex(timeRegex, 'Start time must be HH:MM or HH:MM:SS.').optional(),
  endTime: z.string().regex(timeRegex, 'End time must be HH:MM or HH:MM:SS.').optional(),
  roomNumber: z.string().trim().min(1).max(50).optional()
});

module.exports = {
  createTimetableSchema,
  updateTimetableSchema,
  createSlotSchema,
  updateSlotSchema
};

