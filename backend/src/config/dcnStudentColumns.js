/**
 * AUTHORITATIVE 62-COLUMN DCN STUDENT CONTRACT
 * Single source of truth mapped 1:1 to `DCN_Student_Records_Complete.xlsx` -> `Student Master Register` Row 4.
 *
 * Sensitivity tiers (enforced at backend API layer — least-privilege):
 *   - 'PUBLIC'    : Safe directory metadata (Roll No, Name, Year, Entry Category, Gender, Course/Branch)
 *   - 'INTERNAL'  : Operational/academic data (DOB, Blood Group, EMIS, UMIS, Contacts, Studies, Student Photo)
 *   - 'SENSITIVE' : Protected PII (Aadhaar, Bank A/c & IFSC, Community, Religion, Disability, Income,
 *                   Addresses, Parent Photos) — hidden from FACULTY, masked by default, audited on reveal.
 */

const STUDENT_COLUMNS_62 = [
  { col: 1, excel: 'S.No', fe: 'sourceSerialNo', be: 'source_serial_no', db: 'source_serial_no', section: 'IDENTITY', sensitivity: 'PUBLIC' },
  { col: 2, excel: 'Roll No', fe: 'rollNo', be: 'roll_no', db: 'roll_number', section: 'IDENTITY', sensitivity: 'PUBLIC' },
  { col: 3, excel: 'Student Name', fe: 'studentName', be: 'student_name', db: 'full_name', section: 'IDENTITY', sensitivity: 'PUBLIC' },
  { col: 4, excel: 'Student Photo', fe: 'studentPhotoRef', be: 'student_photo_ref', db: 'student_photo_path', section: 'PHOTOS', sensitivity: 'INTERNAL', isPhoto: true, photoRole: 'student' },
  { col: 5, excel: 'Father Photo', fe: 'fatherPhotoRef', be: 'father_photo_ref', db: 'father_photo_path', section: 'PHOTOS', sensitivity: 'SENSITIVE', isPhoto: true, photoRole: 'father' },
  { col: 6, excel: 'Mother Photo', fe: 'motherPhotoRef', be: 'mother_photo_ref', db: 'mother_photo_path', section: 'PHOTOS', sensitivity: 'SENSITIVE', isPhoto: true, photoRole: 'mother' },
  { col: 7, excel: 'Entry Category', fe: 'entryCategory', be: 'entry_category', db: 'entry_category_label', section: 'PERSONAL', sensitivity: 'PUBLIC' },
  { col: 8, excel: 'Form Type', fe: 'formType', be: 'form_type', db: 'form_type', section: 'PERSONAL', sensitivity: 'INTERNAL' },
  { col: 9, excel: 'Course', fe: 'course', be: 'course', db: 'course', section: 'PERSONAL', sensitivity: 'PUBLIC' },
  { col: 10, excel: 'Branch', fe: 'branch', be: 'branch', db: 'branch', section: 'PERSONAL', sensitivity: 'PUBLIC' },
  { col: 11, excel: 'Period of Study', fe: 'periodOfStudy', be: 'period_of_study', db: 'period_of_study', section: 'PERSONAL', sensitivity: 'PUBLIC' },
  { col: 12, excel: 'Date of Birth', fe: 'dateOfBirth', be: 'date_of_birth', db: 'date_of_birth_raw', section: 'PERSONAL', sensitivity: 'INTERNAL' },
  { col: 13, excel: 'Gender', fe: 'gender', be: 'gender', db: 'gender', section: 'PERSONAL', sensitivity: 'PUBLIC' },
  { col: 14, excel: 'Blood Group', fe: 'bloodGroup', be: 'blood_group', db: 'blood_group', section: 'PERSONAL', sensitivity: 'INTERNAL' },
  { col: 15, excel: 'Religion', fe: 'religion', be: 'religion', db: 'religion', section: 'PERSONAL', sensitivity: 'SENSITIVE' },
  { col: 16, excel: 'Community / Caste', fe: 'communityCaste', be: 'community_caste', db: 'community_category', section: 'PERSONAL', sensitivity: 'SENSITIVE' },
  { col: 17, excel: 'Differently Abled', fe: 'differentlyAbled', be: 'differently_abled', db: 'differently_abled', section: 'PERSONAL', sensitivity: 'SENSITIVE' },
  { col: 18, excel: 'Aadhaar Number', fe: 'aadhaarNumber', be: 'aadhaar_number', db: 'aadhaar_number', section: 'IDS_BANK', sensitivity: 'SENSITIVE', masked: 'aadhaar' },
  { col: 19, excel: 'EMIS ID', fe: 'emisId', be: 'emis_id', db: 'emis_id', section: 'IDS_BANK', sensitivity: 'INTERNAL' },
  { col: 20, excel: 'UMIS ID', fe: 'umisId', be: 'umis_id', db: 'umis_id', section: 'IDS_BANK', sensitivity: 'INTERNAL' },
  { col: 21, excel: 'Bank A/c No.', fe: 'bankAccountNumber', be: 'bank_account_number', db: 'bank_account_number', section: 'IDS_BANK', sensitivity: 'SENSITIVE', masked: 'bank' },
  { col: 22, excel: 'Bank / Branch & IFSC Code', fe: 'bankBranchIfsc', be: 'bank_branch_ifsc', db: 'bank_branch_ifsc', section: 'IDS_BANK', sensitivity: 'SENSITIVE', masked: 'ifsc' },
  { col: 23, excel: 'Mother Tongue', fe: 'motherTongue', be: 'mother_tongue', db: 'mother_tongue', section: 'PERSONAL', sensitivity: 'INTERNAL' },
  { col: 24, excel: 'Nationality', fe: 'nationality', be: 'nationality', db: 'nationality', section: 'PERSONAL', sensitivity: 'INTERNAL' },
  { col: 25, excel: 'Day Scholar / Hostel', fe: 'dayScholarHostel', be: 'day_scholar_hostel', db: 'day_scholar_hostel', section: 'PERSONAL', sensitivity: 'INTERNAL' },
  { col: 26, excel: 'Email ID', fe: 'emailId', be: 'email_id', db: 'email', section: 'CONTACT', sensitivity: 'INTERNAL' },
  { col: 27, excel: 'Student Mobile', fe: 'studentMobile', be: 'student_mobile', db: 'phone', section: 'FAMILY', sensitivity: 'INTERNAL' },
  { col: 28, excel: 'Father / Guardian Name', fe: 'fatherGuardianName', be: 'father_guardian_name', db: 'parent_name', section: 'FAMILY', sensitivity: 'INTERNAL' },
  { col: 29, excel: 'Father Mobile', fe: 'fatherMobile', be: 'father_mobile', db: 'father_mobile', section: 'FAMILY', sensitivity: 'INTERNAL' },
  { col: 30, excel: 'Mother Name', fe: 'motherName', be: 'mother_name', db: 'mother_name', section: 'FAMILY', sensitivity: 'INTERNAL' },
  { col: 31, excel: 'Mother Mobile', fe: 'motherMobile', be: 'mother_mobile', db: 'mother_mobile', section: 'FAMILY', sensitivity: 'INTERNAL' },
  { col: 32, excel: 'Other Mobile / Phone (R/O)', fe: 'otherMobilePhone', be: 'other_mobile_phone', db: 'other_phone', section: 'FAMILY', sensitivity: 'INTERNAL' },
  { col: 33, excel: 'Occupation & Annual Income', fe: 'occupationAndIncome', be: 'occupation_and_income', db: 'occupation_and_income', section: 'FAMILY', sensitivity: 'SENSITIVE' },
  { col: 34, excel: 'Residential Address', fe: 'residentialAddress', be: 'residential_address', db: 'current_address', section: 'ADDRESS', sensitivity: 'SENSITIVE' },
  { col: 35, excel: 'Residential Pin', fe: 'residentialPin', be: 'residential_pin', db: 'residential_pin', section: 'ADDRESS', sensitivity: 'SENSITIVE' },
  { col: 36, excel: 'Change of Address', fe: 'changeOfAddress', be: 'change_of_address', db: 'change_of_address', section: 'ADDRESS', sensitivity: 'SENSITIVE' },
  { col: 37, excel: 'Change Pin', fe: 'changePin', be: 'change_pin', db: 'change_pin', section: 'ADDRESS', sensitivity: 'SENSITIVE' },
  { col: 38, excel: 'Permanent Address', fe: 'permanentAddress', be: 'permanent_address', db: 'permanent_address', section: 'ADDRESS', sensitivity: 'SENSITIVE' },
  { col: 39, excel: 'Permanent Pin', fe: 'permanentPin', be: 'permanent_pin', db: 'permanent_pin', section: 'ADDRESS', sensitivity: 'SENSITIVE' },
  { col: 40, excel: 'SSLC Period', fe: 'sslcPeriod', be: 'sslc_period', db: 'sslc_json.period', section: 'SSLC', sensitivity: 'INTERNAL' },
  { col: 41, excel: 'SSLC School', fe: 'sslcSchool', be: 'sslc_school', db: 'sslc_json.school', section: 'SSLC', sensitivity: 'INTERNAL' },
  { col: 42, excel: 'SSLC Marks', fe: 'sslcMarks', be: 'sslc_marks', db: 'sslc_json.marks', section: 'SSLC', sensitivity: 'INTERNAL' },
  { col: 43, excel: 'SSLC %', fe: 'sslcPercent', be: 'sslc_percent', db: 'sslc_json.percent', section: 'SSLC', sensitivity: 'INTERNAL' },
  { col: 44, excel: 'SSLC Reg. No.', fe: 'sslcRegNo', be: 'sslc_reg_no', db: 'sslc_json.regNo', section: 'SSLC', sensitivity: 'INTERNAL' },
  { col: 45, excel: 'SSLC Remarks', fe: 'sslcRemarks', be: 'sslc_remarks', db: 'sslc_json.remarks', section: 'SSLC', sensitivity: 'INTERNAL' },
  { col: 46, excel: 'ITI Period', fe: 'itiPeriod', be: 'iti_period', db: 'iti_json.period', section: 'ITI', sensitivity: 'INTERNAL' },
  { col: 47, excel: 'ITI School', fe: 'itiSchool', be: 'iti_school', db: 'iti_json.school', section: 'ITI', sensitivity: 'INTERNAL' },
  { col: 48, excel: 'ITI Marks', fe: 'itiMarks', be: 'iti_marks', db: 'iti_json.marks', section: 'ITI', sensitivity: 'INTERNAL' },
  { col: 49, excel: 'ITI %', fe: 'itiPercent', be: 'iti_percent', db: 'iti_json.percent', section: 'ITI', sensitivity: 'INTERNAL' },
  { col: 50, excel: 'ITI Reg. No.', fe: 'itiRegNo', be: 'iti_reg_no', db: 'iti_json.regNo', section: 'ITI', sensitivity: 'INTERNAL' },
  { col: 51, excel: 'ITI Remarks', fe: 'itiRemarks', be: 'iti_remarks', db: 'iti_json.remarks', section: 'ITI', sensitivity: 'INTERNAL' },
  { col: 52, excel: 'HSC / Voc Period', fe: 'hscPeriod', be: 'hsc_period', db: 'hsc_json.period', section: 'HSC', sensitivity: 'INTERNAL' },
  { col: 53, excel: 'HSC / Voc School', fe: 'hscSchool', be: 'hsc_school', db: 'hsc_json.school', section: 'HSC', sensitivity: 'INTERNAL' },
  { col: 54, excel: 'HSC / Voc Marks', fe: 'hscMarks', be: 'hsc_marks', db: 'hsc_json.marks', section: 'HSC', sensitivity: 'INTERNAL' },
  { col: 55, excel: 'HSC / Voc %', fe: 'hscPercent', be: 'hsc_percent', db: 'hsc_json.percent', section: 'HSC', sensitivity: 'INTERNAL' },
  { col: 56, excel: 'HSC / Voc Reg. No.', fe: 'hscRegNo', be: 'hsc_reg_no', db: 'hsc_json.regNo', section: 'HSC', sensitivity: 'INTERNAL' },
  { col: 57, excel: 'HSC / Voc Remarks', fe: 'hscRemarks', be: 'hsc_remarks', db: 'hsc_json.remarks', section: 'HSC', sensitivity: 'INTERNAL' },
  { col: 58, excel: 'Special Achievements', fe: 'specialAchievements', be: 'special_achievements', db: 'special_achievements', section: 'META', sensitivity: 'INTERNAL' },
  { col: 59, excel: 'Address at Time of Leaving', fe: 'addressAtLeaving', be: 'address_at_leaving', db: 'address_at_leaving', section: 'ADDRESS', sensitivity: 'SENSITIVE' },
  { col: 60, excel: 'Source Image File(s)', fe: 'sourceImageFiles', be: 'source_image_files', db: 'source_files_json', section: 'META', sensitivity: 'INTERNAL' },
  { col: 61, excel: 'Verification Status', fe: 'verificationStatus', be: 'verification_status', db: 'verification_status', section: 'META', sensitivity: 'INTERNAL' },
  { col: 62, excel: 'Verification Notes / Unclear Fields', fe: 'verificationNotes', be: 'verification_notes', db: 'verification_notes', section: 'META', sensitivity: 'INTERNAL' },
];

const PUBLIC_FE_FIELDS = new Set(STUDENT_COLUMNS_62.filter((c) => c.sensitivity === 'PUBLIC').map((c) => c.fe));
const SENSITIVE_FE_FIELDS = new Set(STUDENT_COLUMNS_62.filter((c) => c.sensitivity === 'SENSITIVE').map((c) => c.fe));
const REVEALABLE_SENSITIVE_FIELDS = new Set([
  'aadhaarNumber',
  'bankAccountNumber',
  'bankBranchIfsc',
  'religion',
  'communityCaste',
  'differentlyAbled',
  'occupationAndIncome',
  'residentialAddress',
  'residentialPin',
  'changeOfAddress',
  'changePin',
  'permanentAddress',
  'permanentPin',
  'addressAtLeaving',
  'fatherPhotoRef',
  'motherPhotoRef',
]);

function maskIdentifier(value, kind) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (raw.startsWith('enc:v1:')) return kind === 'ifsc' ? 'Encrypted (Reveal to view)' : 'XXXX [Encrypted]';
  if (raw.startsWith('[') && raw.endsWith(']')) return raw; // Already marked covered/unreadable
  if (kind === 'aadhaar') {
    const digits = raw.replace(/\D/g, '');
    if (digits.length >= 4) return `XXXX XXXX ${digits.slice(-4)}`;
    return 'XXXX XXXX [masked]';
  }
  if (kind === 'bank') {
    const digits = raw.replace(/\D/g, '');
    if (digits.length >= 4) return `${'X'.repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}`;
    return 'XXXX [masked]';
  }
  if (kind === 'ifsc') {
    return 'Restricted (Reveal to view)';
  }
  return '[Restricted]';
}

function redactStudentRecord(record, role, options = {}) {
  if (!record) return null;
  const r = String(role || '').toUpperCase();
  const revealed = options.revealedFields instanceof Set ? options.revealedFields : new Set(options.revealedFields || []);
  const allowAdminCommunityIncome = Boolean(options.adminCanViewCommunityIncome);

  // Ordinary FACULTY: strictly least-privilege non-sensitive directory view
  if (r === 'FACULTY') {
    const out = { id: record.id, classGroupId: record.classGroupId, yearOfStudy: record.yearOfStudy, status: record.status, isDemoData: record.isDemoData, isBasicViewOnly: true };
    for (const fe of PUBLIC_FE_FIELDS) {
      if (record[fe] !== undefined) out[fe] = record[fe];
    }
    return out;
  }

  const out = { ...record };

  // Never send raw sensitive fields unmasked by default unless explicitly revealed + authorized!
  if (out.aadhaarNumber && !revealed.has('aadhaarNumber')) {
    out.aadhaarNumber = out.aadhaarMaskedPreview || maskIdentifier(out.aadhaarNumber, 'aadhaar');
    out.aadhaarMasked = true;
  }
  if (out.bankAccountNumber && !revealed.has('bankAccountNumber')) {
    out.bankAccountNumber = out.bankAccountMaskedPreview || maskIdentifier(out.bankAccountNumber, 'bank');
    out.bankAccountMasked = true;
  }
  if (out.bankBranchIfsc && !revealed.has('bankBranchIfsc')) {
    out.bankBranchIfsc = out.bankIfscMaskedPreview || maskIdentifier(out.bankBranchIfsc, 'ifsc');
    out.bankIfscMasked = true;
  }

  // ADMIN toggle for community/income confidentiality
  if (r === 'ADMIN' && !allowAdminCommunityIncome) {
    if (!revealed.has('communityCaste')) {
      out.communityCaste = '[Restricted by policy]';
      out.communityRestricted = true;
    }
    if (!revealed.has('occupationAndIncome')) {
      out.occupationAndIncome = '[Restricted by policy]';
      out.incomeRestricted = true;
    }
  }

  return out;
}

module.exports = {
  STUDENT_COLUMNS_62,
  PUBLIC_FE_FIELDS,
  SENSITIVE_FE_FIELDS,
  REVEALABLE_SENSITIVE_FIELDS,
  maskIdentifier,
  redactStudentRecord,
};
