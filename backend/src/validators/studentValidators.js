/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Student & Parent Demographic Zod Validation Schemas
 */

const { z } = require('zod');

const createStudentSchema = z.object({
  departmentId: z.number().int().positive('Valid department ID required.'),
  courseId: z.number().int().positive('Valid course ID required.'),
  batchId: z.number().int().positive('Valid cohort batch ID required.'),
  registrationNumber: z.string().trim().min(5).max(50).regex(/^[A-Z0-9_-]+$/, 'Registration number / USN must be alphanumeric uppercase.'),
  firstName: z.string().trim().min(1, 'First name is required.').max(100),
  lastName: z.string().trim().min(1, 'Last name is required.').max(100),
  email: z.string().trim().email('Valid institutional email address required.'),
  admissionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Admission date must be YYYY-MM-DD.'),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date of birth must be YYYY-MM-DD.'),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  bloodGroup: z.string().trim().max(5).optional().nullable(),
  primaryContactPhone: z.string().trim().min(10).max(20),
  personalEmail: z.string().trim().email().optional().nullable(),
  currentAddress: z.string().trim().min(5, 'Current residential address is required.'),
  permanentAddress: z.string().trim().min(5, 'Permanent residential address is required.'),
  admissionStatus: z.enum(['ENROLLED', 'PROMOTED', 'DETAINED', 'DISCONTINUED', 'ALUMNI', 'SUSPENDED']).default('ENROLLED'),
  
  // Optional initial term enrollment
  initialEnrollment: z.object({
    academicYearId: z.number().int().positive(),
    semesterId: z.number().int().positive(),
    sectionId: z.number().int().positive(),
    rollNumber: z.string().trim().min(1).max(30)
  }).optional()
});

const updateStudentSchema = z.object({
  bloodGroup: z.string().trim().max(5).optional().nullable(),
  primaryContactPhone: z.string().trim().min(10).max(20).optional(),
  personalEmail: z.string().trim().email().optional().nullable(),
  currentAddress: z.string().trim().min(5).optional(),
  permanentAddress: z.string().trim().min(5).optional(),
  admissionStatus: z.enum(['ENROLLED', 'PROMOTED', 'DETAINED', 'DISCONTINUED', 'ALUMNI', 'SUSPENDED']).optional()
});

const updateStudentStatusSchema = z.object({
  status: z.enum(['ENROLLED', 'PROMOTED', 'DETAINED', 'DISCONTINUED', 'ALUMNI', 'SUSPENDED'])
});

const enrollTermSchema = z.object({
  academicYearId: z.number().int().positive('Academic year ID required.'),
  semesterId: z.number().int().positive('Semester ID required.'),
  sectionId: z.number().int().positive('Section ID required.'),
  rollNumber: z.string().trim().min(1).max(30, 'Roll number is required.'),
  attemptNumber: z.number().int().min(1).max(10).default(1),
  enrollmentStatus: z.enum(['ENROLLED', 'PROMOTED', 'DETAINED', 'COMPLETED', 'DROPPED', 'ON_LEAVE']).default('ENROLLED'),
  remarks: z.string().trim().max(255).optional().nullable()
});

const linkParentSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  phoneNumber: z.string().trim().min(10).max(20),
  email: z.string().trim().email().optional().nullable(),
  occupation: z.string().trim().max(100).optional().nullable(),
  annualIncome: z.number().positive().optional().nullable(),
  residentialAddress: z.string().trim().min(5),
  relationshipType: z.enum(['FATHER', 'MOTHER', 'LEGAL_GUARDIAN', 'FOSTER_PARENT', 'OTHER']),
  isPrimaryContact: z.boolean().default(false),
  canAccessPortal: z.boolean().default(true),
  emergencyPriority: z.number().int().min(1).max(5).default(1)
});

const extractStudentRecordSchema = z.object({
  imageDataUrl: z.string().trim().min(50, 'Valid image data URL is required.').max(12_000_000, 'Image payload is too large.'),
  mimeType: z.enum(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']).default('image/png')
});

module.exports = {
  createStudentSchema,
  updateStudentSchema,
  updateStudentStatusSchema,
  enrollTermSchema,
  linkParentSchema,
  extractStudentRecordSchema
};

