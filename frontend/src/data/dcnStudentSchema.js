/**
 * AUTHORITATIVE 62-COLUMN DCN STUDENT CONTRACT (Frontend Mirror)
 * Matches `DCN_Student_Records_Complete.xlsx` -> `Student Master Register` Row 4 verbatim.
 *
 * ZERO columns omitted, merged, or silently renamed.
 * Extensible across First, Second & Third Year DCN cohorts.
 */

export const STUDENT_COLUMNS_62 = [
  { col: 1, excel: 'S.No', fe: 'sourceSerialNo', section: 'IDENTITY', sensitivity: 'PUBLIC' },
  { col: 2, excel: 'Roll No', fe: 'rollNo', section: 'IDENTITY', sensitivity: 'PUBLIC' },
  { col: 3, excel: 'Student Name', fe: 'studentName', section: 'IDENTITY', sensitivity: 'PUBLIC' },
  { col: 4, excel: 'Student Photo', fe: 'studentPhotoRef', section: 'PHOTOS', sensitivity: 'INTERNAL', isPhoto: true, photoRole: 'student' },
  { col: 5, excel: 'Father Photo', fe: 'fatherPhotoRef', section: 'PHOTOS', sensitivity: 'SENSITIVE', isPhoto: true, photoRole: 'father' },
  { col: 6, excel: 'Mother Photo', fe: 'motherPhotoRef', section: 'PHOTOS', sensitivity: 'SENSITIVE', isPhoto: true, photoRole: 'mother' },
  { col: 7, excel: 'Entry Category', fe: 'entryCategory', section: 'PERSONAL', sensitivity: 'PUBLIC' },
  { col: 8, excel: 'Form Type', fe: 'formType', section: 'PERSONAL', sensitivity: 'INTERNAL' },
  { col: 9, excel: 'Course', fe: 'course', section: 'PERSONAL', sensitivity: 'PUBLIC' },
  { col: 10, excel: 'Branch', fe: 'branch', section: 'PERSONAL', sensitivity: 'PUBLIC' },
  { col: 11, excel: 'Period of Study', fe: 'periodOfStudy', section: 'PERSONAL', sensitivity: 'PUBLIC' },
  { col: 12, excel: 'Date of Birth', fe: 'dateOfBirth', section: 'PERSONAL', sensitivity: 'INTERNAL' },
  { col: 13, excel: 'Gender', fe: 'gender', section: 'PERSONAL', sensitivity: 'PUBLIC' },
  { col: 14, excel: 'Blood Group', fe: 'bloodGroup', section: 'PERSONAL', sensitivity: 'INTERNAL' },
  { col: 15, excel: 'Religion', fe: 'religion', section: 'PERSONAL', sensitivity: 'SENSITIVE' },
  { col: 16, excel: 'Community / Caste', fe: 'communityCaste', section: 'PERSONAL', sensitivity: 'SENSITIVE' },
  { col: 17, excel: 'Differently Abled', fe: 'differentlyAbled', section: 'PERSONAL', sensitivity: 'SENSITIVE' },
  { col: 18, excel: 'Aadhaar Number', fe: 'aadhaarNumber', section: 'IDS_BANK', sensitivity: 'SENSITIVE', masked: 'aadhaar' },
  { col: 19, excel: 'EMIS ID', fe: 'emisId', section: 'IDS_BANK', sensitivity: 'INTERNAL' },
  { col: 20, excel: 'UMIS ID', fe: 'umisId', section: 'IDS_BANK', sensitivity: 'INTERNAL' },
  { col: 21, excel: 'Bank A/c No.', fe: 'bankAccountNumber', section: 'IDS_BANK', sensitivity: 'SENSITIVE', masked: 'bank' },
  { col: 22, excel: 'Bank / Branch & IFSC Code', fe: 'bankBranchIfsc', section: 'IDS_BANK', sensitivity: 'SENSITIVE', masked: 'ifsc' },
  { col: 23, excel: 'Mother Tongue', fe: 'motherTongue', section: 'PERSONAL', sensitivity: 'INTERNAL' },
  { col: 24, excel: 'Nationality', fe: 'nationality', section: 'PERSONAL', sensitivity: 'INTERNAL' },
  { col: 25, excel: 'Day Scholar / Hostel', fe: 'dayScholarHostel', section: 'PERSONAL', sensitivity: 'INTERNAL' },
  { col: 26, excel: 'Email ID', fe: 'emailId', section: 'CONTACT', sensitivity: 'INTERNAL' },
  { col: 27, excel: 'Student Mobile', fe: 'studentMobile', section: 'FAMILY', sensitivity: 'INTERNAL' },
  { col: 28, excel: 'Father / Guardian Name', fe: 'fatherGuardianName', section: 'FAMILY', sensitivity: 'INTERNAL' },
  { col: 29, excel: 'Father Mobile', fe: 'fatherMobile', section: 'FAMILY', sensitivity: 'INTERNAL' },
  { col: 30, excel: 'Mother Name', fe: 'motherName', section: 'FAMILY', sensitivity: 'INTERNAL' },
  { col: 31, excel: 'Mother Mobile', fe: 'motherMobile', section: 'FAMILY', sensitivity: 'INTERNAL' },
  { col: 32, excel: 'Other Mobile / Phone (R/O)', fe: 'otherMobilePhone', section: 'FAMILY', sensitivity: 'INTERNAL' },
  { col: 33, excel: 'Occupation & Annual Income', fe: 'occupationAndIncome', section: 'FAMILY', sensitivity: 'SENSITIVE' },
  { col: 34, excel: 'Residential Address', fe: 'residentialAddress', section: 'ADDRESS', sensitivity: 'SENSITIVE' },
  { col: 35, excel: 'Residential Pin', fe: 'residentialPin', section: 'ADDRESS', sensitivity: 'SENSITIVE' },
  { col: 36, excel: 'Change of Address', fe: 'changeOfAddress', section: 'ADDRESS', sensitivity: 'SENSITIVE' },
  { col: 37, excel: 'Change Pin', fe: 'changePin', section: 'ADDRESS', sensitivity: 'SENSITIVE' },
  { col: 38, excel: 'Permanent Address', fe: 'permanentAddress', section: 'ADDRESS', sensitivity: 'SENSITIVE' },
  { col: 39, excel: 'Permanent Pin', fe: 'permanentPin', section: 'ADDRESS', sensitivity: 'SENSITIVE' },
  { col: 40, excel: 'SSLC Period', fe: 'sslcPeriod', section: 'SSLC', sensitivity: 'INTERNAL' },
  { col: 41, excel: 'SSLC School', fe: 'sslcSchool', section: 'SSLC', sensitivity: 'INTERNAL' },
  { col: 42, excel: 'SSLC Marks', fe: 'sslcMarks', section: 'SSLC', sensitivity: 'INTERNAL' },
  { col: 43, excel: 'SSLC %', fe: 'sslcPercent', section: 'SSLC', sensitivity: 'INTERNAL' },
  { col: 44, excel: 'SSLC Reg. No.', fe: 'sslcRegNo', section: 'SSLC', sensitivity: 'INTERNAL' },
  { col: 45, excel: 'SSLC Remarks', fe: 'sslcRemarks', section: 'SSLC', sensitivity: 'INTERNAL' },
  { col: 46, excel: 'ITI Period', fe: 'itiPeriod', section: 'ITI', sensitivity: 'INTERNAL' },
  { col: 47, excel: 'ITI School', fe: 'itiSchool', section: 'ITI', sensitivity: 'INTERNAL' },
  { col: 48, excel: 'ITI Marks', fe: 'itiMarks', section: 'ITI', sensitivity: 'INTERNAL' },
  { col: 49, excel: 'ITI %', fe: 'itiPercent', section: 'ITI', sensitivity: 'INTERNAL' },
  { col: 50, excel: 'ITI Reg. No.', fe: 'itiRegNo', section: 'ITI', sensitivity: 'INTERNAL' },
  { col: 51, excel: 'ITI Remarks', fe: 'itiRemarks', section: 'ITI', sensitivity: 'INTERNAL' },
  { col: 52, excel: 'HSC / Voc Period', fe: 'hscPeriod', section: 'HSC', sensitivity: 'INTERNAL' },
  { col: 53, excel: 'HSC / Voc School', fe: 'hscSchool', section: 'HSC', sensitivity: 'INTERNAL' },
  { col: 54, excel: 'HSC / Voc Marks', fe: 'hscMarks', section: 'HSC', sensitivity: 'INTERNAL' },
  { col: 55, excel: 'HSC / Voc %', fe: 'hscPercent', section: 'HSC', sensitivity: 'INTERNAL' },
  { col: 56, excel: 'HSC / Voc Reg. No.', fe: 'hscRegNo', section: 'HSC', sensitivity: 'INTERNAL' },
  { col: 57, excel: 'HSC / Voc Remarks', fe: 'hscRemarks', section: 'HSC', sensitivity: 'INTERNAL' },
  { col: 58, excel: 'Special Achievements', fe: 'specialAchievements', section: 'META', sensitivity: 'INTERNAL' },
  { col: 59, excel: 'Address at Time of Leaving', fe: 'addressAtLeaving', section: 'ADDRESS', sensitivity: 'SENSITIVE' },
  { col: 60, excel: 'Source Image File(s)', fe: 'sourceImageFiles', section: 'META', sensitivity: 'INTERNAL' },
  { col: 61, excel: 'Verification Status', fe: 'verificationStatus', section: 'META', sensitivity: 'INTERNAL' },
  { col: 62, excel: 'Verification Notes / Unclear Fields', fe: 'verificationNotes', section: 'META', sensitivity: 'INTERNAL' },
];

export const SENSITIVE_FIELDS = STUDENT_COLUMNS_62.filter((c) => c.sensitivity === 'SENSITIVE').map((c) => c.fe);
export const PUBLIC_FIELDS = STUDENT_COLUMNS_62.filter((c) => c.sensitivity === 'PUBLIC').map((c) => c.fe);

export function maskSensitiveValue(value, kind) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (raw.startsWith('enc:v1:')) return kind === 'ifsc' ? 'Encrypted (Reveal to view)' : 'XXXX [Encrypted]';
  if (raw.startsWith('[') && raw.endsWith(']')) return raw;
  if (kind === 'aadhaar') {
    const digits = raw.replace(/\D/g, '');
    return digits.length >= 4 ? `XXXX XXXX ${digits.slice(-4)}` : 'XXXX XXXX [masked]';
  }
  if (kind === 'bank') {
    const digits = raw.replace(/\D/g, '');
    return digits.length >= 4 ? `${'X'.repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}` : 'XXXX [masked]';
  }
  if (kind === 'ifsc') {
    return 'Masked — click Reveal (audited)';
  }
  return '[Restricted]';
}

/** Extract a base roll-number token dynamically (e.g. "24DC26 [verify...]" -> "24DC26"). */
export function extractRollToken(rollNo) {
  const raw = String(rollNo || '').trim().toUpperCase();
  if (!raw) return '';
  return raw.split(/\s+/)[0];
}

/** Empty 6-field qualification objects (never flattened!) */
export const EMPTY_EDUCATION_BLOCK = () => ({
  period: '',
  school: '',
  marks: '',
  percent: '',
  regNo: '',
  remarks: '',
});

/** Create a normalized record with all 62 columns + original/confirmed verification map. */
export function normalizeStudent62(raw = {}) {
  const sslc = {
    period: raw.sslc?.period ?? raw.sslcPeriod ?? raw.previousEducation?.tenthYear ?? '',
    school: raw.sslc?.school ?? raw.sslcSchool ?? raw.previousEducation?.tenthSchool ?? '',
    marks: raw.sslc?.marks ?? raw.sslcMarks ?? '',
    percent: raw.sslc?.percent ?? raw.sslcPercent ?? raw.previousEducation?.tenthPercent ?? '',
    regNo: raw.sslc?.regNo ?? raw.sslcRegNo ?? '',
    remarks: raw.sslc?.remarks ?? raw.sslcRemarks ?? '',
  };
  const iti = {
    period: raw.iti?.period ?? raw.itiPeriod ?? '',
    school: raw.iti?.school ?? raw.itiSchool ?? '',
    marks: raw.iti?.marks ?? raw.itiMarks ?? '',
    percent: raw.iti?.percent ?? raw.itiPercent ?? '',
    regNo: raw.iti?.regNo ?? raw.itiRegNo ?? '',
    remarks: raw.iti?.remarks ?? raw.itiRemarks ?? '',
  };
  const hsc = {
    period: raw.hsc?.period ?? raw.hscPeriod ?? raw.previousEducation?.twelfthYear ?? '',
    school: raw.hsc?.school ?? raw.hscSchool ?? raw.previousEducation?.twelfthSchool ?? '',
    marks: raw.hsc?.marks ?? raw.hscMarks ?? '',
    percent: raw.hsc?.percent ?? raw.hscPercent ?? raw.previousEducation?.twelfthPercent ?? '',
    regNo: raw.hsc?.regNo ?? raw.hscRegNo ?? '',
    remarks: raw.hsc?.remarks ?? raw.hscRemarks ?? '',
  };

  const rollNo = raw.rollNo ?? raw.rollNumber ?? '';
  const studentName = raw.studentName ?? raw.fullName ?? '';

  return {
    ...raw,
    // Keep legacy aliases synchronized for existing dashboards/search/components
    rollNumber: rollNo,
    fullName: studentName,
    registerNumber: raw.registerNumber || extractRollToken(rollNo) || raw.id || '',
    phone: raw.studentMobile ?? raw.phone ?? '',
    email: raw.emailId ?? raw.email ?? '',
    parentName: raw.fatherGuardianName ?? raw.parentName ?? '',
    parentPhone: raw.fatherMobile ?? raw.parentPhone ?? '',
    currentAddress: raw.residentialAddress ?? raw.currentAddress ?? '',
    permanentAddress: raw.permanentAddress ?? '',
    communityCategory: raw.communityCaste ?? raw.communityCategory ?? '',

    // Authoritative 62-column keys
    sourceSerialNo: raw.sourceSerialNo ?? '',
    rollNo,
    studentName,
    studentPhotoRef: raw.studentPhotoRef ?? raw.photoUrl ?? null,
    fatherPhotoRef: raw.fatherPhotoRef ?? null,
    motherPhotoRef: raw.motherPhotoRef ?? null,
    entryCategory:
      raw.entryCategory ||
      (raw.admissionType === 'LATERAL_ENTRY' ? 'Lateral Entry (2025-2027)' : 'Regular (2024-2027)'),
    formType: raw.formType ?? '',
    course: raw.course ?? 'Diploma',
    branch: raw.branch ?? 'DCN',
    periodOfStudy: raw.periodOfStudy ?? raw.academicBatch ?? '',
    dateOfBirth: raw.dateOfBirth ?? '',
    gender: raw.gender ?? '',
    bloodGroup: raw.bloodGroup ?? '',
    religion: raw.religion ?? '',
    communityCaste: raw.communityCaste ?? raw.communityCategory ?? '',
    differentlyAbled: raw.differentlyAbled ?? '',
    aadhaarNumber: raw.aadhaarNumber ?? '',
    emisId: raw.emisId ?? '',
    umisId: raw.umisId ?? '',
    bankAccountNumber: raw.bankAccountNumber ?? '',
    bankBranchIfsc: raw.bankBranchIfsc ?? '',
    motherTongue: raw.motherTongue ?? '',
    nationality: raw.nationality ?? '',
    dayScholarHostel: raw.dayScholarHostel ?? '',
    emailId: raw.emailId ?? raw.email ?? '',
    studentMobile: raw.studentMobile ?? raw.phone ?? '',
    fatherGuardianName: raw.fatherGuardianName ?? raw.parentName ?? '',
    fatherMobile: raw.fatherMobile ?? raw.parentPhone ?? '',
    motherName: raw.motherName ?? '',
    motherMobile: raw.motherMobile ?? '',
    otherMobilePhone: raw.otherMobilePhone ?? '',
    occupationAndIncome: raw.occupationAndIncome ?? raw.parentOccupation ?? '',
    residentialAddress: raw.residentialAddress ?? raw.currentAddress ?? '',
    residentialPin: raw.residentialPin ?? '',
    changeOfAddress: raw.changeOfAddress ?? '',
    changePin: raw.changePin ?? '',
    permanentPin: raw.permanentPin ?? '',
    sslc,
    sslcPeriod: sslc.period,
    sslcSchool: sslc.school,
    sslcMarks: sslc.marks,
    sslcPercent: sslc.percent,
    sslcRegNo: sslc.regNo,
    sslcRemarks: sslc.remarks,
    iti,
    itiPeriod: iti.period,
    itiSchool: iti.school,
    itiMarks: iti.marks,
    itiPercent: iti.percent,
    itiRegNo: iti.regNo,
    itiRemarks: iti.remarks,
    hsc,
    hscPeriod: hsc.period,
    hscSchool: hsc.school,
    hscMarks: hsc.marks,
    hscPercent: hsc.percent,
    hscRegNo: hsc.regNo,
    hscRemarks: hsc.remarks,
    specialAchievements: raw.specialAchievements ?? '',
    addressAtLeaving: raw.addressAtLeaving ?? '',
    sourceImageFiles: raw.sourceImageFiles ?? '',
    verificationStatus: raw.verificationStatus ?? 'Verified',
    verificationNotes: raw.verificationNotes ?? '',

    // Preserved Original vs Confirmed verification audit map (never silently overwritten!)
    originalValues: raw.originalValues || null,
    fieldVerifications: Array.isArray(raw.fieldVerifications) ? raw.fieldVerifications : [],
    verifiedBy: raw.verifiedBy || null,
    verifiedAt: raw.verifiedAt || null,
  };
}
