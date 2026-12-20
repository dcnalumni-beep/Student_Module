/**
 * STUDENT MODULE — COLLEGE ERP
 * Coursework Briefs & Digital Submissions Management
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  FileText,
  Download,
  Printer,
  Clock,
  Search,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  BarChart3,
  Award,
  TrendingUp,
  Edit3,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { StatCard } from '../../components/ui/StatCard';
import { Card } from '../../components/ui/Card';
import { Select } from '../../components/ui/Select';
import { Input } from '../../components/ui/Input';
import { Tabs } from '../../components/ui/Tabs';
import { useNotification } from '../../context/NotificationContext';
import {
  departmentsList,
  academicYearsList,
  generateCourseworkList,
  generateSubmissionsForAssignment,
} from './assignmentsData';
import { GradingModal } from './GradingModal';
import { CreateAssignmentModal } from './CreateAssignmentModal';
import { cn } from '../../utils/cn';

const SUBMISSION_FILTERS = [
  { id: 'ALL', label: 'All Students' },
  { id: 'GRADED', label: 'Graded' },
  { id: 'SUBMITTED', label: 'On-Time' },
  { id: 'LATE', label: 'Late' },
  { id: 'PENDING', label: 'Pending' },
];

export function AssignmentsPage() {
  const { notify } = useNotification();
  const [selectedDeptId, setSelectedDeptId] = useState(departmentsList[0]?.id || 'CSE');
  const [selectedYearNumber, setSelectedYearNumber] = useState(3);
  const [activeTab, setActiveTab] = useState('coursework');

  const [courseworkList, setCourseworkList] = useState([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('');
  const [submissionsMap, setSubmissionsMap] = useState({});

  const [searchQuery, setSearchQuery] = useState('');
  const [submissionFilter, setSubmissionFilter] = useState('ALL');

  const [activeGradingModal, setActiveGradingModal] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const activeDepartment = useMemo(
    () => departmentsList.find((d) => d.id === selectedDeptId) || departmentsList[0],
    [selectedDeptId]
  );

  const activeYear = useMemo(
    () => academicYearsList.find((y) => y.yearNumber === Number(selectedYearNumber)) || academicYearsList[0],
    [selectedYearNumber]
  );

  useEffect(() => {
    if (activeDepartment && activeYear) {
      const list = generateCourseworkList(activeDepartment.code, activeYear.yearNumber);
      setCourseworkList(list);
      if (list.length > 0) {
        setSelectedAssignmentId(list[0].id);
        const map = {};
        list.forEach((cw) => {
          map[cw.id] = generateSubmissionsForAssignment(cw, activeDepartment.code, activeYear.yearNumber);
        });
        setSubmissionsMap(map);
      } else {
        setSelectedAssignmentId('');
        setSubmissionsMap({});
      }
    }
  }, [activeDepartment, activeYear]);

  const activeAssignment = useMemo(
    () => courseworkList.find((cw) => cw.id === selectedAssignmentId) || courseworkList[0],
    [courseworkList, selectedAssignmentId]
  );

  const currentSubmissions = useMemo(
    () => (activeAssignment && submissionsMap[activeAssignment.id] ? submissionsMap[activeAssignment.id] : []),
    [activeAssignment, submissionsMap]
  );

  const filteredSubmissions = useMemo(() => {
    return currentSubmissions.filter((sub) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        sub.name.toLowerCase().includes(q) ||
        sub.regNumber.toLowerCase().includes(q);
      if (!matchesSearch) return false;

      if (submissionFilter === 'ALL') return true;
      if (submissionFilter === 'GRADED') return sub.status === 'GRADED';
      if (submissionFilter === 'SUBMITTED') return sub.status === 'SUBMITTED' || (sub.status === 'GRADED' && !sub.isLate);
      if (submissionFilter === 'LATE') return sub.isLate;
      if (submissionFilter === 'PENDING') return sub.status === 'PENDING';
      return true;
    });
  }, [currentSubmissions, searchQuery, submissionFilter]);

  const analytics = useMemo(() => {
    const totalAssignments = courseworkList.length;
    if (!totalAssignments) return { totalSubs: 0, onTimeRate: 0, lateRate: 0, pendingRate: 0, avgScore: 0 };

    let totalSubs = 0;
    let lateCount = 0;
    let pendingCount = 0;
    let gradedCount = 0;
    let scoreSum = 0;

    Object.values(submissionsMap).forEach((subs) => {
      subs.forEach((s) => {
        if (s.status !== 'PENDING') totalSubs++;
        if (s.isLate) lateCount++;
        if (s.status === 'PENDING') pendingCount++;
        if (s.marksAwarded !== null) {
          gradedCount++;
          scoreSum += (s.marksAwarded / s.maxMarks) * 100;
        }
      });
    });

    const grandTotal = totalAssignments * 30;
    const onTimeRate = (((totalSubs - lateCount) / grandTotal) * 100).toFixed(1);
    const lateRate = ((lateCount / grandTotal) * 100).toFixed(1);
    const pendingRate = ((pendingCount / grandTotal) * 100).toFixed(1);
    const avgScore = gradedCount ? (scoreSum / gradedCount).toFixed(1) : 0;

    return { totalSubs, onTimeRate, lateRate, pendingRate, avgScore };
  }, [courseworkList, submissionsMap]);

  const handleSaveGrade = (submissionId, marksAwarded, feedback) => {
    if (!activeAssignment) return;

    setSubmissionsMap((prev) => {
      const list = prev[activeAssignment.id] || [];
      const updated = list.map((s) => {
        if (s.id === submissionId) {
          return {
            ...s,
            status: 'GRADED',
            marksAwarded,
            percentage: ((marksAwarded / activeAssignment.maxMarks) * 100).toFixed(1),
            feedback,
            evaluatedAt: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
          };
        }
        return s;
      });
      return { ...prev, [activeAssignment.id]: updated };
    });

    setActiveGradingModal(null);
    notify.success(`Grade saved: ${marksAwarded} / ${activeAssignment.maxMarks} points awarded.`);
  };

  const handleCreateAssignment = (newAssignment) => {
    setCourseworkList((prev) => [newAssignment, ...prev]);
    const initialSubs = generateSubmissionsForAssignment(newAssignment, activeDepartment.code, activeYear.yearNumber);
    setSubmissionsMap((prev) => ({ ...prev, [newAssignment.id]: initialSubs }));
    setSelectedAssignmentId(newAssignment.id);
    setIsCreateModalOpen(false);
    notify.success(`Published coursework: "${newAssignment.title}"`);
  };

  const handleExportCSV = () => {
    if (!currentSubmissions.length || !activeAssignment) return;
    const headers = ['USN', 'Full Name', 'Section', 'Category', 'Status', 'Submitted At', 'Marks Awarded', 'Max Marks', 'Feedback'];
    const rows = currentSubmissions.map((s) => [
      `"${s.regNumber}"`,
      `"${s.name}"`,
      `"${s.section}"`,
      `"${s.category}"`,
      `"${s.status}"`,
      `"${s.submittedAt || 'Not Submitted'}"`,
      `"${s.marksAwarded !== null ? s.marksAwarded : '-'}"`,
      `"${s.maxMarks}"`,
      `"${s.feedback || '-'}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `${activeDepartment.code}_${activeAssignment.code}_Submissions.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify.success(`Exported digital submissions ledger for ${activeAssignment.code}.`);
  };

  const deptOptions = departmentsList.map((d) => ({
    value: d.id,
    label: `${d.code} — ${d.name}`,
  }));

  const yearOptions = academicYearsList.map((y) => ({
    value: String(y.yearNumber),
    label: `${y.title} (${y.semesterRange})`,
  }));

  const taskOptions = courseworkList.map((cw) => ({
    value: cw.id,
    label: `[${cw.code}] ${cw.title}`,
  }));

  const tabItems = [
    { id: 'coursework', label: 'Coursework Briefs', count: courseworkList.length },
    { id: 'submissions', label: 'Submissions Ledger', count: currentSubmissions.length },
    { id: 'analytics', label: 'Completion Summary' },
  ];

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Assignments & Coursework"
        subtitle="Distribute coursework briefs, review submission turn-ins, and record internal assessment grades."
        badge={<Badge variant="navy" dot>Academic Term 2026</Badge>}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="secondary" icon={Printer} onClick={() => window.print()}>
              Print
            </Button>
            {activeTab === 'submissions' && (
              <Button variant="secondary" icon={Download} onClick={handleExportCSV}>
                Export CSV
              </Button>
            )}
            <Button variant="primary" icon={PlusCircle} onClick={() => setIsCreateModalOpen(true)}>
              New Assignment
            </Button>
          </div>
        }
      />

      {/* Cohort Filter Bar */}
      <Card padding="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Department"
            value={selectedDeptId}
            onChange={(e) => setSelectedDeptId(e.target.value)}
            options={deptOptions}
          />
          <Select
            label="Academic Year"
            value={String(selectedYearNumber)}
            onChange={(e) => setSelectedYearNumber(Number(e.target.value))}
            options={yearOptions}
          />
        </div>
      </Card>

      {/* 4 Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="On-Time Turn-In"
          value={`${analytics.onTimeRate}%`}
          subtext="Submitted before cutoff"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Average Score"
          value={`${analytics.avgScore}%`}
          subtext="Evaluated rubric mean"
          icon={TrendingUp}
          tone="navy"
        />
        <StatCard
          label="Late Turn-Ins"
          value={`${analytics.lateRate}%`}
          subtext="Submitted past deadline"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Pending Submissions"
          value={`${analytics.pendingRate}%`}
          subtext="Awaiting student upload"
          icon={AlertCircle}
          tone="rose"
        />
      </div>

      <Tabs tabs={tabItems} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: COURSEWORK BRIEFS */}
      {activeTab === 'coursework' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courseworkList.map((cw) => {
            const percentSubmitted = Math.round((cw.submittedCount / cw.totalStudents) * 100);
            const isEvaluated = cw.status === 'EVALUATED';

            return (
              <Card
                key={cw.id}
                padding="p-5"
                className={cn(
                  'flex flex-col justify-between space-y-4 border-l-4',
                  isEvaluated
                    ? 'border-l-blue-600 bg-blue-50/25 dark:bg-blue-950/15'
                    : 'border-l-emerald-600 bg-emerald-50/25 dark:bg-emerald-950/15'
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="navy" className="font-mono">{cw.code}</Badge>
                    <Badge variant={isEvaluated ? 'info' : 'success'}>{cw.status}</Badge>
                  </div>

                  <div>
                    <h4 className="text-base font-semibold text-slate-900 dark:text-white leading-snug">
                      {cw.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {cw.subjectName} · {cw.faculty}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                    {cw.description}
                  </p>

                  <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-slate-400" />
                        Due Date
                      </span>
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{cw.dueDateFormatted}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Weightage</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {cw.maxMarks} Points ({cw.weightage})
                      </span>
                    </div>
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-slate-500">Submissions</span>
                        <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                          {cw.submittedCount} / {cw.totalStudents} ({percentSubmitted}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                        <div className="h-full bg-navy-800 dark:bg-blue-500 rounded-full transition-all" style={{ width: `${percentSubmitted}%` }} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-500">Format: {cw.submissionFormat}</span>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={FileText}
                    onClick={() => {
                      setSelectedAssignmentId(cw.id);
                      setActiveTab('submissions');
                    }}
                  >
                    Review ({cw.submittedCount})
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* TAB 2: SUBMISSIONS LEDGER */}
      {activeTab === 'submissions' && activeAssignment && (
        <div className="space-y-4">
          <Card padding="p-4" className="space-y-3">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-end">
              <Select
                label="Assignment Task"
                value={selectedAssignmentId}
                onChange={(e) => setSelectedAssignmentId(e.target.value)}
                options={taskOptions}
              />
              <Input
                label="Search Submissions"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by USN or student name..."
                icon={Search}
              />
            </div>

            <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-100 dark:border-slate-800">
              {SUBMISSION_FILTERS.map((filter) => {
                const isSelected = submissionFilter === filter.id;
                const count =
                  filter.id === 'ALL'
                    ? currentSubmissions.length
                    : filter.id === 'GRADED'
                    ? currentSubmissions.filter((s) => s.status === 'GRADED').length
                    : filter.id === 'SUBMITTED'
                    ? currentSubmissions.filter((s) => !s.isLate && s.status !== 'PENDING').length
                    : filter.id === 'LATE'
                    ? currentSubmissions.filter((s) => s.isLate).length
                    : currentSubmissions.filter((s) => s.status === 'PENDING').length;

                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setSubmissionFilter(filter.id)}
                    className={cn(
                      'px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors',
                      isSelected
                        ? 'bg-navy-900 text-white border-navy-900 dark:bg-blue-600 dark:border-blue-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700'
                    )}
                  >
                    {filter.label} ({count})
                  </button>
                );
              })}
            </div>
          </Card>

          <Card padding="p-0" className="overflow-hidden">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full text-left border-collapse min-w-[960px] text-sm sm:text-base">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-xs sm:text-sm font-semibold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                    <th className="py-3.5 px-4 w-36">USN</th>
                    <th className="py-3.5 px-4">Student</th>
                    <th className="py-3.5 px-3 w-20 text-center">Sec</th>
                    <th className="py-3.5 px-4">Uploaded File</th>
                    <th className="py-3.5 px-4 w-32 text-center">Status</th>
                    <th className="py-3.5 px-4 w-32 text-center">Marks</th>
                    <th className="py-3.5 px-4 text-right w-28">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredSubmissions.map((sub) => {
                    const isGraded = sub.status === 'GRADED';
                    const isPending = sub.status === 'PENDING';

                    return (
                      <tr key={sub.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-sm font-semibold text-slate-700 dark:text-slate-300">
                          {sub.regNumber}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900 dark:text-white">{sub.name}</div>
                          <div className="text-xs sm:text-sm text-slate-500 font-mono">{sub.email}</div>
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono text-slate-600 dark:text-slate-300">
                          {sub.section}
                        </td>
                        <td className="py-3.5 px-4">
                          {sub.fileName ? (
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                              <span className="font-mono text-sm text-slate-700 dark:text-slate-200 truncate max-w-[200px]">
                                {sub.fileName}
                              </span>
                              <span className="text-xs text-slate-500 font-mono">({sub.fileSize})</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic text-sm">Not uploaded</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {isPending ? (
                            <Badge variant="danger">Missing</Badge>
                          ) : sub.isLate ? (
                            <Badge variant="warning">Late</Badge>
                          ) : (
                            <Badge variant="success">On-Time</Badge>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {isGraded ? (
                            <div>
                              <span className="font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">
                                {sub.marksAwarded} / {sub.maxMarks}
                              </span>
                              <span className="text-xs font-mono text-slate-500 block">({sub.percentage}%)</span>
                            </div>
                          ) : isPending ? (
                            <span className="text-slate-400 font-mono">—</span>
                          ) : (
                            <span className="text-amber-600 dark:text-amber-400 font-medium text-sm">Awaiting Grade</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Button
                            variant={isGraded ? 'secondary' : 'primary'}
                            size="xs"
                            icon={Edit3}
                            onClick={() => setActiveGradingModal(sub)}
                            disabled={isPending}
                          >
                            {isGraded ? 'Edit' : 'Grade'}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredSubmissions.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-500">
                        No submissions matched the active filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: COMPLETION SUMMARY */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card padding="p-5" className="space-y-4 border-t-4 border-t-[#0F172A] dark:border-t-blue-500">
            <div>
              <h4 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-navy-700 dark:text-blue-400" />
                Subject-Wise Coursework Completion
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Turn-in progress across active briefs for {activeYear.title}
              </p>
            </div>

            <div className="space-y-3 pt-1">
              {courseworkList.map((cw) => {
                const percent = Math.round((cw.submittedCount / cw.totalStudents) * 100);
                return (
                  <div key={cw.id} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        <span className="font-mono text-slate-500">[{cw.code}]</span> {cw.title}
                      </span>
                      <span className="font-mono font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                        {cw.submittedCount}/{cw.totalStudents} ({percent}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div className="h-full bg-navy-800 dark:bg-blue-500 rounded-full transition-all" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card padding="p-5" className="space-y-4 border-t-4 border-t-emerald-600">
            <div>
              <h4 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-600" />
                Top Evaluated Submissions
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Full-score submissions in {activeAssignment?.code || 'selected coursework'}
              </p>
            </div>

            <div className="space-y-2.5">
              {currentSubmissions
                .filter((s) => s.marksAwarded === s.maxMarks)
                .slice(0, 4)
                .map((topSub) => (
                  <div
                    key={topSub.id}
                    className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">{topSub.name}</div>
                      <div className="text-xs text-slate-500 font-mono">
                        {topSub.regNumber} · Section {topSub.section}
                      </div>
                    </div>
                    <Badge variant="success" className="font-mono shrink-0">
                      {topSub.marksAwarded}/{topSub.maxMarks}
                    </Badge>
                  </div>
                ))}

              {currentSubmissions.filter((s) => s.marksAwarded === s.maxMarks).length === 0 && (
                <div className="py-8 text-center text-xs text-slate-500">
                  No 100% evaluated submissions recorded yet for the selected task.
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {activeGradingModal && activeAssignment && (
        <GradingModal
          submission={activeGradingModal}
          assignment={activeAssignment}
          onSaveGrade={handleSaveGrade}
          onClose={() => setActiveGradingModal(null)}
        />
      )}

      {isCreateModalOpen && activeDepartment && activeYear && (
        <CreateAssignmentModal
          subjects={courseworkList.map((cw) => ({ code: cw.code, name: cw.subjectName, faculty: cw.faculty }))}
          departmentCode={activeDepartment.code}
          yearNumber={activeYear.yearNumber}
          onCreateAssignment={handleCreateAssignment}
          onClose={() => setIsCreateModalOpen(false)}
        />
      )}
    </div>
  );
}

export default AssignmentsPage;
