import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Briefcase, GraduationCap, Plus, Trash2, Edit3 } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Tabs } from '../../components/ui/Tabs';
import { DemoBanner, DemoBadge } from '../../components/ui/DemoBanner';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { dcnApi, extractApiError } from '../../services/dcnApi';
import {
  useDcnState,
  savePlacement,
  deletePlacement,
  saveHigherStudy,
  deleteHigherStudy,
} from '../../services/dcnStore';

export function DcnProgressionPage() {
  const { user, isDemoSession } = useAuth();
  const { notify } = useNotification();
  const state = useDcnState();
  const [livePlacements, setLivePlacements] = useState([]);
  const [liveHigher, setLiveHigher] = useState([]);
  const [liveStudents, setLiveStudents] = useState([]);
  const [loadErr, setLoadErr] = useState('');

  const fetchLive = useCallback(async () => {
    if (isDemoSession || user?.role === 'STUDENT') return;
    setLoadErr('');
    try {
      const [pl, hs, stu] = await Promise.all([dcnApi.listPlacements(), dcnApi.listHigherStudies(), dcnApi.listStudents()]);
      setLivePlacements((pl || []).map((p) => ({
        id: p.id, studentId: p.student_id, passingBatch: p.passing_batch, placementStatus: p.placement_status,
        companyName: p.company_name, designation: p.designation, joiningDate: p.joining_date, remarks: p.remarks,
      })));
      setLiveHigher((hs || []).map((h) => ({
        id: h.id, studentId: h.student_id, passingBatch: h.passing_batch, status: h.status,
        institutionName: h.institution_name, courseProgram: h.course_program, academicYear: h.academic_year,
      })));
      setLiveStudents(stu || []);
    } catch (err) {
      setLoadErr(extractApiError(err, 'Failed to load placement & higher studies records from MySQL.'));
    }
  }, [isDemoSession, user?.role]);

  useEffect(() => { fetchLive(); }, [fetchLive]);

  const placementsList = isDemoSession ? state.placements : livePlacements;
  const higherList = isDemoSession ? state.higherStudies : liveHigher;
  const studentsList = isDemoSession ? state.students : liveStudents;

  const isAdmin = user?.role === 'ADMIN';
  const isStudent = user?.role === 'STUDENT';
  const [tab, setTab] = useState('placement');
  const [plOpen, setPlOpen] = useState(false);
  const [hsOpen, setHsOpen] = useState(false);

  const [plForm, setPlForm] = useState({ id: null, studentId: '', passingBatch: '2024–2027', placementStatus: 'PLACED', companyName: '', designation: '', joiningDate: '', remarks: '' });
  const [hsForm, setHsForm] = useState({ id: null, studentId: '', passingBatch: '2024–2027', status: 'APPLIED', institutionName: '', courseProgram: '', academicYear: '2027–2028', admissionDetails: '' });

  // Privacy: Students see aggregate counts + OWN record only by default!
  const visiblePlacements = useMemo(
    () => (isStudent ? placementsList.filter((p) => String(p.studentId) === String(user.studentId)) : placementsList),
    [placementsList, isStudent, user]
  );
  const visibleHigherStudies = useMemo(
    () => (isStudent ? higherList.filter((h) => String(h.studentId) === String(user.studentId)) : higherList),
    [higherList, isStudent, user]
  );

  const placedCount = placementsList.filter((p) => p.placementStatus === 'PLACED' || p.placementStatus === 'OFFERED').length;
  const higherCount = higherList.length;

  const handleSavePlacement = async (e) => {
    e.preventDefault();
    try {
      if (isDemoSession) {
        savePlacement(user, { ...plForm, isDemoData: false });
      } else {
        const body = {
          studentId: Number(plForm.studentId),
          passingBatch: plForm.passingBatch,
          placementStatus: plForm.placementStatus,
          companyName: plForm.companyName || null,
          designation: plForm.designation || null,
          joiningDate: plForm.joiningDate || null,
          remarks: plForm.remarks || null,
        };
        if (plForm.id) await dcnApi.updatePlacement(plForm.id, body);
        else await dcnApi.createPlacement(body);
        await fetchLive();
      }
      notify.success(plForm.id ? 'Placement record updated.' : 'Placement record saved (Admin only).');
      setPlOpen(false);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleDeletePlacement = async (id) => {
    try {
      if (isDemoSession) deletePlacement(user, id);
      else { await dcnApi.deletePlacement(id); await fetchLive(); }
      notify.success('Placement record deleted.');
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleSaveHigher = async (e) => {
    e.preventDefault();
    try {
      if (isDemoSession) {
        saveHigherStudy(user, { ...hsForm, isDemoData: false });
      } else {
        const body = {
          studentId: Number(hsForm.studentId),
          passingBatch: hsForm.passingBatch,
          status: hsForm.status,
          institutionName: hsForm.institutionName || null,
          courseProgram: hsForm.courseProgram || null,
          academicYear: hsForm.academicYear || null,
          admissionDetails: hsForm.admissionDetails || null,
        };
        if (hsForm.id) await dcnApi.updateHigherStudy(hsForm.id, body);
        else await dcnApi.createHigherStudy(body);
        await fetchLive();
      }
      notify.success(hsForm.id ? 'Higher studies record updated.' : 'Higher studies record saved (Admin only).');
      setHsOpen(false);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleDeleteHigher = async (id) => {
    try {
      if (isDemoSession) deleteHigherStudy(user, id);
      else { await dcnApi.deleteHigherStudy(id); await fetchLive(); }
      notify.success('Higher studies record deleted.');
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Placement & Higher Studies"
        subtitle="Passing-out batch progression kept strictly separate. Only the Administrator can add, edit, or delete records."
        badge={<Badge variant="neutral">{isAdmin ? 'Admin Edit Enabled' : 'Read Only'}</Badge>}
      >
        {isAdmin && (
          <>
            <Button variant="outline" size="sm" icon={Plus} onClick={() => { setPlForm({ id: null, studentId: studentsList[0]?.id || '', passingBatch: '2024–2027', placementStatus: 'PLACED', companyName: '', designation: '', joiningDate: '', remarks: '' }); setPlOpen(true); }}>
              Add Placement
            </Button>
            <Button variant="primary" size="sm" icon={Plus} onClick={() => { setHsForm({ id: null, studentId: studentsList[0]?.id || '', passingBatch: '2024–2027', status: 'APPLIED', institutionName: '', courseProgram: '', academicYear: '2027–2028', admissionDetails: '' }); setHsOpen(true); }}>
              Add Higher Studies
            </Button>
          </>
        )}
      </PageHeader>

      {isDemoSession && <DemoBanner message="Demo Preview: sample placeholders pending verified passing-out batch updates." />}
      {loadErr && <div className="rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-800 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{loadErr}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard title="Placed / Offered (Aggregate)" value={placedCount} subtitle="Separate from Higher Studies" icon={Briefcase} color="emerald" />
        <StatCard title="Higher Studies (Aggregate)" value={higherCount} subtitle="Separate from Placement" icon={GraduationCap} color="brand" />
      </div>

      <Tabs
        tabs={[
          { id: 'placement', label: 'Placement Records', icon: Briefcase, count: visiblePlacements.length },
          { id: 'higher', label: 'Higher Studies Records', icon: GraduationCap, count: visibleHigherStudies.length },
        ]}
        activeTab={tab}
        onChange={setTab}
        variant="underline"
      />

      {tab === 'placement' && (
        <Card className="overflow-hidden">
          {visiblePlacements.length === 0 ? (
            <CardContent className="py-12 text-center text-sm text-slate-500">
              {isStudent ? 'No personal placement record published for your account yet.' : 'No placement records yet.'}
            </CardContent>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 border-b text-xs uppercase text-slate-500">
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Batch</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Company Joined</th>
                    <th className="py-3 px-4">Designation</th>
                    {isAdmin && <th className="py-3 px-4 text-right">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visiblePlacements.map((p) => {
                    const stu = studentsList.find((s) => String(s.id) === String(p.studentId));
                    return (
                      <tr key={p.id}>
                        <td className="py-3 px-4">
                          <div className="font-semibold flex items-center gap-2">
                            <span>{stu?.studentName || stu?.fullName || p.studentId}</span>
                            {p.isDemoData && <DemoBadge label="DEMO" />}
                          </div>
                          <div className="text-xs font-mono text-slate-500">{stu?.registerNumber || ''}</div>
                        </td>
                        <td className="py-3 px-4 text-xs">{p.passingBatch}</td>
                        <td className="py-3 px-4"><Badge variant={p.placementStatus === 'PLACED' ? 'success' : 'neutral'} size="xs">{p.placementStatus}</Badge></td>
                        <td className="py-3 px-4">{p.companyName || '—'}</td>
                        <td className="py-3 px-4 text-xs">{p.designation || '—'}</td>
                        {isAdmin && (
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <Button variant="ghost" size="xs" icon={Edit3} onClick={() => { setPlForm({ id: p.id, studentId: p.studentId, passingBatch: p.passingBatch || '', placementStatus: p.placementStatus || 'PLACED', companyName: p.companyName || '', designation: p.designation || '', joiningDate: p.joiningDate ? String(p.joiningDate).slice(0, 10) : '', remarks: p.remarks || '' }); setPlOpen(true); }} />
                            <Button variant="ghost" size="xs" icon={Trash2} className="text-rose-600" onClick={() => handleDeletePlacement(p.id)} />
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {tab === 'higher' && (
        <Card className="overflow-hidden">
          {visibleHigherStudies.length === 0 ? (
            <CardContent className="py-12 text-center text-sm text-slate-500">
              {isStudent ? 'No personal higher-studies record published for your account yet.' : 'No higher-studies records yet.'}
            </CardContent>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 border-b text-xs uppercase text-slate-500">
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Batch</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Institution Joined</th>
                    <th className="py-3 px-4">Course / Program</th>
                    {isAdmin && <th className="py-3 px-4 text-right">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visibleHigherStudies.map((h) => {
                    const stu = studentsList.find((s) => String(s.id) === String(h.studentId));
                    return (
                      <tr key={h.id}>
                        <td className="py-3 px-4">
                          <div className="font-semibold flex items-center gap-2">
                            <span>{stu?.studentName || stu?.fullName || h.studentId}</span>
                            {h.isDemoData && <DemoBadge label="DEMO" />}
                          </div>
                          <div className="text-xs font-mono text-slate-500">{stu?.registerNumber || ''}</div>
                        </td>
                        <td className="py-3 px-4 text-xs">{h.passingBatch}</td>
                        <td className="py-3 px-4"><Badge variant="blue" size="xs">{h.status}</Badge></td>
                        <td className="py-3 px-4">{h.institutionName || '—'}</td>
                        <td className="py-3 px-4 text-xs">{h.courseProgram || '—'}</td>
                        {isAdmin && (
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <Button variant="ghost" size="xs" icon={Edit3} onClick={() => { setHsForm({ id: h.id, studentId: h.studentId, passingBatch: h.passingBatch || '', status: h.status || 'APPLIED', institutionName: h.institutionName || '', courseProgram: h.courseProgram || '', academicYear: h.academicYear || '', admissionDetails: h.admissionDetails || '' }); setHsOpen(true); }} />
                            <Button variant="ghost" size="xs" icon={Trash2} className="text-rose-600" onClick={() => handleDeleteHigher(h.id)} />
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      <Modal isOpen={plOpen} onClose={() => setPlOpen(false)} title={plForm.id ? 'Edit Placement Record (Admin Only)' : 'Add Placement Record (Admin Only)'} footer={<><Button variant="outline" size="sm" onClick={() => setPlOpen(false)}>Cancel</Button><Button type="submit" form="pl-form" variant="primary" size="sm">{plForm.id ? 'Update' : 'Save'}</Button></>}>
        <form id="pl-form" onSubmit={handleSavePlacement} className="space-y-3 text-sm">
          <select required value={plForm.studentId} onChange={(e) => setPlForm({ ...plForm, studentId: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
            {studentsList.map((s) => <option key={s.id} value={s.id}>{s.registerNumber} — {s.studentName || s.fullName}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Passing Batch" value={plForm.passingBatch} onChange={(e) => setPlForm({ ...plForm, passingBatch: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
            <select value={plForm.placementStatus} onChange={(e) => setPlForm({ ...plForm, placementStatus: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
              <option value="PLACED">PLACED</option>
              <option value="OFFERED">OFFERED</option>
              <option value="NOT_PLACED">NOT_PLACED</option>
              <option value="OPTED_OUT">OPTED_OUT</option>
            </select>
          </div>
          <input placeholder="Company Name / Joined" value={plForm.companyName} onChange={(e) => setPlForm({ ...plForm, companyName: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <input placeholder="Designation" value={plForm.designation} onChange={(e) => setPlForm({ ...plForm, designation: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <input type="date" value={plForm.joiningDate} onChange={(e) => setPlForm({ ...plForm, joiningDate: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
        </form>
      </Modal>

      <Modal isOpen={hsOpen} onClose={() => setHsOpen(false)} title={hsForm.id ? 'Edit Higher Studies Record (Admin Only)' : 'Add Higher Studies Record (Admin Only)'} footer={<><Button variant="outline" size="sm" onClick={() => setHsOpen(false)}>Cancel</Button><Button type="submit" form="hs-form" variant="primary" size="sm">{hsForm.id ? 'Update' : 'Save'}</Button></>}>
        <form id="hs-form" onSubmit={handleSaveHigher} className="space-y-3 text-sm">
          <select required value={hsForm.studentId} onChange={(e) => setHsForm({ ...hsForm, studentId: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
            {studentsList.map((s) => <option key={s.id} value={s.id}>{s.registerNumber} — {s.studentName || s.fullName}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Passing Batch" value={hsForm.passingBatch} onChange={(e) => setHsForm({ ...hsForm, passingBatch: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
            <select value={hsForm.status} onChange={(e) => setHsForm({ ...hsForm, status: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
              <option value="APPLIED">APPLIED</option>
              <option value="ADMITTED">ADMITTED</option>
              <option value="PURSUING">PURSUING</option>
            </select>
          </div>
          <input required placeholder="College / Institution Joined" value={hsForm.institutionName} onChange={(e) => setHsForm({ ...hsForm, institutionName: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <input required placeholder="Course / Program" value={hsForm.courseProgram} onChange={(e) => setHsForm({ ...hsForm, courseProgram: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
        </form>
      </Modal>
    </div>
  );
}

export default DcnProgressionPage;
