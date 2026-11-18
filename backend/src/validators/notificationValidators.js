/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Notification & Audit Trail Validation Schemas (Zod)
 */

const { z } = require('zod');

const notificationTypes = [
  'ACADEMIC_ALERT',
  'EXAM_NOTICE',
  'ATTENDANCE_SHORTAGE',
  'FEE_REMINDER',
  'GENERAL_ANNOUNCEMENT'
];

const priorityLevels = ['LOW', 'NORMAL', 'URGENT'];
const broadcastScopes = ['GLOBAL', 'ROLE', 'DEPARTMENT', 'SECTION', 'USERS'];

const broadcastNotificationSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(200),
  message: z.string().trim().min(5, 'Message must be at least 5 characters.').max(5000),
  type: z.enum(notificationTypes, {
    errorMap: () => ({ message: `Notification type must be one of: ${notificationTypes.join(', ')}.` })
  }),
  priority: z.enum(priorityLevels, {
    errorMap: () => ({ message: `Priority must be one of: ${priorityLevels.join(', ')}.` })
  }).default('NORMAL'),
  scope: z.enum(broadcastScopes, {
    errorMap: () => ({ message: `Broadcast scope must be one of: ${broadcastScopes.join(', ')}.` })
  }),
  targetRoleCode: z.string().trim().optional(),
  targetDepartmentId: z.coerce.number().int().positive().optional(),
  targetSectionId: z.coerce.number().int().positive().optional(),
  userIds: z.array(z.coerce.number().int().positive()).optional()
}).superRefine((data, ctx) => {
  if (data.scope === 'ROLE' && !data.targetRoleCode) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'targetRoleCode is required when scope is ROLE.',
      path: ['targetRoleCode']
    });
  }
  if (data.scope === 'DEPARTMENT' && !data.targetDepartmentId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'targetDepartmentId is required when scope is DEPARTMENT.',
      path: ['targetDepartmentId']
    });
  }
  if (data.scope === 'SECTION' && !data.targetSectionId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'targetSectionId is required when scope is SECTION.',
      path: ['targetSectionId']
    });
  }
  if (data.scope === 'USERS' && (!data.userIds || data.userIds.length === 0)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'userIds array with at least one recipient is required when scope is USERS.',
      path: ['userIds']
    });
  }
});

module.exports = {
  broadcastNotificationSchema
};

