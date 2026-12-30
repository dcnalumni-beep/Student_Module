/**
 * DCN DEPARTMENT MANAGEMENT SYSTEM
 * Zod Validation Schemas for DCN CRUD, Import, Timetable & Admin Endpoints
 */

const { z } = require('zod');

const educationBlockSchema = z.object({
  period: z.string().max(40).optional().default(''),
  school: z.string().max(200).optional().default(''),
  marks: z.string().max(40).optional().default(''),
  percent: z.string().max(40).optional().default(''),
  regNo: z.string().max(60).optional().default(''),
  remarks: z.string().max(200).optional().default(''),
});

const photoRefSchema = z.union([
  z.string().max(500),
  z.object({
    storageFile: z.string().max(255).optional(),
    apiUrl: z.string().max(500).optional(),
    mimeType: z.string().max(60).optional(),
  }).passthrough(),
]).optional().nullable();

const dcnStudentSchema = z.object({
  sourceSerialNo: z.union([z.number().int().positive(), z.string()]).optional().nullable(),
  rollNo: z.string().trim().min(1).max(80),
  studentName: z.string().trim().min(2).max(150),
  registerNumber: z.string().trim().min(1).max(80).optional().nullable(),
  studentPhotoRef: photoRefSchema,
  fatherPhotoRef: photoRefSchema,
  motherPhotoRef: photoRefSchema,
  entryCategory: z.string().max(80).optional().nullable(),
  formType: z.string().max(100).optional().nullable(),
  course: z.string().max(50).optional().nullable(),
  branch: z.string().max(100).optional().nullable(),
  periodOfStudy: z.string().max(50).optional().nullable(),
  dateOfBirth: z.string().max(80).optional().nullable(),
  gender: z.string().max(30).optional().nullable(),
  bloodGroup: z.string().max(20).optional().nullable(),
  religion: z.string().max(50).optional().nullable(),
  communityCaste: z.string().max(100).optional().nullable(),
  differentlyAbled: z.string().max(60).optional().nullable(),
  aadhaarNumber: z.string().max(500).optional().nullable(),
  emisId: z.string().max(40).optional().nullable(),
  umisId: z.string().max(40).optional().nullable(),
  bankAccountNumber: z.string().max(500).optional().nullable(),
  bankBranchIfsc: z.string().max(500).optional().nullable(),
  motherTongue: z.string().max(60).optional().nullable(),
  nationality: z.string().max(40).optional().nullable(),
  dayScholarHostel: z.string().max(40).optional().nullable(),
  emailId: z.string().max(150).optional().nullable(),
  studentMobile: z.string().max(60).optional().nullable(),
  fatherGuardianName: z.string().max(150).optional().nullable(),
  fatherMobile: z.string().max(60).optional().nullable(),
  motherName: z.string().max(150).optional().nullable(),
  motherMobile: z.string().max(60).optional().nullable(),
  otherMobilePhone: z.string().max(120).optional().nullable(),
  occupationAndIncome: z.string().max(255).optional().nullable(),
  residentialAddress: z.string().max(500).optional().nullable(),
  residentialPin: z.string().max(60).optional().nullable(),
  changeOfAddress: z.string().max(500).optional().nullable(),
  changePin: z.string().max(60).optional().nullable(),
  permanentAddress: z.string().max(500).optional().nullable(),
  permanentPin: z.string().max(60).optional().nullable(),
  sslc: educationBlockSchema.optional(),
  iti: educationBlockSchema.optional(),
  hsc: educationBlockSchema.optional(),
  specialAchievements: z.string().max(500).optional().nullable(),
  addressAtLeaving: z.string().max(500).optional().nullable(),
  sourceImageFiles: z.union([z.string().max(500), z.array(z.string())]).optional().nullable(),
  verificationStatus: z.enum(['Verified', 'Review Needed', 'VERIFIED', 'REVIEW_NEEDED']).optional().default('Verified'),
  verificationNotes: z.string().max(1000).optional().nullable(),
  classGroupId: z.union([z.number().int().positive(), z.string().trim().min(1)]),
  yearOfStudy: z.coerce.number().int().min(1).max(3),
  admissionType: z.enum(['REGULAR', 'LATERAL_ENTRY']).default('REGULAR'),
  academicBatch: z.string().trim().min(4).max(20),
  status: z.enum(['ACTIVE', 'PASSED_OUT', 'DISCONTINUED', 'ON_LEAVE', 'ARCHIVED']).optional().default('ACTIVE'),
  isDemoData: z.boolean().optional().default(false),
});

const fieldVerificationSchema = z.object({
  fieldName: z.string().trim().min(2).max(80),
  excelColumn: z.string().trim().min(2).max(100),
  confirmedValue: z.string().max(1000),
  notes: z.string().max(500).optional().default(''),
});

const softDeleteSchema = z.object({
  reason: z.string().trim().min(2).max(255).optional().default('Removed from active directory'),
});

const revealSensitiveSchema = z.object({
  fieldName: z.string().trim().min(2).max(80),
  reason: z.string().trim().min(3).max(255).optional(),
});

const importCommitSchema = z.object({
  batchCode: z.string().trim().min(3).max(60),
  sourceWorkbook: z.string().trim().min(1).max(255),
  targetClassGroupId: z.union([z.number().int().positive(), z.string().trim().min(1)]),
  targetYearOfStudy: z.coerce.number().int().min(1).max(3).default(3),
  records: z.array(z.record(z.any())).min(1).max(500),
  photoAuditEntries: z.array(z.record(z.any())).optional().default([]),
  humanPhotoSignOff: z.boolean().optional().default(false),
});

const classGroupSchema = z.object({
  code: z.string().trim().min(2).max(30),
  name: z.string().trim().min(2).max(100),
  yearOfStudy: z.coerce.number().int().min(1).max(3),
  sectionLabel: z.string().trim().min(1).max(20).optional().default('A'),
  academicBatch: z.string().trim().min(4).max(20),
  projectsEnabled: z.boolean().optional().default(false),
});

const facultySchema = z.object({
  userId: z.coerce.number().int().positive().optional().nullable(),
  employeeCode: z.string().trim().min(2).max(40),
  fullName: z.string().trim().min(2).max(150),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional().nullable(),
  designation: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(150).optional().nullable(),
  phone: z.string().max(30).optional().nullable(),
  qualification: z.string().max(150).optional().nullable(),
  experienceYears: z.coerce.number().min(0).max(60).optional().nullable(),
  specializations: z.array(z.string()).optional().default([]),
  responsibilities: z.array(z.string()).optional().default([]),
  certifications: z.array(z.string()).optional().default([]),
  publicationsSummary: z.string().max(2000).optional().nullable(),
  isActive: z.boolean().optional().default(true),
  isDemoData: z.boolean().optional().default(false),
});

const tutorAssignmentSchema = z.object({
  facultyId: z.union([z.number().int().positive(), z.string().trim().min(1)]),
  classGroupId: z.union([z.number().int().positive(), z.string().trim().min(1)]),
  assignmentRole: z.enum(['PRIMARY', 'CO_TUTOR']).default('PRIMARY'),
  effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reason: z.string().trim().max(255).optional().default('Updated tutor assignment'),
});

const classCommitteeSchema = z.object({
  classGroupId: z.union([z.number().int().positive(), z.string().trim().min(1)]),
  meetingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  semesterLabel: z.string().trim().max(30).optional().nullable(),
  participants: z.array(z.string()).default([]),
  studentReps: z.array(z.string()).optional().default([]),
  discussionPoints: z.string().trim().min(3),
  decisions: z.string().trim().optional().nullable(),
  actionOwner: z.string().trim().max(150).optional().nullable(),
  deadlineDate: z.string().optional().nullable(),
  followUpStatus: z.enum(['OPEN', 'IN_PROGRESS', 'CLOSED']).default('OPEN'),
});

const wardMeetingSchema = z.object({
  studentId: z.union([z.number().int().positive(), z.string().trim().min(1)]),
  classGroupId: z.union([z.number().int().positive(), z.string().trim().min(1)]),
  meetingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  guardianParticipated: z.boolean().default(false),
  guardianName: z.string().trim().max(150).optional().nullable(),
  meetingMode: z.enum(['IN_PERSON', 'PHONE', 'ONLINE']).default('IN_PERSON'),
  purpose: z.string().trim().min(2).max(200),
  confidentialDiscussion: z.string().trim().min(3),
  actionPlan: z.string().trim().optional().nullable(),
  nextReviewDate: z.string().optional().nullable(),
  followUpStatus: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']).default('PENDING'),
});

const labUpdateSchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),
  location: z.string().max(150).optional().nullable(),
  description: z.string().max(2000).optional().nullable(),
  inChargeFacultyId: z.coerce.number().int().positive().optional().nullable(),
  facilities: z.array(z.string()).optional(),
  layoutNotes: z.string().max(2000).optional().nullable(),
  technicalCourses: z.array(z.string()).optional(),
});

const labHardwareSchema = z.object({
  itemName: z.string().trim().min(2).max(150),
  category: z.string().trim().min(2).max(80),
  specifications: z.string().max(1000).optional().nullable(),
  quantity: z.coerce.number().int().min(0).optional().nullable(),
  status: z.enum(['OPERATIONAL', 'MAINTENANCE', 'RETIRED', 'UNVERIFIED']).default('UNVERIFIED'),
});

const labSoftwareSchema = z.object({
  softwareName: z.string().trim().min(2).max(150),
  version: z.string().max(60).optional().nullable(),
  licenseType: z.string().max(80).optional().nullable(),
  purpose: z.string().max(255).optional().nullable(),
});

const timetableValidateSchema = z.object({
  slots: z.array(z.record(z.any())),
});

const timetableDraftSchema = z.object({
  versionLabel: z.string().trim().min(2).max(80),
  academicTerm: z.string().trim().min(2).max(60),
  sourceType: z.enum(['MANUAL_UPLOAD', 'AUTO_GENERATED', 'MANUAL_ENTRY']).default('MANUAL_ENTRY'),
  sourceFileName: z.string().max(255).optional().nullable(),
  workingDays: z.array(z.string()).optional().default([]),
  periods: z.array(z.record(z.any())).optional().default([]),
  slots: z.array(z.record(z.any())).min(1),
});

const timetableGenerateSchema = z.object({
  workingDays: z.array(z.string()).min(1),
  periods: z.array(z.object({
    index: z.number().int().positive(),
    startTime: z.string().optional(),
    endTime: z.string().optional(),
  })).min(1),
  allocations: z.array(z.object({
    classGroupId: z.union([z.number().int(), z.string()]),
    classCode: z.string().optional(),
    facultyId: z.union([z.number().int(), z.string()]),
    facultyName: z.string().optional(),
    labId: z.union([z.number().int(), z.string()]).optional().nullable(),
    roomLabel: z.string().optional(),
    subjectName: z.string(),
    weeklyHours: z.number().int().positive(),
    blockDuration: z.number().int().positive().optional(),
  })).min(1),
  classGroups: z.array(z.record(z.any())).default([]),
  labs: z.array(z.record(z.any())).default([]),
});

const freeHourQuerySchema = z.object({
  day: z.string().trim().min(3),
  periodIndex: z.coerce.number().int().positive(),
});

const placementSchema = z.object({
  studentId: z.union([z.number().int().positive(), z.string().trim().min(1)]),
  passingBatch: z.string().trim().min(4).max(20),
  placementStatus: z.enum(['PLACED', 'OFFERED', 'NOT_PLACED', 'OPTED_OUT']),
  companyName: z.string().max(180).optional().nullable(),
  designation: z.string().max(120).optional().nullable(),
  joiningDate: z.string().optional().nullable(),
  isPublishedAggregate: z.boolean().optional().default(false),
  remarks: z.string().max(1000).optional().nullable(),
});

const higherStudySchema = z.object({
  studentId: z.union([z.number().int().positive(), z.string().trim().min(1)]),
  passingBatch: z.string().trim().min(4).max(20),
  status: z.enum(['ADMITTED', 'APPLIED', 'PURSUING', 'DROPPED']),
  institutionName: z.string().max(200).optional().nullable(),
  courseProgram: z.string().max(160).optional().nullable(),
  academicYear: z.string().max(20).optional().nullable(),
  admissionDetails: z.string().max(1000).optional().nullable(),
});

const eventSchema = z.object({
  title: z.string().trim().min(2).max(200),
  category: z.enum(['ASSOCIATION', 'WORKSHOP', 'SEMINAR', 'COMPETITION', 'CCNA_ACTIVITY', 'OTHER']),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum(['UPCOMING', 'ONGOING', 'COMPLETED']).default('UPCOMING'),
  coordinatorFacultyId: z.coerce.number().int().positive().optional().nullable(),
  description: z.string().max(2000).optional().nullable(),
  participantCount: z.coerce.number().int().min(0).optional().nullable(),
  isPublished: z.boolean().optional().default(true),
});

const technicalItemSchema = z.object({
  itemType: z.enum(['TECHNICAL_COURSE', 'MOE', 'JOURNAL', 'PUBLICATION', 'CERTIFICATION', 'TRAINING']),
  title: z.string().trim().min(2).max(220),
  facultyId: z.coerce.number().int().positive().optional().nullable(),
  itemDate: z.string().optional().nullable(),
  referenceInfo: z.string().max(255).optional().nullable(),
  description: z.string().max(2000).optional().nullable(),
  customFields: z.record(z.any()).optional().default({}),
  isPublished: z.boolean().optional().default(true),
});

const industrialVisitSchema = z.object({
  title: z.string().trim().min(2).max(200),
  industryName: z.string().trim().min(2).max(200),
  location: z.string().max(180).optional().nullable(),
  visitDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  durationDays: z.coerce.number().int().min(1).max(30).default(1),
  classGroupId: z.coerce.number().int().positive().optional().nullable(),
  inChargeFacultyId: z.coerce.number().int().positive().optional().nullable(),
  transportDetails: z.string().max(1000).optional().nullable(),
  purpose: z.string().max(1000).optional().nullable(),
  description: z.string().max(2000).optional().nullable(),
  participantCount: z.coerce.number().int().min(0).optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

const projectSchema = z.object({
  teamCode: z.string().max(40).optional().nullable(),
  title: z.string().trim().min(2).max(220),
  category: z.string().max(80).optional().nullable(),
  domain: z.string().max(120).optional().nullable(),
  implementationType: z.enum(['HARDWARE', 'SOFTWARE', 'BOTH']).default('SOFTWARE'),
  abstract: z.string().max(4000).optional().nullable(),
  description: z.string().max(2000).optional().nullable(),
  academicBatch: z.string().trim().min(4).max(20),
  classGroupId: z.union([z.number().int().positive(), z.string().trim().min(1)]),
  projectType: z.enum(['INDIVIDUAL', 'TEAM']).default('TEAM'),
  guideFacultyId: z.coerce.number().int().positive().optional().nullable(),
  startDate: z.string().optional().nullable(),
  deadlineDate: z.string().optional().nullable(),
  progressPct: z.coerce.number().int().min(0).max(100).default(0),
  status: z.enum(['PROPOSED', 'IN_PROGRESS', 'UNDER_REVIEW', 'DELAYED', 'COMPLETED']).default('PROPOSED'),
  memberStudentIds: z.array(z.coerce.number().int().positive()).optional(),
});

const dcnUserCreateSchema = z.object({
  email: z.string().trim().email().max(150),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  phoneNumber: z.string().max(20).optional().nullable(),
  roleCode: z.enum(['ADMIN', 'HOD', 'TUTOR', 'FACULTY', 'STUDENT']),
  password: z.string()
    .min(8, 'Password must be at least 8 characters.')
    .regex(/[A-Z]/, 'Must include uppercase letter.')
    .regex(/[a-z]/, 'Must include lowercase letter.')
    .regex(/[0-9]/, 'Must include number.')
    .regex(/[^A-Za-z0-9]/, 'Must include special character.'),
  status: z.enum(['ACTIVE', 'SUSPENDED']).optional().default('ACTIVE'),
});

const dcnUserUpdateSchema = z.object({
  roleCode: z.enum(['ADMIN', 'HOD', 'TUTOR', 'FACULTY', 'STUDENT']).optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED']).optional(),
  firstName: z.string().trim().min(1).max(100).optional(),
  lastName: z.string().trim().min(1).max(100).optional(),
});

const settingsPatchSchema = z.record(z.any());

const ivParticipantsSchema = z.object({
  studentIds: z.array(z.coerce.number().int().positive()).max(500),
});

const projectSubmissionSchema = z.object({
  submissionType: z.enum(['PROPOSAL', 'INTERMEDIATE_DOC', 'REVIEW_DOC', 'FINAL_REPORT', 'PPT', 'OTHER']),
  title: z.string().trim().min(2).max(180),
  dueDate: z.string().optional().nullable(),
  status: z.enum(['PENDING', 'SUBMITTED', 'DELAYED', 'APPROVED', 'REVISION_REQUESTED']).optional().default('PENDING'),
  remarks: z.string().max(1000).optional().nullable(),
});

const projectSubmissionUpdateSchema = z.object({
  status: z.enum(['PENDING', 'SUBMITTED', 'DELAYED', 'APPROVED', 'REVISION_REQUESTED']),
  submittedAt: z.string().optional().nullable(),
  remarks: z.string().max(1000).optional().nullable(),
});

const nonTeachingStaffSchema = z.object({
  employeeCode: z.string().trim().min(2).max(40),
  fullName: z.string().trim().min(2).max(150),
  roleTitle: z.string().trim().min(2).max(120),
  assignedArea: z.string().max(120).optional().nullable(),
  phone: z.string().max(30).optional().nullable(),
});

module.exports = {
  educationBlockSchema,
  dcnStudentSchema,
  fieldVerificationSchema,
  softDeleteSchema,
  revealSensitiveSchema,
  importCommitSchema,
  classGroupSchema,
  facultySchema,
  tutorAssignmentSchema,
  classCommitteeSchema,
  wardMeetingSchema,
  labUpdateSchema,
  labHardwareSchema,
  labSoftwareSchema,
  timetableValidateSchema,
  timetableDraftSchema,
  timetableGenerateSchema,
  freeHourQuerySchema,
  placementSchema,
  higherStudySchema,
  eventSchema,
  technicalItemSchema,
  industrialVisitSchema,
  projectSchema,
  dcnUserCreateSchema,
  dcnUserUpdateSchema,
  settingsPatchSchema,
  ivParticipantsSchema,
  projectSubmissionSchema,
  projectSubmissionUpdateSchema,
  nonTeachingStaffSchema,
};
