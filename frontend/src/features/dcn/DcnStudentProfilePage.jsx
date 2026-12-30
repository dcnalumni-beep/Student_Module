import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer, Trash2, ShieldAlert, FileText, Eye, CheckCircle2, Lock } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Card, CardContent } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { DemoBadge } from '../../components/ui/DemoBanner';
import { PrivateStudentPhoto } from '../../components/ui/PrivateStudentPhoto';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { dcnApi, extractApiError } from '../../services/dcnApi';
import { DCN_INSTITUTION } from '../../data/dcnDemoData';
import { normalizeStudent62, STUDENT_COLUMNS_62 } from '../../data/dcnStudentSchema';
import {
  useDcnState,
  applyStudentPrivacyMask,
  canViewFullStudentProfile,
  canEditStudentRecord,
  canRevealSensitive,
  canViewWardMeetings,
  getActiveTutorForClass,
  revealSensitiveFieldAudited,
  confirmFieldVerification,
  softDeleteStudent,
} from '../../services/dcnStore';

function SheetField({ label, value, rightAction = null }) {
  return (
    <div className="border-b border-slate-200 dark:border-slate-700/70 pb-1">
      <div className="flex items-center justify-between gap-1">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </span>
        {rightAction}
      </div>
      <div className="text-xs font-medium text-slate-900 dark:text-slate-100 mt-0.5 break-words">
        {value || '—'}
      </div>
    </div>
  );
}

function getPhotoUrl(ref) {
  if (!ref) return null;
  if (typeof ref === 'string') return ref;
  return ref.dataUrl || ref.apiUrl || null;
}

function PhotoFrame({ label, photoRef, studentId, photoRole, isLive }) {
  const url = getPhotoUrl(photoRef);
  return (
    <div className="flex flex-col items-center">
      {isLive ? (
        <PrivateStudentPhoto
          studentId={studentId}
          photoRole={photoRole}
          hasPhoto={Boolean(photoRef)}
          alt={label}
          fallbackLabel={`${label} Blank`}
          className="w-16 h-20 rounded border border-slate-400 dark:border-slate-600"
        />
      ) : (
        <div className="w-16 h-20 rounded border border-slate-400 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
          {url ? (
            <img src={url} alt={label} className="w-full h-full object-cover" />
          ) : (
            <span className="text-[8.5px] font-semibold uppercase text-center text-slate-400 px-1 leading-tight">
              {label}
              <br />
              Blank
            </span>
          )}
        </div>
      )}
      <span className="text-[8.5px] font-semibold uppercase tracking-wider text-slate-500 mt-0.5">{label}</span>
    </div>
  );
}

/**
 * CONSOLIDATED SINGLE-SHEET A4 PRINTABLE STUDENT PROFILE
 * Aligned 1:1 with ALL 62 columns of `DCN_Student_Records_Complete.xlsx`
 * (AC/06 & AC/06(01) official PSG Polytechnic layout).
 */
export function DcnStudentProfilePage() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const { user, isDemoSession } = useAuth();
  const { notify } = useNotification();
  const state = useDcnState();
  const [liveStudent, setLiveStudent] = useState(null);
  const [liveWardMeetings, setLiveWardMeetings] = useState([]);
  const [liveLoading, setLiveLoading] = useState(!isDemoSession);
  const [liveError, setLiveError] = useState('');

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [revealed, setRevealed] = useState({}); // { fieldName: unmaskedValue }
  const [printMode, setPrintMode] = useState('summary'); // 'summary' (1-page A4) | 'detailed' (multi-page all 62 fields)

  // Field verification workflow modal state (original value preserved!)
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyField, setVerifyField] = useState('dateOfBirth');
  const [verifyValue, setVerifyValue] = useState('');
  const [verifyNote, setVerifyNote] = useState('');

  const decoded = decodeURIComponent(studentId || '');

  const refreshLiveProfile = () => {
    if (isDemoSession || !decoded) return Promise.resolve();
    return dcnApi.getStudentById(decoded).then((data) => setLiveStudent(data));
  };

  useEffect(() => {
    let active = true;
    if (isDemoSession || !decoded) {
      setLiveLoading(false);
      return () => {};
    }
    setLiveLoading(true);
    setLiveError('');
    dcnApi
      .getStudentById(decoded)
      .then((data) => {
        if (active) setLiveStudent(data);
        if (active && ['HOD', 'TUTOR'].includes(user?.role)) {
          dcnApi.listWardMeetings()
            .then((wm) => {
              if (!active) return;
              const mine = (wm || [])
                .filter((w) => String(w.student_id) === String(data?.id))
                .map((w) => ({
                  id: w.id,
                  meetingDate: String(w.meeting_date || '').slice(0, 10),
                  purpose: w.purpose,
                  followUpStatus: w.follow_up_status,
                  confidentialDiscussion: w.confidential_discussion,
                }));
              setLiveWardMeetings(mine);
            })
            .catch(() => { if (active) setLiveWardMeetings([]); });
        }
      })
      .catch((err) => {
        if (active) {
          setLiveStudent(null);
          setLiveError(extractApiError(err, 'Student record could not be loaded.'));
        }
      })
      .finally(() => {
        if (active) setLiveLoading(false);
      });
    return () => { active = false; };
  }, [isDemoSession, decoded, user?.role]);

  const rawStudent = useMemo(
    () => (isDemoSession
      ? state.students.find((s) => s.id === decoded || s.registerNumber === decoded || s.rollNo === decoded)
      : liveStudent),
    [isDemoSession, state.students, decoded, liveStudent]
  );

  const inRecycleBin = useMemo(
    () => isDemoSession && !rawStudent && state.recycleBin.find((b) => b.student?.id === decoded || b.student?.registerNumber === decoded),
    [isDemoSession, rawStudent, state.recycleBin, decoded]
  );

  if (!isDemoSession && liveLoading) {
    return (
      <Card><CardContent className="py-16 text-center text-sm text-slate-500">Loading student profile from MySQL...</CardContent></Card>
    );
  }

  if (!isDemoSession && liveError) {
    return (
      <Card>
        <CardContent className="py-16 text-center space-y-3">
          <ShieldAlert className="w-10 h-10 text-rose-600 mx-auto" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{liveError}</p>
          <Button variant="outline" size="sm" icon={ArrowLeft} onClick={() => navigate('/students')}>Back to Student Database</Button>
        </CardContent>
      </Card>
    );
  }

  if (inRecycleBin) {
    return (
      <div className="space-y-6">
        <PageHeader title="Record in Recycle Bin" subtitle={`${inRecycleBin.student.fullName} is currently soft-deleted.`}>
          <Button variant="outline" size="sm" icon={ArrowLeft} onClick={() => navigate('/students')}>Back to Students</Button>
          <Button variant="primary" size="sm" onClick={() => navigate('/recycle-bin')}>Open Recycle Bin</Button>
        </PageHeader>
      </div>
    );
  }

  if (!rawStudent) {
    return (
      <Card>
        <CardContent className="py-16 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900 dark:text-white">Student record not found.</p>
          <Button variant="outline" size="sm" icon={ArrowLeft} onClick={() => navigate('/students')}>Back to Student Database</Button>
        </CardContent>
      </Card>
    );
  }

  if (isDemoSession && !canViewFullStudentProfile(state, user, rawStudent)) {
    return (
      <Card>
        <CardContent className="py-16 text-center space-y-3">
          <ShieldAlert className="w-10 h-10 text-rose-600 mx-auto" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Access Denied</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Your role ({user?.role}) is not authorized to view the full profile of <strong>{rawStudent.studentName || rawStudent.fullName}</strong>.
          </p>
          <Button variant="outline" size="sm" icon={ArrowLeft} onClick={() => navigate('/students')}>Return to Student Database</Button>
        </CardContent>
      </Card>
    );
  }

  const normalizedRaw = normalizeStudent62(rawStudent);
  const student = isDemoSession ? applyStudentPrivacyMask(rawStudent, state, user) : normalizedRaw;
  const classGroup = isDemoSession
    ? state.classGroups.find((c) => String(c.id) === String(student.classGroupId))
    : (rawStudent.classCode ? { code: rawStudent.classCode, name: rawStudent.className || '' } : null);
  const tutorDisplayName = isDemoSession
    ? (getActiveTutorForClass(state, student.classGroupId)?.faculty?.fullName || 'Unassigned')
    : (rawStudent.tutorName || 'Unassigned');
  const tutorDisplayContact = isDemoSession
    ? (getActiveTutorForClass(state, student.classGroupId)?.faculty?.phone || getActiveTutorForClass(state, student.classGroupId)?.faculty?.email || '—')
    : (rawStudent.tutorContact || '—');

  const canEdit = isDemoSession
    ? canEditStudentRecord(state, user, rawStudent)
    : ['ADMIN', 'TUTOR'].includes(user?.role);
  const allowReveal = isDemoSession
    ? canRevealSensitive(state, user, rawStudent)
    : ['ADMIN', 'HOD', 'TUTOR', 'STUDENT'].includes(user?.role);
  const canVerify = ['ADMIN', 'HOD'].includes(user?.role) || (user?.role === 'TUTOR' && canEdit);
  const showConfidentialWard = canViewWardMeetings(state, user, student.classGroupId);
  const wardMeetings = showConfidentialWard
    ? (isDemoSession ? state.wardMeetings.filter((w) => w.studentId === student.id) : liveWardMeetings)
    : [];

  const handleReveal = async (fieldName) => {
    try {
      let val;
      if (isDemoSession) {
        val = revealSensitiveFieldAudited(user, student.id, fieldName, 'Viewed on Single-Sheet Student Profile');
      } else {
        const res = await dcnApi.revealSensitiveField(student.id, fieldName, 'Viewed on Single-Sheet Student Profile');
        val = res?.value ?? '';
      }
      setRevealed((r) => ({ ...r, [fieldName]: val }));
      notify.success(`Sensitive field [${fieldName}] revealed and audit-logged.`);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const renderRevealBtn = (fieldName, isMasked) => {
    if (!allowReveal || !isMasked || revealed[fieldName] !== undefined) return null;
    return (
      <button
        type="button"
        onClick={() => handleReveal(fieldName)}
        className="print:hidden inline-flex items-center gap-0.5 text-[9px] font-semibold text-blue-600 hover:underline"
        title="Reveal sensitive field (audit-logged)"
      >
        <Lock className="w-2.5 h-2.5" /> Reveal
      </button>
    );
  };

  const openVerifyModal = (fieldKey = 'dateOfBirth') => {
    setVerifyField(fieldKey);
    setVerifyValue(String(normalizedRaw[fieldKey] ?? ''));
    setVerifyNote('');
    setVerifyOpen(true);
  };

  const triggerPrint = (mode) => {
    setPrintMode(mode);
    setTimeout(() => window.print(), 80);
  };

  const handleConfirmVerify = async (e) => {
    e.preventDefault();
    const colMeta = STUDENT_COLUMNS_62.find((c) => c.fe === verifyField);
    try {
      if (isDemoSession) {
        confirmFieldVerification(user, student.id, {
          fieldName: verifyField,
          excelColumn: colMeta?.excel || verifyField,
          confirmedValue: verifyValue,
          notes: verifyNote,
        });
      } else {
        await dcnApi.verifyStudentField(student.id, {
          fieldName: verifyField,
          excelColumn: colMeta?.excel || verifyField,
          confirmedValue: verifyValue,
          notes: verifyNote,
        });
        await refreshLiveProfile();
      }
      notify.success(`Confirmed [${colMeta?.excel || verifyField}]. Original value preserved.`);
      setVerifyOpen(false);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleConfirmDelete = async () => {
    try {
      if (isDemoSession) {
        softDeleteStudent(user, student.id, deleteReason);
      } else {
        await dcnApi.softDeleteStudent(student.id, deleteReason || 'Removed from profile');
      }
      notify.success(`Moved ${student.studentName} to Recycle Bin.`);
      navigate('/students');
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const isStudentRole = user?.role === 'STUDENT';
  const aadhaarDisplay = revealed.aadhaarNumber ?? student.aadhaarNumber;
  const bankDisplay = revealed.bankAccountNumber ?? student.bankAccountNumber;
  const ifscDisplay = revealed.bankBranchIfsc ?? student.bankBranchIfsc;

  const verifyColMeta = STUDENT_COLUMNS_62.find((c) => c.fe === verifyField);
  const originalSnapshotValue =
    normalizedRaw.originalValues?.[verifyColMeta?.excel] ?? normalizedRaw[verifyField] ?? '';

  return (
    <div className="space-y-4 pb-10">
      {/* Screen-only action header */}
      <div className="print:hidden">
        <PageHeader
          title="Single-Sheet Student Profile (62-Column A4)"
          subtitle={`${student.studentName} • ${student.rollNo || student.registerNumber} • ${classGroup?.code || 'DCN'}`}
          breadcrumbs={[
            { label: 'Dashboard', to: '/' },
            { label: 'Student Database', to: '/students' },
            { label: student.rollNo || student.registerNumber },
          ]}
          badge={
            student.isDemoData
              ? <DemoBadge />
              : student.verificationStatus === 'Review Needed'
              ? <Badge variant="warning" size="xs">Review Needed</Badge>
              : <Badge variant="success" size="xs">Verified</Badge>
          }
        >
          <Button variant="outline" size="sm" icon={ArrowLeft} onClick={() => navigate('/students')}>Back</Button>
          {canVerify && (
            <Button variant="secondary" size="sm" icon={CheckCircle2} onClick={() => openVerifyModal('dateOfBirth')}>
              Verify Field
            </Button>
          )}
          <Button variant="outline" size="sm" icon={Printer} onClick={() => triggerPrint('summary')}>
            Print A4 Summary
          </Button>
          <Button variant="primary" size="sm" icon={Printer} onClick={() => triggerPrint('detailed')}>
            Detailed Print (All 62)
          </Button>
          {canEdit && (
            <Button
              variant="outline"
              size="sm"
              icon={Trash2}
              onClick={() => setDeleteOpen(true)}
              className="border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50"
            >
              Delete
            </Button>
          )}
        </PageHeader>
      </div>

      {/* Screen-only Verification Banner if Review Needed */}
      {student.verificationStatus === 'Review Needed' && student.verificationNotes && (
        <div className="print:hidden rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex items-start justify-between gap-3">
          <div>
            <strong className="uppercase tracking-wider">Verification Required (Original Values Preserved):</strong>{' '}
            {student.verificationNotes}
          </div>
          {canVerify && (
            <Button variant="outline" size="xs" onClick={() => openVerifyModal('rollNo')}>Review</Button>
          )}
        </div>
      )}

      {/* CONSOLIDATED STUDENT RECORD — Readable 1-Page A4 Summary OR Multi-Page Full 62-Column Print */}
      <div className={`${printMode === 'detailed' ? 'a4-print-detailed' : 'a4-print-sheet'} rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-3 text-slate-900 dark:text-slate-100`}>
        {/* Header + 3 Framed Passport Photos (Student | Father | Mother) */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#0F172A] dark:border-slate-500 pb-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <img src="/psg-ptc-logo.png" alt="PSG Polytechnic College" className="w-11 h-11 object-contain border border-slate-200 rounded bg-white p-0.5 shrink-0" />
            <div className="space-y-0.5">
              <h1 className="text-sm sm:text-base font-bold tracking-tight text-[#0F172A] dark:text-white leading-tight">
                {DCN_INSTITUTION.institutionName} — {DCN_INSTITUTION.departmentName}
              </h1>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                {DCN_INSTITUTION.location} &bull; Form: {student.formType || 'AC/06'} &bull; S.No: {student.sourceSerialNo || '—'}
              </p>
              <div className="text-sm font-bold text-[#0F172A] dark:text-white pt-0.5">
                {student.studentName}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px]">
                <span className="font-mono font-bold text-blue-700 dark:text-blue-400">Roll No: {student.rollNo || student.registerNumber}</span>
                <span>Course: <strong>{student.course || 'Diploma'}</strong></span>
                <span>Branch: <strong>{student.branch || 'DCN'}</strong></span>
                <span>Period: <strong>{student.periodOfStudy || student.academicBatch}</strong></span>
                <span>Class: <strong>{classGroup?.code || '—'} (Yr {student.yearOfStudy})</strong></span>
                <span className="font-semibold text-indigo-700 dark:text-indigo-400">{student.entryCategory}</span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 shrink-0">
            <PhotoFrame label="Student" photoRef={student.studentPhotoRef} studentId={student.id} photoRole="student" isLive={!isDemoSession} />
            <PhotoFrame label="Father" photoRef={student.fatherPhotoRef} studentId={student.id} photoRole="father" isLive={!isDemoSession} />
            <PhotoFrame label="Mother" photoRef={student.motherPhotoRef} studentId={student.id} photoRole="mother" isLive={!isDemoSession} />
          </div>
        </div>

        {/* Section 1: Personal & Community Details */}
        <section className="space-y-1.5">
          <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-[#0F172A] dark:text-blue-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
            1. Personal &amp; Community Details
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-1.5 px-1">
            <SheetField label="Date of Birth" value={student.dateOfBirth} />
            <SheetField label="Gender" value={student.gender} />
            <SheetField label="Blood Group" value={student.bloodGroup} />
            <SheetField label="Religion" value={student.religion} />
            <SheetField label="Community / Caste" value={student.communityCaste} />
            <SheetField label="Differently Abled" value={student.differentlyAbled} />
            <SheetField label="Mother Tongue" value={student.motherTongue} />
            <SheetField label="Nationality" value={student.nationality} />
            <SheetField label="Day Scholar / Hostel" value={student.dayScholarHostel} />
            <SheetField label="Record Status" value={student.status} />
            <div className="col-span-2"><SheetField label="Email ID" value={student.emailId} /></div>
          </div>
        </section>

        {/* Section 2: Government IDs & Bank Details (Hidden in 1-page A4 summary print; included in Detailed Print & Online!) */}
        <section className={`space-y-1.5 ${printMode === 'summary' ? 'print:hidden' : ''}`}>
          <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-[#0F172A] dark:text-blue-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
            2. Government IDs &amp; Bank Details (Sensitive Fields Masked by Default)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-3 gap-y-1.5 px-1">
            <SheetField
              label="Aadhaar Number"
              value={aadhaarDisplay}
              rightAction={renderRevealBtn('aadhaarNumber', student.aadhaarMasked)}
            />
            <SheetField label="EMIS ID" value={student.emisId} />
            <SheetField label="UMIS ID" value={student.umisId} />
            <SheetField
              label="Bank A/c No."
              value={bankDisplay}
              rightAction={renderRevealBtn('bankAccountNumber', student.bankAccountMasked)}
            />
            <div className="sm:col-span-2">
              <SheetField
                label="Bank / Branch & IFSC Code"
                value={ifscDisplay}
                rightAction={renderRevealBtn('bankBranchIfsc', student.bankIfscMasked)}
              />
            </div>
          </div>
        </section>

        {/* Section 3: Family, Contact Numbers & Tutor */}
        <section className="space-y-1.5">
          <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-[#0F172A] dark:text-blue-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
            3. Family, Mobiles &amp; Assigned Tutor
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-1.5 px-1">
            <SheetField label="Father / Guardian Name" value={student.fatherGuardianName} />
            <SheetField label="Father Mobile" value={student.fatherMobile} />
            <SheetField label="Mother Name" value={student.motherName} />
            <SheetField label="Mother Mobile" value={student.motherMobile} />
            <SheetField label="Student Mobile" value={student.studentMobile} />
            <SheetField label="Other Mobile / Phone (R/O)" value={student.otherMobilePhone} />
            <div className="col-span-2"><SheetField label="Occupation & Annual Income" value={student.occupationAndIncome} /></div>
            <SheetField label="Current Class Tutor" value={tutorDisplayName} />
            <SheetField
              label="Tutor Contact"
              value={isStudentRole ? 'Via Department Office' : tutorDisplayContact}
            />
          </div>
        </section>

        {/* Section 4: Addresses */}
        <section className="space-y-1.5">
          <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-[#0F172A] dark:text-blue-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
            4. Residential, Change &amp; Permanent Addresses
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-x-3 gap-y-1.5 px-1">
            <div className="sm:col-span-3"><SheetField label="Residential Address" value={student.residentialAddress} /></div>
            <SheetField label="Residential Pin" value={student.residentialPin} />
            <div className="sm:col-span-3"><SheetField label="Change of Address" value={student.changeOfAddress} /></div>
            <SheetField label="Change Pin" value={student.changePin} />
            <div className="sm:col-span-3"><SheetField label="Permanent Address" value={student.permanentAddress} /></div>
            <SheetField label="Permanent Pin" value={student.permanentPin} />
            <div className="sm:col-span-4"><SheetField label="Address at Time of Leaving" value={student.addressAtLeaving} /></div>
          </div>
        </section>

        {/* Section 5: Details of Studies (Exact 6-field SSLC / ITI / HSC Table!) */}
        <section className="space-y-1.5">
          <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-[#0F172A] dark:text-blue-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
            5. Details of Studies (SSLC, ITI &amp; HSC / Vocational)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-slate-300 dark:border-slate-700 text-[11px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-left">
                  <th className="border border-slate-300 dark:border-slate-700 px-2 py-1 font-bold">Class</th>
                  <th className="border border-slate-300 dark:border-slate-700 px-2 py-1 font-bold">Period of Study</th>
                  <th className="border border-slate-300 dark:border-slate-700 px-2 py-1 font-bold">Name of School Studied</th>
                  <th className="border border-slate-300 dark:border-slate-700 px-2 py-1 font-bold">Marks</th>
                  <th className="border border-slate-300 dark:border-slate-700 px-2 py-1 font-bold">%</th>
                  <th className="border border-slate-300 dark:border-slate-700 px-2 py-1 font-bold">Reg. No.</th>
                  <th className="border border-slate-300 dark:border-slate-700 px-2 py-1 font-bold">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { label: 'SSLC (10th)', data: student.sslc },
                  { label: 'ITI (2 years)', data: student.iti },
                  { label: 'HSC / Voc', data: student.hsc },
                ].map((row) => (
                  <tr key={row.label}>
                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-1 font-semibold">{row.label}</td>
                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-1">{row.data?.period || '—'}</td>
                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-1">{row.data?.school || '—'}</td>
                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-1 font-mono">{row.data?.marks || '—'}</td>
                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-1 font-mono">{row.data?.percent || '—'}</td>
                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-1 font-mono">{row.data?.regNo || '—'}</td>
                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-1">{row.data?.remarks || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 6: Special Achievements, Source & Verification (Hidden in 1-page A4 summary print except achievements; full in Detailed Print!) */}
        <section className={`grid grid-cols-1 sm:grid-cols-3 gap-x-3 gap-y-1.5 px-1 ${printMode === 'summary' ? 'print:hidden' : ''}`}>
          <SheetField label="Special Achievements in School" value={student.specialAchievements} />
          <SheetField label="Source Image File(s)" value={student.sourceImageFiles} />
          <SheetField label="Verification Status" value={student.verificationStatus} />
          {student.verificationNotes && (
            <div className="sm:col-span-3">
              <SheetField label="Verification Notes / Unclear Fields" value={student.verificationNotes} />
            </div>
          )}
        </section>

        {/* Confidential Ward Meetings (HOD + Assigned Tutor ONLY) */}
        {showConfidentialWard && (
          <section className="space-y-1">
            <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-2 py-0.5 rounded">
              Confidential Ward Meeting Notes (HOD &amp; Assigned Tutor Only)
            </h2>
            {wardMeetings.length === 0 ? (
              <p className="text-[11px] text-slate-500 px-1">No confidential ward meeting notes recorded.</p>
            ) : (
              wardMeetings.map((w) => (
                <div key={w.id} className="text-[11px] border-b border-slate-100 dark:border-slate-800 pb-1 px-1">
                  <span className="font-mono font-semibold">{w.meetingDate}</span> — <strong>{w.purpose}</strong> ({w.followUpStatus}): {w.confidentialDiscussion}
                </div>
              ))
            )}
          </section>
        )}

        {/* Documents & Signature Strip */}
        {(student.documents || []).length > 0 && (
          <div className="flex flex-wrap gap-2 px-1 print:hidden">
            {student.documents.map((doc) => (
              <button key={doc.id} type="button" onClick={() => doc.imageDataUrl && setPreviewDoc(doc)} className="inline-flex items-center gap-1 px-2 py-1 rounded border text-[11px] hover:bg-slate-50 dark:hover:bg-slate-800">
                <FileText className="w-3 h-3" /> {doc.fileName || doc.docType}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-3 gap-6 pt-6 text-center text-[11px] text-slate-600 dark:text-slate-400">
          <div className="border-t border-slate-400 pt-1 font-semibold">Student Signature</div>
          <div className="border-t border-slate-400 pt-1 font-semibold">Class Tutor Signature</div>
          <div className="border-t border-slate-400 pt-1 font-semibold">HOD — DCN Signature</div>
        </div>
      </div>

      {/* Screen-only Field Verification History (Original vs Confirmed) */}
      {(normalizedRaw.fieldVerifications || []).length > 0 && (
        <Card className="print:hidden">
          <CardContent className="p-4 space-y-2 text-xs">
            <h3 className="font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Field Verification History (Original Imported Values Preserved)
            </h3>
            {normalizedRaw.fieldVerifications.map((v) => (
              <div key={v.id} className="border-b border-slate-100 dark:border-slate-800 pb-1.5 flex flex-wrap justify-between gap-2">
                <span>
                  <strong>{v.excelColumn}</strong>: <span className="line-through text-slate-400">{v.originalValue || '(blank)'}</span> &rarr; <strong className="text-emerald-700 dark:text-emerald-400">{v.confirmedValue || '(blank)'}</strong>
                  {v.verificationNotes && <span className="text-slate-500 ml-1">({v.verificationNotes})</span>}
                </span>
                <span className="text-slate-400">{v.verifiedBy} &bull; {new Date(v.verifiedAt).toLocaleString()}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Verify / Correct Field Modal (Preserves Original Value!) */}
      <Modal
        isOpen={verifyOpen}
        onClose={() => setVerifyOpen(false)}
        size="md"
        title="Verify & Confirm Student Field"
        description="Preserves the original imported value immutably while saving your confirmed correction."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setVerifyOpen(false)}>Cancel</Button>
            <Button type="submit" form="verify-field-form" variant="primary" size="sm">Confirm Correction</Button>
          </>
        }
      >
        <form id="verify-field-form" onSubmit={handleConfirmVerify} className="space-y-3 text-sm">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">Field to Verify</label>
            <select
              value={verifyField}
              onChange={(e) => {
                setVerifyField(e.target.value);
                setVerifyValue(String(normalizedRaw[e.target.value] ?? ''));
              }}
              className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700"
            >
              {STUDENT_COLUMNS_62.filter((c) => !c.isPhoto && c.col > 1).map((c) => (
                <option key={c.fe} value={c.fe}>{c.excel}</option>
              ))}
            </select>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-800 dark:border-slate-700 px-3 py-2 text-xs">
            <span className="text-slate-500 block">Original Imported Value (preserved):</span>
            <strong className="font-mono">{originalSnapshotValue || '(blank)'}</strong>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">Confirmed Value</label>
            <input value={verifyValue} onChange={(e) => setVerifyValue(e.target.value)} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1">Verification Notes</label>
            <input placeholder="e.g., Confirmed against original Aadhaar / birth certificate" value={verifyNote} onChange={(e) => setVerifyNote(e.target.value)} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        size="md"
        title="Move Student Record to Recycle Bin?"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="danger" size="sm" icon={Trash2} onClick={handleConfirmDelete}>Move to Recycle Bin</Button>
          </>
        }
      >
        <div className="space-y-3 text-sm">
          <p><strong>{student.studentName}</strong> ({student.rollNo}) will be moved safely to the Recycle Bin.</p>
          <input type="text" value={deleteReason} onChange={(e) => setDeleteReason(e.target.value)} placeholder="Reason for deletion (optional)..." className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
        </div>
      </Modal>

      <Modal isOpen={Boolean(previewDoc)} onClose={() => setPreviewDoc(null)} size="xl" title={previewDoc?.docType || 'Attached Document'} footer={<Button variant="outline" size="sm" onClick={() => setPreviewDoc(null)}>Close</Button>}>
        {previewDoc?.imageDataUrl && <img src={previewDoc.imageDataUrl} alt={previewDoc.fileName} className="max-h-[68vh] mx-auto rounded border" />}
      </Modal>
    </div>
  );
}

export default DcnStudentProfilePage;
