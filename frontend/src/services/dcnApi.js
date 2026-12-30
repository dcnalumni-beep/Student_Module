/**
 * DCN DEPARTMENT MANAGEMENT SYSTEM
 * Authenticated Backend API Client (/api/v1/dcn/*)
 *
 * Uses the shared Axios instance configured by AuthContext:
 *   • Bearer access token comes strictly from React memory (NEVER localStorage).
 *   • httpOnly refresh_token cookie flows automatically via withCredentials: true.
 *   • Expired 15m access tokens refresh transparently via AuthContext's interceptor.
 */

import axios from 'axios';

const API = '/api/v1/dcn';
const opts = { withCredentials: true, timeout: 12000 };

function unwrap(res) {
  return res?.data?.data;
}

export const dcnApi = {
  // Status & Overview
  getStatus: () => axios.get(`${API}/status`, opts).then(unwrap),
  getDashboardSummary: () => axios.get(`${API}/dashboard-summary`, opts).then(unwrap),
  getStudentColumns: () => axios.get(`${API}/student-columns`, opts).then(unwrap),

  // Class Groups, Settings & Audit
  listClassGroups: () => axios.get(`${API}/class-groups`, opts).then(unwrap),
  createClassGroup: (payload) => axios.post(`${API}/class-groups`, payload, opts).then(unwrap),
  listSettings: () => axios.get(`${API}/settings`, opts).then(unwrap),
  updateSettings: (patch) => axios.patch(`${API}/settings`, patch, opts).then(unwrap),
  listAuditLogs: () => axios.get(`${API}/audit-logs`, opts).then(unwrap),
  listSensitiveAccessLogs: () => axios.get(`${API}/sensitive-access-logs`, opts).then(unwrap),

  // User Accounts (ADMIN only)
  listUsers: () => axios.get(`${API}/users`, opts).then(unwrap),
  createUser: (payload) => axios.post(`${API}/users`, payload, opts).then(unwrap),
  updateUser: (userId, payload) => axios.patch(`${API}/users/${userId}`, payload, opts).then(unwrap),

  // Central Student Database (62-col contract)
  listStudents: (params = {}) => axios.get(`${API}/students`, { ...opts, params }).then(unwrap),
  getStudentById: (studentId) => axios.get(`${API}/students/${encodeURIComponent(studentId)}`, opts).then(unwrap),
  createStudent: (payload) => axios.post(`${API}/students`, payload, opts).then(unwrap),
  updateStudent: (studentId, payload) => axios.put(`${API}/students/${encodeURIComponent(studentId)}`, payload, opts).then(unwrap),
  softDeleteStudent: (studentId, reason) =>
    axios.delete(`${API}/students/${encodeURIComponent(studentId)}`, { ...opts, data: { reason } }).then(unwrap),
  verifyStudentField: (studentId, payload) =>
    axios.post(`${API}/students/${encodeURIComponent(studentId)}/verify-field`, payload, opts).then(unwrap),
  revealSensitiveField: (studentId, fieldName, reason = 'Authorized verification') =>
    axios.post(`${API}/students/${encodeURIComponent(studentId)}/reveal-sensitive`, { fieldName, reason }, opts).then(unwrap),

  // Private Photo Blob Loader (sends Bearer header — NEVER puts tokens in URLs!)
  fetchPrivatePhotoBlobUrl: async (studentId, photoRole) => {
    const res = await axios.get(
      `${API}/students/${encodeURIComponent(studentId)}/photos/${encodeURIComponent(photoRole)}`,
      { ...opts, responseType: 'blob' }
    );
    return URL.createObjectURL(res.data);
  },

  exportStudentsCsv: async ({ includeSensitive = false } = {}) => {
    const res = await axios.get(`${API}/students/export`, {
      ...opts,
      params: includeSensitive ? { includeSensitive: 'true' } : {},
      responseType: 'blob',
    });
    return res.data;
  },

  // Recycle Bin
  listRecycleBin: () => axios.get(`${API}/recycle-bin`, opts).then(unwrap),
  restoreStudent: (studentId) => axios.post(`${API}/recycle-bin/${encodeURIComponent(studentId)}/restore`, {}, opts).then(unwrap),
  purgeStudent: (studentId) => axios.delete(`${API}/recycle-bin/${encodeURIComponent(studentId)}`, opts).then(unwrap),

  // Staged Excel Import Preview & Transactional Commit
  getImportPreview: () => axios.get(`${API}/import-preview`, opts).then(unwrap),
  commitImportBatch: (payload) => axios.post(`${API}/import-commit`, payload, opts).then(unwrap),

  // Admissions & Tutors
  listAdmissions: () => axios.get(`${API}/admissions`, opts).then(unwrap),
  listTutorAssignments: () => axios.get(`${API}/tutor-assignments`, opts).then(unwrap),
  assignTutor: (payload) => axios.post(`${API}/tutor-assignments`, payload, opts).then(unwrap),
  listClassCommittees: () => axios.get(`${API}/class-committees`, opts).then(unwrap),
  createClassCommittee: (payload) => axios.post(`${API}/class-committees`, payload, opts).then(unwrap),
  listWardMeetings: () => axios.get(`${API}/ward-meetings`, opts).then(unwrap),
  createWardMeeting: (payload) => axios.post(`${API}/ward-meetings`, payload, opts).then(unwrap),

  // Faculty
  listFaculty: () => axios.get(`${API}/faculty`, opts).then(unwrap),
  createFaculty: (payload) => axios.post(`${API}/faculty`, payload, opts).then(unwrap),
  updateFaculty: (facultyId, payload) => axios.put(`${API}/faculty/${facultyId}`, payload, opts).then(unwrap),
  deleteFaculty: (facultyId) => axios.delete(`${API}/faculty/${facultyId}`, opts).then(unwrap),

  // Labs (3 Dedicated Laboratories)
  listLabs: () => axios.get(`${API}/labs`, opts).then(unwrap),
  updateLab: (labId, patch) => axios.patch(`${API}/labs/${labId}`, patch, opts).then(unwrap),
  addLabHardware: (labId, payload) => axios.post(`${API}/labs/${labId}/hardware`, payload, opts).then(unwrap),
  deleteLabHardware: (labId, hwId) => axios.delete(`${API}/labs/${labId}/hardware/${hwId}`, opts).then(unwrap),
  addLabSoftware: (labId, payload) => axios.post(`${API}/labs/${labId}/software`, payload, opts).then(unwrap),
  deleteLabSoftware: (labId, swId) => axios.delete(`${API}/labs/${labId}/software/${swId}`, opts).then(unwrap),

  // Timetables & Non-Teaching Staff
  listTimetableVersions: () => axios.get(`${API}/timetables/versions`, opts).then(unwrap),
  saveTimetableDraft: (payload) => axios.post(`${API}/timetables/versions`, payload, opts).then(unwrap),
  publishTimetableVersion: (versionId) => axios.post(`${API}/timetables/versions/${versionId}/publish`, {}, opts).then(unwrap),
  validateTimetable: (slots) => axios.post(`${API}/timetables/validate`, { slots }, opts).then(unwrap),
  generateTimetable: (payload) => axios.post(`${API}/timetables/generate`, payload, opts).then(unwrap),
  findFreeHours: (payload) => axios.post(`${API}/timetables/free-hours`, payload, opts).then(unwrap),
  listNonTeachingStaff: () => axios.get(`${API}/non-teaching-staff`, opts).then(unwrap),
  createNonTeachingStaff: (payload) => axios.post(`${API}/non-teaching-staff`, payload, opts).then(unwrap),

  // Placements & Higher Studies
  listPlacements: () => axios.get(`${API}/placements`, opts).then(unwrap),
  createPlacement: (payload) => axios.post(`${API}/placements`, payload, opts).then(unwrap),
  updatePlacement: (id, payload) => axios.put(`${API}/placements/${id}`, payload, opts).then(unwrap),
  deletePlacement: (id) => axios.delete(`${API}/placements/${id}`, opts).then(unwrap),
  listHigherStudies: () => axios.get(`${API}/higher-studies`, opts).then(unwrap),
  createHigherStudy: (payload) => axios.post(`${API}/higher-studies`, payload, opts).then(unwrap),
  updateHigherStudy: (id, payload) => axios.put(`${API}/higher-studies/${id}`, payload, opts).then(unwrap),
  deleteHigherStudy: (id) => axios.delete(`${API}/higher-studies/${id}`, opts).then(unwrap),

  // Events, Industry Interaction & Projects
  listEvents: () => axios.get(`${API}/events`, opts).then(unwrap),
  createEvent: (payload) => axios.post(`${API}/events`, payload, opts).then(unwrap),
  updateEvent: (id, payload) => axios.put(`${API}/events/${id}`, payload, opts).then(unwrap),
  deleteEvent: (id) => axios.delete(`${API}/events/${id}`, opts).then(unwrap),
  listTechnicalItems: () => axios.get(`${API}/technical-items`, opts).then(unwrap),
  createTechnicalItem: (payload) => axios.post(`${API}/technical-items`, payload, opts).then(unwrap),
  updateTechnicalItem: (id, payload) => axios.put(`${API}/technical-items/${id}`, payload, opts).then(unwrap),
  deleteTechnicalItem: (id) => axios.delete(`${API}/technical-items/${id}`, opts).then(unwrap),
  listIndustrialVisits: () => axios.get(`${API}/industrial-visits`, opts).then(unwrap),
  createIndustrialVisit: (payload) => axios.post(`${API}/industrial-visits`, payload, opts).then(unwrap),
  updateIndustrialVisit: (visitId, payload) => axios.put(`${API}/industrial-visits/${visitId}`, payload, opts).then(unwrap),
  deleteIndustrialVisit: (visitId) => axios.delete(`${API}/industrial-visits/${visitId}`, opts).then(unwrap),
  listIvParticipants: (visitId) => axios.get(`${API}/industrial-visits/${visitId}/participants`, opts).then(unwrap),
  setIvParticipants: (visitId, studentIds) => axios.put(`${API}/industrial-visits/${visitId}/participants`, { studentIds }, opts).then(unwrap),
  listProjects: () => axios.get(`${API}/projects`, opts).then(unwrap),
  createProject: (payload) => axios.post(`${API}/projects`, payload, opts).then(unwrap),
  updateProject: (projectId, payload) => axios.put(`${API}/projects/${projectId}`, payload, opts).then(unwrap),
  deleteProject: (projectId) => axios.delete(`${API}/projects/${projectId}`, opts).then(unwrap),
  createProjectSubmission: (projectId, payload) => axios.post(`${API}/projects/${projectId}/submissions`, payload, opts).then(unwrap),
  updateProjectSubmission: (projectId, subId, payload) => axios.patch(`${API}/projects/${projectId}/submissions/${subId}`, payload, opts).then(unwrap),
};

export function extractApiError(err, fallback = 'Request failed.') {
  return err?.response?.data?.error?.message || err?.message || fallback;
}

export default dcnApi;
