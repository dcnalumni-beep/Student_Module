import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCheck, Users, ClipboardList, Lock, Plus, Eye, ShieldAlert, FolderKanban } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Tabs } from '../../components/ui/Tabs';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { dcnApi, extractApiError } from '../../services/dcnApi';
import {
  useDcnState,
  getAssignedClassGroupIds,
  getActiveTutorForClass,
  canViewWardMeetings,
  assignTutorToClass,
  saveClassCommittee,
  saveWardMeeting,
} from '../../services/dcnStore';

export function DcnTutorManagementPage() {
  const navigate = useNavigate();
  const { user, isDemoSession } = useAuth();
  const { notify } = useNotification();
  const state = useDcnState();
  const [liveData, setLiveData] = useState({ classGroups: [], faculty: [], students: [], committees: [], wardMeetings: [], projects: [], tutorAssignments: [] });

  const fetchLive = useCallback(async () => {
    if (isDemoSession || !['ADMIN', 'HOD', 'TUTOR'].includes(user?.role)) return;
    try {
      const reqs = [
        dcnApi.listClassGroups(),
        dcnApi.listFaculty(),
        dcnApi.listStudents(),
        dcnApi.listClassCommittees(),
        dcnApi.listProjects(),
        dcnApi.listTutorAssignments(),
      ];
      if (['HOD', 'TUTOR'].includes(user?.role)) reqs.push(dcnApi.listWardMeetings());
      const [cg, fac, stu, cc, prj, ta, wm] = await Promise.all(reqs);
      setLiveData({
        classGroups: (cg || []).map((g) => ({ id: g.id, code: g.code, name: g.name, yearOfStudy: g.year_of_study, batch: g.academic_batch })),
        faculty: (fac || []).map((f) => ({ id: f.id, fullName: f.full_name || f.fullName, designation: f.designation })),
        students: stu || [],
        committees: (cc || []).map((c) => ({ id: c.id, classGroupId: c.class_group_id, meetingDate: String(c.meeting_date || '').slice(0, 10), semesterLabel: c.semester_label, discussionPoints: c.discussion_points, decisions: c.decisions, actionOwner: c.action_owner, deadlineDate: c.deadline_date ? String(c.deadline_date).slice(0, 10) : '', followUpStatus: c.follow_up_status })),
        projects: (prj || []).map((p) => ({ ...p, progressPct: p.progressPct ?? p.progress_pct ?? 0 })),
        tutorAssignments: ta || [],
        wardMeetings: (wm || []).map((w) => ({ id: w.id, studentId: w.student_id, classGroupId: w.class_group_id, meetingDate: String(w.meeting_date || '').slice(0, 10), meetingMode: w.meeting_mode, guardianParticipated: Boolean(w.guardian_participated), guardianName: w.guardian_name, purpose: w.purpose, confidentialDiscussion: w.confidential_discussion, actionPlan: w.action_plan, nextReviewDate: w.next_review_date ? String(w.next_review_date).slice(0, 10) : '', followUpStatus: w.follow_up_status })),
      });
    } catch (err) {
      notify.error(extractApiError(err, 'Failed to load Tutor Management data from MySQL.'));
    }
  }, [isDemoSession, user?.role, notify]);

  useEffect(() => { fetchLive(); }, [fetchLive]);

  const [tab, setTab] = useState('overview');
  const [ccOpen, setCcOpen] = useState(false);
  const [wmOpen, setWmOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);

  const [ccForm, setCcForm] = useState({ classGroupId: 'CG-2A', meetingDate: new Date().toISOString().slice(0, 10), semesterLabel: '', discussionPoints: '', decisions: '', actionOwner: '', deadlineDate: '', followUpStatus: 'OPEN' });
  const [wmForm, setWmForm] = useState({ studentId: '', classGroupId: 'CG-2A', meetingDate: new Date().toISOString().slice(0, 10), guardianParticipated: false, guardianName: '', meetingMode: 'IN_PERSON', purpose: '', confidentialDiscussion: '', actionPlan: '', nextReviewDate: '', followUpStatus: 'PENDING' });
  const [assignForm, setAssignForm] = useState({ classGroupId: '', facultyId: '', assignmentRole: 'PRIMARY', reason: '' });

  const classGroupPool = isDemoSession ? state.classGroups : liveData.classGroups;
  const facultyPool = isDemoSession ? state.faculty : liveData.faculty;
  const assignmentPool = isDemoSession ? state.tutorAssignments : liveData.tutorAssignments;

  useEffect(() => {
    if (!assignOpen) return;
    setAssignForm((f) => ({
      ...f,
      classGroupId: f.classGroupId || classGroupPool[0]?.id || '',
      facultyId: f.facultyId || facultyPool[0]?.id || '',
    }));
  }, [assignOpen, classGroupPool, facultyPool]);

  if (!['ADMIN', 'HOD', 'TUTOR'].includes(user?.role)) {
    return (
      <Card>
        <CardContent className="py-16 text-center space-y-2">
          <ShieldAlert className="w-10 h-10 text-rose-600 mx-auto" />
          <h2 className="text-lg font-bold">Access Restricted</h2>
          <p className="text-sm text-slate-500">Tutor Management is available only to HOD, Tutors, and Administrator.</p>
        </CardContent>
      </Card>
    );
  }

  const assignedClassIds = useMemo(() => getAssignedClassGroupIds(state, user), [state, user]);
  const isTutor = user.role === 'TUTOR';
  const showWardTab = canViewWardMeetings(state, user);

  const authPolicy = state.settings.tutorAssignmentAuthority;
  const canAssignTutor =
    authPolicy === 'ADMIN_ONLY' ? user.role === 'ADMIN'
      : authPolicy === 'HOD_ONLY' ? user.role === 'HOD'
      : ['HOD', 'ADMIN'].includes(user.role);

  const visibleClassGroups = isDemoSession
    ? (isTutor ? state.classGroups.filter((c) => assignedClassIds.includes(c.id)) : state.classGroups)
    : liveData.classGroups;

  const assignedStudents = isDemoSession
    ? state.students.filter((s) => !s.deletedAt && (isTutor ? assignedClassIds.includes(s.classGroupId) : true))
    : liveData.students;

  const committees = isDemoSession
    ? state.classCommittees.filter((c) => (isTutor ? assignedClassIds.includes(c.classGroupId) : true))
    : liveData.committees;

  const wardMeetings = showWardTab
    ? (isDemoSession ? state.wardMeetings.filter((w) => (isTutor ? assignedClassIds.includes(w.classGroupId) : true)) : liveData.wardMeetings)
    : [];

  const relevantProjects = isDemoSession
    ? state.projects.filter((p) => (isTutor ? assignedClassIds.includes(p.classGroupId) : true))
    : liveData.projects;

  const tabs = [
    { id: 'overview', label: isTutor ? 'My Assigned Class' : 'Tutor Overview', icon: UserCheck },
    { id: 'committee', label: 'Class Committee', icon: ClipboardList, count: committees.length },
    ...(showWardTab ? [{ id: 'ward', label: 'Ward Meetings (Confidential)', icon: Lock, count: wardMeetings.length }] : []),
    { id: 'projects', label: 'Class Projects', icon: FolderKanban, count: relevantProjects.length },
  ];

  const handleSaveCommittee = async (e) => {
    e.preventDefault();
    try {
      if (isDemoSession) {
        saveClassCommittee(user, ccForm);
      } else {
        await dcnApi.createClassCommittee(ccForm);
        await fetchLive();
      }
      notify.success('Class Committee record saved.');
      setCcOpen(false);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleSaveWard = async (e) => {
    e.preventDefault();
    try {
      const stuPool = isDemoSession ? state.students : liveData.students;
      const stu = stuPool.find((s) => String(s.id) === String(wmForm.studentId));
      if (!stu) return notify.error('Please select a valid student.');
      if (isDemoSession) {
        saveWardMeeting(user, { ...wmForm, classGroupId: stu.classGroupId });
      } else {
        await dcnApi.createWardMeeting({ ...wmForm, studentId: stu.id, classGroupId: stu.classGroupId });
        await fetchLive();
      }
      notify.success('Confidential Ward Meeting saved (hidden from Admin & Faculty).');
      setWmOpen(false);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isDemoSession) {
        assignTutorToClass(user, assignForm);
      } else {
        await dcnApi.assignTutor({
          ...assignForm,
          effectiveFrom: new Date().toISOString().slice(0, 10),
        });
        await fetchLive();
      }
      notify.success('Internal tutor-to-class assignment updated and logged in history.');
      setAssignOpen(false);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tutor Management"
        subtitle={
          isTutor
            ? `Strict Class Scope: ${visibleClassGroups.map((g) => g.code).join(', ') || 'No class assigned'}`
            : 'Internal tutor oversight, Class Committee minutes & confidential Ward Meetings (no separate Tutor Assignment sidebar item).'
        }
        badge={<Badge variant="neutral">{visibleClassGroups.length} Class Group(s)</Badge>}
      >
        {canAssignTutor && (
          <Button variant="outline" size="sm" icon={UserCheck} onClick={() => setAssignOpen(true)}>
            Manage Tutor Link
          </Button>
        )}
        <Button
          variant="secondary"
          size="sm"
          icon={Plus}
          onClick={() => {
            setCcForm((f) => ({ ...f, classGroupId: visibleClassGroups[0]?.id || 'CG-1A' }));
            setCcOpen(true);
          }}
        >
          Add Class Committee
        </Button>
        {showWardTab && (
          <Button
            variant="primary"
            size="sm"
            icon={Lock}
            onClick={() => {
              setWmForm((f) => ({ ...f, studentId: assignedStudents[0]?.id || '' }));
              setWmOpen(true);
            }}
          >
            Log Ward Meeting
          </Button>
        )}
      </PageHeader>

      {isDemoSession && (
        <DemoBanner message="Ward Meeting records are strictly hidden from Administrator, Faculty, and Students — only HOD and the assigned class Tutor can view them." />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Assigned Students" value={assignedStudents.length} subtitle={isTutor ? 'Your class only' : 'All DCN classes'} icon={Users} color="brand" />
        <StatCard title="Class Committee Logs" value={committees.length} subtitle="Class-level meetings" icon={ClipboardList} color="navy" />
        <StatCard title="Ward Meetings" value={showWardTab ? wardMeetings.length : 'Restricted'} subtitle={showWardTab ? 'Confidential student logs' : 'Hidden from Admin'} icon={Lock} color="amber" />
        <StatCard title="Tracked Projects" value={relevantProjects.length} subtitle="Pending & active" icon={FolderKanban} color="teal" />
      </div>

      <Tabs tabs={tabs} activeTab={tab} onChange={setTab} variant="underline" />

      {tab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {visibleClassGroups.map((g) => {
              const liveTutor = !isDemoSession
                ? liveData.tutorAssignments.find((ta) => ta.isActive && String(ta.classGroupId) === String(g.id))
                : null;
              const tutorName = isDemoSession ? getActiveTutorForClass(state, g.id)?.faculty?.fullName : liveTutor?.facultyName;
              const count = assignedStudents.filter((s) => String(s.classGroupId) === String(g.id)).length;
              return (
                <Card key={g.id}>
                  <CardHeader>
                    <div>
                      <CardTitle>{g.code}</CardTitle>
                      <CardDescription>{g.name} &bull; {g.batch}</CardDescription>
                    </div>
                    <Badge variant="blue" size="xs">Year {g.yearOfStudy}</Badge>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div><span className="text-slate-500">Primary Tutor:</span> <strong>{tutorName || 'Unassigned'}</strong></div>
                    <div><span className="text-slate-500">Active Students:</span> <strong>{count}</strong></div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Assigned Students — Quick Profile Printing</CardTitle>
              <CardDescription>Click Profile to inspect or print the Single-Sheet A4 dossier</CardDescription>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 border-y border-slate-200 dark:border-slate-700 text-xs uppercase text-slate-500">
                    <th className="py-2.5 px-4">Register No</th>
                    <th className="py-2.5 px-4">Student</th>
                    <th className="py-2.5 px-4">Class</th>
                    <th className="py-2.5 px-4">Admission</th>
                    <th className="py-2.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {assignedStudents.map((s) => {
                    const g = classGroupPool.find((c) => String(c.id) === String(s.classGroupId));
                    return (
                      <tr key={s.id}>
                        <td className="py-2.5 px-4 font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">{s.rollNo || s.registerNumber}</td>
                        <td className="py-2.5 px-4 font-medium">{s.studentName || s.fullName || '—'}</td>
                        <td className="py-2.5 px-4 text-xs">{g?.code || '—'}</td>
                        <td className="py-2.5 px-4"><Badge variant={s.admissionType === 'LATERAL_ENTRY' ? 'warning' : 'blue'} size="xs">{s.admissionType === 'LATERAL_ENTRY' ? 'Lateral' : 'Regular'}</Badge></td>
                        <td className="py-2.5 px-4 text-right">
                          <Button variant="outline" size="xs" icon={Eye} onClick={() => navigate(`/students/${s.id}`)}>Open / Print</Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {!isTutor && (
            <Card>
              <CardHeader><CardTitle>Tutor Assignment History</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-xs">
                {assignmentPool.length === 0 ? (
                  <p className="text-sm text-slate-500 py-2">No tutor assignments recorded yet.</p>
                ) : assignmentPool.map((ta) => {
                  const facName = ta.facultyName || facultyPool.find((f) => String(f.id) === String(ta.facultyId))?.fullName || '—';
                  const clsCode = ta.classCode || classGroupPool.find((c) => String(c.id) === String(ta.classGroupId))?.code || '—';
                  return (
                    <div key={ta.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                      <span><strong>{clsCode}</strong> — {facName} ({ta.assignmentRole})</span>
                      <span className="font-mono text-slate-500">
                        {ta.effectiveFrom ? String(ta.effectiveFrom).slice(0, 10) : '—'} → {ta.effectiveTo ? String(ta.effectiveTo).slice(0, 10) : 'Present'} &bull;{' '}
                        <Badge variant={ta.isActive ? 'success' : 'neutral'} size="xs">{ta.isActive ? 'Active' : 'Archived'}</Badge>
                      </span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {tab === 'committee' && (
        <div className="space-y-3">
          {committees.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-sm text-slate-500">No Class Committee records yet.</CardContent></Card>
          ) : (
            committees.map((cc) => {
              const cls = classGroupPool.find((c) => String(c.id) === String(cc.classGroupId));
              return (
                <Card key={cc.id}>
                  <CardContent className="p-5 space-y-2 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-bold text-[#0F172A] dark:text-white">
                        {cls?.code || cc.classGroupId} — Class Committee ({cc.meetingDate})
                      </div>
                      <Badge variant={cc.followUpStatus === 'CLOSED' ? 'success' : 'warning'} size="xs">{cc.followUpStatus}</Badge>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300"><strong>Discussion:</strong> {cc.discussionPoints}</p>
                    {cc.decisions && <p className="text-slate-700 dark:text-slate-300"><strong>Decisions:</strong> {cc.decisions}</p>}
                    <div className="text-xs text-slate-500">
                      Action Owner: {cc.actionOwner || '—'} &bull; Deadline: {cc.deadlineDate || '—'}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}

      {tab === 'ward' && showWardTab && (
        <div className="space-y-3">
          {wardMeetings.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-sm text-slate-500">No confidential Ward Meeting records logged yet.</CardContent></Card>
          ) : (
            wardMeetings.map((w) => {
              const stu = assignedStudents.find((s) => String(s.id) === String(w.studentId));
              return (
                <Card key={w.id} className="border-l-4 border-l-amber-500">
                  <CardContent className="p-5 space-y-2 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-bold text-[#0F172A] dark:text-white">
                        {stu?.studentName || stu?.fullName || w.studentId} ({stu?.rollNo || stu?.registerNumber || ''}) — {w.purpose}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="warning" size="xs">Confidential</Badge>
                        <Badge variant={w.followUpStatus === 'COMPLETED' ? 'success' : 'neutral'} size="xs">{w.followUpStatus}</Badge>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500">
                      Date: {w.meetingDate} &bull; Mode: {w.meetingMode} &bull; Guardian Participated: {w.guardianParticipated ? `Yes (${w.guardianName || 'Guardian'})` : 'No'}
                    </p>
                    <p className="text-slate-700 dark:text-slate-200">{w.confidentialDiscussion}</p>
                    {w.actionPlan && <p className="text-xs text-slate-600 dark:text-slate-400"><strong>Action Plan:</strong> {w.actionPlan} {w.nextReviewDate ? `(Next Review: ${w.nextReviewDate})` : ''}</p>}
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}

      {tab === 'projects' && (
        <div className="space-y-3">
          {relevantProjects.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-sm text-slate-500">No projects assigned to this scope yet.</CardContent></Card>
          ) : (
            relevantProjects.map((p) => {
              const pending = (p.submissions || []).filter((s) => s.status !== 'SUBMITTED' && s.status !== 'APPROVED').length;
              return (
                <Card key={p.id}>
                  <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">{p.title}</div>
                      <div className="text-xs text-slate-500">{p.domain} &bull; Progress: {p.progressPct}% &bull; Pending Submissions: {pending}</div>
                    </div>
                    <Button variant="outline" size="xs" onClick={() => navigate('/projects')}>Manage Projects</Button>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}

      {/* Class Committee Modal */}
      <Modal
        isOpen={ccOpen}
        onClose={() => setCcOpen(false)}
        title="Add Class Committee Record"
        description="Class-level meeting minutes (separate from confidential Ward Meetings)."
        footer={<><Button variant="outline" size="sm" onClick={() => setCcOpen(false)}>Cancel</Button><Button type="submit" form="cc-form" variant="primary" size="sm">Save Minutes</Button></>}
      >
        <form id="cc-form" onSubmit={handleSaveCommittee} className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <select value={ccForm.classGroupId} onChange={(e) => setCcForm({ ...ccForm, classGroupId: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
              {visibleClassGroups.map((g) => <option key={g.id} value={g.id}>{g.code}</option>)}
            </select>
            <input type="date" required value={ccForm.meetingDate} onChange={(e) => setCcForm({ ...ccForm, meetingDate: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          </div>
          <textarea required rows={3} placeholder="Discussion points..." value={ccForm.discussionPoints} onChange={(e) => setCcForm({ ...ccForm, discussionPoints: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <textarea rows={2} placeholder="Decisions taken..." value={ccForm.decisions} onChange={(e) => setCcForm({ ...ccForm, decisions: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Action owner" value={ccForm.actionOwner} onChange={(e) => setCcForm({ ...ccForm, actionOwner: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
            <input type="date" value={ccForm.deadlineDate} onChange={(e) => setCcForm({ ...ccForm, deadlineDate: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          </div>
        </form>
      </Modal>

      {/* Confidential Ward Meeting Modal */}
      <Modal
        isOpen={wmOpen}
        onClose={() => setWmOpen(false)}
        title="Log Confidential Ward Meeting"
        description="Restricted strictly to HOD and the assigned class Tutor (hidden from Admin & Faculty)."
        footer={<><Button variant="outline" size="sm" onClick={() => setWmOpen(false)}>Cancel</Button><Button type="submit" form="wm-form" variant="primary" size="sm">Save Confidential Entry</Button></>}
      >
        <form id="wm-form" onSubmit={handleSaveWard} className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <select required value={wmForm.studentId} onChange={(e) => setWmForm({ ...wmForm, studentId: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
              {assignedStudents.map((s) => <option key={s.id} value={s.id}>{s.rollNo || s.registerNumber} — {s.studentName || s.fullName}</option>)}
            </select>
            <input type="date" required value={wmForm.meetingDate} onChange={(e) => setWmForm({ ...wmForm, meetingDate: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select value={wmForm.meetingMode} onChange={(e) => setWmForm({ ...wmForm, meetingMode: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
              <option value="IN_PERSON">In-Person</option>
              <option value="PHONE">Phone Call</option>
              <option value="ONLINE">Online</option>
            </select>
            <label className="flex items-center gap-2 text-xs font-medium">
              <input type="checkbox" checked={wmForm.guardianParticipated} onChange={(e) => setWmForm({ ...wmForm, guardianParticipated: e.target.checked })} />
              Guardian Participated
            </label>
          </div>
          <input required placeholder="Meeting purpose" value={wmForm.purpose} onChange={(e) => setWmForm({ ...wmForm, purpose: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <textarea required rows={3} placeholder="Confidential discussion notes..." value={wmForm.confidentialDiscussion} onChange={(e) => setWmForm({ ...wmForm, confidentialDiscussion: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <input placeholder="Action plan" value={wmForm.actionPlan} onChange={(e) => setWmForm({ ...wmForm, actionPlan: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
        </form>
      </Modal>

      {/* Internal Tutor-to-Class Assignment Modal */}
      <Modal
        isOpen={assignOpen}
        onClose={() => setAssignOpen(false)}
        title="Update Internal Tutor-to-Class Link"
        description="Previous assignment is archived automatically to preserve tutoring history."
        footer={<><Button variant="outline" size="sm" onClick={() => setAssignOpen(false)}>Cancel</Button><Button type="submit" form="ta-form" variant="primary" size="sm">Update Assignment</Button></>}
      >
        <form id="ta-form" onSubmit={handleAssignSubmit} className="space-y-3 text-sm">
          <select required value={assignForm.classGroupId} onChange={(e) => setAssignForm({ ...assignForm, classGroupId: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
            {classGroupPool.map((g) => <option key={g.id} value={g.id}>{g.code} — {g.name}</option>)}
          </select>
          <select required value={assignForm.facultyId} onChange={(e) => setAssignForm({ ...assignForm, facultyId: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
            <option value="">— Select Faculty —</option>
            {facultyPool.map((f) => <option key={f.id} value={f.id}>{f.fullName}</option>)}
          </select>
          <select value={assignForm.assignmentRole} onChange={(e) => setAssignForm({ ...assignForm, assignmentRole: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
            <option value="PRIMARY">Primary Tutor</option>
            {state.settings.allowCoTutor && <option value="CO_TUTOR">Co-Tutor</option>}
          </select>
          <input placeholder="Reason for assignment/handover" value={assignForm.reason} onChange={(e) => setAssignForm({ ...assignForm, reason: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
        </form>
      </Modal>
    </div>
  );
}

export default DcnTutorManagementPage;
