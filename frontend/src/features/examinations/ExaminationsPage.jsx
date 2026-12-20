/**
 * STUDENT MODULE — COLLEGE ERP
 * Examinations, Assessment Schedules & 10-Point Marks Ledger
 */

import React, { useState, useMemo } from 'react';
import {
  Award,
  Download,
  Printer,
  Calendar,
  Clock,
  Users,
  Search,
  Eye,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Trophy,
  BarChart3,
  FileText,
  TrendingUp,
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
  examSeriesList,
  generateExamSchedules,
  generateStudentMarksRoster,
  computeCohortAnalytics,
} from './examinationsData';
import { StudentMarksheetModal } from './StudentMarksheetModal';
import { cn } from '../../utils/cn';

const RESULT_FILTERS = [
  { id: 'ALL', label: 'All Students' },
  { id: 'DISTINCTION', label: 'Distinction' },
  { id: 'FIRST_CLASS', label: 'First Class' },
  { id: 'ARREAR', label: 'Arrear / RA' },
];

export function ExaminationsPage() {
  const { notify } = useNotification();
  const [selectedDeptId, setSelectedDeptId] = useState(departmentsList[0]?.id || 'CSE');
  const [selectedYearNumber, setSelectedYearNumber] = useState(3);
  const [selectedSeriesId, setSelectedSeriesId] = useState('CAT-3');
  const [activeTab, setActiveTab] = useState('marks');

  const [searchQuery, setSearchQuery] = useState('');
  const [resultFilter, setResultFilter] = useState('ALL');
  const [activeStudentModal, setActiveStudentModal] = useState(null);

  const activeDepartment = useMemo(
    () => departmentsList.find((d) => d.id === selectedDeptId) || departmentsList[0],
    [selectedDeptId]
  );

  const activeYear = useMemo(
    () => academicYearsList.find((y) => y.yearNumber === Number(selectedYearNumber)) || academicYearsList[0],
    [selectedYearNumber]
  );

  const activeSeries = useMemo(
    () => examSeriesList.find((s) => s.id === selectedSeriesId) || examSeriesList[2],
    [selectedSeriesId]
  );

  const examSchedules = useMemo(
    () => (activeDepartment && activeYear ? generateExamSchedules(activeDepartment.code, activeYear.yearNumber, selectedSeriesId) : []),
    [activeDepartment, activeYear, selectedSeriesId]
  );

  const studentMarksRoster = useMemo(
    () => (activeDepartment && activeYear ? generateStudentMarksRoster(activeDepartment.code, activeYear.yearNumber, selectedSeriesId) : []),
    [activeDepartment, activeYear, selectedSeriesId]
  );

  const analytics = useMemo(() => computeCohortAnalytics(studentMarksRoster), [studentMarksRoster]);

  const filteredMarksRoster = useMemo(() => {
    return studentMarksRoster.filter((student) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        student.name.toLowerCase().includes(q) ||
        student.regNumber.toLowerCase().includes(q);
      if (!matchesSearch) return false;

      if (resultFilter === 'ALL') return true;
      if (resultFilter === 'DISTINCTION') return student.classification === 'FIRST_CLASS_DISTINCTION';
      if (resultFilter === 'FIRST_CLASS') return student.classification === 'FIRST_CLASS';
      if (resultFilter === 'ARREAR') return student.hasArrear;
      return true;
    });
  }, [studentMarksRoster, searchQuery, resultFilter]);

  const handleExportCSV = () => {
    if (!studentMarksRoster.length || !activeDepartment || !activeYear) return;
    const subjects = examSchedules.map((s) => s.paperCode);
    const headers = ['USN', 'Full Name', 'Section', 'Category', ...subjects, 'Total Marks', 'Percentage', 'SGPA', 'Result'];

    const rows = studentMarksRoster.map((s) => [
      `"${s.regNumber}"`,
      `"${s.name}"`,
      `"${s.section}"`,
      `"${s.category}"`,
      ...s.subjectMarks.map((sm) => `"${sm.marksObtained}"`),
      `"${s.totalObtained}/${s.totalMax}"`,
      `"${s.overallPercentage}%"`,
      `"${s.sgpa}"`,
      `"${s.classification}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `${activeDepartment.code}_${activeYear.title}_${selectedSeriesId}_Marks.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify.success(`Exported ${selectedSeriesId} marks ledger for ${activeDepartment.code} ${activeYear.title}.`);
  };

  const deptOptions = departmentsList.map((d) => ({
    value: d.id,
    label: `${d.code} — ${d.name}`,
  }));

  const yearOptions = academicYearsList.map((y) => ({
    value: String(y.yearNumber),
    label: `${y.title} (${y.semesterRange})`,
  }));

  const seriesOptions = examSeriesList.map((s) => ({
    value: s.id,
    label: `${s.id} — ${s.title}`,
  }));

  const tabItems = [
    { id: 'marks', label: 'Marks Ledger', count: studentMarksRoster.length },
    { id: 'schedules', label: 'Exam Schedules', count: examSchedules.length },
    { id: 'analytics', label: 'Cohort Summary' },
  ];

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Examinations & Marks Ledger"
        subtitle="Continuous assessment tests (CAT-1 to CAT-3), semester-end schedules, and 10-point SGPA/CGPA grading ledger."
        badge={<Badge variant={activeSeries?.badgeVariant || 'navy'} dot>{activeSeries?.status || 'Active Series'}</Badge>}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" icon={Printer} onClick={() => window.print()}>
              Print Sheet
            </Button>
            <Button variant="primary" icon={Download} onClick={handleExportCSV}>
              Export CSV
            </Button>
          </div>
        }
      />

      {/* Department / Academic Year / Exam Series Selectors */}
      <Card padding="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
          <Select
            label="Assessment Series"
            value={selectedSeriesId}
            onChange={(e) => setSelectedSeriesId(e.target.value)}
            options={seriesOptions}
          />
        </div>
      </Card>

      {/* 4 Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Cohort Pass Rate"
          value={`${analytics.passRate}%`}
          subtext={`${analytics.passed} of ${analytics.total} students passed`}
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Average SGPA"
          value={analytics.avgSgpa}
          subtext="Out of 10.0 grade scale"
          icon={TrendingUp}
          tone="navy"
        />
        <StatCard
          label="Distinction Scholars"
          value={analytics.distinctions}
          subtext=">= 8.5 SGPA standing"
          icon={Trophy}
          tone="blue"
        />
        <StatCard
          label="Arrear Cases (RA)"
          value={analytics.arrears}
          subtext="Students needing reappear"
          icon={AlertCircle}
          tone={analytics.arrears > 0 ? 'rose' : 'slate'}
        />
      </div>

      {/* Navigation Tabs */}
      <Tabs tabs={tabItems} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: MARKS LEDGER */}
      {activeTab === 'marks' && (
        <div className="space-y-4">
          <Card padding="p-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="w-full lg:w-80">
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by USN or student name..."
                  icon={Search}
                />
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {RESULT_FILTERS.map((filter) => {
                  const isSelected = resultFilter === filter.id;
                  const count =
                    filter.id === 'ALL'
                      ? studentMarksRoster.length
                      : filter.id === 'DISTINCTION'
                      ? analytics.distinctions
                      : filter.id === 'FIRST_CLASS'
                      ? analytics.firstClass
                      : analytics.arrears;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => setResultFilter(filter.id)}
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
            </div>
          </Card>

          <Card padding="p-0" className="overflow-hidden">
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full text-left border-collapse min-w-[1040px] text-sm sm:text-base">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-xs sm:text-sm font-semibold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                    <th className="py-3.5 px-4 w-36">USN / Roll No</th>
                    <th className="py-3.5 px-4">Student</th>
                    <th className="py-3.5 px-3 w-20 text-center">Sec</th>
                    {examSchedules.map((sub) => (
                      <th key={sub.paperCode} className="py-3.5 px-3 text-center w-28">
                        <span className="block text-slate-800 dark:text-slate-200 font-semibold">{sub.paperCode}</span>
                        <span className="text-xs text-slate-500 font-normal font-mono">Max {activeSeries.maxMarks}</span>
                      </th>
                    ))}
                    <th className="py-3.5 px-4 text-center w-28">Total</th>
                    <th className="py-3.5 px-3 text-center w-24">SGPA</th>
                    <th className="py-3.5 px-4 text-center w-36">Status</th>
                    <th className="py-3.5 px-4 text-right w-24">Sheet</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredMarksRoster.map((student) => {
                    const isDistinction = student.classification === 'FIRST_CLASS_DISTINCTION';
                    const isArrear = student.hasArrear;

                    return (
                      <tr key={student.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-sm font-semibold text-slate-700 dark:text-slate-300">
                          {student.regNumber}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900 dark:text-white">{student.name}</div>
                          <div className="text-xs sm:text-sm text-slate-500 font-mono">{student.email}</div>
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono text-slate-600 dark:text-slate-300">
                          {student.section}
                        </td>
                        {student.subjectMarks.map((sm) => (
                          <td key={sm.code} className="py-3.5 px-3 text-center">
                            <span
                              className={cn(
                                'font-mono text-base font-bold block tabular-nums',
                                !sm.isPass ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'
                              )}
                            >
                              {sm.marksObtained}
                            </span>
                            <span
                              className={cn(
                                'text-xs font-mono',
                                sm.gradeLetter === 'RA' ? 'text-rose-600 font-semibold' : 'text-slate-500'
                              )}
                            >
                              {sm.gradeLetter} ({sm.gradePoint.toFixed(1)})
                            </span>
                          </td>
                        ))}
                        <td className="py-3.5 px-4 text-center">
                          <span className="font-mono text-base font-bold text-slate-900 dark:text-white block tabular-nums">
                            {student.totalObtained}/{student.totalMax}
                          </span>
                          <span className="text-xs font-mono text-slate-500">{student.overallPercentage}%</span>
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">
                          {student.sgpa.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {isArrear ? (
                            <Badge variant="danger">Arrear (RA)</Badge>
                          ) : isDistinction ? (
                            <Badge variant="success">Distinction</Badge>
                          ) : (
                            <Badge variant="info">First Class</Badge>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Button
                            size="xs"
                            variant="ghost"
                            icon={Eye}
                            onClick={() => setActiveStudentModal(student)}
                            title="View Official Marksheet"
                          >
                            View
                          </Button>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredMarksRoster.length === 0 && (
                    <tr>
                      <td colSpan={examSchedules.length + 7} className="py-12 text-center text-slate-500">
                        No students matched the current search or classification filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 2: EXAMINATION SCHEDULES */}
      {activeTab === 'schedules' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {activeSeries.title} — Examination Timetable
              </h3>
              <p className="text-xs text-slate-500">
                {activeSeries.description} · Exam Center: {activeDepartment.examCenter}
              </p>
            </div>
            <Badge variant={activeSeries.badgeVariant} dot>
              {activeSeries.status}
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {examSchedules.map((paper, pIdx) => {
              const borders = [
                'border-l-4 border-l-blue-600 bg-blue-50/25 dark:bg-blue-950/15',
                'border-l-4 border-l-[#0F172A] bg-slate-50/70 dark:bg-slate-800/40',
                'border-l-4 border-l-teal-600 bg-teal-50/25 dark:bg-teal-950/15',
                'border-l-4 border-l-emerald-600 bg-emerald-50/25 dark:bg-emerald-950/15',
              ];
              return (
              <Card key={paper.id} padding="p-5" className={cn('flex flex-col justify-between space-y-4', borders[pIdx % borders.length])}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="navy" className="font-mono">{paper.paperCode}</Badge>
                    <span className="text-xs font-mono text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {paper.date}
                    </span>
                  </div>

                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                    {paper.paperTitle}
                  </h4>

                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        Session
                      </span>
                      <span className="font-mono font-medium text-slate-800 dark:text-slate-200">{paper.session}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        Venue
                      </span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">{paper.venue}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        Chief Invigilator
                      </span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">{paper.invigilator}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-mono text-slate-500">
                    Duration: {paper.duration} · Max Marks: {paper.maxMarks}
                  </span>
                  <Badge variant="success">{paper.status}</Badge>
                </div>
              </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: COHORT SUMMARY */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card padding="p-5" className="space-y-4 border-t-4 border-t-[#0F172A] dark:border-t-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-navy-700 dark:text-blue-400" />
                  10-Point Grade Frequency Distribution
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Grade distribution across all papers in {selectedSeriesId}
                </p>
              </div>
              <Badge variant="neutral" className="font-mono">{activeDepartment.code} · Yr {activeYear.yearNumber}</Badge>
            </div>

            <div className="space-y-3 pt-1">
              {[
                { letter: 'O', label: 'Outstanding (90–100%)', count: analytics.gradeCounts['O'] || 0, color: 'bg-navy-800 dark:bg-blue-500' },
                { letter: 'A+', label: 'Excellent (80–89%)', count: analytics.gradeCounts['A+'] || 0, color: 'bg-blue-600' },
                { letter: 'A', label: 'Very Good (70–79%)', count: analytics.gradeCounts['A'] || 0, color: 'bg-teal-600' },
                { letter: 'B+', label: 'Good (60–69%)', count: analytics.gradeCounts['B+'] || 0, color: 'bg-emerald-600' },
                { letter: 'B', label: 'Above Average (50–59%)', count: analytics.gradeCounts['B'] || 0, color: 'bg-amber-500' },
                { letter: 'RA', label: 'Reappear / Arrear (< 40%)', count: analytics.gradeCounts['RA'] || 0, color: 'bg-rose-600' },
              ].map((g) => {
                const maxPossible = Math.max(...Object.values(analytics.gradeCounts), 1);
                const barPercent = Math.min(100, Math.round((g.count / maxPossible) * 100));
                return (
                  <div key={g.letter} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        <span className="font-mono font-semibold">{g.letter}</span> — {g.label}
                      </span>
                      <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">
                        {g.count} papers
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div className={cn('h-full rounded-full transition-all', g.color)} style={{ width: `${barPercent}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card padding="p-5" className="space-y-4 border-t-4 border-t-amber-500">
            <div>
              <h4 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-600" />
                Top Academic Rankers
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Highest achieving students for {selectedSeriesId} by SGPA
              </p>
            </div>

            <div className="space-y-2.5">
              {analytics.topRankers.map((ranker, idx) => (
                <div
                  key={ranker.id}
                  className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-navy-900 text-white dark:bg-blue-600 flex items-center justify-center font-mono font-semibold text-xs shrink-0">
                      #{idx + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">{ranker.name}</div>
                      <div className="text-xs text-slate-500 font-mono">{ranker.regNumber} · Section {ranker.section}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-base font-mono font-bold text-slate-900 dark:text-white">
                      {ranker.sgpa.toFixed(2)} SGPA
                    </div>
                    <div className="text-[11px] font-mono text-slate-500">{ranker.overallPercentage}%</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {activeStudentModal && (
        <StudentMarksheetModal
          student={activeStudentModal}
          series={activeSeries}
          departmentName={activeDepartment?.name}
          yearTitle={activeYear?.title}
          onClose={() => setActiveStudentModal(null)}
        />
      )}
    </div>
  );
}

export default ExaminationsPage;
