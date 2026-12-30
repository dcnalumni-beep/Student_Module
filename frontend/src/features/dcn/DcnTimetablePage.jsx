import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Download,
  History,
  Search,
  Users,
  Layers,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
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
  saveTimetableDraft,
  publishTimetableVersion,
} from '../../services/dcnStore';
import {
  findFacultyFreeHours,
  generateConstraintTimetable,
  parseTimetableCsv,
  buildTimetableCsvTemplate,
} from '../../services/dcnTimetableEngine';

export function DcnTimetablePage() {
  const { user, isDemoSession } = useAuth();
  const { notify } = useNotification();
  const state = useDcnState();
  const csvRef = useRef(null);
  const [liveVersions, setLiveVersions] = useState([]);
  const [liveGroups, setLiveGroups] = useState([]);
  const [liveFaculty, setLiveFaculty] = useState([]);
  const [liveLabs, setLiveLabs] = useState([]);
  const [liveNonTeaching, setLiveNonTeaching] = useState([]);
  const [liveFreeHours, setLiveFreeHours] = useState(null);
  const [loadErr, setLoadErr] = useState('');
  const [ntOpen, setNtOpen] = useState(false);
  const [ntForm, setNtForm] = useState({ employeeCode: '', fullName: '', roleTitle: '', assignedArea: '', phone: '' });

  const fetchLive = useCallback(async () => {
    if (isDemoSession) return;
    setLoadErr('');
    try {
      const reqs = [dcnApi.listClassGroups(), dcnApi.listFaculty(), dcnApi.listLabs()];
      if (user?.role !== 'STUDENT') {
        reqs.push(dcnApi.listTimetableVersions());
        reqs.push(dcnApi.listNonTeachingStaff());
      }
      const [cg, fac, labs, vers, nt] = await Promise.all(reqs);
      const mappedGroups = (cg || []).map((g) => ({ id: g.id, code: g.code, name: g.name }));
      const mappedFac = (fac || []).map((f) => ({ id: f.id, fullName: f.full_name || f.fullName, designation: f.designation }));
      const mappedLabs = (labs || []).map((l) => ({ id: l.id, name: l.name, slug: l.slug }));
      setLiveGroups(mappedGroups);
      setLiveFaculty(mappedFac);
      setLiveLabs(mappedLabs);
      setLiveNonTeaching((nt || []).map((x) => ({
        id: x.id, employeeCode: x.employee_code, fullName: x.full_name, roleTitle: x.role_title, assignedArea: x.assigned_area || '—', phone: x.phone || '',
      })));
      setLiveVersions((vers || []).map((v) => ({
        id: v.id,
        versionLabel: v.version_label,
        academicTerm: v.academic_term,
        status: v.status,
        sourceType: v.source_type,
        conflictSummary: typeof v.conflict_summary_json === 'string' ? JSON.parse(v.conflict_summary_json || '[]') : (v.conflict_summary_json || []),
        slots: Array.isArray(v.slots) ? v.slots : [],
      })));
    } catch (err) {
      setLoadErr(extractApiError(err, 'Failed to load timetable data from MySQL.'));
    }
  }, [isDemoSession, user?.role]);

  useEffect(() => { fetchLive(); }, [fetchLive]);

  const classGroups = isDemoSession ? state.classGroups : liveGroups;
  const facultyList = isDemoSession ? state.faculty : liveFaculty;
  const labsList = isDemoSession ? state.labs : liveLabs;
  const nonTeachingList = isDemoSession ? state.nonTeachingStaff : liveNonTeaching;
  const versionsList = isDemoSession ? state.timetableVersions : liveVersions;

  const isAdmin = user?.role === 'ADMIN';
  const [activeTab, setActiveTab] = useState('class');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedFacultyId, setSelectedFacultyId] = useState('');
  const [selectedLabId, setSelectedLabId] = useState('');

  useEffect(() => {
    if (!selectedClassId && classGroups.length) setSelectedClassId(String(classGroups[0].id));
  }, [classGroups, selectedClassId]);
  useEffect(() => {
    if (!selectedFacultyId && facultyList.length) setSelectedFacultyId(String(facultyList[0].id));
  }, [facultyList, selectedFacultyId]);
  useEffect(() => {
    if (!selectedLabId && labsList.length) setSelectedLabId(String(labsList[0].id));
  }, [labsList, selectedLabId]);

  const handleAddNonTeaching = async (e) => {
    e.preventDefault();
    try {
      await dcnApi.createNonTeachingStaff(ntForm);
      await fetchLive();
      notify.success('Non-teaching staff record saved.');
      setNtOpen(false);
      setNtForm({ employeeCode: '', fullName: '', roleTitle: '', assignedArea: '', phone: '' });
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const workingDays = state.settings.timetableWorkingDays || [];
  const periods = state.settings.timetablePeriods || [];
  const [freeDay, setFreeDay] = useState(workingDays[1] || workingDays[0] || 'Tuesday');
  const [freePeriod, setFreePeriod] = useState(periods[2]?.index || 3);

  const [genAllocations] = useState([]);

  const published = useMemo(
    () => versionsList.find((v) => v.status === 'PUBLISHED') || null,
    [versionsList]
  );

  useEffect(() => {
    let active = true;
    if (isDemoSession || user?.role === 'STUDENT' || activeTab !== 'free-hours') return () => {};
    dcnApi.findFreeHours({ day: freeDay, periodIndex: freePeriod })
      .then((res) => { if (active) setLiveFreeHours(res); })
      .catch(() => { if (active) setLiveFreeHours(null); });
    return () => { active = false; };
  }, [isDemoSession, user?.role, activeTab, freeDay, freePeriod]);

  const freeHourResult = useMemo(
    () => (isDemoSession ? findFacultyFreeHours(published, facultyList, freeDay, freePeriod) : (liveFreeHours || { sourceAvailable: false, message: 'No published timetable available in MySQL yet.', results: [], freeCount: 0, occupiedCount: 0 })),
    [isDemoSession, published, facultyList, freeDay, freePeriod, liveFreeHours]
  );

  const handleDownloadTemplate = () => {
    const blob = new Blob([buildTimetableCsvTemplate()], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'DCN_Timetable_Template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCsvUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const parsed = parseTimetableCsv(reader.result, {
        classGroups,
        faculty: facultyList,
        labs: labsList,
        periods,
      });
      if (parsed.errors.length > 0) notify.error(`CSV import warnings: ${parsed.errors[0]}`);
      if (parsed.slots.length === 0) return;
      try {
        const draftPayload = {
          versionLabel: `Upload — ${file.name.replace(/\.[^.]+$/, '')}`,
          academicTerm: 'Configurable Term',
          sourceType: 'MANUAL_UPLOAD',
          sourceFileName: file.name,
          workingDays,
          periods,
          slots: parsed.slots,
        };
        if (isDemoSession) {
          saveTimetableDraft(user, draftPayload);
        } else {
          await dcnApi.saveTimetableDraft(draftPayload);
          await fetchLive();
        }
        notify.success(`Imported ${parsed.slots.length} slot(s) as Draft. Validate and click Publish to activate.`);
        setActiveTab('versions');
      } catch (err) {
        notify.error(extractApiError(err, err.message));
      }
    };
    reader.readAsText(file);
  };

  const handleGenerateDraft = async () => {
    const result = generateConstraintTimetable({
      workingDays,
      periods,
      allocations: genAllocations,
      classGroups,
      labs: labsList,
    });
    if (!result.slots.length) {
      return notify.error('Upload a structured CSV timetable first or configure allocations (demo generator allocations removed in live mode).');
    }
    try {
      const draftPayload = {
        versionLabel: `Generated Draft #${versionsList.length + 1}`,
        academicTerm: 'Configurable Term',
        sourceType: 'AUTO_GENERATED',
        workingDays,
        periods,
        slots: result.slots,
      };
      if (isDemoSession) {
        saveTimetableDraft(user, { ...draftPayload, unplaced: result.unplaced });
      } else {
        await dcnApi.saveTimetableDraft(draftPayload);
        await fetchLive();
      }
      if (result.ok) notify.success(`Generated clash-free Draft (${result.slots.length} slots).`);
      else notify.error(`Generated Draft with ${result.conflicts.length} conflict(s).`);
      setActiveTab('versions');
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handlePublish = async (versionId) => {
    try {
      if (isDemoSession) {
        publishTimetableVersion(user, versionId);
      } else {
        await dcnApi.publishTimetableVersion(versionId);
        await fetchLive();
      }
      notify.success('Timetable published! Previous active version archived. Free-Hour Finder updated.');
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const renderGrid = (slots, label) => {
    if (!published) {
      return (
        <Card>
          <CardContent className="py-12 text-center space-y-2">
            <Clock className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">No Published Timetable Yet</p>
            <p className="text-xs text-slate-500">
              {isAdmin
                ? 'Upload a structured CSV timetable or run the Constraint Generator, then publish it.'
                : 'Once the Administrator publishes the official DCN timetable, it will appear here automatically.'}
            </p>
          </CardContent>
        </Card>
      );
    }

    return (
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>{label}</CardTitle>
          <Badge variant="success" size="xs">{published.versionLabel}</Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/70 border-y border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                <th className="py-2.5 px-3 font-semibold min-w-[100px]">Day</th>
                {periods.map((p) => (
                  <th key={p.index} className="py-2.5 px-2.5 font-semibold min-w-[130px]">
                    P{p.index}
                    <span className="block text-[10px] font-normal text-slate-400">{p.startTime}–{p.endTime}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {workingDays.map((day) => (
                <tr key={day}>
                  <td className="py-3 px-3 font-semibold text-slate-900 dark:text-slate-100 bg-slate-50/40 dark:bg-slate-800/20">{day}</td>
                  {periods.map((p) => {
                    const matched = slots.filter(
                      (s) => String(s.day).toLowerCase() === day.toLowerCase() && Number(s.periodIndex) === Number(p.index)
                    );
                    return (
                      <td key={p.index} className="py-2 px-2 align-top border-l border-slate-100 dark:border-slate-800">
                        {matched.length === 0 ? (
                          <span className="text-slate-300 dark:text-slate-600">—</span>
                        ) : (
                          matched.map((m) => (
                            <div key={m.id} className="rounded bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-800/60 p-1.5 mb-1">
                              <div className="font-semibold text-slate-900 dark:text-slate-100 leading-tight">{m.subjectName}</div>
                              <div className="text-[10px] text-slate-600 dark:text-slate-300 mt-0.5">{m.classCode} &bull; {m.facultyName}</div>
                              <div className="text-[10px] text-blue-700 dark:text-blue-400">{m.labName || m.roomLabel}</div>
                            </div>
                          ))
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    );
  };

  const tabs = [
    { id: 'class', label: 'Class Timetable' },
    { id: 'faculty', label: 'Faculty Timetable' },
    { id: 'lab', label: 'Lab Timetable' },
    { id: 'non-teaching', label: 'Non-Teaching' },
    { id: 'consolidated', label: 'Consolidated', icon: Layers },
    { id: 'free-hours', label: 'Free-Hour Finder', icon: Search },
    ...(isAdmin ? [{ id: 'versions', label: 'Upload / Generate / Versions', icon: History, count: versionsList.length }] : []),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Timetable Management"
        subtitle="Class, Faculty, Lab, Non-Teaching & Consolidated views + live Faculty Free-Hour Finder."
        badge={<Badge variant={published ? 'success' : 'warning'}>{published ? 'Active Published' : 'No Published Timetable'}</Badge>}
      >
        <Button variant="outline" size="sm" icon={Download} onClick={handleDownloadTemplate}>
          CSV Template
        </Button>
        {isAdmin && (
          <>
            <input ref={csvRef} type="file" accept=".csv" className="hidden" onChange={(e) => handleCsvUpload(e.target.files?.[0])} />
            <Button variant="outline" size="sm" icon={Upload} onClick={() => csvRef.current?.click()}>
              Upload CSV
            </Button>
            <Button variant="primary" size="sm" icon={Sparkles} onClick={handleGenerateDraft}>
              Generate Draft
            </Button>
          </>
        )}
      </PageHeader>

      {isDemoSession && <DemoBanner message="Demo Preview: Working days and period timings are configurable defaults." />}
      {loadErr && <div className="rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-800 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{loadErr}</div>}

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} variant="underline" />

      {activeTab === 'class' && (
        <div className="space-y-3">
          <select value={selectedClassId} onChange={(e) => setSelectedClassId(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm">
            {classGroups.map((c) => <option key={c.id} value={String(c.id)}>{c.code} — {c.name}</option>)}
          </select>
          {renderGrid((published?.slots || []).filter((s) => String(s.classGroupId) === String(selectedClassId)), `Class Timetable — ${classGroups.find((c) => String(c.id) === String(selectedClassId))?.code || ''}`)}
        </div>
      )}

      {activeTab === 'faculty' && (
        <div className="space-y-3">
          <select value={selectedFacultyId} onChange={(e) => setSelectedFacultyId(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm">
            {facultyList.map((f) => <option key={f.id} value={String(f.id)}>{f.fullName}</option>)}
          </select>
          {renderGrid((published?.slots || []).filter((s) => String(s.facultyId) === String(selectedFacultyId)), `Faculty Timetable — ${facultyList.find((f) => String(f.id) === String(selectedFacultyId))?.fullName || ''}`)}
        </div>
      )}

      {activeTab === 'lab' && (
        <div className="space-y-3">
          <select value={selectedLabId} onChange={(e) => setSelectedLabId(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm">
            {labsList.map((l) => <option key={l.id} value={String(l.id)}>{l.name}</option>)}
          </select>
          {renderGrid((published?.slots || []).filter((s) => String(s.labId) === String(selectedLabId)), `Lab Timetable — ${labsList.find((l) => String(l.id) === String(selectedLabId))?.name || ''}`)}
        </div>
      )}

      {activeTab === 'non-teaching' && (
        <Card>
          <CardHeader className="flex-wrap gap-2">
            <div>
              <CardTitle>Non-Teaching Staff Schedule</CardTitle>
              <CardDescription>Lab assistants &amp; support staff assignments</CardDescription>
            </div>
            {isAdmin && !isDemoSession && (
              <Button variant="primary" size="xs" onClick={() => setNtOpen(true)}>Add Staff</Button>
            )}
          </CardHeader>
          <CardContent>
            {nonTeachingList.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No non-teaching staff registered yet.</p>
            ) : (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 border-b text-xs uppercase text-slate-500">
                    <th className="py-2.5 px-4">Staff Name</th>
                    <th className="py-2.5 px-4">Role</th>
                    <th className="py-2.5 px-4">Assigned Area</th>
                    <th className="py-2.5 px-4">Scheduled Slots</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {nonTeachingList.map((nt) => {
                    const slotCount = (published?.slots || []).filter((s) => String(s.nonTeachingStaffId) === String(nt.id)).length;
                    return (
                      <tr key={nt.id}>
                        <td className="py-2.5 px-4 font-medium">{nt.fullName} {nt.employeeCode && <span className="text-xs font-mono text-slate-400">({nt.employeeCode})</span>}</td>
                        <td className="py-2.5 px-4">{nt.roleTitle}</td>
                        <td className="py-2.5 px-4">{nt.assignedArea}</td>
                        <td className="py-2.5 px-4">
                          <Badge variant={slotCount > 0 ? 'success' : 'neutral'} size="xs">
                            {slotCount > 0 ? `${slotCount} active slot(s)` : 'Upload CSV to populate slots'}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      )}

      <Modal isOpen={ntOpen} onClose={() => setNtOpen(false)} title="Add Non-Teaching Staff" footer={<><Button variant="outline" size="sm" onClick={() => setNtOpen(false)}>Cancel</Button><Button type="submit" form="nt-form" variant="primary" size="sm">Save Staff</Button></>}>
        <form id="nt-form" onSubmit={handleAddNonTeaching} className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Employee Code *" value={ntForm.employeeCode} onChange={(e) => setNtForm({ ...ntForm, employeeCode: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
            <input required placeholder="Full Name *" value={ntForm.fullName} onChange={(e) => setNtForm({ ...ntForm, fullName: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          </div>
          <input required placeholder="Role Title (e.g., Lab Assistant) *" value={ntForm.roleTitle} onChange={(e) => setNtForm({ ...ntForm, roleTitle: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Assigned Area / Lab" value={ntForm.assignedArea} onChange={(e) => setNtForm({ ...ntForm, assignedArea: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
            <input placeholder="Phone (optional)" value={ntForm.phone} onChange={(e) => setNtForm({ ...ntForm, phone: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          </div>
        </form>
      </Modal>

      {activeTab === 'consolidated' && renderGrid(published?.slots || [], 'Consolidated DCN Department Timetable')}

      {activeTab === 'free-hours' && (
        <Card>
          <CardHeader className="flex-wrap">
            <div>
              <CardTitle className="flex items-center gap-2"><Users className="w-4 h-4" />Faculty Free-Hour Finder</CardTitle>
              <CardDescription>Reads strictly from the currently Published/Active timetable (zero fictional availability).</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select value={freeDay} onChange={(e) => setFreeDay(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm">
                {workingDays.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={freePeriod} onChange={(e) => setFreePeriod(Number(e.target.value))} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm">
                {periods.map((p) => <option key={p.index} value={p.index}>Period {p.index} ({p.startTime}–{p.endTime})</option>)}
              </select>
            </div>
          </CardHeader>
          <CardContent>
            {!freeHourResult.sourceAvailable ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 p-4 text-sm text-amber-900 dark:text-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {freeHourResult.message}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-3 text-sm">
                  <Badge variant="success">{freeHourResult.freeCount} Free</Badge>
                  <Badge variant="warning">{freeHourResult.occupiedCount} Occupied</Badge>
                  <span className="text-xs text-slate-500 self-center">Source: {freeHourResult.versionLabel}</span>
                </div>
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/70 border-b text-xs uppercase text-slate-500">
                      <th className="py-2.5 px-4">Faculty Name</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4">Assigned Class</th>
                      <th className="py-2.5 px-4">Subject</th>
                      <th className="py-2.5 px-4">Room / Lab</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {freeHourResult.results.map((r) => (
                      <tr key={r.facultyId}>
                        <td className="py-2.5 px-4 font-semibold">{r.facultyName}</td>
                        <td className="py-2.5 px-4">
                          <Badge variant={r.status === 'FREE' ? 'success' : 'warning'} size="xs">{r.status}</Badge>
                        </td>
                        <td className="py-2.5 px-4">{r.classCode}</td>
                        <td className="py-2.5 px-4">{r.subject}</td>
                        <td className="py-2.5 px-4">{r.venue}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'versions' && isAdmin && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Draft → Validation → Published → Archived Workflow</CardTitle>
              <CardDescription>Invalid timetables with hard conflicts can never be published silently.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {versionsList.length === 0 ? (
                <p className="text-sm text-slate-500 py-4 text-center">No timetable versions yet. Click <strong>Upload CSV</strong> above to create your first validated draft.</p>
              ) : (
                versionsList.map((v) => {
                  const conflicts = v.conflictSummary || [];
                  return (
                    <div key={v.id} className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">{v.versionLabel}</span>
                          <Badge variant={v.status === 'PUBLISHED' ? 'success' : v.status === 'ARCHIVED' ? 'neutral' : conflicts.length > 0 ? 'danger' : 'blue'} size="xs">
                            {v.status}
                          </Badge>
                        </div>
                        <div className="text-xs text-slate-500">
                          Source: {v.sourceType} &bull; {(v.slots || []).length} slots &bull; {conflicts.length} conflict(s)
                        </div>
                        {conflicts.length > 0 && (
                          <div className="text-xs text-rose-600">{conflicts[0].message}</div>
                        )}
                      </div>
                      {v.status !== 'PUBLISHED' && (
                        <Button variant="primary" size="xs" icon={CheckCircle2} disabled={conflicts.length > 0} onClick={() => handlePublish(v.id)}>
                          {v.status === 'ARCHIVED' ? 'Restore & Publish' : 'Publish / Activate'}
                        </Button>
                      )}
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default DcnTimetablePage;
