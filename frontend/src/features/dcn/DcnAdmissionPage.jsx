import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Eye, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { DemoBanner, DemoBadge } from '../../components/ui/DemoBanner';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { dcnApi, extractApiError } from '../../services/dcnApi';
import {
  useDcnState,
  getVisibleStudents,
  getAssignedClassGroupIds,
  upsertStudent,
} from '../../services/dcnStore';

export function DcnAdmissionPage() {
  const navigate = useNavigate();
  const { user, isDemoSession } = useAuth();
  const { notify } = useNotification();
  const state = useDcnState();
  const [liveStudents, setLiveStudents] = useState([]);
  const [liveGroups, setLiveGroups] = useState([]);
  const [liveAdmissions, setLiveAdmissions] = useState([]);

  const fetchLive = useCallback(async () => {
    if (isDemoSession) return;
    try {
      const [stuRows, grpRows, admRows] = await Promise.all([
        dcnApi.listStudents(),
        dcnApi.listClassGroups(),
        dcnApi.listAdmissions().catch(() => []),
      ]);
      setLiveStudents(stuRows || []);
      setLiveAdmissions(admRows || []);
      setLiveGroups((grpRows || []).map((g) => ({
        id: g.id, code: g.code, name: g.name, yearOfStudy: g.year_of_study, batch: g.academic_batch,
      })));
    } catch (err) {
      notify.error(extractApiError(err, 'Failed to load admissions from MySQL.'));
    }
  }, [isDemoSession, notify]);

  useEffect(() => { fetchLive(); }, [fetchLive]);

  const [isOpen, setIsOpen] = useState(false);
  const [filterType, setFilterType] = useState('ALL');
  const [form, setForm] = useState({
    registerNumber: '',
    fullName: '',
    admissionNumber: '',
    admissionYear: '2026',
    admissionDate: new Date().toISOString().slice(0, 10),
    admissionType: 'REGULAR',
    classGroupId: 'CG-1A',
    gender: 'MALE',
    previousSchool: '',
    previousBoard: '',
    previousPercent: '',
    phone: '',
    parentName: '',
    parentPhone: '',
  });

  const classGroups = isDemoSession ? state.classGroups : (liveGroups.length ? liveGroups : state.classGroups);
  const assignedClassIds = useMemo(() => getAssignedClassGroupIds(state, user), [state, user]);
  const students = useMemo(() => (isDemoSession ? getVisibleStudents(state, user) : liveStudents), [isDemoSession, state, user, liveStudents]);
  const canCreate = user?.role === 'ADMIN' || (user?.role === 'TUTOR' && (isDemoSession ? assignedClassIds.length > 0 : true));
  const allowedClasses =
    user?.role === 'ADMIN' || !isDemoSession
      ? classGroups
      : classGroups.filter((c) => assignedClassIds.includes(c.id));

  const intakeStats = useMemo(() => {
    const regular = students.filter((s) => s.admissionType === 'REGULAR').length;
    const lateral = students.filter((s) => s.admissionType === 'LATERAL_ENTRY').length;
    const y1 = students.filter((s) => Number(s.yearOfStudy) === 1).length;
    const y2 = students.filter((s) => Number(s.yearOfStudy) === 2).length;
    const y3 = students.filter((s) => Number(s.yearOfStudy) === 3).length;
    return { total: students.length, regular, lateral, y1, y2, y3 };
  }, [students]);

  const rows = useMemo(
    () => (filterType === 'ALL' ? students : students.filter((s) => s.admissionType === filterType)),
    [students, filterType]
  );

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const grp = classGroups.find((c) => String(c.id) === String(form.classGroupId)) || classGroups[0];
      const payload = {
        registerNumber: form.registerNumber,
        rollNo: form.registerNumber,
        rollNumber: form.registerNumber,
        studentName: form.fullName,
        fullName: form.fullName,
        admissionNumber: form.admissionNumber,
        admissionYear: Number(form.admissionYear) || 2026,
        admissionDate: form.admissionDate,
        admissionType: form.admissionType,
        entryCategory: form.admissionType === 'LATERAL_ENTRY' ? 'Lateral Entry (2025-2027)' : 'Regular (2024-2027)',
        formType: form.admissionType === 'LATERAL_ENTRY' ? 'AC/06 (01) / 16.05.2025' : 'AC/06 / 02.05.2018',
        course: 'Diploma',
        branch: 'DCN',
        periodOfStudy: grp.batch,
        classGroupId: grp.id,
        yearOfStudy: grp.yearOfStudy,
        academicBatch: grp.batch,
        gender: form.gender,
        studentMobile: form.phone,
        phone: form.phone,
        fatherGuardianName: form.parentName,
        parentName: form.parentName,
        fatherMobile: form.parentPhone,
        parentPhone: form.parentPhone,
        ...(form.admissionType === 'LATERAL_ENTRY'
          ? { hsc: { period: '', school: form.previousSchool, marks: '', percent: form.previousPercent, regNo: '', remarks: form.previousBoard } }
          : { sslc: { period: '', school: form.previousSchool, marks: '', percent: form.previousPercent, regNo: '', remarks: form.previousBoard } }),
        verificationStatus: 'Verified',
        status: 'ACTIVE',
        isDemoData: false,
      };
      if (isDemoSession) {
        upsertStudent(user, payload);
      } else {
        await dcnApi.createStudent(payload);
        await fetchLive();
      }
      notify.success(`Registered admission for ${form.fullName} directly into Student Database (zero duplicate record).`);
      setIsOpen(false);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admission Management"
        subtitle="Connected directly to the central DCN Student Database — zero duplicate identities."
        badge={<Badge variant="neutral">{intakeStats.total} Records</Badge>}
      >
        {canCreate && (
          <Button variant="primary" size="sm" icon={UserPlus} onClick={() => {
            const firstGrp = allowedClasses[0] || classGroups[0];
            setForm((f) => ({ ...f, classGroupId: firstGrp?.id || '' }));
            setIsOpen(true);
          }}>
            New Admission Entry
          </Button>
        )}
      </PageHeader>

      {isDemoSession && <DemoBanner message="Intake numbers reflect the visible DCN Student Database (DEMO rows labelled clearly)." />}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Admissions" value={intakeStats.total} subtitle="Linked to central database" icon={UserPlus} color="brand" />
        <StatCard title="Regular Entry" value={intakeStats.regular} subtitle="Joined First Year" icon={CheckCircle2} color="navy" />
        <StatCard title="Lateral Entry" value={intakeStats.lateral} subtitle="Direct Second Year" icon={CheckCircle2} color="amber" />
        <StatCard title="Year-wise Intake" value={`${intakeStats.y1} / ${intakeStats.y2} / ${intakeStats.y3}`} subtitle="Yr 1 / Yr 2 / Yr 3" icon={UserPlus} color="teal" />
      </div>

      <Card>
        <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {['ALL', 'REGULAR', 'LATERAL_ENTRY'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilterType(t)}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold border ${filterType === t ? 'bg-[#0F172A] text-white border-[#0F172A]' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'}`}
              >
                {t === 'ALL' ? 'All Entries' : t === 'REGULAR' ? 'Regular Entry' : 'Lateral Entry'}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-500">Editing admission links updates the central Student Profile immediately.</span>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-xs uppercase text-slate-500">
                <th className="py-3 px-4">Admission No</th>
                <th className="py-3 px-4">Register No</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Entry Type</th>
                <th className="py-3 px-4">Year / Batch</th>
                <th className="py-3 px-4">Prior Qualification</th>
                <th className="py-3 px-4 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((s) => {
                const admRow = liveAdmissions.find((a) => String(a.student_id) === String(s.id));
                const name = s.studentName || s.fullName || '—';
                const prior = s.admissionType === 'LATERAL_ENTRY'
                  ? (s.hsc?.school || s.hsc?.percent || s.previousEducation?.twelfthBoard || s.previousEducation?.twelfthSchool || '12th / ITI')
                  : (s.sslc?.school || s.sslc?.percent || s.previousEducation?.tenthBoard || s.previousEducation?.tenthSchool || '10th SSLC');
                return (
                <tr key={s.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono text-xs">{admRow?.admission_number || s.admissionNumber || s.sourceSerialNo || '—'}</td>
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">{s.rollNo || s.registerNumber}</td>
                  <td className="py-3 px-4 font-medium flex items-center gap-2">
                    <span>{name}</span>
                    {s.isDemoData && <DemoBadge label="DEMO" />}
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={s.admissionType === 'LATERAL_ENTRY' ? 'warning' : 'blue'} size="xs">
                      {s.admissionType === 'LATERAL_ENTRY' ? 'Lateral Entry' : 'Regular'}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-xs">Year {s.yearOfStudy} &bull; {s.academicBatch}</td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400">{prior}</td>
                  <td className="py-3 px-4 text-right">
                    <Button variant="outline" size="xs" icon={Eye} onClick={() => navigate(`/students/${s.id}`)}>Open</Button>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        size="lg"
        title="Register New Admission"
        description="Creates one linked record directly in the central DCN Student Database."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button type="submit" form="dcn-admission-form" variant="primary" size="sm">Register Admission</Button>
          </>
        }
      >
        <form id="dcn-admission-form" onSubmit={handleRegister} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
          <input required placeholder="Admission Number *" value={form.admissionNumber} onChange={(e) => setForm({ ...form, admissionNumber: e.target.value })} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono" />
          <input required placeholder="Register Number *" value={form.registerNumber} onChange={(e) => setForm({ ...form, registerNumber: e.target.value.toUpperCase() })} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono uppercase" />
          <input required placeholder="Full Student Name *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
          <select value={form.admissionType} onChange={(e) => setForm({ ...form, admissionType: e.target.value })} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2">
            <option value="REGULAR">Regular Entry (Year 1)</option>
            <option value="LATERAL_ENTRY">Lateral Entry (Direct Year 2)</option>
          </select>
          <select value={form.classGroupId} onChange={(e) => setForm({ ...form, classGroupId: e.target.value })} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2">
            {allowedClasses.map((g) => <option key={g.id} value={g.id}>{g.code} — {g.name}</option>)}
          </select>
          <input type="date" value={form.admissionDate} onChange={(e) => setForm({ ...form, admissionDate: e.target.value })} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
          <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2">
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
          </select>
          <input placeholder="Previous School / Institution" value={form.previousSchool} onChange={(e) => setForm({ ...form, previousSchool: e.target.value })} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
          <input placeholder="Board / Stream" value={form.previousBoard} onChange={(e) => setForm({ ...form, previousBoard: e.target.value })} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
          <input placeholder="Qualifying %" value={form.previousPercent} onChange={(e) => setForm({ ...form, previousPercent: e.target.value })} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
          <input placeholder="Parent / Guardian Name" value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
        </form>
      </Modal>
    </div>
  );
}

export default DcnAdmissionPage;
