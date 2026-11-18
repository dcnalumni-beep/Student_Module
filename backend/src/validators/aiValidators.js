/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * AI Subsystem Validation Schemas (Zod)
 */

const { z } = require('zod');

const chatMessageSchema = z.object({
  studentId: z.coerce.number().int().positive().optional(),
  sessionId: z.coerce.number().int().positive().optional().nullable(),
  message: z.string().trim().min(2, 'Message must be at least 2 characters.').max(3000, 'Message cannot exceed 3000 characters.')
});

const generateStudyPlanSchema = z.object({
  studentId: z.coerce.number().int().positive().optional(),
  examinationId: z.coerce.number().int().positive('Examination ID must be a positive integer.'),
  dailyStudyHours: z.coerce.number().min(1, 'Daily study hours must be at least 1 hour.').max(12, 'Daily study hours cannot exceed 12 hours.'),
  weakTopics: z.array(z.string().trim().min(1)).optional().default([])
});

module.exports = {
  chatMessageSchema,
  generateStudyPlanSchema
};
