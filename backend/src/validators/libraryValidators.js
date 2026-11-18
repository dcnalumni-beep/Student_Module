/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Library & Digital Document Vault Validation Schemas (Zod)
 */

const { z } = require('zod');

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const documentTypes = [
  '10TH_MARKSHEET',
  '12TH_MARKSHEET',
  'TRANSFER_CERTIFICATE',
  'AADHAAR_ID',
  'COMMUNITY_CERTIFICATE',
  'PHOTO'
];

const createBookSchema = z.object({
  isbn: z.string().trim().min(10, 'ISBN must be at least 10 characters.').max(20),
  title: z.string().trim().min(2, 'Title must be at least 2 characters.').max(200),
  author: z.string().trim().min(2, 'Author must be at least 2 characters.').max(150),
  publisher: z.string().trim().max(150).optional().nullable(),
  edition: z.string().trim().max(20).optional().nullable(),
  departmentId: z.coerce.number().int().positive().optional().nullable(),
  rackLocation: z.string().trim().max(50).optional().nullable(),
  totalCopies: z.coerce.number().int().min(1, 'Total copies must be at least 1.').max(1000),
  availableCopies: z.coerce.number().int().min(0).max(1000).optional()
});

const updateBookSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  author: z.string().trim().min(2).max(150).optional(),
  publisher: z.string().trim().max(150).optional().nullable(),
  edition: z.string().trim().max(20).optional().nullable(),
  departmentId: z.coerce.number().int().positive().optional().nullable(),
  rackLocation: z.string().trim().max(50).optional().nullable(),
  totalCopies: z.coerce.number().int().min(1).max(1000).optional(),
  availableCopies: z.coerce.number().int().min(0).max(1000).optional()
});

const issueLoanSchema = z.object({
  bookId: z.coerce.number().int().positive('Book ID must be a positive integer.'),
  userId: z.coerce.number().int().positive('User ID must be a positive integer.'),
  dueDate: z.string().regex(dateRegex, 'Due date must be in YYYY-MM-DD format.').optional(),
  loanDays: z.coerce.number().int().min(1).max(90).default(14)
});

const returnLoanSchema = z.object({
  returnedDate: z.string().regex(dateRegex, 'Returned date must be in YYYY-MM-DD format.').optional(),
  fineWaived: z.boolean().default(false)
});

const uploadDocumentSchema = z.object({
  studentId: z.coerce.number().int().positive('Student ID must be a positive integer.'),
  documentType: z.enum(documentTypes, {
    errorMap: () => ({ message: `Document type must be one of: ${documentTypes.join(', ')}.` })
  }),
  filePath: z.string().trim().min(1, 'File path / storage reference is required.').max(255),
  fileName: z.string().trim().min(1, 'File name is required.').max(150),
  mimeType: z.string().trim().max(50).default('application/pdf')
});

const verifyDocumentSchema = z.object({
  verificationStatus: z.enum(['VERIFIED', 'REJECTED'], {
    errorMap: () => ({ message: 'Verification status must be either VERIFIED or REJECTED.' })
  }),
  remarks: z.string().trim().max(255).optional().nullable()
});

module.exports = {
  createBookSchema,
  updateBookSchema,
  issueLoanSchema,
  returnLoanSchema,
  uploadDocumentSchema,
  verifyDocumentSchema
};

