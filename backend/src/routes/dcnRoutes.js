/**
 * DCN DEPARTMENT MANAGEMENT SYSTEM
 * Protected Departmental Routes — Mounted at /api/v1/dcn
 *
 * Enforces exact 5 roles (ADMIN, HOD, TUTOR, FACULTY, STUDENT) at the API layer
 * across both read AND write operations.
 */

const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { DCN_ROLES, requireDcnRoles } = require('../middleware/dcnAuth');
const validate = require('../middleware/validate');
const v = require('../validators/dcnValidators');
const ctrl = require('../controllers/dcnController');

const router = express.Router();
router.use(requireAuth);

const ALL_ROLES = [DCN_ROLES.ADMIN, DCN_ROLES.HOD, DCN_ROLES.TUTOR, DCN_ROLES.FACULTY, DCN_ROLES.STUDENT];
const STAFF_ROLES = [DCN_ROLES.ADMIN, DCN_ROLES.HOD, DCN_ROLES.TUTOR, DCN_ROLES.FACULTY];

// Status, Contract, Dashboard & Settings
router.get('/status', requireDcnRoles(...ALL_ROLES), ctrl.getDcnStatus);
router.get('/student-columns', requireDcnRoles(...ALL_ROLES), ctrl.getStudentColumnsContract);
router.get('/dashboard-summary', requireDcnRoles(...STAFF_ROLES), ctrl.getDashboardSummary);
router.get('/settings', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD), ctrl.getSettings);
router.patch('/settings', requireDcnRoles(DCN_ROLES.ADMIN), validate(v.settingsPatchSchema), ctrl.updateSettings);
router.get('/class-groups', requireDcnRoles(...ALL_ROLES), ctrl.listClassGroups);
router.post('/class-groups', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD), validate(v.classGroupSchema), ctrl.createClassGroup);

// User Accounts Management (ADMIN ONLY)
router.get('/users', requireDcnRoles(DCN_ROLES.ADMIN), ctrl.listUsers);
router.post('/users', requireDcnRoles(DCN_ROLES.ADMIN), validate(v.dcnUserCreateSchema), ctrl.createUser);
router.patch('/users/:userId', requireDcnRoles(DCN_ROLES.ADMIN), validate(v.dcnUserUpdateSchema), ctrl.updateUser);

// Staged Excel Import Preview & Transactional Commit
router.get('/import-preview', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD), ctrl.getStagedImportPreview);
router.post('/import-commit', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD), validate(v.importCommitSchema), ctrl.commitImportBatch);

// Recycle Bin (Register BEFORE /students/:studentId!)
router.get('/recycle-bin', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD, DCN_ROLES.TUTOR), ctrl.listRecycleBin);
router.post('/recycle-bin/:studentId/restore', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD), ctrl.restoreDcnStudent);
router.delete('/recycle-bin/:studentId', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD), ctrl.purgeDcnStudent);

// Central Student Database (62-col contract + CRUD + Verification + Private Photos + Audited Reveal)
router.get('/students/export', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD, DCN_ROLES.TUTOR), ctrl.exportDcnStudents);
router.get('/students/:studentId/photos/:photoRole', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD, DCN_ROLES.TUTOR, DCN_ROLES.STUDENT), ctrl.servePrivateStudentPhoto);
router.post('/students/:studentId/reveal-sensitive', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD, DCN_ROLES.TUTOR, DCN_ROLES.STUDENT), validate(v.revealSensitiveSchema), ctrl.revealSensitiveStudentField);
router.post('/students/:studentId/verify-field', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD, DCN_ROLES.TUTOR), validate(v.fieldVerificationSchema), ctrl.verifyStudentField);
router.get('/students/:studentId', requireDcnRoles(...ALL_ROLES), ctrl.getDcnStudentById);
router.put('/students/:studentId', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR), validate(v.dcnStudentSchema), ctrl.updateDcnStudent);
router.delete('/students/:studentId', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR), validate(v.softDeleteSchema), ctrl.deleteDcnStudent);
router.get('/students', requireDcnRoles(...ALL_ROLES), ctrl.listDcnStudents);
router.post('/students', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR), validate(v.dcnStudentSchema), ctrl.createDcnStudent);

// Admissions
router.get('/admissions', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD, DCN_ROLES.TUTOR), ctrl.listDcnAdmissions);

// Tutor Management (Class Committee vs Confidential Ward Meetings strictly separated!)
router.get('/tutor-assignments', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD, DCN_ROLES.TUTOR), ctrl.listTutorAssignments);
router.post('/tutor-assignments', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD), validate(v.tutorAssignmentSchema), ctrl.assignTutor);
router.get('/class-committees', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD, DCN_ROLES.TUTOR), ctrl.listClassCommittees);
router.post('/class-committees', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD, DCN_ROLES.TUTOR), validate(v.classCommitteeSchema), ctrl.createClassCommittee);
router.get('/ward-meetings', requireDcnRoles(DCN_ROLES.HOD, DCN_ROLES.TUTOR), ctrl.listWardMeetings); // ADMIN & FACULTY DENIED
router.post('/ward-meetings', requireDcnRoles(DCN_ROLES.HOD, DCN_ROLES.TUTOR), validate(v.wardMeetingSchema), ctrl.createWardMeeting);

// Faculty
router.get('/faculty', requireDcnRoles(...ALL_ROLES), ctrl.listDcnFaculty);
router.post('/faculty', requireDcnRoles(DCN_ROLES.ADMIN), validate(v.facultySchema), ctrl.createFaculty);
router.put('/faculty/:facultyId', requireDcnRoles(DCN_ROLES.ADMIN), validate(v.facultySchema), ctrl.updateFaculty);
router.delete('/faculty/:facultyId', requireDcnRoles(DCN_ROLES.ADMIN), ctrl.deleteFaculty);

// Labs (3 Dedicated Labs + Hardware/Software; Lab In-Charge check inside controller)
router.get('/labs', requireDcnRoles(...ALL_ROLES), ctrl.listDcnLabs);
router.patch('/labs/:labId', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR, DCN_ROLES.FACULTY), validate(v.labUpdateSchema), ctrl.updateLab);
router.post('/labs/:labId/hardware', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR, DCN_ROLES.FACULTY), validate(v.labHardwareSchema), ctrl.addLabHardware);
router.delete('/labs/:labId/hardware/:hwId', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR, DCN_ROLES.FACULTY), ctrl.deleteLabHardware);
router.post('/labs/:labId/software', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR, DCN_ROLES.FACULTY), validate(v.labSoftwareSchema), ctrl.addLabSoftware);
router.delete('/labs/:labId/software/:swId', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR, DCN_ROLES.FACULTY), ctrl.deleteLabSoftware);

// Timetable Engine + DB Versions + Non-Teaching Staff
router.get('/timetables/versions', requireDcnRoles(...STAFF_ROLES), ctrl.listTimetableVersions);
router.post('/timetables/versions', requireDcnRoles(DCN_ROLES.ADMIN), validate(v.timetableDraftSchema), ctrl.createTimetableDraft);
router.post('/timetables/versions/:versionId/publish', requireDcnRoles(DCN_ROLES.ADMIN), ctrl.publishTimetable);
router.post('/timetables/validate', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD), validate(v.timetableValidateSchema), ctrl.validateTimetable);
router.post('/timetables/generate', requireDcnRoles(DCN_ROLES.ADMIN), validate(v.timetableGenerateSchema), ctrl.generateTimetable);
router.post('/timetables/free-hours', requireDcnRoles(...STAFF_ROLES), ctrl.getFreeHours);
router.get('/non-teaching-staff', requireDcnRoles(...STAFF_ROLES), ctrl.listNonTeachingStaff);
router.post('/non-teaching-staff', requireDcnRoles(DCN_ROLES.ADMIN), validate(v.nonTeachingStaffSchema), ctrl.createNonTeachingStaff);

// Placement & Higher Studies (Hidden from STUDENT; ADMIN write only)
router.get('/placements', requireDcnRoles(...STAFF_ROLES), ctrl.listPlacements);
router.post('/placements', requireDcnRoles(DCN_ROLES.ADMIN), validate(v.placementSchema), ctrl.createPlacement);
router.put('/placements/:id', requireDcnRoles(DCN_ROLES.ADMIN), validate(v.placementSchema), ctrl.updatePlacement);
router.delete('/placements/:id', requireDcnRoles(DCN_ROLES.ADMIN), ctrl.deletePlacement);
router.get('/higher-studies', requireDcnRoles(...STAFF_ROLES), ctrl.listHigherStudies);
router.post('/higher-studies', requireDcnRoles(DCN_ROLES.ADMIN), validate(v.higherStudySchema), ctrl.createHigherStudy);
router.put('/higher-studies/:id', requireDcnRoles(DCN_ROLES.ADMIN), validate(v.higherStudySchema), ctrl.updateHigherStudy);
router.delete('/higher-studies/:id', requireDcnRoles(DCN_ROLES.ADMIN), ctrl.deleteHigherStudy);

// Association Activities & Industry Interaction
router.get('/events', requireDcnRoles(...STAFF_ROLES), ctrl.listEvents);
router.post('/events', requireDcnRoles(DCN_ROLES.ADMIN), validate(v.eventSchema), ctrl.createEvent);
router.put('/events/:id', requireDcnRoles(DCN_ROLES.ADMIN), validate(v.eventSchema), ctrl.updateEvent);
router.delete('/events/:id', requireDcnRoles(DCN_ROLES.ADMIN), ctrl.deleteEvent);
router.get('/technical-items', requireDcnRoles(...STAFF_ROLES), ctrl.listTechnicalItems);
router.post('/technical-items', requireDcnRoles(DCN_ROLES.ADMIN), validate(v.technicalItemSchema), ctrl.createTechnicalItem);
router.put('/technical-items/:id', requireDcnRoles(DCN_ROLES.ADMIN), validate(v.technicalItemSchema), ctrl.updateTechnicalItem);
router.delete('/technical-items/:id', requireDcnRoles(DCN_ROLES.ADMIN), ctrl.deleteTechnicalItem);
router.get('/industrial-visits', requireDcnRoles(...STAFF_ROLES), ctrl.listIndustrialVisits);
router.post('/industrial-visits', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR, DCN_ROLES.FACULTY), validate(v.industrialVisitSchema), ctrl.createIndustrialVisit);
router.put('/industrial-visits/:visitId', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR, DCN_ROLES.FACULTY), validate(v.industrialVisitSchema), ctrl.updateIndustrialVisit);
router.delete('/industrial-visits/:visitId', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR, DCN_ROLES.FACULTY), ctrl.deleteIndustrialVisit);
router.get('/industrial-visits/:visitId/participants', requireDcnRoles(...STAFF_ROLES), ctrl.listIvParticipants);
router.put('/industrial-visits/:visitId/participants', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR, DCN_ROLES.FACULTY), validate(v.ivParticipantsSchema), ctrl.setIvParticipants);

// Projects
router.get('/projects', requireDcnRoles(...STAFF_ROLES), ctrl.listProjects);
router.post('/projects', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR), validate(v.projectSchema), ctrl.createProject);
router.put('/projects/:projectId', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR), validate(v.projectSchema), ctrl.updateProject);
router.delete('/projects/:projectId', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR), ctrl.deleteProject);
router.post('/projects/:projectId/submissions', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR), validate(v.projectSubmissionSchema), ctrl.createProjectSubmission);
router.patch('/projects/:projectId/submissions/:subId', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.TUTOR), validate(v.projectSubmissionUpdateSchema), ctrl.updateProjectSubmission);

// Audit Logs (ADMIN + HOD oversight)
router.get('/audit-logs', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD), ctrl.listAuditLogs);
router.get('/sensitive-access-logs', requireDcnRoles(DCN_ROLES.ADMIN, DCN_ROLES.HOD), ctrl.listSensitiveAccessLogs);

module.exports = router;
