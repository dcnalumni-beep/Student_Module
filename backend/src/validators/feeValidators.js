/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Fee Subsystem Validation Schemas (Zod)
 */

const { z } = require('zod');

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const feePeriodTypes = ['ANNUAL', 'SEMESTER_WISE', 'ONE_TIME'];
const quotaCategories = ['GENERAL', 'MANAGEMENT', 'SCHOLARSHIP', 'GOVERNMENT'];
const paymentModes = ['CASH', 'CHEQUE', 'DEMAND_DRAFT', 'ONLINE_TRANSFER', 'UPI', 'CARD'];

const createFeeStructureSchema = z.object({
  courseId: z.coerce.number().int().positive('Course ID must be a positive integer.'),
  academicYearId: z.coerce.number().int().positive('Academic Year ID must be a positive integer.'),
  semesterId: z.coerce.number().int().positive().optional().nullable(),
  feePeriodType: z.enum(feePeriodTypes, {
    errorMap: () => ({ message: `Fee period type must be one of: ${feePeriodTypes.join(', ')}.` })
  }),
  quotaCategory: z.enum(quotaCategories, {
    errorMap: () => ({ message: `Quota category must be one of: ${quotaCategories.join(', ')}.` })
  }).default('GENERAL'),
  tuitionFee: z.coerce.number().min(0, 'Tuition fee cannot be negative.').default(0),
  laboratoryFee: z.coerce.number().min(0, 'Laboratory fee cannot be negative.').default(0),
  libraryFee: z.coerce.number().min(0, 'Library fee cannot be negative.').default(0),
  developmentFee: z.coerce.number().min(0, 'Development fee cannot be negative.').default(0),
  examinationFee: z.coerce.number().min(0, 'Examination fee cannot be negative.').default(0),
  otherCharges: z.coerce.number().min(0, 'Other charges cannot be negative.').default(0)
});

const updateFeeStructureSchema = z.object({
  tuitionFee: z.coerce.number().min(0).optional(),
  laboratoryFee: z.coerce.number().min(0).optional(),
  libraryFee: z.coerce.number().min(0).optional(),
  developmentFee: z.coerce.number().min(0).optional(),
  examinationFee: z.coerce.number().min(0).optional(),
  otherCharges: z.coerce.number().min(0).optional()
});

const allocateFeeDueSchema = z.object({
  studentId: z.coerce.number().int().positive('Student ID must be a positive integer.'),
  feeStructureId: z.coerce.number().int().positive('Fee Structure ID must be a positive integer.'),
  academicYearId: z.coerce.number().int().positive('Academic Year ID must be a positive integer.'),
  semesterId: z.coerce.number().int().positive().optional().nullable(),
  concessionAmount: z.coerce.number().min(0, 'Concession cannot be negative.').default(0),
  concessionReason: z.string().trim().max(255).optional().nullable(),
  dueDate: z.string().regex(dateRegex, 'Due date must be in YYYY-MM-DD format.')
});

const applyConcessionSchema = z.object({
  concessionAmount: z.coerce.number().min(0, 'Concession amount cannot be negative.'),
  concessionReason: z.string().trim().min(3, 'Concession reason must be at least 3 characters.').max(255)
});

const collectPaymentSchema = z.object({
  studentFeeDueId: z.coerce.number().int().positive('Student Fee Due ID must be a positive integer.'),
  amount: z.coerce.number().gt(0, 'Payment amount must be greater than zero.'),
  paymentMode: z.enum(paymentModes, {
    errorMap: () => ({ message: `Payment mode must be one of: ${paymentModes.join(', ')}.` })
  }),
  transactionReference: z.string().trim().max(100).optional().nullable(),
  idempotencyKey: z.string().trim().max(128).optional().nullable(),
  remarks: z.string().trim().max(255).optional().nullable()
});

const processRefundSchema = z.object({
  amount: z.coerce.number().gt(0, 'Refund amount must be greater than zero.'),
  reason: z.string().trim().min(3, 'Refund reason must be at least 3 characters.').max(255),
  paymentMode: z.enum(paymentModes).default('ONLINE_TRANSFER')
});

const processReversalSchema = z.object({
  reason: z.string().trim().min(3, 'Reversal reason must be at least 3 characters.').max(255),
  dishonorReference: z.string().trim().max(100).optional().nullable()
});

module.exports = {
  createFeeStructureSchema,
  updateFeeStructureSchema,
  allocateFeeDueSchema,
  applyConcessionSchema,
  collectPaymentSchema,
  processRefundSchema,
  processReversalSchema
};

