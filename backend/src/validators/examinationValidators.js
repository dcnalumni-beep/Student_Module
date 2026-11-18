/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Examination, Schedule & Marks Zod Validation Schemas
 */

const { z } = require('zod');

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const timeRegex = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

const createExaminationSchema = z.object({
  academicYearId: z.number().int().positive('Academic Year ID is required.'),
  semesterId: z.number().int().positive('Semester ID is required.'),
  name: z.string().trim().min(3, 'Examination series name must be at least 3 characters.').max(150),
  type: z.enum(['INTERNAL_1', 'INTERNAL_2', 'SEMESTER_FINAL', 'LAB_PRACTICAL']),
  startDate: z.string().regex(dateRegex, 'Start date must be YYYY-MM-DD.'),
  endDate: z.string().regex(dateRegex, 'End date must be YYYY-MM-DD.'),
  status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'EVALUATION', 'PUBLISHED', 'ARCHIVED']).default('SCHEDULED')
}).refine(data => data.startDate <= data.endDate, {
  message: 'End date must be on or after start date.',
  path: ['endDate']
});

const updateExaminationSchema = z.object({
  name: z.string().trim().min(3).max(150).optional(),
  type: z.enum(['INTERNAL_1', 'INTERNAL_2', 'SEMESTER_FINAL', 'LAB_PRACTICAL']).optional(),
  startDate: z.string().regex(dateRegex, 'Start date must be YYYY-MM-DD.').optional(),
  endDate: z.string().regex(dateRegex, 'End date must be YYYY-MM-DD.').optional(),
  status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'EVALUATION', 'PUBLISHED', 'ARCHIVED']).optional()
});

const createScheduleSchema = z.object({
  subjectId: z.number().int().positive('Subject ID is required.'),
  examDate: z.string().regex(dateRegex, 'Exam date must be YYYY-MM-DD.'),
  startTime: z.string().regex(timeRegex, 'Start time must be HH:MM or HH:MM:SS.'),
  endTime: z.string().regex(timeRegex, 'End time must be HH:MM or HH:MM:SS.'),
  maxMarks: z.number().positive('Max marks must be greater than zero.').max(1000),
  passingMarks: z.number().positive('Passing marks must be greater than zero.').max(1000)
}).refine(data => data.passingMarks <= data.maxMarks, {
  message: 'Passing marks cannot exceed maximum marks.',
  path: ['passingMarks']
}).refine(data => data.startTime < data.endTime, {
  message: 'Start time must be earlier than end time.',
  path: ['endTime']
});

const updateScheduleSchema = z.object({
  examDate: z.string().regex(dateRegex).optional(),
  startTime: z.string().regex(timeRegex).optional(),
  endTime: z.string().regex(timeRegex).optional(),
  maxMarks: z.number().positive().max(1000).optional(),
  passingMarks: z.number().positive().max(1000).optional()
});

const markEntryItemSchema = z.object({
  studentId: z.number().int().positive('Student ID is required.'),
  marksObtained: z.number().min(0, 'Marks obtained cannot be negative.').max(1000).optional().nullable(),
  isAbsent: z.boolean().default(false),
  remarks: z.string().trim().max(200).optional().nullable()
});

const submitMarksSchema = z.object({
  evaluatorFacultyId: z.number().int().positive().optional().nullable(),
  entries: z.array(markEntryItemSchema).min(1, 'At least one student mark entry is required.')
});

const updateStatusSchema = z.object({
  status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'EVALUATION', 'PUBLISHED', 'ARCHIVED'])
});

module.exports = {
  createExaminationSchema,
  updateExaminationSchema,
  createScheduleSchema,
  updateScheduleSchema,
  submitMarksSchema,
  updateStatusSchema
};

