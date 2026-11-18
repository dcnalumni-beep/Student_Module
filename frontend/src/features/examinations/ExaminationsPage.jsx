/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Spectacular Examinations, Schedules & 10-Point Marks Engine
 *
 * View 1: Clean Department Name Widgets (no other details)
 * View 2: Academic Year Selector (1st Year, 2nd Year, 3rd Year only)
 * View 3: Examination Schedules, Marks Ledger & Analytics Hub
 *         (Includes CAT-1, CAT-2, CAT-3, and Semester End Exams)
 */

import React, { useState, useMemo } from 'react';
import {
  Award,
  Code2,
  Sparkles,
  Cpu,
  Zap,
  Server,
  Wrench,
  Building2,
  Network,
  Cloud,
  ArrowLeft,
  ArrowRight,
  Download,
  Printer,
  Calendar,
  Clock,
  BookOpen,
  Users,
  Search,
  Filter,
  Eye,
  GraduationCap,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Trophy,
  BarChart3,
  List,
  LayoutGrid,
  FileText,
  Layers,
  ChevronRight,
  TrendingUp,
  FileCheck
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useNotification } from '../../context/NotificationContext';
import {
  departmentsList,
  academicYearsList,
  examSeriesList,
  generateExamSchedules,
  generateStudentMarksRoster,
  computeCohortAnalytics
} from './examinationsData';
import { StudentMarksheetModal } from './StudentMarksheetModal';
import { cn } from '../../utils/cn';

// Icon mapping dictionary
const iconMap = {
  Code2,
  Sparkles,
  Cpu,
  Zap,
  Server,
  Wrench,
  Building2,
  Network,
  Cloud
};

// Department Theme styling dictionary
const themeStyles = {
  blue: {
    bgHover: 'group-hover:border-blue-500/80 group-hover:shadow-blue-500/15',
    iconBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    gradient: 'from-blue-600/10 to-indigo-600/5',
    badge: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
  },
  teal: {
    bgHover: 'group-hover:border-teal-500/80 group-hover:shadow-teal-500/15',
    iconBg: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
    gradient: 'from-teal-600/10 to-emerald-600/5',
    badge: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20'
  },
  purple: {
    bgHover: 'group-hover:border-purple-500/80 group-hover:shadow-purple-500/15',
    iconBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    gradient: 'from-purple-600/10 to-indigo-600/5',
    badge: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
  },
  amber: {
    bgHover: 'group-hover:border-amber-500/80 group-hover:shadow-amber-500/15',
    iconBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    gradient: 'from-amber-600/10 to-orange-600/5',
    badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
  },
  indigo: {
    bgHover: 'group-hover:border-indigo-500/80 group-hover:shadow-indigo-500/15',
    iconBg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    gradient: 'from-indigo-600/10 to-blue-600/5',
    badge: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20'
  },
  orange: {
    bgHover: 'group-hover:border-orange-500/80 group-hover:shadow-orange-500/15',
    iconBg: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
    gradient: 'from-orange-600/10 to-amber-600/5',
    badge: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20'
  },
  rose: {
    bgHover: 'group-hover:border-rose-500/80 group-hover:shadow-rose-500/15',
    iconBg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    gradient: 'from-rose-600/10 to-pink-600/5',
    badge: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
  },
  cyan: {
    bgHover: 'group-hover:border-cyan-500/80 group-hover:shadow-cyan-500/15',
    iconBg: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    gradient: 'from-cyan-600/10 to-teal-600/5',
    badge: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20'
  },
  sky: {
    bgHover: 'group-hover:border-sky-500/80 group-hover:shadow-sky-500/15',
    iconBg: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
    gradient: 'from-sky-600/10 to-blue-600/5',
    badge: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20'
  }
};

export function ExaminationsPage() {
  const { notify } = useNotification();
  const [selectedDeptId, setSelectedDeptId] = useState(null);
  const [selectedYearNumber, setSelectedYearNumber] = useState(null);

  // Selected Exam Series: 'CAT-1' | 'CAT-2' | 'CAT-3' | 'ESE'
  const [selectedSeriesId, setSelectedSeriesId] = useState('CAT-3');

  // Active Tab: 'schedules' | 'marks' | 'analytics'
  const [activeTab, setActiveTab] = useState('marks');

  // Search & Filter state for marks
  const [searchQuery, setSearchQuery] = useState('');
  const [resultFilter, setResultFilter] = useState('ALL'); // 'ALL' | 'DISTINCTION' | 'FIRST_CLASS' | 'ARREAR'

  // Marksheet Modal
  const [activeStudentModal, setActiveStudentModal] = useState(null);

  // Active Department
  const activeDepartment = useMemo(() => {
    if (!selectedDeptId) return null;
    return departmentsList.find((d) => d.id === selectedDeptId) || departmentsList[0];
  }, [selectedDeptId]);

  // Active Year (1st Year, 2nd Year, 3rd Year only)
  const activeYear = useMemo(() => {
    if (!selectedYearNumber) return null;
    return academicYearsList.find((y) => y.yearNumber === selectedYearNumber) || academicYearsList[0];
  }, [selectedYearNumber]);

  // Active Exam Series
  const activeSeries = useMemo(() => {
    return examSeriesList.find((s) => s.id === selectedSeriesId) || examSeriesList[2];
  }, [selectedSeriesId]);

  // Generated Exam Schedules
  const examSchedules = useMemo(() => {
    if (!activeDepartment || !activeYear) return [];
    return generateExamSchedules(activeDepartment.code, activeYear.yearNumber, selectedSeriesId);
  }, [activeDepartment, activeYear, selectedSeriesId]);

  // Generated Student Marks Roster
  const studentMarksRoster = useMemo(() => {
    if (!activeDepartment || !activeYear) return [];
    return generateStudentMarksRoster(activeDepartment.code, activeYear.yearNumber, selectedSeriesId);
  }, [activeDepartment, activeYear, selectedSeriesId]);

  // Cohort Analytics
  const analytics = useMemo(() => {
    return computeCohortAnalytics(studentMarksRoster);
  }, [studentMarksRoster]);

  // Filtered Marks Roster
  const filteredMarksRoster = useMemo(() => {
    return studentMarksRoster.filter((student) => {
      const matchesSearch =
        !searchQuery.trim() ||
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.regNumber.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (resultFilter === 'ALL') return true;
      if (resultFilter === 'DISTINCTION') return student.classification === 'FIRST_CLASS_DISTINCTION';
      if (resultFilter === 'FIRST_CLASS') return student.classification === 'FIRST_CLASS';
      if (resultFilter === 'ARREAR') return student.hasArrear;
      return true;
    });
  }, [studentMarksRoster, searchQuery, resultFilter]);

  // Export CSV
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
      `"${s.classification}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${activeDepartment.code}_${activeYear.title}_${selectedSeriesId}_Marks.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify.success(`Exported ${selectedSeriesId} marks ledger for ${activeDepartment.code} ${activeYear.title}.`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* --------------------------------------------------------------------- */}
      {/* VIEW 1: DEPARTMENT SELECTION (Department Name ONLY Widgets)           */}
      {/* --------------------------------------------------------------------- */}
      {!selectedDeptId && (
        <>
          <PageHeader
            title="Examinations & Marks Engine"
            subtitle="Autonomous continuous assessment tests (CAT-1, CAT-2, CAT-3), semester-end schedules, and 10-point SGPA/CGPA evaluation."
            badge={<Badge variant="brand" dot>Autonomous Nov/Dec 2026</Badge>}
          />

          {/* Section Prompt */}
          <div className="flex items-center justify-between pt-1">
            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Award className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              Academic Departments
            </h3>
            <span className="text-xs font-semibold text-slate-400">
              Select a department to view examination schedules and marks
            </span>
          </div>

          {/* Grid of Department Name Only Widgets (No other details) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {departmentsList.map((dept) => {
              const Icon = iconMap[dept.iconName] || Award;
              const theme = themeStyles[dept.themeColor] || themeStyles.blue;

              return (
                <div
                  key={dept.id}
                  onClick={() => {
                    setSelectedDeptId(dept.id);
                    setSelectedYearNumber(null);
                  }}
                  className={cn(
                    'group relative p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800',
                    'shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer flex flex-col justify-between overflow-hidden',
                    theme.bgHover
                  )}
                >
                  {/* Subtle background decorative gradient on hover */}
                  <div
                    className={cn(
                      'absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none',
                      theme.gradient
                    )}
                  />

                  {/* Clean Department Name Only Widget Content */}
                  <div className="relative z-10 flex items-center gap-4">
                    <div
                      className={cn(
                        'w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border transition-transform duration-300 group-hover:scale-110 shadow-sm',
                        theme.iconBg
                      )}
                    >
                      <Icon className="w-7 h-7" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                        {dept.name}
                      </h4>
                    </div>
                  </div>

                  {/* Clean Bottom Navigation Indicator */}
                  <div className="relative z-10 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold text-slate-400 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                    <span>Select Academic Year</span>
                    <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* VIEW 2: YEAR SELECTION (1st Year, 2nd Year, 3rd Year ONLY)             */}
      {/* --------------------------------------------------------------------- */}
      {selectedDeptId && !selectedYearNumber && activeDepartment && (
        <div className="space-y-6 animate-fade-in">
          {/* Back to All Departments */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSelectedDeptId(null)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-brand-500/50 shadow-xs transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Departments</span>
            </button>
            <Badge variant="brand">{activeDepartment.code} Examinations Center</Badge>
          </div>

          {/* Department Header Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 text-white shadow-xl border border-slate-800/80 relative overflow-hidden">
            <div className="space-y-2 relative z-10">
              <div className="flex items-center gap-2.5">
                <span className="px-3 py-1 rounded-lg text-xs font-mono font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  {activeDepartment.code}
                </span>
                <span className="text-xs text-slate-400 font-semibold">
                  HOD: {activeDepartment.hodName}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {activeDepartment.name}
              </h2>
              <p className="text-xs text-slate-300 font-medium">
                {activeDepartment.examCenter} • Select an academic year to inspect examination schedules, CAT results, and marks.
              </p>
            </div>
          </div>

          {/* Section Heading */}
          <div className="flex items-center justify-between pt-2">
            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              Select Student Academic Year (1st, 2nd, 3rd Year Only)
            </h3>
            <span className="text-xs font-semibold text-slate-400">
              Click a year to view examination schedules and marks
            </span>
          </div>

          {/* Grid of Year Selection Cards: 1st Year, 2nd Year, 3rd Year Only */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {academicYearsList.map((year) => {
              const isSecondYear = year.yearNumber === 2;

              return (
                <div
                  key={year.id}
                  onClick={() => setSelectedYearNumber(year.yearNumber)}
                  className={cn(
                    'group relative p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800',
                    'shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer flex flex-col justify-between overflow-hidden'
                  )}
                >
                  <div className="space-y-4">
                    {/* Header with Title and Batch */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-12 h-12 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center font-black text-lg shadow-sm">
                        {year.yearNumber}
                      </div>
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {year.batch}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                        {year.title}
                      </h4>
                      <p className="text-xs font-bold text-brand-600 dark:text-brand-400 mt-0.5">
                        {year.cohortName} • {year.semesters}
                      </p>
                    </div>

                    {/* Lateral Entry Highlight Ribbon for 2nd Year */}
                    {isSecondYear && (
                      <div className="p-3 rounded-2xl bg-brand-50 dark:bg-brand-950/40 border border-brand-500/30 flex items-center gap-2 text-xs text-brand-700 dark:text-brand-300 font-semibold">
                        <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />
                        <span>{year.lateralEntryHighlight}</span>
                      </div>
                    )}

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {year.description}
                    </p>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {year.classroom}
                      </span>
                      <span className="font-mono text-slate-400">Sections A & B</span>
                    </div>
                  </div>

                  {/* Open Examination Button Indicator */}
                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold text-brand-600 dark:text-brand-400">
                    <span>View {year.title} Examinations & Marks</span>
                    <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* VIEW 3: SPECTACULAR EXAMINATIONS, SCHEDULES & 10-POINT MARKS HUB      */}
      {/* --------------------------------------------------------------------- */}
      {selectedDeptId && selectedYearNumber && activeDepartment && activeYear && (
        <div className="space-y-6 animate-fade-in">
          {/* Breadcrumb Navigation & Top Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedYearNumber(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-xs transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Change Year</span>
              </button>
              <button
                onClick={() => {
                  setSelectedYearNumber(null);
                  setSelectedDeptId(null);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition-all"
              >
                <span>All Departments</span>
              </button>
            </div>

            {/* Print & CSV Export */}
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" icon={Printer} onClick={handlePrint}>
                Print Document
              </Button>
              <Button variant="outline" size="sm" icon={Download} onClick={handleExportCSV}>
                Export CSV Ledger
              </Button>
            </div>
          </div>

          {/* Active Examination Header Hero */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-brand-600 via-indigo-600 to-slate-900 text-white shadow-xl relative overflow-hidden">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-3 py-1 rounded-lg text-xs font-mono font-bold bg-white/20 border border-white/25">
                    {activeDepartment.code}
                  </span>
                  <span className="px-3 py-1 rounded-lg text-xs font-mono font-bold bg-white/20 border border-white/25">
                    {activeYear.title} ({activeYear.semesters})
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-400/20 text-emerald-100 border border-emerald-300/30">
                    CBCS 10-Point UGC Evaluation
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {activeDepartment.name} — {activeYear.title} Examination Portal
                </h2>

                <p className="text-xs text-white/90 flex flex-wrap items-center gap-x-4 gap-y-1 font-medium">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-brand-200" />
                    Center: <strong className="text-white">{activeDepartment.examCenter}</strong>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-brand-200" />
                    Cohort: {activeYear.cohortName}
                  </span>
                </p>
              </div>

              {/* View Switcher Pills */}
              <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-black/20 backdrop-blur-md self-start lg:self-center shrink-0">
                <button
                  onClick={() => setActiveTab('marks')}
                  className={cn(
                    'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
                    activeTab === 'marks'
                      ? 'bg-white text-slate-900 shadow-md'
                      : 'text-white/80 hover:text-white'
                  )}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Marks Ledger</span>
                </button>

                <button
                  onClick={() => setActiveTab('schedules')}
                  className={cn(
                    'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
                    activeTab === 'schedules'
                      ? 'bg-white text-slate-900 shadow-md'
                      : 'text-white/80 hover:text-white'
                  )}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Exam Schedules ({examSchedules.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('analytics')}
                  className={cn(
                    'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
                    activeTab === 'analytics'
                      ? 'bg-white text-slate-900 shadow-md'
                      : 'text-white/80 hover:text-white'
                  )}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>Performance Analytics</span>
                </button>
              </div>
            </div>
          </div>

          {/* Examination Series Selector Ribbon: CAT-1, CAT-2, CAT-3, and Semester End */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs scrollbar-thin">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-2 shrink-0">
                  Select Exam Series:
                </span>
                {examSeriesList.map((series) => {
                  const isSelected = selectedSeriesId === series.id;
                  return (
                    <button
                      key={series.id}
                      onClick={() => {
                        setSelectedSeriesId(series.id);
                        notify.info(`Loaded ${series.shortName} marks & schedules ledger.`);
                      }}
                      className={cn(
                        'px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 text-xs flex items-center gap-1.5',
                        isSelected
                          ? 'bg-brand-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                      )}
                    >
                      <span>{series.shortName}</span>
                      {series.id === 'CAT-3' && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] bg-white/20 text-white">
                          Latest
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Active Series Metadata */}
              <div className="flex items-center gap-3 text-xs text-slate-500 shrink-0">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {activeSeries.weightage}
                </span>
                <span className="font-mono text-slate-400">
                  Max Marks: <strong>{activeSeries.maxMarks} pts</strong>
                </span>
              </div>
            </div>
          </div>

          {/* ----------------------------------------------------------------- */}
          {/* TAB 1: STUDENT MARKS LEDGER & 10-POINT GRADE SHEET                */}
          {/* ----------------------------------------------------------------- */}
          {activeTab === 'marks' && (
            <div className="space-y-4 animate-fade-in">
              {/* Toolbar: Search & Result Filters */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
                {/* Search */}
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search student name or USN..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto text-xs w-full sm:w-auto scrollbar-thin">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1 shrink-0">
                    Result:
                  </span>
                  {[
                    { id: 'ALL', label: `All (${studentMarksRoster.length})` },
                    { id: 'DISTINCTION', label: `Distinction (${analytics.distinctions})` },
                    { id: 'FIRST_CLASS', label: `First Class (${analytics.passed - analytics.distinctions})` },
                    { id: 'ARREAR', label: `Arrear / RA (${analytics.arrears})` },
                  ].map((filter) => {
                    const isSelected = resultFilter === filter.id;
                    return (
                      <button
                        key={filter.id}
                        onClick={() => setResultFilter(filter.id)}
                        className={cn(
                          'px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 text-xs',
                          isSelected
                            ? filter.id === 'ARREAR'
                              ? 'bg-rose-600 text-white shadow-xs'
                              : 'bg-brand-600 text-white shadow-xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                        )}
                      >
                        {filter.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Comprehensive Marks Table */}
              <div
                key={selectedSeriesId}
                className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-x-auto scrollbar-thin animate-fade-in"
              >
                <table className="w-full text-left border-collapse min-w-[1020px] text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-[11px] font-bold uppercase font-mono border-b border-slate-200 dark:border-slate-800">
                      <th className="py-4 px-5 w-32">USN / Roll No</th>
                      <th className="py-4 px-5">Scholar Full Name</th>
                      <th className="py-4 px-4 w-24 text-center">Section</th>
                      {/* Subject Marks Columns */}
                      {examSchedules.map((sub) => (
                        <th key={sub.paperCode} className="py-4 px-3 text-center w-28">
                          <span className="block text-brand-600 dark:text-brand-400 font-bold">{sub.paperCode}</span>
                          <span className="text-[9px] text-slate-400 font-normal font-mono">(Max {activeSeries.maxMarks})</span>
                        </th>
                      ))}
                      <th className="py-4 px-4 text-center w-28">Total Score</th>
                      <th className="py-4 px-4 text-center w-24">SGPA (10)</th>
                      <th className="py-4 px-4 text-center w-36">Result Status</th>
                      <th className="py-4 px-4 text-center w-24">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {filteredMarksRoster.map((student) => {
                      const isDistinction = student.classification === 'FIRST_CLASS_DISTINCTION';
                      const isArrear = student.hasArrear;

                      return (
                        <tr key={student.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                          {/* USN */}
                          <td className="py-4 px-5">
                            <span className="font-mono font-bold text-xs text-brand-600 dark:text-brand-400 bg-brand-500/10 px-2.5 py-1 rounded-md border border-brand-500/20">
                              {student.regNumber}
                            </span>
                          </td>

                          {/* Student Name */}
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                                {student.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                              </div>
                              <div className="min-w-0">
                                <span className="font-extrabold text-slate-900 dark:text-white block truncate">
                                  {student.name}
                                </span>
                                <span className="text-[11px] text-slate-400 font-mono truncate block">
                                  {student.email}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Section */}
                          <td className="py-4 px-4 text-center font-mono font-semibold text-slate-600 dark:text-slate-300">
                            Sec {student.section}
                          </td>

                          {/* Individual Subject Marks */}
                          {student.subjectMarks.map((sm) => (
                            <td key={sm.code} className="py-4 px-3 text-center">
                              <span className={cn(
                                'font-mono font-extrabold text-xs block',
                                !sm.isPass ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'
                              )}>
                                {sm.marksObtained}
                              </span>
                              <span className={cn(
                                'text-[9px] font-mono font-extrabold uppercase px-1 rounded',
                                sm.gradeLetter === 'O' ? 'text-purple-600 dark:text-purple-400' :
                                sm.gradeLetter === 'A+' ? 'text-indigo-600 dark:text-indigo-400' :
                                sm.gradeLetter === 'RA' ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300' :
                                'text-slate-400'
                              )}>
                                {sm.gradeLetter} ({sm.gradePoint.toFixed(1)})
                              </span>
                            </td>
                          ))}

                          {/* Total Score */}
                          <td className="py-4 px-4 text-center">
                            <span className="font-mono font-black text-slate-900 dark:text-white block">
                              {student.totalObtained}/{student.totalMax}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              ({student.overallPercentage}%)
                            </span>
                          </td>

                          {/* SGPA */}
                          <td className="py-4 px-4 text-center font-mono font-black text-sm text-brand-600 dark:text-brand-400">
                            {student.sgpa.toFixed(2)}
                          </td>

                          {/* Result Badge */}
                          <td className="py-4 px-4 text-center">
                            <span className={cn(
                              'px-2.5 py-1 rounded-full text-[10px] font-extrabold font-mono uppercase inline-flex items-center gap-1',
                              isArrear
                                ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                                : isDistinction
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                                : 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30'
                            )}>
                              {isArrear ? (
                                <>
                                  <AlertCircle className="w-3 h-3 text-rose-500" />
                                  <span>Arrear (RA)</span>
                                </>
                              ) : isDistinction ? (
                                <>
                                  <Trophy className="w-3 h-3 text-emerald-500" />
                                  <span>Distinction</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="w-3 h-3 text-blue-500" />
                                  <span>First Class</span>
                                </>
                              )}
                            </span>
                          </td>

                          {/* Action: Open Marksheet */}
                          <td className="py-4 px-4 text-center">
                            <button
                              onClick={() => setActiveStudentModal(student)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              title="View Official Transcript / Marksheet"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------------------- */}
          {/* TAB 2: EXAMINATION SCHEDULES & TIMETABLE (CAT-1, CAT-2, CAT-3)    */}
          {/* ----------------------------------------------------------------- */}
          {activeTab === 'schedules' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {activeSeries.title} — Paper Schedule
                  </h3>
                  <p className="text-xs text-slate-400">
                    {activeSeries.description} &bull; Center: {activeDepartment.examCenter}
                  </p>
                </div>
                <Badge variant={activeSeries.badgeVariant} dot>
                  {activeSeries.status}
                </Badge>
              </div>

              {/* Schedules Grid / Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {examSchedules.map((paper) => (
                  <div
                    key={paper.id}
                    className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      {/* Top Code & Date */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400 bg-brand-500/10 px-2.5 py-0.5 rounded-lg border border-brand-500/20">
                          {paper.paperCode}
                        </span>
                        <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {paper.date}
                        </span>
                      </div>

                      {/* Paper Title */}
                      <h4 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
                        {paper.paperTitle}
                      </h4>

                      {/* Details strip */}
                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>Timing & Session:</span>
                          </span>
                          <strong className="text-slate-800 dark:text-slate-200 font-mono">{paper.session}</strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>Exam Hall / Venue:</span>
                          </span>
                          <strong className="text-slate-800 dark:text-slate-200">{paper.venue}</strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">Chief Invigilator:</span>
                          <strong className="text-slate-800 dark:text-slate-200">{paper.invigilator}</strong>
                        </div>
                      </div>
                    </div>

                    {/* Paper Footer */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className="font-mono text-slate-400">
                        Duration: {paper.duration} &bull; Max: {paper.maxMarks} pts
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase font-mono bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                        {paper.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ----------------------------------------------------------------- */}
          {/* TAB 3: COHORT PERFORMANCE ANALYTICS & GRADE DISTRIBUTION          */}
          {/* ----------------------------------------------------------------- */}
          {activeTab === 'analytics' && (
            <div className="space-y-6 animate-fade-in">
              {/* Analytics KPI Ribbon */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Cohort Pass Rate
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-black font-mono text-emerald-600 dark:text-emerald-400">
                      {analytics.passRate}%
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">({analytics.passed}/{analytics.total})</span>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Class Average SGPA
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-black font-mono text-brand-600 dark:text-brand-400">
                      {analytics.avgSgpa}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">/ 10.0</span>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Distinction Scholars
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-black font-mono text-purple-600 dark:text-purple-400">
                      {analytics.distinctions}
                    </span>
                    <span className="text-xs text-purple-500 font-semibold">(&gt;= 8.5 SGPA)</span>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Arrear Reappearances
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-black font-mono text-rose-600 dark:text-rose-400">
                      {analytics.arrears}
                    </span>
                    <span className="text-xs text-rose-500 font-semibold">Scholars</span>
                  </div>
                </div>
              </div>

              {/* Grade Distribution & Top Rankers Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 10-Point UGC Grade Distribution */}
                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                  <div>
                    <h4 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                      10-Point UGC Grade Frequency Distribution
                    </h4>
                    <p className="text-xs text-slate-400">
                      Distribution of grades across all enrolled papers in {selectedSeriesId}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2">
                    {[
                      { letter: 'O', label: 'Outstanding (90 - 100%)', count: analytics.gradeCounts['O'] || 0, color: 'bg-purple-500' },
                      { letter: 'A+', label: 'Excellent (80 - 89%)', count: analytics.gradeCounts['A+'] || 0, color: 'bg-indigo-500' },
                      { letter: 'A', label: 'Very Good (70 - 79%)', count: analytics.gradeCounts['A'] || 0, color: 'bg-blue-500' },
                      { letter: 'B+', label: 'Good (60 - 69%)', count: analytics.gradeCounts['B+'] || 0, color: 'bg-teal-500' },
                      { letter: 'B', label: 'Above Average (50 - 59%)', count: analytics.gradeCounts['B'] || 0, color: 'bg-amber-500' },
                      { letter: 'RA', label: 'Reappear / Arrear (< 40%)', count: analytics.gradeCounts['RA'] || 0, color: 'bg-rose-500' },
                    ].map((g) => {
                      const maxPossible = Math.max(...Object.values(analytics.gradeCounts), 1);
                      const barPercent = Math.min(100, Math.round((g.count / maxPossible) * 100));

                      return (
                        <div key={g.letter} className="space-y-1 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">
                              Grade {g.letter} — {g.label}
                            </span>
                            <span className="font-mono font-extrabold text-slate-600 dark:text-slate-300">
                              {g.count} Papers
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                            <div
                              className={cn('h-full rounded-full transition-all duration-300', g.color)}
                              style={{ width: `${barPercent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Top Cohort Rankers Showcase */}
                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                  <div>
                    <h4 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-amber-500" />
                      Cohort Academic Merit Rankers
                    </h4>
                    <p className="text-xs text-slate-400">
                      Highest achieving scholars for {selectedSeriesId} based on 10-point SGPA
                    </p>
                  </div>

                  <div className="space-y-3 pt-1">
                    {analytics.topRankers.map((ranker, rIdx) => {
                      const medalColors = [
                        'bg-amber-500 text-white shadow-amber-500/30',
                        'bg-slate-300 text-slate-800 shadow-slate-300/30',
                        'bg-amber-700 text-white shadow-amber-700/30'
                      ];
                      const medalLabels = ['Rank 1 (Gold Medalist)', 'Rank 2 (Silver Medalist)', 'Rank 3 (Bronze Medalist)'];

                      return (
                        <div
                          key={ranker.id}
                          className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3.5">
                            <div className={cn(
                              'w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm shrink-0 shadow-sm',
                              medalColors[rIdx] || 'bg-slate-100 text-slate-700'
                            )}>
                              #{rIdx + 1}
                            </div>
                            <div className="min-w-0">
                              <h5 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                                {ranker.name}
                              </h5>
                              <p className="text-xs text-slate-400 font-mono">
                                {ranker.regNumber} &bull; {medalLabels[rIdx]}
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-lg font-black font-mono text-brand-600 dark:text-brand-400 block">
                              {ranker.sgpa.toFixed(2)} SGPA
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              {ranker.overallPercentage}% Marks
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* OFFICIAL STUDENT MARKSHEET MODAL                                      */}
      {/* --------------------------------------------------------------------- */}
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
