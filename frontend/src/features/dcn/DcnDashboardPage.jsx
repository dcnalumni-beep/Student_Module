import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Database,
  Users,
  Server,
  Clock,
  FolderKanban,
  Briefcase,
  Calendar,
  Factory,
  UserCheck,
  ArrowRight,
  Lock,
  ClipboardList,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { useAuth } from '../../context/AuthContext';
import { dcnApi } from '../../services/dcnApi';
import {
  useDcnState,
  getVisibleStudents,
  getAssignedClassGroupIds,
  getActiveTutorForClass,
} from '../../services/dcnStore';

export function DcnDashboardPage() {
  const navigate = useNavigate();
  const { user, isDemoSession } = useAuth();
  const state = useDcnState();
  const [liveSummary, setLiveSummary] = useState(null);
  const [liveLogs, setLiveLogs] = useState([]);
  const [liveGroups, setLiveGroups] = useState([]);

  const role = user?.role || 'STUDENT';

  useEffect(() => {
    let active = true;
    if (isDemoSession) return () => {};
    if (role !== 'STUDENT') {
      dcnApi.getDashboardSummary().then((d) => { if (active) setLiveSummary(d); }).catch(() => {});
      dcnApi.listClassGroups().then((g) => { if (active) setLiveGroups((g || []).map((x) => ({ id: x.id, code: x.code, name: x.name }))); }).catch(() => {});
    }
    if (['ADMIN', 'HOD'].includes(role)) {
      dcnApi.listAuditLogs().then((a) => {
        if (active) setLiveLogs((a || []).map((l) => ({ id: l.id, module: l.module, action: l.action, summary: l.summary, at: l.created_at })));
      }).catch(() => {});
    }
    return () => { active = false; };
  }, [isDemoSession, role]);

  const assignedClassIds = useMemo(() => getAssignedClassGroupIds(state, user), [state, user]);
  const visibleStudents = useMemo(() => getVisibleStudents(state, user), [state, user]);
  const publishedTt = isDemoSession ? state.timetableVersions.find((v) => v.status === 'PUBLISHED') : null;

  const counts = useMemo(() => {
    if (!isDemoSession && liveSummary) {
      return {
        totalAll: liveSummary.students?.total || 0,
        y1: liveSummary.students?.y1 ?? 0,
        y2: liveSummary.students?.y2 ?? 0,
        y3: liveSummary.students?.y3 ?? 0,
        lateral: liveSummary.students?.lateral || 0,
        faculty: liveSummary.facultyTotal || 0,
        labs: liveSummary.labsTotal || 0,
        eventsTotal: liveSummary.eventsTotal || 0,
        eventsUpcoming: liveSummary.eventsUpcoming || 0,
        placements: liveSummary.placementsPlaced ?? 0,
        placementsTotal: liveSummary.placementsTotal ?? 0,
        higherStudies: liveSummary.higherStudiesTotal || 0,
        industrialVisits: liveSummary.industrialVisitsTotal || 0,
        technicalItems: liveSummary.technicalItemsTotal || 0,
        projects: liveSummary.projectsTotal || 0,
        projectsCompleted: liveSummary.projectsCompleted || 0,
      };
    }
    const activeStudents = state.students.filter((s) => !s.deletedAt);
    return {
      totalAll: activeStudents.length,
      y1: activeStudents.filter((s) => Number(s.yearOfStudy) === 1).length,
      y2: activeStudents.filter((s) => Number(s.yearOfStudy) === 2).length,
      y3: activeStudents.filter((s) => Number(s.yearOfStudy) === 3).length,
      lateral: activeStudents.filter((s) => s.admissionType === 'LATERAL_ENTRY').length,
      faculty: state.faculty.length,
      labs: state.labs.length,
      eventsTotal: state.events.length,
      eventsUpcoming: state.events.filter((e) => e.status === 'UPCOMING').length,
      placements: state.placements.filter((p) => ['PLACED', 'OFFERED'].includes(p.placementStatus)).length,
      placementsTotal: state.placements.length,
      higherStudies: state.higherStudies.length,
      industrialVisits: state.industrialVisits.length,
      technicalItems: state.technicalItems.length,
      projects: state.projects.length,
      projectsCompleted: state.projects.filter((p) => p.status === 'COMPLETED').length,
    };
  }, [isDemoSession, liveSummary, state]);

  // 1. STUDENT DASHBOARD
  if (role === 'STUDENT') {
    const myRecord = visibleStudents[0];
    const tutor = myRecord ? getActiveTutorForClass(state, myRecord.classGroupId) : null;

    return (
      <div className="space-y-6">
        <PageHeader
          title={`Welcome, ${user.firstName}`}
          subtitle="DCN Department — Your personal student portal (PSG Polytechnic College)"
          badge={<Badge variant="blue">STUDENT</Badge>}
        />
        {isDemoSession && <DemoBanner message="Student details shown here are labelled DEMO placeholders. You can view your own record, class timetable, laboratories, and limited public faculty info." />}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard title="My Year / Batch" value={myRecord ? `Year ${myRecord.yearOfStudy}` : '—'} subtitle={myRecord?.academicBatch || ''} icon={Database} color="brand" />
          <StatCard title="Timetable" value={publishedTt ? 'Active' : 'Pending'} subtitle={publishedTt ? publishedTt.versionLabel : 'Not published yet'} icon={Clock} color="teal" />
          <StatCard title="DCN Laboratories" value={counts.labs} subtitle="Wireless • CN • IoT" icon={Server} color="navy" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>My Profile Summary</CardTitle>
                <CardDescription>Class Tutor: {tutor?.faculty?.fullName || 'Unassigned'}</CardDescription>
              </div>
              {myRecord && <Button variant="primary" size="xs" rightIcon={ArrowRight} onClick={() => navigate(`/students/${myRecord.id}`)}>Open My Sheet</Button>}
            </CardHeader>
            <CardContent className="text-sm space-y-1.5">
              <div><span className="text-slate-500">Register Number:</span> <strong className="font-mono">{myRecord?.registerNumber || '—'}</strong></div>
              <div><span className="text-slate-500">Admission Type:</span> <strong>{myRecord?.admissionType === 'LATERAL_ENTRY' ? 'Lateral Entry' : 'Regular Entry'}</strong></div>
              <div><span className="text-slate-500">Timetable Status:</span> <strong>{publishedTt ? publishedTt.versionLabel : 'Not published yet'}</strong></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Department Resources</CardTitle>
              <CardDescription>Permitted student views</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="font-medium">Class &amp; Lab Timetable</span>
                <Button variant="outline" size="xs" onClick={() => navigate('/timetable')}>Open</Button>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="font-medium">DCN Laboratories</span>
                <Button variant="outline" size="xs" onClick={() => navigate('/labs')}>Open</Button>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium">Faculty Directory (Public View)</span>
                <Button variant="outline" size="xs" onClick={() => navigate('/faculty')}>Open</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // 2. TUTOR DASHBOARD
  if (role === 'TUTOR') {
    const classCodes = state.classGroups.filter((c) => assignedClassIds.includes(c.id)).map((c) => c.code);
    const myCommittees = state.classCommittees.filter((c) => assignedClassIds.includes(c.classGroupId));
    const myWards = state.wardMeetings.filter((w) => assignedClassIds.includes(w.classGroupId));
    const myProjects = state.projects.filter((p) => assignedClassIds.includes(p.classGroupId));
    const pendingSubs = myProjects.reduce((acc, p) => acc + (p.submissions || []).filter((s) => s.status === 'PENDING' || s.status === 'DELAYED').length, 0);

    return (
      <div className="space-y-6">
        <PageHeader
          title="Tutor Dashboard"
          subtitle={`Assigned Class Only: ${classCodes.join(', ') || 'No class assigned'}`}
          badge={<Badge variant="warning">TUTOR</Badge>}
        >
          <Button variant="primary" size="sm" rightIcon={ArrowRight} onClick={() => navigate('/tutors')}>Open Tutor Management</Button>
        </PageHeader>
        {isDemoSession && <DemoBanner message="Your dashboard strictly filters students, Class Committees, Ward Meetings, and Projects to your assigned class." />}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="My Class Students" value={isDemoSession ? visibleStudents.length : counts.totalAll} subtitle={isDemoSession ? (classCodes.join(', ') || 'None') : `Yr 1: ${counts.y1} • Yr 2: ${counts.y2} • Yr 3: ${counts.y3}`} icon={Database} color="brand" />
          <StatCard title="Class Committee Logs" value={myCommittees.length} subtitle="Class-level minutes" icon={ClipboardList} color="navy" />
          <StatCard title="Ward Meetings" value={myWards.length} subtitle="Confidential logs" icon={Lock} color="amber" />
          <StatCard title="Class Projects" value={isDemoSession ? pendingSubs : counts.projects} subtitle={isDemoSession ? `${myProjects.length} class project(s)` : `${counts.projectsCompleted} completed`} icon={FolderKanban} color="teal" />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Quick Access — My Assigned Students</CardTitle>
            <Button variant="outline" size="xs" onClick={() => navigate('/students')}>Full List</Button>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {visibleStudents.map((s) => (
              <div key={s.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <span className="font-semibold">{s.fullName}</span>
                  <span className="text-xs font-mono text-slate-500 ml-2">{s.registerNumber}</span>
                </div>
                <Button variant="outline" size="xs" onClick={() => navigate(`/students/${s.id}`)}>Print Sheet</Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  // 3. FACULTY DASHBOARD
  if (role === 'FACULTY') {
    const myIvs = state.industrialVisits.filter((v) => v.inChargeFacultyId === user.facultyId);
    const myLabs = state.labs.filter((l) => l.inChargeFacultyId === user.facultyId);

    return (
      <div className="space-y-6">
        <PageHeader
          title="Faculty Dashboard"
          subtitle={`Welcome, ${user.firstName} • Department of Computer Networking (DCN)`}
          badge={<Badge variant="teal">FACULTY</Badge>}
        />
        {isDemoSession && <DemoBanner message="General faculty cannot access confidential Ward Meetings or edit Placement records. Assigned Lab & I.V. In-Charge actions are enabled automatically." />}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="My In-Charge Labs" value={myLabs.length} subtitle={myLabs.map((l) => l.name).join(', ') || 'None'} icon={Server} color="brand" />
          <StatCard title="Assigned I.V. Records" value={myIvs.length} subtitle="Editable by you" icon={Factory} color="teal" />
          <StatCard title="Published Timetable" value={publishedTt ? 'Active' : 'Pending'} subtitle="Free-Hour Finder source" icon={Clock} color="navy" />
          <StatCard title="DCN Events" value={counts.eventsUpcoming} subtitle="Upcoming activities" icon={Calendar} color="emerald" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card><CardContent className="p-5 flex items-center justify-between"><div><div className="font-bold">Timetable &amp; Free-Hour Finder</div><div className="text-xs text-slate-500">Check published schedules</div></div><Button variant="outline" size="xs" onClick={() => navigate('/timetable')}>Open</Button></CardContent></Card>
          <Card><CardContent className="p-5 flex items-center justify-between"><div><div className="font-bold">Industry Interaction &amp; I.V.</div><div className="text-xs text-slate-500">Update assigned Industrial Visits</div></div><Button variant="outline" size="xs" onClick={() => navigate('/industry')}>Open</Button></CardContent></Card>
        </div>
      </div>
    );
  }

  // 4 & 5. ADMIN & HOD DASHBOARDS (Distinct focus & headings)
  const isHod = role === 'HOD';
  return (
    <div className="space-y-6">
      <PageHeader
        title={isHod ? 'HOD Dashboard — Computer Networking' : 'Administrator Dashboard — DCN'}
        subtitle={
          isHod
            ? 'Department-wide oversight across First, Second & Third Year cohorts, faculty, labs, projects & progression.'
            : 'Centralized DCN database administration, timetable publication, user accounts & audit activity.'
        }
        badge={<Badge variant="navy">{role}</Badge>}
      >
        <Button variant="outline" size="sm" onClick={() => navigate('/students')}>Student Database</Button>
        {isHod ? (
          <Button variant="primary" size="sm" onClick={() => navigate('/tutors')}>Tutor Oversight</Button>
        ) : (
          <Button variant="primary" size="sm" onClick={() => navigate('/timetable')}>Timetable &amp; Free Hours</Button>
        )}
      </PageHeader>

      {isDemoSession && <DemoBanner message="Demo Preview: Counts shown are derived from synthetic DEMO DATA." />}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="DCN Students" value={counts.totalAll} subtitle={`Yr 1: ${counts.y1} • Yr 2: ${counts.y2} • Yr 3: ${counts.y3}`} icon={Database} color="brand" />
        <StatCard title="DCN Faculty" value={counts.faculty} subtitle={`${counts.lateral} Lateral Entry • ${counts.labs} Labs`} icon={Users} color="navy" />
        <StatCard title="Events & Industry" value={counts.eventsUpcoming} subtitle={`Upcoming (${counts.eventsTotal} total) • ${counts.industrialVisits} IV • ${counts.technicalItems} Tech`} icon={Calendar} color="teal" />
        <StatCard title="Placement / Higher" value={`${counts.placements} / ${counts.higherStudies}`} subtitle={`${counts.projectsCompleted}/${counts.projects} project(s) completed`} icon={Briefcase} color="emerald" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Class Groups &amp; Assigned Tutors</CardTitle>
              <CardDescription>First, Second &amp; Third Year DCN cohorts</CardDescription>
            </div>
            <Button variant="ghost" size="xs" rightIcon={ArrowRight} onClick={() => navigate('/tutors')}>Manage</Button>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {(isDemoSession ? state.classGroups : liveGroups).map((g) => {
              const tutor = isDemoSession ? getActiveTutorForClass(state, g.id) : null;
              const n = isDemoSession ? state.students.filter((s) => !s.deletedAt && s.classGroupId === g.id).length : null;
              return (
                <div key={g.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold">{g.code}</span>
                    <span className="text-xs text-slate-500 ml-2">{g.name}</span>
                  </div>
                  <div className="text-xs text-right">
                    <div className="font-medium">{tutor?.faculty?.fullName || (isDemoSession ? 'Unassigned' : 'Live DB')}</div>
                    {n !== null && <div className="text-slate-500">{n} student(s)</div>}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Recent Activity History</CardTitle>
              <CardDescription>Immutable departmental audit trail</CardDescription>
            </div>
            <Button variant="ghost" size="xs" rightIcon={ArrowRight} onClick={() => navigate('/settings')}>Full Log</Button>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {(isDemoSession ? state.auditLogs : liveLogs).slice(0, 6).map((a) => (
              <div key={a.id} className="border-b border-slate-100 dark:border-slate-800 pb-2">
                <div className="flex justify-between gap-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{a.module} &bull; {a.action}</span>
                  <span className="font-mono text-slate-400">{new Date(a.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5">{a.summary}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default DcnDashboardPage;
