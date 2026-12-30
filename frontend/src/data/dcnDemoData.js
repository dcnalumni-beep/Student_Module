/**
 * DCN DEPARTMENT MANAGEMENT SYSTEM — Clearly Labelled Synthetic Demonstration Data
 * Institution: PSG Polytechnic College, Coimbatore
 * Department: Computer Networking (DCN) — Years 1, 2 & 3 Only
 *
 * IMPORTANT DATA INTEGRITY NOTICE:
 *   • Every record in this file is SYNTHETIC DEMO DATA (`isDemoData: true`).
 *   • Zero real student names, marks, contact numbers, equipment quantities,
 *     software versions, or official timetable slots are fabricated as fact.
 *   • All unconfirmed institutional policies remain editable inside Settings.
 */

export const DCN_INSTITUTION = {
  institutionName: 'PSG Polytechnic College',
  location: 'Peelamedu, Coimbatore',
  departmentCode: 'DCN',
  departmentName: 'Department of Computer Networking',
  programType: '3-Year Diploma in Computer Networking (Demo Scope)',
};

export const DEFAULT_DCN_SETTINGS = {
  sectionsPerYear: { 1: ['A'], 2: ['A'], 3: ['A'], confirmed: false },
  tutorAssignmentAuthority: 'HOD_PRIMARY_ADMIN_BACKUP', // 'ADMIN_ONLY' | 'HOD_ONLY' | 'HOD_PRIMARY_ADMIN_BACKUP'
  allowCoTutor: true,
  adminCanViewCommunityIncome: false,
  permanentDeletePolicy: 'ADMIN_ONLY', // 'ADMIN_ONLY' | 'HOD_AND_ADMIN'
  recycleBinRetentionDays: null, // null = manual purge only until policy confirmed
  allowLabInChargeEdit: true,
  moeLabel: 'MOE (Pending Confirmation)',
  moeCustomFields: ['Partner / Reference', 'Category / Scope', 'Outcome Summary'],
  moeConfirmed: false,
  timetableWorkingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  timetablePeriods: [
    { index: 1, label: 'Period 1', startTime: '09:00', endTime: '09:50' },
    { index: 2, label: 'Period 2', startTime: '09:50', endTime: '10:40' },
    { index: 3, label: 'Period 3', startTime: '11:00', endTime: '11:50' },
    { index: 4, label: 'Period 4', startTime: '11:50', endTime: '12:40' },
    { index: 5, label: 'Period 5', startTime: '13:30', endTime: '14:20' },
    { index: 6, label: 'Period 6', startTime: '14:20', endTime: '15:10' },
    { index: 7, label: 'Period 7', startTime: '15:10', endTime: '16:00' },
  ],
  timetableScheduleConfirmed: false,
  projectEnabledYears: [3], // Configurable: enable Year 1 or 2 if DCN runs mini-projects
  projectAllowIndividual: true,
  projectFinalApprover: 'HOD', // 'TUTOR' | 'GUIDE' | 'HOD'
  studentPlacementVisibility: 'AGGREGATE_ONLY', // 'OWN_ONLY' | 'AGGREGATE_ONLY' | 'PUBLISHED_COMPANIES'
  aiAssistantEnabled: false, // Postponed from v1 release
};

export const INITIAL_CLASS_GROUPS = [
  { id: 'CG-1A', code: 'DCN-1A', name: 'First Year — Section A', yearOfStudy: 1, section: 'A', batch: '2026–2029', isActive: true, isDemoData: true },
  { id: 'CG-2A', code: 'DCN-2A', name: 'Second Year — Section A', yearOfStudy: 2, section: 'A', batch: '2025–2028', isActive: true, isDemoData: true },
  { id: 'CG-3A', code: 'DCN-3A', name: 'Third Year — Section A', yearOfStudy: 3, section: 'A', batch: '2024–2027', isActive: true, isDemoData: true },
];

// Faculty profiles intentionally EXCLUDE lab hardware/software/lab timetable config.
export const INITIAL_FACULTY = [
  {
    id: 'FAC-01',
    empCode: 'DCN-EMP-001',
    fullName: 'Dr. Kavitha Raman (Demo)',
    gender: 'FEMALE',
    designation: 'Head of Department',
    email: 'hod.dcn.demo@example.edu',
    phone: '90000 00101',
    qualification: 'Ph.D. (Networking — Demo)',
    experienceYears: 18,
    specializations: ['Computer Networks', 'Network Security'],
    responsibilities: ['Department Head (DCN)', 'Academic Oversight'],
    certifications: ['CCNA Instructor (Demo)'],
    publicationsSummary: 'Demo profile — replace with official department record.',
    isActive: true,
    isDemoData: true,
  },
  {
    id: 'FAC-02',
    empCode: 'DCN-EMP-002',
    fullName: 'Mr. Aravindhan S (Demo)',
    gender: 'MALE',
    designation: 'Senior Lecturer',
    email: 'aravindhan.demo@example.edu',
    phone: '90000 00102',
    qualification: 'M.E. (CSE — Demo)',
    experienceYears: 12,
    specializations: ['Routing & Switching', 'CCNA Training'],
    responsibilities: ['Class Tutor (DCN-1A)'],
    certifications: ['CCNA Certified (Demo)'],
    publicationsSummary: 'Demo profile — replace with official department record.',
    isActive: true,
    isDemoData: true,
  },
  {
    id: 'FAC-03',
    empCode: 'DCN-EMP-003',
    fullName: 'Ms. Meenakshi P (Demo)',
    gender: 'FEMALE',
    designation: 'Lecturer',
    email: 'meenakshi.demo@example.edu',
    phone: '90000 00103',
    qualification: 'M.E. (Network Engg — Demo)',
    experienceYears: 9,
    specializations: ['Wireless Networks', 'IoT Systems'],
    responsibilities: ['Class Tutor (DCN-2A)', 'Industrial Visit Coordinator (Demo)'],
    certifications: ['AWS Cloud Practitioner (Demo)'],
    publicationsSummary: 'Demo profile — replace with official department record.',
    isActive: true,
    isDemoData: true,
  },
  {
    id: 'FAC-04',
    empCode: 'DCN-EMP-004',
    fullName: 'Mr. Prakash K (Demo)',
    gender: 'MALE',
    designation: 'Lecturer',
    email: 'prakash.demo@example.edu',
    phone: '90000 00104',
    qualification: 'M.Tech (IT — Demo)',
    experienceYears: 7,
    specializations: ['Embedded IoT', 'Linux Administration'],
    responsibilities: ['Class Tutor (DCN-3A)', 'Project Coordinator (Demo)'],
    certifications: ['Linux Foundation Certified (Demo)'],
    publicationsSummary: 'Demo profile — replace with official department record.',
    isActive: true,
    isDemoData: true,
  },
  {
    id: 'FAC-05',
    empCode: 'DCN-EMP-005',
    fullName: 'Ms. Divya Bharathi N (Demo)',
    gender: 'FEMALE',
    designation: 'Lecturer',
    email: 'divya.demo@example.edu',
    phone: '90000 00105',
    qualification: 'M.E. (Communication — Demo)',
    experienceYears: 5,
    specializations: ['Wireless Sensor Networks', 'Cybersecurity Basics'],
    responsibilities: ['Association Coordinator (Demo)'],
    certifications: ['CompTIA Network+ (Demo)'],
    publicationsSummary: 'Demo profile — replace with official department record.',
    isActive: true,
    isDemoData: true,
  },
];

export const INITIAL_NON_TEACHING_STAFF = [
  { id: 'NTS-01', empCode: 'DCN-NT-001', fullName: 'Mr. Selvam R (Demo)', roleTitle: 'Lab Assistant', assignedArea: 'Computer Networking Lab', phone: '90000 00201', isDemoData: true },
  { id: 'NTS-02', empCode: 'DCN-NT-002', fullName: 'Ms. Anitha V (Demo)', roleTitle: 'Lab Technician', assignedArea: 'Wireless Network & IoT Labs', phone: '90000 00202', isDemoData: true },
];

export const INITIAL_TUTOR_ASSIGNMENTS = [
  { id: 'TA-01', facultyId: 'FAC-02', classGroupId: 'CG-1A', assignmentRole: 'PRIMARY', effectiveFrom: '2026-07-01', effectiveTo: null, isActive: true, assignedBy: 'HOD (Demo)', reason: 'Academic year allocation (DEMO)', isDemoData: true },
  { id: 'TA-02', facultyId: 'FAC-03', classGroupId: 'CG-2A', assignmentRole: 'PRIMARY', effectiveFrom: '2026-07-01', effectiveTo: null, isActive: true, assignedBy: 'HOD (Demo)', reason: 'Academic year allocation (DEMO)', isDemoData: true },
  { id: 'TA-03', facultyId: 'FAC-04', classGroupId: 'CG-3A', assignmentRole: 'PRIMARY', effectiveFrom: '2026-07-01', effectiveTo: null, isActive: true, assignedBy: 'HOD (Demo)', reason: 'Academic year allocation (DEMO)', isDemoData: true },
];

// Clearly labelled SYNTHETIC student records across Years 1, 2 & 3 (Regular + Lateral Entry)
export const INITIAL_STUDENTS = [
  {
    id: 'STU-D1', registerNumber: 'DEMO26DCN101', rollNumber: '26DCN01',
    fullName: 'Karthik V (DEMO)', gender: 'MALE', dateOfBirth: '2009-03-12', bloodGroup: 'O+',
    communityCategory: 'Restricted (Demo)', email: 'karthik.d1@example.edu', phone: '9000011001',
    currentAddress: 'Peelamedu, Coimbatore (DEMO)', permanentAddress: 'Peelamedu, Coimbatore (DEMO)',
    parentName: 'Venkatesh R (DEMO)', parentRelation: 'Father', parentPhone: '9000021001', parentOccupation: 'Self-Employed (Demo)',
    classGroupId: 'CG-1A', yearOfStudy: 1, admissionType: 'REGULAR', academicBatch: '2026–2029',
    admissionNumber: 'ADM-2026-DCN-001', admissionDate: '2026-07-10', admissionYear: 2026,
    previousEducation: { tenthSchool: 'Demo Matric HSS', tenthBoard: 'State Board', tenthYear: '2025', tenthPercent: 'Demo — Verify' },
    status: 'ACTIVE', documents: [], history: [{ at: '2026-07-10T09:00:00Z', event: 'CREATED', summary: 'Initial DEMO record seeded.', actor: 'System' }],
    isDemoData: true,
  },
  {
    id: 'STU-D2', registerNumber: 'DEMO26DCN102', rollNumber: '26DCN02',
    fullName: 'Harini M (DEMO)', gender: 'FEMALE', dateOfBirth: '2009-07-24', bloodGroup: 'B+',
    communityCategory: 'Restricted (Demo)', email: 'harini.d2@example.edu', phone: '9000011002',
    currentAddress: 'RS Puram, Coimbatore (DEMO)', permanentAddress: 'RS Puram, Coimbatore (DEMO)',
    parentName: 'Murugan S (DEMO)', parentRelation: 'Father', parentPhone: '9000021002', parentOccupation: 'Private Sector (Demo)',
    classGroupId: 'CG-1A', yearOfStudy: 1, admissionType: 'REGULAR', academicBatch: '2026–2029',
    admissionNumber: 'ADM-2026-DCN-002', admissionDate: '2026-07-11', admissionYear: 2026,
    previousEducation: { tenthSchool: 'Demo Girls HSS', tenthBoard: 'State Board', tenthYear: '2025', tenthPercent: 'Demo — Verify' },
    status: 'ACTIVE', documents: [], history: [{ at: '2026-07-11T09:00:00Z', event: 'CREATED', summary: 'Initial DEMO record seeded.', actor: 'System' }],
    isDemoData: true,
  },
  {
    id: 'STU-D3', registerNumber: 'DEMO25DCN201', rollNumber: '25DCN01',
    fullName: 'Surya Prakash K (DEMO)', gender: 'MALE', dateOfBirth: '2008-01-19', bloodGroup: 'A+',
    communityCategory: 'Restricted (Demo)', email: 'surya.d3@example.edu', phone: '9000011003',
    currentAddress: 'Gandhipuram, Coimbatore (DEMO)', permanentAddress: 'Erode (DEMO)',
    parentName: 'Kumaravel P (DEMO)', parentRelation: 'Father', parentPhone: '9000021003', parentOccupation: 'Business (Demo)',
    classGroupId: 'CG-2A', yearOfStudy: 2, admissionType: 'REGULAR', academicBatch: '2025–2028',
    admissionNumber: 'ADM-2025-DCN-001', admissionDate: '2025-07-08', admissionYear: 2025,
    previousEducation: { tenthSchool: 'Demo Public School', tenthBoard: 'CBSE', tenthYear: '2024', tenthPercent: 'Demo — Verify' },
    status: 'ACTIVE', documents: [], history: [{ at: '2025-07-08T09:00:00Z', event: 'CREATED', summary: 'Initial DEMO record seeded.', actor: 'System' }],
    isDemoData: true,
  },
  {
    id: 'STU-D4', registerNumber: 'DEMO25DCN202LE', rollNumber: '25DCN02LE',
    fullName: 'Nivetha R (DEMO)', gender: 'FEMALE', dateOfBirth: '2007-11-03', bloodGroup: 'AB+',
    communityCategory: 'Restricted (Demo)', email: 'nivetha.d4@example.edu', phone: '9000011004',
    currentAddress: 'Singanallur, Coimbatore (DEMO)', permanentAddress: 'Tiruppur (DEMO)',
    parentName: 'Ramesh T (DEMO)', parentRelation: 'Father', parentPhone: '9000021004', parentOccupation: 'Engineer (Demo)',
    classGroupId: 'CG-2A', yearOfStudy: 2, admissionType: 'LATERAL_ENTRY', academicBatch: '2025–2028',
    admissionNumber: 'ADM-2026-DCN-LE01', admissionDate: '2026-07-15', admissionYear: 2026,
    previousEducation: { tenthSchool: 'Demo HSS', tenthBoard: 'State Board', tenthYear: '2023', tenthPercent: 'Demo — Verify', twelfthSchool: 'Demo HSC Academy', twelfthBoard: 'HSC (CS)', twelfthYear: '2025', twelfthPercent: 'Demo — Verify' },
    status: 'ACTIVE', documents: [], history: [{ at: '2026-07-15T09:00:00Z', event: 'CREATED', summary: 'Direct Lateral Entry DEMO record seeded.', actor: 'System' }],
    isDemoData: true,
  },
  {
    id: 'STU-D5', registerNumber: 'DEMO24DCN301', rollNumber: '24DCN01',
    fullName: 'Vigneshwaran S (DEMO)', gender: 'MALE', dateOfBirth: '2007-05-14', bloodGroup: 'O-',
    communityCategory: 'Restricted (Demo)', email: 'vignesh.d5@example.edu', phone: '9000011005',
    currentAddress: 'Hopes College, Coimbatore (DEMO)', permanentAddress: 'Salem (DEMO)',
    parentName: 'Subramanian K (DEMO)', parentRelation: 'Father', parentPhone: '9000021005', parentOccupation: 'Teacher (Demo)',
    classGroupId: 'CG-3A', yearOfStudy: 3, admissionType: 'REGULAR', academicBatch: '2024–2027',
    admissionNumber: 'ADM-2024-DCN-001', admissionDate: '2024-07-05', admissionYear: 2024,
    previousEducation: { tenthSchool: 'Demo Model HSS', tenthBoard: 'State Board', tenthYear: '2023', tenthPercent: 'Demo — Verify' },
    status: 'ACTIVE', documents: [], history: [{ at: '2024-07-05T09:00:00Z', event: 'CREATED', summary: 'Initial DEMO record seeded.', actor: 'System' }],
    isDemoData: true,
  },
  {
    id: 'STU-D6', registerNumber: 'DEMO24DCN302LE', rollNumber: '24DCN02LE',
    fullName: 'Aishwarya L (DEMO)', gender: 'FEMALE', dateOfBirth: '2006-09-28', bloodGroup: 'A-',
    communityCategory: 'Restricted (Demo)', email: 'aishwarya.d6@example.edu', phone: '9000011006',
    currentAddress: 'Saibaba Colony, Coimbatore (DEMO)', permanentAddress: 'Coimbatore (DEMO)',
    parentName: 'Lakshmanan B (DEMO)', parentRelation: 'Father', parentPhone: '9000021006', parentOccupation: 'Accountant (Demo)',
    classGroupId: 'CG-3A', yearOfStudy: 3, admissionType: 'LATERAL_ENTRY', academicBatch: '2024–2027',
    admissionNumber: 'ADM-2025-DCN-LE01', admissionDate: '2025-07-14', admissionYear: 2025,
    previousEducation: { tenthSchool: 'Demo Convent HSS', tenthBoard: 'CBSE', tenthYear: '2022', tenthPercent: 'Demo — Verify', twelfthSchool: 'Demo Senior Sec', twelfthBoard: 'HSC (PCM)', twelfthYear: '2024', twelfthPercent: 'Demo — Verify' },
    status: 'ACTIVE', documents: [], history: [{ at: '2025-07-14T09:00:00Z', event: 'CREATED', summary: 'Direct Lateral Entry DEMO record seeded.', actor: 'System' }],
    isDemoData: true,
  },
];

// Exactly the 3 actual DCN laboratories (no invented equipment counts or software versions!)
export const INITIAL_LABS = [
  {
    id: 'LAB-WN',
    slug: 'wireless-network',
    name: 'Wireless Network Lab',
    location: 'To be confirmed with department',
    description: 'Dedicated Computer Networking laboratory for wireless LAN, access point configuration, RF testing, and wireless security practicals.',
    inChargeFacultyId: 'FAC-05',
    facilities: ['Workstations (verify count)', 'Wireless Access Points (verify model)', 'UPS & LAN Cabling (verify)'],
    layoutNotes: 'Upload or describe the verified physical workstation and access-point layout.',
    layoutImageUrl: '',
    photos: [],
    technicalCourses: ['Wireless LAN Essentials (Sample — Update)'],
    hardware: [],
    software: [],
    isDemoData: true,
  },
  {
    id: 'LAB-CN',
    slug: 'computer-networking',
    name: 'Computer Networking Lab',
    location: 'To be confirmed with department',
    description: 'Core departmental networking laboratory supporting routing, switching, cabling, protocol analysis, and technical courses such as CCNA training.',
    inChargeFacultyId: 'FAC-02',
    facilities: ['Networking Racks (verify count)', 'Routers & Switches (verify models)', 'Structured Cabling Setup (verify)'],
    layoutNotes: 'Upload or describe the verified rack and workstation arrangement.',
    layoutImageUrl: '',
    photos: [],
    technicalCourses: ['CCNA Routing & Switching Training (Technical Course — NOT a Lab)'],
    hardware: [],
    software: [],
    isDemoData: true,
  },
  {
    id: 'LAB-IOT',
    slug: 'iot',
    name: 'IoT Lab',
    location: 'To be confirmed with department',
    description: 'Internet of Things laboratory supporting sensor interfacing, microcontrollers, gateway connectivity, and student prototype projects.',
    inChargeFacultyId: 'FAC-04',
    facilities: ['Sensor & Microcontroller Kits (verify count)', 'Soldering & Testing Benches (verify)', 'Wi-Fi / Gateway Access (verify)'],
    layoutNotes: 'Upload or describe the verified IoT workbench and equipment layout.',
    layoutImageUrl: '',
    photos: [],
    technicalCourses: ['IoT Fundamentals & Sensor Interfacing (Sample — Update)'],
    hardware: [],
    software: [],
    isDemoData: true,
  },
];

// Initial Class Committee (class-level) vs Confidential Ward Meetings (student-level)
export const INITIAL_CLASS_COMMITTEES = [
  {
    id: 'CC-01',
    classGroupId: 'CG-2A',
    tutorFacultyId: 'FAC-03',
    meetingDate: '2026-08-18',
    semesterLabel: 'Odd Semester (DEMO)',
    participants: ['Ms. Meenakshi P (Demo)', 'Student Rep 1 (DEMO)', 'Student Rep 2 (DEMO)'],
    discussionPoints: 'DEMO entry: Reviewed syllabus pacing, lab workstation availability, and upcoming technical event suggestions.',
    decisions: 'Requested feedback on lab tool installation checklist.',
    actionOwner: 'Ms. Meenakshi P (Demo)',
    deadlineDate: '2026-09-01',
    followUpStatus: 'IN_PROGRESS',
    minutesAttachment: '',
    isDemoData: true,
  },
];

export const INITIAL_WARD_MEETINGS = [
  {
    id: 'WM-01',
    studentId: 'STU-D4',
    classGroupId: 'CG-2A',
    tutorFacultyId: 'FAC-03',
    meetingDate: '2026-08-22',
    guardianParticipated: true,
    guardianName: 'Ramesh T (DEMO)',
    meetingMode: 'PHONE',
    purpose: 'Lateral-entry transition check-in (DEMO)',
    confidentialDiscussion: 'CONFIDENTIAL DEMO NOTE: Discussed student comfort adjusting to networking fundamentals after direct 2nd-year entry. Strictly hidden from Admin, Faculty, and other Students.',
    actionPlan: 'Follow up with extra lab practice tips before mid-semester.',
    nextReviewDate: '2026-09-20',
    followUpStatus: 'PENDING',
    attachmentName: '',
    isDemoData: true,
  },
];

// Placements & Higher Studies (Strictly separate — ADMIN write only)
export const INITIAL_PLACEMENTS = [
  {
    id: 'PL-01',
    studentId: 'STU-D5',
    passingBatch: '2024–2027',
    placementStatus: 'PLACED',
    companyName: 'Sample Network Tech Pvt Ltd (DEMO)',
    designation: 'Network Support Trainee (DEMO)',
    joiningDate: '',
    documentName: '',
    remarks: 'DEMO DATA — replace with verified passing-out batch outcome.',
    updatedBy: 'Department Administrator',
    isDemoData: true,
  },
];

export const INITIAL_HIGHER_STUDIES = [
  {
    id: 'HS-01',
    studentId: 'STU-D6',
    passingBatch: '2024–2027',
    status: 'APPLIED',
    institutionName: 'Sample Engineering College (DEMO)',
    courseProgram: 'B.E. Lateral Entry (DEMO)',
    academicYear: '2027–2028',
    admissionDetails: 'DEMO DATA — replace with verified admission record.',
    documentName: '',
    updatedBy: 'Department Administrator',
    isDemoData: true,
  },
];

// Association Activities & Events (Excludes Industrial Visits & Lab Config!)
export const INITIAL_EVENTS = [
  {
    id: 'EV-01',
    title: 'DCN Association Inauguration & Tech Talk (DEMO)',
    category: 'ASSOCIATION',
    eventDate: '2026-09-12',
    status: 'UPCOMING',
    coordinatorFacultyId: 'FAC-05',
    description: 'Demonstration entry for department association technical session. Replace with official schedule.',
    participantCount: 0,
    participants: [],
    photos: [],
    reportName: '',
    isPublished: true,
    isDemoData: true,
  },
  {
    id: 'EV-02',
    title: 'CCNA Networking Hands-On Workshop (DEMO)',
    category: 'CCNA_ACTIVITY',
    eventDate: '2026-08-05',
    status: 'COMPLETED',
    coordinatorFacultyId: 'FAC-02',
    description: 'Demonstration entry for CCNA technical course activity conducted in the Computer Networking Lab.',
    participantCount: 2,
    participants: ['STU-D3', 'STU-D4'],
    photos: [],
    reportName: 'demo-workshop-summary.pdf',
    isPublished: true,
    isDemoData: true,
  },
];

// Industry Interaction A: Technical Courses, Configurable MOE, Journals & Publications
export const INITIAL_TECHNICAL_ITEMS = [
  {
    id: 'TI-01',
    itemType: 'TECHNICAL_COURSE',
    title: 'CCNA: Introduction to Networks (DEMO)',
    facultyId: 'FAC-02',
    itemDate: '2026-07-20',
    referenceInfo: 'Cisco Networking Academy — Technical Course (Not a Lab)',
    description: 'Demonstration record of technical course conducted for DCN students.',
    customFields: {},
    documentName: '',
    isPublished: true,
    isDemoData: true,
  },
  {
    id: 'TI-02',
    itemType: 'MOE',
    title: 'Sample MOE Entry (Configurable — Pending Definition)',
    facultyId: 'FAC-01',
    itemDate: '2026-08-10',
    referenceInfo: 'Pending department confirmation of MOE meaning & fields',
    description: 'Placeholder DEMO record demonstrating configurable MOE fields managed by Administrator.',
    customFields: { 'Partner / Reference': 'To be confirmed', 'Category / Scope': 'Configurable', 'Outcome Summary': 'Pending confirmation' },
    documentName: '',
    isPublished: true,
    isDemoData: true,
  },
  {
    id: 'TI-03',
    itemType: 'JOURNAL',
    title: 'Sample Networking Publication Entry (DEMO)',
    facultyId: 'FAC-01',
    itemDate: '2026-06-15',
    referenceInfo: 'Demo Reference — Replace with verified DOI / Journal name',
    description: 'Demonstration faculty journal record updated by Administrator.',
    customFields: {},
    documentName: '',
    isPublished: true,
    isDemoData: true,
  },
];

// Industry Interaction B: Industrial Visits (Dedicated Subsection — In-Charge Faculty edits!)
export const INITIAL_INDUSTRIAL_VISITS = [
  {
    id: 'IV-01',
    title: 'Sample Data Center Industrial Visit (DEMO)',
    industryName: 'Sample Tech Park / Data Center (DEMO)',
    location: 'Coimbatore (DEMO)',
    visitDate: '2026-09-25',
    durationDays: 1,
    classGroupId: 'CG-2A',
    inChargeFacultyId: 'FAC-03',
    participantStudentIds: ['STU-D3', 'STU-D4'],
    transportDetails: 'Department arranged bus (DEMO — update actual details)',
    purpose: 'Observe enterprise switching racks, cooling, and network operations center workflows.',
    description: 'Assigned In-Charge Faculty (Ms. Meenakshi P) can update this visit record directly.',
    photos: [],
    reportName: '',
    isPublished: true,
    isDemoData: true,
  },
];

// Project Management (Configurable per year; Individual & Team supported)
// implementationType: 'HARDWARE' | 'SOFTWARE' | 'BOTH'
export const INITIAL_PROJECTS = [
  {
    id: 'PRJ-01',
    teamCode: 'TEAM-01',
    title: 'Smart Campus Wi-Fi Coverage Mapper (DEMO)',
    category: 'Mini / Capstone (DEMO)',
    domain: 'Wireless Networking',
    implementationType: 'BOTH',
    abstract: 'DEMO ABSTRACT: This project designs a portable ESP32-based signal surveyor paired with a lightweight web heatmap dashboard to map Wi-Fi RSSI coverage, dead zones, and channel congestion across classrooms and corridors. The hardware node periodically samples nearby access point metrics and forwards telemetry to a central collector so the department can visualize coverage gaps and optimize access-point placement without expensive commercial survey kits.',
    description: 'Demonstration project entry tracking milestones, report, and PPT submissions.',
    academicBatch: '2024–2027',
    classGroupId: 'CG-3A',
    projectType: 'TEAM',
    guideFacultyId: 'FAC-04',
    memberStudentIds: ['STU-D5', 'STU-D6'],
    startDate: '2026-07-15',
    deadlineDate: '2027-02-28',
    progressPct: 45,
    status: 'IN_PROGRESS',
    approvedBy: '',
    submissions: [
      { id: 'SUB-1', type: 'PROPOSAL', title: 'Project Proposal', dueDate: '2026-08-10', submittedAt: '2026-08-08', status: 'SUBMITTED', fileName: 'demo-proposal.pdf', remarks: 'Reviewed (DEMO)' },
      { id: 'SUB-2', type: 'INTERMEDIATE_DOC', title: 'First Review Document', dueDate: '2026-10-15', submittedAt: null, status: 'PENDING', fileName: '', remarks: '' },
      { id: 'SUB-3', type: 'FINAL_REPORT', title: 'Final Project Report', dueDate: '2027-02-15', submittedAt: null, status: 'PENDING', fileName: '', remarks: '' },
      { id: 'SUB-4', type: 'PPT', title: 'Presentation PPT', dueDate: '2027-02-25', submittedAt: null, status: 'PENDING', fileName: '', remarks: '' },
    ],
    isDemoData: true,
  },
  {
    id: 'PRJ-02',
    teamCode: 'TEAM-02',
    title: 'IoT Server Rack Temperature & Humidity Monitor (DEMO)',
    category: 'Mini Project (DEMO)',
    domain: 'IoT Systems',
    implementationType: 'HARDWARE',
    abstract: 'DEMO ABSTRACT: A standalone hardware monitoring node built with environmental sensors, microcontroller relay control, and local OLED/buzzer alerts to protect departmental networking racks from overheating or power interruptions. Threshold violations trigger instant LED and audible warnings for lab technicians during active laboratory sessions.',
    description: 'Hardware-focused sensor rack alert prototype for lab demonstration.',
    academicBatch: '2025–2028',
    classGroupId: 'CG-2A',
    projectType: 'TEAM',
    guideFacultyId: 'FAC-03',
    memberStudentIds: ['STU-D3', 'STU-D4'],
    startDate: '2026-08-01',
    deadlineDate: '2027-01-30',
    progressPct: 25,
    status: 'IN_PROGRESS',
    approvedBy: '',
    submissions: [
      { id: 'SUB-21', type: 'PROPOSAL', title: 'Project Proposal', dueDate: '2026-08-20', submittedAt: '2026-08-19', status: 'SUBMITTED', fileName: 'demo-iot-proposal.pdf', remarks: 'Approved (DEMO)' },
      { id: 'SUB-22', type: 'INTERMEDIATE_DOC', title: 'First Review Document', dueDate: '2026-11-10', submittedAt: null, status: 'PENDING', fileName: '', remarks: '' },
      { id: 'SUB-23', type: 'FINAL_REPORT', title: 'Final Project Report', dueDate: '2027-01-20', submittedAt: null, status: 'PENDING', fileName: '', remarks: '' },
      { id: 'SUB-24', type: 'PPT', title: 'Presentation PPT', dueDate: '2027-01-28', submittedAt: null, status: 'PENDING', fileName: '', remarks: '' },
    ],
    isDemoData: true,
  },
  {
    id: 'PRJ-03',
    teamCode: 'TEAM-03',
    title: 'LAN Subnet Calculator & Packet Audit Tool (DEMO)',
    category: 'Mini Project (DEMO)',
    domain: 'Network Security',
    implementationType: 'SOFTWARE',
    abstract: 'DEMO ABSTRACT: A browser-based software utility designed for diploma networking students to calculate VLSM/CIDR subnets, verify routing table overlaps, and inspect exported packet summary logs for common misconfigurations. The tool runs locally without external cloud dependencies and generates downloadable troubleshooting checklists for practical lab exercises.',
    description: 'Software-only educational networking utility (DEMO).',
    academicBatch: '2024–2027',
    classGroupId: 'CG-3A',
    projectType: 'TEAM',
    guideFacultyId: 'FAC-04',
    memberStudentIds: ['STU-D5'],
    startDate: '2026-07-20',
    deadlineDate: '2027-02-10',
    progressPct: 100,
    status: 'COMPLETED',
    approvedBy: 'HOD (Demo)',
    submissions: [
      { id: 'SUB-31', type: 'PROPOSAL', title: 'Project Proposal', dueDate: '2026-08-05', submittedAt: '2026-08-04', status: 'SUBMITTED', fileName: 'demo-subnet-prop.pdf', remarks: '' },
      { id: 'SUB-32', type: 'FINAL_REPORT', title: 'Final Project Report', dueDate: '2027-01-25', submittedAt: '2027-01-22', status: 'SUBMITTED', fileName: 'demo-subnet-report.pdf', remarks: '' },
      { id: 'SUB-33', type: 'PPT', title: 'Presentation PPT', dueDate: '2027-02-05', submittedAt: '2027-02-02', status: 'SUBMITTED', fileName: 'demo-subnet-ppt.pptx', remarks: '' },
    ],
    isDemoData: true,
  },
];

// Initial empty timetable list (no fabricated timetable treated as official!).
// Admin can upload CSV/Excel, run Constraint Generator, or click "Load Sample Draft" to test.
export const INITIAL_TIMETABLE_VERSIONS = [];

// User Accounts directory (Admin System Management)
export const INITIAL_USER_ACCOUNTS = [
  { id: 'USR-ADMIN', username: 'admin_dcn', fullName: 'Department Administrator (DEMO)', email: 'admin.dcn.demo@example.edu', role: 'ADMIN', status: 'ACTIVE', linkedId: null, isDemoData: true },
  { id: 'USR-HOD', username: 'hod_dcn', fullName: 'Dr. Kavitha Raman (Demo)', email: 'hod.dcn.demo@example.edu', role: 'HOD', status: 'ACTIVE', linkedId: 'FAC-01', isDemoData: true },
  { id: 'USR-TUT2', username: 'tutor_2a', fullName: 'Ms. Meenakshi P (Demo)', email: 'meenakshi.demo@example.edu', role: 'TUTOR', status: 'ACTIVE', linkedId: 'FAC-03', isDemoData: true },
  { id: 'USR-TUT1', username: 'tutor_1a', fullName: 'Mr. Aravindhan S (Demo)', email: 'aravindhan.demo@example.edu', role: 'TUTOR', status: 'ACTIVE', linkedId: 'FAC-02', isDemoData: true },
  { id: 'USR-TUT3', username: 'tutor_3a', fullName: 'Mr. Prakash K (Demo)', email: 'prakash.demo@example.edu', role: 'TUTOR', status: 'ACTIVE', linkedId: 'FAC-04', isDemoData: true },
  { id: 'USR-FAC', username: 'faculty_dcn', fullName: 'Ms. Divya Bharathi N (Demo)', email: 'divya.demo@example.edu', role: 'FACULTY', status: 'ACTIVE', linkedId: 'FAC-05', isDemoData: true },
  { id: 'USR-STU', username: 'demo25dcn201', fullName: 'Surya Prakash K (DEMO)', email: 'surya.d3@example.edu', role: 'STUDENT', status: 'ACTIVE', linkedId: 'STU-D3', isDemoData: true },
];

export const INITIAL_AUDIT_LOGS = [
  {
    id: 'AUD-001',
    at: new Date().toISOString(),
    actorName: 'System Baseline',
    actorRole: 'ADMIN',
    module: 'SYSTEM',
    action: 'INITIALIZED',
    entityId: 'DCN-V1',
    summary: 'Initialized DCN Department Management System workspace with clearly labelled DEMO DATA.',
  },
];
