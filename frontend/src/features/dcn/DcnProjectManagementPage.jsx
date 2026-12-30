import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FolderKanban,
  Plus,
  CheckCircle2,
  Clock,
  Users,
  Cpu,
  Code2,
  Layers,
  Search,
  Eye,
  Edit3,
  Trash2,
  FileText,
  ShieldAlert,
} from 'lucide-react';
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
import { useDcnState, getAssignedClassGroupIds, saveProject } from '../../services/dcnStore';

const IMPLEMENTATION_META = {
  HARDWARE: { label: 'Hardware', short: 'HW', variant: 'warning', icon: Cpu },
  SOFTWARE: { label: 'Software', short: 'SW', variant: 'blue', icon: Code2 },
  BOTH: { label: 'Hardware & Software', short: 'Both', variant: 'purple', icon: Layers },
};

function getImplementationMeta(value) {
  const key = String(value || 'SOFTWARE').toUpperCase();
  return IMPLEMENTATION_META[key] || IMPLEMENTATION_META.SOFTWARE;
}

function makeEmptyForm(defaultClassId, defaultFacultyId) {
  return {
    id: null,
    title: '',
    teamCode: '',
    domain: '',
    implementationType: 'BOTH',
    projectType: 'TEAM',
    classGroupId: defaultClassId || 'CG-3A',
    guideFacultyId: defaultFacultyId || '',
    startDate: new Date().toISOString().slice(0, 10),
    deadlineDate: '',
    abstract: '',
    description: '',
    memberStudentIds: [],
  };
}

export function DcnProjectManagementPage() {
  const { user, isDemoSession } = useAuth();
  const { notify } = useNotification();
  const state = useDcnState();
  const [liveProjects, setLiveProjects] = useState([]);
  const [liveGroups, setLiveGroups] = useState([]);
  const [liveFaculty, setLiveFaculty] = useState([]);
  const [liveStudents, setLiveStudents] = useState([]);
  const [loadErr, setLoadErr] = useState('');

  const isStudent = user?.role === 'STUDENT';
  const fetchLive = useCallback(async () => {
    if (isDemoSession || isStudent) return;
    setLoadErr('');
    try {
      const [prj, cg, fac, stu] = await Promise.all([
        dcnApi.listProjects(), dcnApi.listClassGroups(), dcnApi.listFaculty(), dcnApi.listStudents(),
      ]);
      setLiveProjects((prj || []).map((p) => ({
        id: p.id, teamCode: p.team_code, title: p.title, category: p.category, domain: p.domain,
        implementationType: p.implementation_type, abstract: p.abstract, description: p.description,
        academicBatch: p.academic_batch, classGroupId: p.class_group_id, projectType: p.project_type,
        guideFacultyId: p.guide_faculty_id, startDate: String(p.start_date || '').slice(0, 10),
        deadlineDate: String(p.deadline_date || '').slice(0, 10), progressPct: p.progress_pct || 0,
        status: p.status, approvedBy: p.approved_by,
        members: Array.isArray(p.members) ? p.members : [],
        memberStudentIds: Array.isArray(p.memberStudentIds) ? p.memberStudentIds : [],
        submissions: Array.isArray(p.submissions) ? p.submissions : [],
      })));
      setLiveGroups((cg || []).map((g) => ({ id: g.id, code: g.code, name: g.name, batch: g.academic_batch })));
      setLiveFaculty((fac || []).map((f) => ({ id: f.id, fullName: f.full_name || f.fullName })));
      setLiveStudents(stu || []);
    } catch (err) {
      setLoadErr(extractApiError(err, 'Failed to load projects from MySQL.'));
    }
  }, [isDemoSession, isStudent]);

  useEffect(() => { fetchLive(); }, [fetchLive]);

  const assignedClassIds = useMemo(() => getAssignedClassGroupIds(state, user), [state, user]);
  const isTutor = user?.role === 'TUTOR';
  const isAdmin = user?.role === 'ADMIN';
  const classGroups = isDemoSession ? state.classGroups : liveGroups;
  const facultyList = isDemoSession ? state.faculty : liveFaculty;
  const studentsList = isDemoSession ? state.students : liveStudents;

  const visibleProjects = useMemo(() => {
    if (isStudent) return [];
    if (!isDemoSession) return liveProjects;
    if (isTutor) return state.projects.filter((p) => assignedClassIds.includes(p.classGroupId));
    if (user?.role === 'FACULTY') return state.projects.filter((p) => p.guideFacultyId === user.facultyId);
    return state.projects;
  }, [isDemoSession, liveProjects, state.projects, user, isStudent, isTutor, assignedClassIds]);

  const [search, setSearch] = useState('');
  const [implFilter, setImplFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [subForm, setSubForm] = useState({ submissionType: 'PROPOSAL', title: '', dueDate: '' });

  const canCreate = isAdmin || (isTutor && (isDemoSession ? assignedClassIds.length > 0 : true));
  const allowedClasses = isAdmin || !isDemoSession ? classGroups : classGroups.filter((g) => assignedClassIds.includes(g.id));

  const [form, setForm] = useState(() => makeEmptyForm('', ''));

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleProjects.filter((p) => {
      const impl = String(p.implementationType || 'SOFTWARE').toUpperCase();
      if (implFilter !== 'ALL' && impl !== implFilter) return false;
      if (typeFilter !== 'ALL' && p.projectType !== typeFilter) return false;
      if (!q) return true;
      const cls = classGroups.find((c) => String(c.id) === String(p.classGroupId))?.code || '';
      const guide = facultyList.find((f) => String(f.id) === String(p.guideFacultyId))?.fullName || '';
      return (
        p.title.toLowerCase().includes(q) ||
        String(p.teamCode || '').toLowerCase().includes(q) ||
        String(p.domain || '').toLowerCase().includes(q) ||
        String(p.abstract || '').toLowerCase().includes(q) ||
        cls.toLowerCase().includes(q) ||
        guide.toLowerCase().includes(q)
      );
    });
  }, [visibleProjects, search, implFilter, typeFilter, classGroups, facultyList]);

  const stats = useMemo(() => {
    const teamCount = visibleProjects.filter((p) => p.projectType === 'TEAM').length;
    const individualCount = visibleProjects.filter((p) => p.projectType === 'INDIVIDUAL').length;
    const hardwareCount = visibleProjects.filter((p) => (p.implementationType || 'SOFTWARE') === 'HARDWARE').length;
    const softwareCount = visibleProjects.filter((p) => (p.implementationType || 'SOFTWARE') === 'SOFTWARE').length;
    const bothCount = visibleProjects.filter((p) => (p.implementationType || 'SOFTWARE') === 'BOTH').length;
    const pendingSubs = visibleProjects.reduce(
      (acc, p) => acc + (p.submissions || []).filter((s) => s.status === 'PENDING' || s.status === 'DELAYED').length,
      0
    );
    const completed = visibleProjects.filter((p) => p.status === 'COMPLETED').length;
    return { teamCount, individualCount, hardwareCount, softwareCount, bothCount, pendingSubs, completed };
  }, [visibleProjects]);

  const selectedProject = useMemo(
    () => visibleProjects.find((p) => p.id === selectedProjectId) || null,
    [visibleProjects, selectedProjectId]
  );

  const classStudentsForForm = useMemo(
    () => studentsList.filter((s) => !s.deletedAt && String(s.classGroupId) === String(form.classGroupId)),
    [studentsList, form.classGroupId]
  );

  if (isStudent) {
    return (
      <Card>
        <CardContent className="py-16 text-center space-y-3">
          <ShieldAlert className="w-10 h-10 text-rose-600 mx-auto" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Access Restricted</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Project Management is restricted to authorized faculty, tutors, HOD, and administrators.
          </p>
        </CardContent>
      </Card>
    );
  }

  const openCreateModal = () => {
    const nextTeamNum = visibleProjects.filter((p) => p.projectType === 'TEAM').length + 1;
    setForm({
      ...makeEmptyForm(allowedClasses[0]?.id, facultyList[0]?.id),
      teamCode: `TEAM-${String(nextTeamNum).padStart(2, '0')}`,
    });
    setFormOpen(true);
  };

  const openEditModal = (project) => {
    setSelectedProjectId(null);
    setForm({
      id: project.id,
      title: project.title || '',
      teamCode: project.teamCode || '',
      domain: project.domain || '',
      implementationType: project.implementationType || 'SOFTWARE',
      projectType: project.projectType || 'TEAM',
      classGroupId: project.classGroupId || allowedClasses[0]?.id || '',
      guideFacultyId: project.guideFacultyId || facultyList[0]?.id || '',
      startDate: project.startDate || new Date().toISOString().slice(0, 10),
      deadlineDate: project.deadlineDate || '',
      abstract: project.abstract || project.description || '',
      description: project.description || '',
      memberStudentIds: project.memberStudentIds || [],
    });
    setFormOpen(true);
  };

  const handleToggleMember = (studentId) => {
    setForm((prev) => {
      const exists = prev.memberStudentIds.includes(studentId);
      return {
        ...prev,
        memberStudentIds: exists
          ? prev.memberStudentIds.filter((id) => id !== studentId)
          : [...prev.memberStudentIds, studentId],
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const grp = classGroups.find((g) => String(g.id) === String(form.classGroupId));
      if (isDemoSession) {
        const existing = form.id ? state.projects.find((p) => p.id === form.id) : null;
        const defaultSubs = [
          { id: `SUB-${Date.now()}-1`, type: 'PROPOSAL', title: 'Project Proposal', dueDate: form.deadlineDate, status: 'PENDING' },
          { id: `SUB-${Date.now()}-2`, type: 'FINAL_REPORT', title: 'Final Project Report', dueDate: form.deadlineDate, status: 'PENDING' },
          { id: `SUB-${Date.now()}-3`, type: 'PPT', title: 'Presentation PPT', dueDate: form.deadlineDate, status: 'PENDING' },
        ];
        saveProject(user, {
          ...(existing || {}), ...form,
          teamCode: form.projectType === 'TEAM' ? form.teamCode.trim() : null,
          academicBatch: grp?.batch || existing?.academicBatch || '2024–2027',
          submissions: existing?.submissions || defaultSubs,
          progressPct: existing?.progressPct ?? 0,
          status: existing?.status || 'PROPOSED',
          isDemoData: existing ? existing.isDemoData : false,
        });
      } else {
        const body = {
          teamCode: form.projectType === 'TEAM' ? form.teamCode.trim() : null,
          title: form.title, domain: form.domain || null, implementationType: form.implementationType,
          abstract: form.abstract || null, description: form.description || null,
          academicBatch: grp?.batch || '2024-2027', classGroupId: form.classGroupId,
          projectType: form.projectType,
          guideFacultyId: form.guideFacultyId ? Number(form.guideFacultyId) : null,
          startDate: form.startDate || null, deadlineDate: form.deadlineDate || null,
          memberStudentIds: (form.memberStudentIds || []).map(Number).filter(Boolean),
        };
        if (form.id) {
          await dcnApi.updateProject(form.id, body);
        } else {
          await dcnApi.createProject(body);
        }
        await fetchLive();
      }
      notify.success(form.id ? 'Project updated.' : 'Project created.');
      setFormOpen(false);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleDeleteProject = async (projectId) => {
    try {
      await dcnApi.deleteProject(projectId);
      setSelectedProjectId(null);
      await fetchLive();
      notify.success('Project deleted.');
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleAddSubmission = async (e, project) => {
    e.preventDefault();
    if (!subForm.title.trim()) return;
    try {
      await dcnApi.createProjectSubmission(project.id, {
        submissionType: subForm.submissionType,
        title: subForm.title.trim(),
        dueDate: subForm.dueDate || null,
        status: 'PENDING',
      });
      setSubForm({ submissionType: 'PROPOSAL', title: '', dueDate: '' });
      await fetchLive();
      notify.success('Deliverable added to project.');
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleToggleSubmission = async (project, subId) => {
    try {
      const target = (project.submissions || []).find((s) => s.id === subId);
      if (!target) return;
      const nextStatus = target.status === 'SUBMITTED' || target.status === 'APPROVED' ? 'PENDING' : 'SUBMITTED';
      if (isDemoSession) {
        const nextSubs = (project.submissions || []).map((sub) =>
          sub.id === subId
            ? { ...sub, status: nextStatus, submittedAt: nextStatus === 'PENDING' ? null : new Date().toISOString().slice(0, 10) }
            : sub
        );
        const done = nextSubs.filter((s) => s.status === 'SUBMITTED' || s.status === 'APPROVED').length;
        const pct = nextSubs.length > 0 ? Math.round((done / nextSubs.length) * 100) : 0;
        saveProject(user, { ...project, submissions: nextSubs, progressPct: pct, status: pct === 100 ? 'COMPLETED' : 'IN_PROGRESS' });
      } else {
        await dcnApi.updateProjectSubmission(project.id, subId, { status: nextStatus });
        await fetchLive();
      }
      notify.success('Submission status updated.');
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const canEditProject = (p) => isAdmin || (isTutor && (isDemoSession ? assignedClassIds.includes(p.classGroupId) : true));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Project Management"
        subtitle={`Tracks project teams, hardware/software type, abstracts, guides & submissions. Enabled years: ${state.settings.projectEnabledYears.map((y) => `Yr ${y}`).join(', ')} (configurable in Settings).`}
        badge={<Badge variant="blue">{stats.teamCount} Team{stats.teamCount === 1 ? '' : 's'}</Badge>}
      >
        {canCreate && (
          <Button variant="primary" size="sm" icon={Plus} onClick={openCreateModal}>
            Add Project
          </Button>
        )}
      </PageHeader>

      {isDemoSession && <DemoBanner message="Demo Preview: Click any project card to inspect details & abstract." />}
      {loadErr && <div className="rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-800 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{loadErr}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Projects"
          value={visibleProjects.length}
          subtitle={`HW: ${stats.hardwareCount} • SW: ${stats.softwareCount} • Both: ${stats.bothCount}`}
          icon={FolderKanban}
          color="brand"
        />
        <StatCard
          title="Total Teams"
          value={stats.teamCount}
          subtitle={`${stats.individualCount} individual project(s)`}
          icon={Users}
          color="navy"
        />
        <StatCard
          title="Pending Submissions"
          value={stats.pendingSubs}
          subtitle="Proposals, reports & PPTs"
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="Completed Projects"
          value={stats.completed}
          subtitle="100% submissions done"
          icon={CheckCircle2}
          color="emerald"
        />
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, team code, domain, abstract, guide..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <select
            value={implFilter}
            onChange={(e) => setImplFilter(e.target.value)}
            aria-label="Filter by project nature"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
          >
            <option value="ALL">All Types (HW / SW / Both)</option>
            <option value="HARDWARE">Hardware Only ({stats.hardwareCount})</option>
            <option value="SOFTWARE">Software Only ({stats.softwareCount})</option>
            <option value="BOTH">Hardware &amp; Software ({stats.bothCount})</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by team mode"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
          >
            <option value="ALL">All Modes (Team / Individual)</option>
            <option value="TEAM">Team Projects ({stats.teamCount})</option>
            <option value="INDIVIDUAL">Individual Projects ({stats.individualCount})</option>
          </select>
        </CardContent>
      </Card>

      {filteredProjects.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-slate-500">
            No projects match the current scope or filter.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredProjects.map((p) => {
            const cls = classGroups.find((c) => String(c.id) === String(p.classGroupId));
            const guide = facultyList.find((f) => String(f.id) === String(p.guideFacultyId));
            const members = (p.memberStudentIds || []).map((id) => studentsList.find((s) => String(s.id) === String(id))?.fullName || id);
            const canEditSubs = canEditProject(p);
            const implMeta = getImplementationMeta(p.implementationType);
            const ImplIcon = implMeta.icon;

            return (
              <Card
                key={p.id}
                onClick={() => setSelectedProjectId(p.id)}
                className="cursor-pointer transition-colors hover:border-blue-400 dark:hover:border-blue-600"
              >
                <CardContent className="p-5 space-y-3 text-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {p.teamCode && p.projectType === 'TEAM' && (
                          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                            {p.teamCode}
                          </span>
                        )}
                        <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
                          {p.title}
                        </h3>
                        <Badge variant="blue" size="xs">{p.projectType}</Badge>
                        <Badge variant={implMeta.variant} size="xs">
                          <ImplIcon className="w-3 h-3 shrink-0" />
                          {implMeta.label}
                        </Badge>
                        <Badge variant={p.status === 'COMPLETED' ? 'success' : 'warning'} size="xs">
                          {p.status}
                        </Badge>
                        {p.isDemoData && <DemoBadge label="DEMO" />}
                      </div>
                      <p className="text-xs text-slate-500 mt-1.5">
                        Class: <strong>{cls?.code || '—'}</strong> &bull; Domain: {p.domain || '—'} &bull; Guide: {guide?.fullName || '—'} &bull; Deadline: {p.deadlineDate || '—'}
                      </p>
                      {members.length > 0 && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          Team ({members.length}): {members.join(', ')}
                        </p>
                      )}
                      {p.abstract && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 line-clamp-2">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">Abstract:</span> {p.abstract}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-sm font-bold text-blue-700 dark:text-blue-400">
                        {p.progressPct}%
                      </span>
                      <Button
                        variant="outline"
                        size="xs"
                        icon={Eye}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProjectId(p.id);
                        }}
                      >
                        Details
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    {(p.submissions || []).map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        disabled={!canEditSubs}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (canEditSubs) handleToggleSubmission(p, sub.id);
                        }}
                        className="text-left rounded-lg border border-slate-200 dark:border-slate-700 p-2.5 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 disabled:cursor-default"
                      >
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{sub.title}</div>
                        <div className="flex items-center justify-between mt-1">
                          <Badge variant={sub.status === 'SUBMITTED' || sub.status === 'APPROVED' ? 'success' : 'warning'} size="xs">
                            {sub.status}
                          </Badge>
                          <span className="text-slate-400">{sub.submittedAt || sub.dueDate || ''}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* PROJECT DETAILS & ABSTRACT MODAL */}
      <Modal
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProjectId(null)}
        size="xl"
        title={selectedProject?.title || 'Project Details'}
        description={
          selectedProject
            ? `${selectedProject.teamCode ? `${selectedProject.teamCode} • ` : ''}${classGroups.find((c) => String(c.id) === String(selectedProject.classGroupId))?.code || '—'} • ${selectedProject.domain || 'General'}`
            : ''
        }
        footer={
          <>
            {selectedProject && canEditProject(selectedProject) && !isDemoSession && (
              <Button variant="outline" size="sm" icon={Trash2} className="text-rose-600 border-rose-200 hover:bg-rose-50" onClick={() => handleDeleteProject(selectedProject.id)}>
                Delete
              </Button>
            )}
            {selectedProject && canEditProject(selectedProject) && (
              <Button variant="primary" size="sm" icon={Edit3} onClick={() => openEditModal(selectedProject)}>
                Edit Project
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => setSelectedProjectId(null)}>
              Close
            </Button>
          </>
        }
      >
        {selectedProject && (() => {
          const cls = classGroups.find((c) => String(c.id) === String(selectedProject.classGroupId));
          const guide = facultyList.find((f) => String(f.id) === String(selectedProject.guideFacultyId));
          const implMeta = getImplementationMeta(selectedProject.implementationType);
          const ImplIcon = implMeta.icon;
          const memberRecords = (selectedProject.members && selectedProject.members.length > 0)
            ? selectedProject.members.map((m) => ({ id: m.studentId, name: m.studentName, regNo: m.registerNumber || '' }))
            : (selectedProject.memberStudentIds || []).map((id) => {
                const stu = studentsList.find((s) => String(s.id) === String(id));
                return stu ? { id, name: stu.fullName || stu.studentName, regNo: stu.registerNumber || '' } : { id, name: id, regNo: '' };
              });
          const canEditSubs = canEditProject(selectedProject);

          return (
            <div className="space-y-5 text-sm">
              {/* Key Classification Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={implMeta.variant} size="sm">
                  <ImplIcon className="w-3.5 h-3.5 shrink-0" />
                  Type: {implMeta.label}
                </Badge>
                <Badge variant="blue" size="sm">
                  {selectedProject.projectType === 'TEAM'
                    ? `Team Project${selectedProject.teamCode ? ` (${selectedProject.teamCode})` : ''}`
                    : 'Individual Project'}
                </Badge>
                <Badge variant={selectedProject.status === 'COMPLETED' ? 'success' : 'warning'} size="sm">
                  {selectedProject.status}
                </Badge>
                {selectedProject.isDemoData && <DemoBadge label="DEMO DATA" />}
              </div>

              {/* Project Metadata Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-3.5 text-xs">
                <div>
                  <span className="text-slate-500 block">Class / Batch</span>
                  <strong className="text-slate-900 dark:text-white">{cls?.code || '—'} • {selectedProject.academicBatch || '—'}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Domain</span>
                  <strong className="text-slate-900 dark:text-white">{selectedProject.domain || '—'}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Project Guide</span>
                  <strong className="text-slate-900 dark:text-white">{guide?.fullName || 'Unassigned'}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Completion</span>
                  <strong className="font-mono text-blue-700 dark:text-blue-400">{selectedProject.progressPct}%</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Start Date</span>
                  <strong className="font-mono">{selectedProject.startDate || '—'}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Deadline</span>
                  <strong className="font-mono">{selectedProject.deadlineDate || '—'}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Category</span>
                  <strong>{selectedProject.category || '—'}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Approved By</span>
                  <strong>{selectedProject.approvedBy || 'Pending'}</strong>
                </div>
              </div>

              {/* Project Abstract */}
              <div className="space-y-1.5">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  <FileText className="w-3.5 h-3.5" />
                  Project Abstract
                </h4>
                <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 leading-relaxed text-slate-700 dark:text-slate-200">
                  {selectedProject.abstract || selectedProject.description || 'No abstract recorded yet.'}
                </div>
              </div>

              {selectedProject.description && selectedProject.description !== selectedProject.abstract && (
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Additional Notes
                  </h4>
                  <p className="text-slate-600 dark:text-slate-400 text-xs">{selectedProject.description}</p>
                </div>
              )}

              {/* Team Members */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  {selectedProject.projectType === 'TEAM' ? `Team Members (${memberRecords.length})` : 'Assigned Student'}
                </h4>
                {memberRecords.length === 0 ? (
                  <p className="text-xs text-slate-500">No students assigned yet. Use Edit Project to add team members.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {memberRecords.map((m) => (
                      <div key={m.id} className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800">
                        <span className="font-semibold text-slate-900 dark:text-white">{m.name}</span>
                        {m.regNo && <span className="ml-1.5 font-mono text-slate-500">({m.regNo})</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submissions */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Deliverables &amp; Submissions {canEditSubs ? '(click to toggle status)' : ''}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(selectedProject.submissions || []).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      disabled={!canEditSubs}
                      onClick={() => canEditSubs && handleToggleSubmission(selectedProject, sub.id)}
                      className="text-left rounded-lg border border-slate-200 dark:border-slate-700 p-3 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 disabled:cursor-default space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white">{sub.title}</span>
                        <Badge variant={sub.status === 'SUBMITTED' || sub.status === 'APPROVED' ? 'success' : 'warning'} size="xs">
                          {sub.status}
                        </Badge>
                      </div>
                      <div className="text-slate-500">
                        Due: {sub.dueDate || '—'} {sub.submittedAt ? `• Submitted: ${sub.submittedAt}` : ''}
                      </div>
                      {sub.fileName && <div className="font-mono text-[11px] text-blue-600 dark:text-blue-400">{sub.fileName}</div>}
                    </button>
                  ))}
                </div>
                {canEditSubs && !isDemoSession && (
                  <form onSubmit={(e) => handleAddSubmission(e, selectedProject)} className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <select value={subForm.submissionType} onChange={(e) => setSubForm({ ...subForm, submissionType: e.target.value })} className="rounded-lg border px-2 py-1.5 dark:bg-slate-900 dark:border-slate-700">
                      <option value="PROPOSAL">Proposal</option>
                      <option value="INTERMEDIATE_DOC">Intermediate Doc</option>
                      <option value="REVIEW_DOC">Review Doc</option>
                      <option value="FINAL_REPORT">Final Report</option>
                      <option value="PPT">PPT</option>
                      <option value="OTHER">Other</option>
                    </select>
                    <input required placeholder="Deliverable title..." value={subForm.title} onChange={(e) => setSubForm({ ...subForm, title: e.target.value })} className="flex-1 min-w-[140px] rounded-lg border px-2.5 py-1.5 dark:bg-slate-900 dark:border-slate-700" />
                    <input type="date" value={subForm.dueDate} onChange={(e) => setSubForm({ ...subForm, dueDate: e.target.value })} className="rounded-lg border px-2 py-1.5 dark:bg-slate-900 dark:border-slate-700" />
                    <Button type="submit" variant="outline" size="xs" icon={Plus}>Add</Button>
                  </form>
                )}
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* CREATE / EDIT PROJECT MODAL */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        size="lg"
        title={form.id ? 'Edit Student Project' : 'Create Student Project'}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" form="prj-form" variant="primary" size="sm">
              {form.id ? 'Save Changes' : 'Create Project'}
            </Button>
          </>
        }
      >
        <form id="prj-form" onSubmit={handleSave} className="space-y-3 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Project Title *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="sm:col-span-2 rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700"
            />
            <input
              placeholder="Team Code (e.g. TEAM-04)"
              disabled={form.projectType !== 'TEAM'}
              value={form.teamCode}
              onChange={(e) => setForm({ ...form, teamCode: e.target.value })}
              className="rounded-lg border px-3 py-2 font-mono disabled:opacity-50 dark:bg-slate-900 dark:border-slate-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={form.implementationType}
              onChange={(e) => setForm({ ...form, implementationType: e.target.value })}
              aria-label="Project Implementation Type"
              className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700"
            >
              <option value="HARDWARE">Hardware Only</option>
              <option value="SOFTWARE">Software Only</option>
              <option value="BOTH">Both (Hardware &amp; Software)</option>
            </select>
            <select
              value={form.projectType}
              onChange={(e) => setForm({ ...form, projectType: e.target.value })}
              className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700"
            >
              <option value="TEAM">Team Project</option>
              {state.settings.projectAllowIndividual && <option value="INDIVIDUAL">Individual Project</option>}
            </select>
            <input
              placeholder="Domain (e.g., IoT, Wireless)"
              value={form.domain}
              onChange={(e) => setForm({ ...form, domain: e.target.value })}
              className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={form.classGroupId}
              onChange={(e) => setForm({ ...form, classGroupId: e.target.value, memberStudentIds: [] })}
              className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700"
            >
              {allowedClasses.map((g) => <option key={g.id} value={g.id}>{g.code} — {g.name}</option>)}
            </select>
            <select
              value={form.guideFacultyId}
              onChange={(e) => setForm({ ...form, guideFacultyId: e.target.value })}
              className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700"
            >
              {facultyList.map((f) => <option key={f.id} value={f.id}>Guide: {f.fullName}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 block mb-1">Start Date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 block mb-1">Deadline Date</label>
              <input
                type="date"
                value={form.deadlineDate}
                onChange={(e) => setForm({ ...form, deadlineDate: e.target.value })}
                className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-500 block mb-1">Project Abstract *</label>
            <textarea
              required
              rows={4}
              placeholder="Write the project abstract summarizing the problem, approach, hardware/software components, and expected outcome..."
              value={form.abstract}
              onChange={(e) => setForm({ ...form, abstract: e.target.value })}
              className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700"
            />
          </div>

          <textarea
            rows={2}
            placeholder="Short summary / notes (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700"
          />

          <div className="space-y-1.5">
            <label className="text-xs text-slate-500 block">Assign Team Members ({form.memberStudentIds.length} selected)</label>
            {classStudentsForForm.length === 0 ? (
              <p className="text-xs text-slate-400">No active students in this class group.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-32 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700 p-2">
                {classStudentsForForm.map((stu) => (
                  <label key={stu.id} className="flex items-center gap-2 text-xs px-1.5 py-1 rounded hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.memberStudentIds.includes(stu.id)}
                      onChange={() => handleToggleMember(stu.id)}
                    />
                    <span className="truncate">{stu.fullName} ({stu.registerNumber})</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default DcnProjectManagementPage;
