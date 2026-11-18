/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Coursework & Assignment Zod Validation Schemas
 */

const { z } = require('zod');

const dateTimeRegex = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?/;

const createAssignmentSchema = z.object({
  subjectId: z.number().int().positive('Subject ID is required.'),
  facultyId: z.number().int().positive('Faculty ID is required.'),
  sectionId: z.number().int().positive('Section ID is required.'),
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(200),
  description: z.string().trim().min(5, 'Description must be at least 5 characters.'),
  maxMarks: z.number().int().min(1, 'Max marks must be at least 1.').max(500),
  dueDate: z.string().regex(dateTimeRegex, 'Due date must be a valid date-time string (YYYY-MM-DD HH:MM).'),
  attachmentPath: z.string().trim().max(255).optional().nullable()
});

const updateAssignmentSchema = z.object({
  title: z.string().trim().min(3).max(200).optional(),
  description: z.string().trim().min(5).optional(),
  maxMarks: z.number().int().min(1).max(500).optional(),
  dueDate: z.string().regex(dateTimeRegex).optional(),
  attachmentPath: z.string().trim().max(255).optional().nullable()
});

const createSubmissionSchema = z.object({
  studentId: z.coerce.number().int().positive().optional(),
  filePath: z.string().trim().min(1, 'File path / storage URL is required.').max(255),
  fileName: z.string().trim().min(1, 'File name is required.').max(150)
});

const gradeSubmissionSchema = z.object({
  marksAwarded: z.number().min(0, 'Marks awarded cannot be negative.').max(500),
  feedback: z.string().trim().max(2000).optional().nullable()
});

module.exports = {
  createAssignmentSchema,
  updateAssignmentSchema,
  createSubmissionSchema,
  gradeSubmissionSchema
};
