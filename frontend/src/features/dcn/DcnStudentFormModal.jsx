import React, { useState, useEffect } from 'react';
import { Camera, User, Shield, Users, MapPin, GraduationCap, Award } from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { EMPTY_EDUCATION_BLOCK, extractRollToken } from '../../data/dcnStudentSchema';

const TABS = [
  { id: 'identity', label: '1. Identity & Photos', icon: Camera },
  { id: 'personal', label: '2. Personal & Community', icon: User },
  { id: 'ids', label: '3. Govt IDs & Bank', icon: Shield },
  { id: 'family', label: '4. Family & Mobiles', icon: Users },
  { id: 'addresses', label: '5. Addresses', icon: MapPin },
  { id: 'education', label: '6. Studies & Notes', icon: GraduationCap },
];

const BLANK_EDU = EMPTY_EDUCATION_BLOCK();

export function makeEmptyStudentForm62(defaultGroup) {
  return {
    id: null,
    sourceSerialNo: '',
    rollNo: '',
    registerNumber: '',
    studentName: '',
    studentPhotoRef: null,
    fatherPhotoRef: null,
    motherPhotoRef: null,
    entryCategory: 'Regular (2024-2027)',
    admissionType: 'REGULAR',
    formType: 'AC/06 / 02.05.2018',
    course: 'Diploma',
    branch: 'DCN',
    periodOfStudy: defaultGroup?.batch || '2026-2029',
    classGroupId: defaultGroup?.id || 'CG-1A',
    yearOfStudy: defaultGroup?.yearOfStudy || 1,
    academicBatch: defaultGroup?.batch || '2026-2029',
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',
    religion: '',
    communityCaste: '',
    differentlyAbled: '',
    aadhaarNumber: '',
    emisId: '',
    umisId: '',
    bankAccountNumber: '',
    bankBranchIfsc: '',
    motherTongue: '',
    nationality: '',
    dayScholarHostel: '',
    emailId: '',
    studentMobile: '',
    fatherGuardianName: '',
    fatherMobile: '',
    motherName: '',
    motherMobile: '',
    otherMobilePhone: '',
    occupationAndIncome: '',
    residentialAddress: '',
    residentialPin: '',
    changeOfAddress: '',
    changePin: '',
    permanentAddress: '',
    permanentPin: '',
    sslc: { ...BLANK_EDU },
    iti: { ...BLANK_EDU },
    hsc: { ...BLANK_EDU },
    specialAchievements: '',
    addressAtLeaving: '',
    sourceImageFiles: '',
    verificationStatus: 'Verified',
    verificationNotes: '',
    status: 'ACTIVE',
  };
}

function getPhotoPreviewSrc(ref) {
  if (!ref) return null;
  if (typeof ref === 'string') return ref;
  return ref.dataUrl || ref.apiUrl || null;
}

function InputField({ label, value, onChange, type = 'text', required = false, mono = false, placeholder = '', className = '' }) {
  return (
    <div className={className}>
      <label className="font-semibold text-xs text-slate-600 dark:text-slate-300 block mb-1">{label}</label>
      <input
        type={type}
        required={required}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 ${mono ? 'font-mono' : ''}`}
      />
    </div>
  );
}

/**
 * Clean 6-section Student Form Modal covering ALL 62 authoritative Excel columns
 * without omission, flattening, or clutter.
 */
export function DcnStudentFormModal({
  isOpen,
  onClose,
  initialForm,
  editableClassGroups,
  onSubmit,
}) {
  const [tab, setTab] = useState('identity');
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    setForm(initialForm);
    setTab('identity');
  }, [initialForm, isOpen]);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));
  const setEdu = (level, field, val) =>
    setForm((f) => ({ ...f, [level]: { ...(f[level] || BLANK_EDU), [field]: val } }));

  const handlePhotoUpload = (roleKey, file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      set(roleKey, { dataUrl: reader.result, fileName: file.name, status: 'UPLOADED_LOCAL' });
    };
    reader.readAsDataURL(file);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const regNum = form.registerNumber?.trim() || extractRollToken(form.rollNo);
    onSubmit({
      ...form,
      registerNumber: regNum,
      fullName: form.studentName,
      rollNumber: form.rollNo,
      isDemoData: false,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={form.id ? `Edit Student — ${form.studentName || form.rollNo}` : 'Add DCN Student Record (62-Column Schema)'}
      description="All 62 authoritative Excel columns mapped across 6 organized sections. Original imported values are preserved separately."
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="dcn-student-62-form" variant="primary" size="sm">
            {form.id ? 'Save Changes' : 'Save Student'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {/* Section Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-700 pb-2.5">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? 'bg-[#0F172A] text-white dark:bg-brand-600'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <form id="dcn-student-62-form" onSubmit={handleFormSubmit} className="space-y-4 text-sm">
          {tab === 'identity' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <InputField label="S.No" value={form.sourceSerialNo} onChange={(v) => set('sourceSerialNo', v)} mono />
                <InputField label="Roll No *" value={form.rollNo} onChange={(v) => set('rollNo', v)} required mono placeholder="e.g. 24DC01 / 25CH02" />
                <InputField label="Student Name *" value={form.studentName} onChange={(v) => set('studentName', v)} required />
                <div>
                  <label className="font-semibold text-xs text-slate-600 dark:text-slate-300 block mb-1">Class Group (Years 1–3) *</label>
                  <select
                    value={form.classGroupId}
                    onChange={(e) => {
                      const g = editableClassGroups.find((c) => c.id === e.target.value);
                      setForm((f) => ({ ...f, classGroupId: e.target.value, yearOfStudy: g?.yearOfStudy || f.yearOfStudy, academicBatch: g?.batch || f.academicBatch }));
                    }}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                  >
                    {editableClassGroups.map((g) => <option key={g.id} value={g.id}>{g.code} — {g.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-xs text-slate-600 dark:text-slate-300 block mb-1">Entry Category</label>
                  <select
                    value={form.admissionType}
                    onChange={(e) => {
                      const lat = e.target.value === 'LATERAL_ENTRY';
                      setForm((f) => ({ ...f, admissionType: e.target.value, entryCategory: lat ? 'Lateral Entry (2025-2027)' : 'Regular (2024-2027)' }));
                    }}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                  >
                    <option value="REGULAR">Regular (2024-2027)</option>
                    <option value="LATERAL_ENTRY">Lateral Entry (2025-2027)</option>
                  </select>
                </div>
                <InputField label="Form Type" value={form.formType} onChange={(v) => set('formType', v)} placeholder="AC/06 / 02.05.2018" />
                <InputField label="Course" value={form.course} onChange={(v) => set('course', v)} />
                <InputField label="Branch" value={form.branch} onChange={(v) => set('branch', v)} />
                <InputField label="Period of Study" value={form.periodOfStudy} onChange={(v) => set('periodOfStudy', v)} placeholder="2024-2027" />
              </div>

              {/* 3 Passport Photo Slots: Student, Father, Mother */}
              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
                {[
                  { key: 'studentPhotoRef', label: 'Student Photo' },
                  { key: 'fatherPhotoRef', label: 'Father Photo (Sensitive)' },
                  { key: 'motherPhotoRef', label: 'Mother Photo (Sensitive)' },
                ].map((slot) => {
                  const preview = getPhotoPreviewSrc(form[slot.key]);
                  return (
                    <div key={slot.key} className="rounded-lg border border-slate-200 dark:border-slate-700 p-2.5 text-center space-y-2">
                      <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">{slot.label}</span>
                      <div className="w-20 h-24 mx-auto rounded border bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                        {preview ? (
                          <img src={preview} alt={slot.label} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-[10px] text-slate-400 px-1">No Photo</span>
                        )}
                      </div>
                      <label className="inline-block text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer">
                        Upload Image
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhotoUpload(slot.key, e.target.files?.[0])} />
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'personal' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <InputField label="Date of Birth" value={form.dateOfBirth} onChange={(v) => set('dateOfBirth', v)} placeholder="DD/MM/YYYY" mono />
              <InputField label="Gender" value={form.gender} onChange={(v) => set('gender', v)} placeholder="Male / Female / Blank" />
              <InputField label="Blood Group" value={form.bloodGroup} onChange={(v) => set('bloodGroup', v)} placeholder="O+ve" />
              <InputField label="Religion (Sensitive)" value={form.religion} onChange={(v) => set('religion', v)} />
              <InputField label="Community / Caste (Sensitive)" value={form.communityCaste} onChange={(v) => set('communityCaste', v)} />
              <InputField label="Differently Abled (Sensitive)" value={form.differentlyAbled} onChange={(v) => set('differentlyAbled', v)} placeholder="No / Yes" />
              <InputField label="Mother Tongue" value={form.motherTongue} onChange={(v) => set('motherTongue', v)} />
              <InputField label="Nationality" value={form.nationality} onChange={(v) => set('nationality', v)} />
              <InputField label="Day Scholar / Hostel" value={form.dayScholarHostel} onChange={(v) => set('dayScholarHostel', v)} />
              <InputField label="Email ID" value={form.emailId} onChange={(v) => set('emailId', v)} className="sm:col-span-2" />
              <div>
                <label className="font-semibold text-xs text-slate-600 dark:text-slate-300 block mb-1">Record Status</label>
                <select value={form.status} onChange={(e) => set('status', e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm">
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="ON_LEAVE">ON_LEAVE</option>
                  <option value="PASSED_OUT">PASSED_OUT</option>
                  <option value="DISCONTINUED">DISCONTINUED</option>
                </select>
              </div>
            </div>
          )}

          {tab === 'ids' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
                Sensitive identifiers (Aadhaar, Bank A/c No., IFSC) are automatically masked by default across all directory views and excluded from unrestricted CSV exports.
              </div>
              <InputField label="Aadhaar Number (Sensitive)" value={form.aadhaarNumber} onChange={(v) => set('aadhaarNumber', v)} mono />
              <InputField label="EMIS ID" value={form.emisId} onChange={(v) => set('emisId', v)} mono />
              <InputField label="UMIS ID" value={form.umisId} onChange={(v) => set('umisId', v)} mono />
              <InputField label="Bank A/c No. (Sensitive)" value={form.bankAccountNumber} onChange={(v) => set('bankAccountNumber', v)} mono />
              <InputField label="Bank / Branch & IFSC Code (Sensitive)" value={form.bankBranchIfsc} onChange={(v) => set('bankBranchIfsc', v)} className="sm:col-span-2" />
            </div>
          )}

          {tab === 'family' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InputField label="Student Mobile" value={form.studentMobile} onChange={(v) => set('studentMobile', v)} mono />
              <InputField label="Other Mobile / Phone (R/O)" value={form.otherMobilePhone} onChange={(v) => set('otherMobilePhone', v)} mono />
              <InputField label="Father / Guardian Name" value={form.fatherGuardianName} onChange={(v) => set('fatherGuardianName', v)} />
              <InputField label="Father Mobile" value={form.fatherMobile} onChange={(v) => set('fatherMobile', v)} mono />
              <InputField label="Mother Name" value={form.motherName} onChange={(v) => set('motherName', v)} />
              <InputField label="Mother Mobile" value={form.motherMobile} onChange={(v) => set('motherMobile', v)} mono />
              <InputField label="Occupation & Annual Income (Sensitive)" value={form.occupationAndIncome} onChange={(v) => set('occupationAndIncome', v)} className="sm:col-span-2" />
            </div>
          )}

          {tab === 'addresses' && (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <InputField label="Residential Address (Sensitive)" value={form.residentialAddress} onChange={(v) => set('residentialAddress', v)} className="sm:col-span-3" />
              <InputField label="Residential Pin" value={form.residentialPin} onChange={(v) => set('residentialPin', v)} mono />
              <InputField label="Change of Address (Sensitive)" value={form.changeOfAddress} onChange={(v) => set('changeOfAddress', v)} className="sm:col-span-3" />
              <InputField label="Change Pin" value={form.changePin} onChange={(v) => set('changePin', v)} mono />
              <InputField label="Permanent Address (Sensitive)" value={form.permanentAddress} onChange={(v) => set('permanentAddress', v)} className="sm:col-span-3" />
              <InputField label="Permanent Pin" value={form.permanentPin} onChange={(v) => set('permanentPin', v)} mono />
              <InputField label="Address at Time of Leaving (Sensitive)" value={form.addressAtLeaving} onChange={(v) => set('addressAtLeaving', v)} className="sm:col-span-4" />
            </div>
          )}

          {tab === 'education' && (
            <div className="space-y-4">
              {[
                { key: 'sslc', label: 'SSLC (10th)' },
                { key: 'iti', label: 'ITI (2 years)' },
                { key: 'hsc', label: 'HSC / Vocational' },
              ].map((lvl) => (
                <div key={lvl.key} className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-blue-300">{lvl.label}</div>
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                    <InputField label="Period" value={form[lvl.key]?.period} onChange={(v) => setEdu(lvl.key, 'period', v)} />
                    <InputField label="School" value={form[lvl.key]?.school} onChange={(v) => setEdu(lvl.key, 'school', v)} className="sm:col-span-2" />
                    <InputField label="Marks" value={form[lvl.key]?.marks} onChange={(v) => setEdu(lvl.key, 'marks', v)} mono />
                    <InputField label="%" value={form[lvl.key]?.percent} onChange={(v) => setEdu(lvl.key, 'percent', v)} mono />
                    <InputField label="Reg. No." value={form[lvl.key]?.regNo} onChange={(v) => setEdu(lvl.key, 'regNo', v)} mono />
                    <InputField label="Remarks" value={form[lvl.key]?.remarks} onChange={(v) => setEdu(lvl.key, 'remarks', v)} className="col-span-2 sm:col-span-6" />
                  </div>
                </div>
              ))}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <InputField label="Special Achievements" value={form.specialAchievements} onChange={(v) => set('specialAchievements', v)} />
                <InputField label="Source Image File(s)" value={form.sourceImageFiles} onChange={(v) => set('sourceImageFiles', v)} mono />
                <div>
                  <label className="font-semibold text-xs text-slate-600 dark:text-slate-300 block mb-1">Verification Status</label>
                  <select value={form.verificationStatus} onChange={(e) => set('verificationStatus', e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm">
                    <option value="Verified">Verified</option>
                    <option value="Review Needed">Review Needed</option>
                  </select>
                </div>
                <InputField label="Verification Notes / Unclear Fields" value={form.verificationNotes} onChange={(v) => set('verificationNotes', v)} />
              </div>
            </div>
          )}
        </form>
      </div>
    </Modal>
  );
}

export default DcnStudentFormModal;
