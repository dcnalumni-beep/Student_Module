/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Attendance Recording & Slot Reservation Zod Validation Schemas
 */

const { z } = require('zod');

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const studentRecordSchema = z.object({
  studentId: z.number().int().positive('Valid student ID required.'),
  status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED']),
  remarks: z.string().trim().max(150).optional().nullable()
});

const submitAttendanceSessionSchema = z.object({
  sectionId: z.number().int().positive('Section ID is required.'),
  semesterId: z.number().int().positive('Semester ID is required.'),
  academicYearId: z.number().int().positive('Academic Year ID is required.'),
  sessionDate: z.string().regex(dateRegex, 'Session date must be YYYY-MM-DD.'),
  slotNumber: z.number().int().min(1).max(12).default(1),
  sessionType: z.enum(['SUBJECT_PERIOD', 'DAILY_HOMEROOM']).default('SUBJECT_PERIOD'),
  reservationScope: z.enum(['WHOLE_SECTION', 'SUBGROUP_PARTITIONED']).default('WHOLE_SECTION'),
  subGroup: z.string().trim().min(1).max(20).default('ALL'),
  facultySubjectAllocationId: z.number().int().positive().optional().nullable(),
  subjectId: z.number().int().positive().optional().nullable(),
  facultyId: z.number().int().positive('Faculty ID is required.'),
  timetableSlotId: z.number().int().positive().optional().nullable(),
  topicCovered: z.string().trim().max(255).optional().nullable(),
  records: z.array(studentRecordSchema).min(1, 'At least one student record is required.')
});

const updateAttendanceRecordSchema = z.object({
  status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED']),
  remarks: z.string().trim().max(150).optional().nullable()
});

const reserveSlotSchema = z.object({
  sectionId: z.number().int().positive('Section ID is required.'),
  semesterId: z.number().int().positive('Semester ID is required.'),
  sessionDate: z.string().regex(dateRegex, 'Session date must be YYYY-MM-DD.'),
  slotNumber: z.number().int().min(1).max(12).default(1),
  sessionType: z.enum(['SUBJECT_PERIOD', 'DAILY_HOMEROOM']).default('SUBJECT_PERIOD'),
  reservationScope: z.enum(['WHOLE_SECTION', 'SUBGROUP_PARTITIONED']).default('WHOLE_SECTION')
});

module.exports = {
  submitAttendanceSessionSchema,
  updateAttendanceRecordSchema,
  reserveSlotSchema
};

