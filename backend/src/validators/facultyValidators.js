/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Faculty & Department Allocation Zod Validation Schemas
 */

const { z } = require('zod');

const createFacultySchema = z.object({
  employeeId: z.string().trim().min(3).max(50).regex(/^[A-Z0-9_-]+$/, 'Employee ID must be alphanumeric uppercase.'),
  firstName: z.string().trim().min(1, 'First name is required.').max(100),
  lastName: z.string().trim().min(1, 'Last name is required.').max(100),
  email: z.string().trim().email('Valid institutional email address required.'),
  phoneNumber: z.string().trim().min(10).max(20).optional().nullable(),
  designation: z.string().trim().min(2).max(100),
  qualification: z.string().trim().min(2).max(150),
  joiningDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Joining date must be YYYY-MM-DD.'),
  specialization: z.string().trim().max(200).optional().nullable(),
  employmentType: z.enum(['PERMANENT', 'CONTRACT', 'VISITING']).default('PERMANENT'),
  primaryDepartmentId: z.number().int().positive('Primary department ID required.')
});

const updateFacultySchema = z.object({
  designation: z.string().trim().min(2).max(100).optional(),
  qualification: z.string().trim().min(2).max(150).optional(),
  specialization: z.string().trim().max(200).optional().nullable(),
  employmentType: z.enum(['PERMANENT', 'CONTRACT', 'VISITING']).optional(),
  status: z.enum(['ACTIVE', 'ON_LEAVE', 'RELIEVED']).optional()
});

const updateFacultyStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'ON_LEAVE', 'RELIEVED'])
});

const allocateDepartmentSchema = z.object({
  departmentId: z.number().int().positive('Valid department ID required.'),
  isPrimary: z.boolean().default(false),
  assignedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Assigned date must be YYYY-MM-DD.').optional()
});

module.exports = {
  createFacultySchema,
  updateFacultySchema,
  updateFacultyStatusSchema,
  allocateDepartmentSchema
};

