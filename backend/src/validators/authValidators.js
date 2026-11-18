/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Authentication Zod Validation Schemas
 */

const { z } = require('zod');

const loginSchema = z.object({
  email: z.string().trim().email('Valid institutional email address required.'),
  password: z.string().min(1, 'Password is required.')
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().trim().min(1, 'Refresh token is required.').optional()
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string()
    .min(8, 'New password must be at least 8 characters long.')
    .max(100, 'Password cannot exceed 100 characters.')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter.')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter.')
    .regex(/[0-9]/, 'Password must contain at least one number.')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character.'),
  confirmPassword: z.string().min(1, 'Password confirmation is required.')
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'New password and confirmation password do not match.',
  path: ['confirmPassword']
});

const bootstrapSetupSchema = z.object({
  email: z.string().trim().email('Valid administrator email address required.'),
  bootstrapKey: z.string().min(1, 'Initial bootstrap setup key is required.'),
  newPassword: z.string()
    .min(8, 'New administrator password must be at least 8 characters long.')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter.')
    .regex(/[a-z]/, 'Must contain at least one lowercase letter.')
    .regex(/[0-9]/, 'Must contain at least one number.')
    .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character.'),
  confirmPassword: z.string().min(1, 'Password confirmation is required.')
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match.',
  path: ['confirmPassword']
});

module.exports = {
  loginSchema,
  refreshTokenSchema,
  changePasswordSchema,
  bootstrapSetupSchema
};

