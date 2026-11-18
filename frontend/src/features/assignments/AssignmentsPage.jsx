/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Spectacular Coursework & Digital Submissions Management Hub
 *
 * View 1: Clean Department Name Widgets (no other details)
 * View 2: Academic Year Selector (1st Year, 2nd Year, 3rd Year only)
 * View 3: Coursework Dispatcher, Digital Submissions & Interactive Grading Engine
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  FileText,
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
  PlusCircle,
  CheckSquare,
  BarChart3,
  List,
  LayoutGrid,
  Award,
  Layers,
  ChevronRight,
  TrendingUp,
  FileCheck,
  Edit3,
  UploadCloud
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useNotification } from '../../context/NotificationContext';
import {
  departmentsList,
  academicYearsList,
  generateCourseworkList,
  generateSubmissionsForAssignment
} from './assignmentsData';
import { GradingModal } from './GradingModal';
import { CreateAssignmentModal } from './CreateAssignmentModal';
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

export function AssignmentsPage() {
  const { notify } = useNotification();
  const [selectedDeptId, setSelectedDeptId] = useState(null);
  const [selectedYearNumber, setSelectedYearNumber] = useState(null);

  // Active Tab: 'coursework' | 'submissions' | 'analytics'
  const [activeTab, setActiveTab] = useState('coursework');

  // Coursework list state
  const [courseworkList, setCourseworkList] = useState([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('');

  // Submissions state map: { [assignmentId]: Submission[] }
  const [submissionsMap, setSubmissionsMap] = useState({});

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [submissionFilter, setSubmissionFilter] = useState('ALL'); // 'ALL' | 'GRADED' | 'SUBMITTED' | 'LATE' | 'PENDING'
  const [statusTabFilter, setStatusTabFilter] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'EVALUATED'

  // Modals
  const [activeGradingModal, setActiveGradingModal] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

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

  // Load Coursework & Submissions when department and year change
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
      }
    }
  }, [activeDepartment, activeYear]);

  // Active Selected Assignment
  const activeAssignment = useMemo(() => {
    return courseworkList.find((cw) => cw.id === selectedAssignmentId) || courseworkList[0];
  }, [courseworkList, selectedAssignmentId]);

  // Current Submissions Roster for active assignment
  const currentSubmissions = useMemo(() => {
    if (!activeAssignment || !submissionsMap[activeAssignment.id]) return [];
    return submissionsMap[activeAssignment.id];
  }, [activeAssignment, submissionsMap]);

  // Filtered Submissions
  const filteredSubmissions = useMemo(() => {
    return currentSubmissions.filter((sub) => {
      const matchesSearch =
        !searchQuery.trim() ||
        sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sub.regNumber.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (submissionFilter === 'ALL') return true;
      if (submissionFilter === 'GRADED') return sub.status === 'GRADED';
      if (submissionFilter === 'SUBMITTED') return sub.status === 'SUBMITTED' || (sub.status === 'GRADED' && !sub.isLate);
      if (submissionFilter === 'LATE') return sub.isLate;
      if (submissionFilter === 'PENDING') return sub.status === 'PENDING';
      return true;
    });
  }, [currentSubmissions, searchQuery, submissionFilter]);

  // Cohort Overall Analytics
  const analytics = useMemo(() => {
    const totalAssignments = courseworkList.length;
    if (!totalAssignments) return { totalSubmissions: 0, onTimeRate: 0, lateRate: 0, pendingRate: 0, avgScore: 0 };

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
          scoreSum += ((s.marksAwarded / s.maxMarks) * 100);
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

  // Save Graded Submission Handler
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

  // Create Assignment Handler
  const handleCreateAssignment = (newAssignment) => {
    setCourseworkList((prev) => [newAssignment, ...prev]);
    const initialSubs = generateSubmissionsForAssignment(newAssignment, activeDepartment.code, activeYear.yearNumber);
    setSubmissionsMap((prev) => ({ ...prev, [newAssignment.id]: initialSubs }));
    setSelectedAssignmentId(newAssignment.id);
    setIsCreateModalOpen(false);
    notify.success(`Published new coursework: "${newAssignment.title}"`);
  };

  // Export CSV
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
      `"${s.feedback || '-'}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${activeDepartment.code}_${activeAssignment.code}_Submissions.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify.success(`Exported digital submissions ledger for ${activeAssignment.code}.`);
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
            title="Coursework & Digital Submissions"
            subtitle="Distribute coursework briefs, track on-time/late submission timestamps, evaluate against rubrics, and audit continuous internal assessments."
            badge={<Badge variant="brand" dot>Academic Term 2026</Badge>}
          />

          {/* Section Prompt */}
          <div className="flex items-center justify-between pt-1">
            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <FileText className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              Academic Departments
            </h3>
            <span className="text-xs font-semibold text-slate-400">
              Select a department to view coursework and digital submissions
            </span>
          </div>

          {/* Grid of Department Name Only Widgets (No other details) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {departmentsList.map((dept) => {
              const Icon = iconMap[dept.iconName] || FileText;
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
            <Badge variant="brand">{activeDepartment.code} Coursework Portal</Badge>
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
                {activeDepartment.building} &bull; Select an academic year to inspect active coursework, submission archives, and rubrics.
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
              Click a year to view coursework assignments and student submissions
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
                        {year.cohortName} &bull; {year.semesters}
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

                  {/* Open Coursework Button Indicator */}
                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold text-brand-600 dark:text-brand-400">
                    <span>View {year.title} Coursework & Submissions</span>
                    <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* VIEW 3: SPECTACULAR COURSEWORK & DIGITAL SUBMISSIONS HUB              */}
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

            {/* Actions: Create, Print & Export */}
            <div className="flex items-center gap-2">
              <Button
                variant="brand"
                size="sm"
                icon={PlusCircle}
                onClick={() => setIsCreateModalOpen(true)}
              >
                Create Assignment
              </Button>
              <Button variant="outline" size="sm" icon={Printer} onClick={handlePrint}>
                Print Summary
              </Button>
              <Button variant="outline" size="sm" icon={Download} onClick={handleExportCSV}>
                Export CSV
              </Button>
            </div>
          </div>

          {/* Active Coursework Header Hero Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-brand-700 via-indigo-700 to-slate-900 text-white shadow-xl relative overflow-hidden">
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
                    Continuous Internal Assessment (CIA)
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {activeDepartment.name} — {activeYear.title} Coursework
                </h2>

                <p className="text-xs text-white/90 flex flex-wrap items-center gap-x-4 gap-y-1 font-medium">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-brand-200" />
                    Venue: <strong className="text-white">{activeYear.classroom}</strong>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-brand-200" />
                    Cohort: {activeYear.cohortName}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                    {analytics.onTimeRate}% On-Time Turn-in Rate
                  </span>
                </p>
              </div>

              {/* View Switcher Pills */}
              <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-black/20 backdrop-blur-md self-start lg:self-center shrink-0">
                <button
                  onClick={() => setActiveTab('coursework')}
                  className={cn(
                    'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
                    activeTab === 'coursework'
                      ? 'bg-white text-slate-900 shadow-md'
                      : 'text-white/80 hover:text-white'
                  )}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Assignments ({courseworkList.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('submissions')}
                  className={cn(
                    'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
                    activeTab === 'submissions'
                      ? 'bg-white text-slate-900 shadow-md'
                      : 'text-white/80 hover:text-white'
                  )}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Submissions & Grading</span>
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
                  <span>Analytics</span>
                </button>
              </div>
            </div>
          </div>

          {/* ----------------------------------------------------------------- */}
          {/* TAB 1: COURSEWORK ASSIGNMENTS CATALOG                             */}
          {/* ----------------------------------------------------------------- */}
          {activeTab === 'coursework' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Published Coursework & Projects
                  </h3>
                  <p className="text-xs text-slate-400">
                    Active briefs, problem formulations, and continuous assessment deadlines.
                  </p>
                </div>
                <Badge variant="brand">{courseworkList.length} Active Tasks</Badge>
              </div>

              {/* Coursework Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {courseworkList.map((cw) => {
                  const percentSubmitted = Math.round((cw.submittedCount / cw.totalStudents) * 100);
                  const isEvaluated = cw.status === 'EVALUATED';

                  return (
                    <div
                      key={cw.id}
                      className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        {/* Subject Code & Status */}
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400 bg-brand-500/10 px-2.5 py-0.5 rounded-lg border border-brand-500/20">
                            {cw.code}
                          </span>
                          <span className={cn(
                            'px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase font-mono',
                            isEvaluated
                              ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          )}>
                            {cw.status}
                          </span>
                        </div>

                        {/* Title & Subject */}
                        <div>
                          <h4 className="text-base font-black text-slate-900 dark:text-white leading-snug">
                            {cw.title}
                          </h4>
                          <p className="text-xs font-semibold text-slate-400 mt-0.5">
                            {cw.subjectName} &bull; Instructor: {cw.faculty}
                          </p>
                        </div>

                        {/* Description */}
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                          {cw.description}
                        </p>

                        {/* Metrics Strip */}
                        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500 flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              <span>Cutoff Deadline:</span>
                            </span>
                            <strong className="text-slate-800 dark:text-slate-200 font-mono">
                              {cw.dueDateFormatted}
                            </strong>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">Evaluation Weightage:</span>
                            <strong className="text-brand-600 dark:text-brand-400 font-semibold">
                              {cw.maxMarks} Points ({cw.weightage})
                            </strong>
                          </div>

                          {/* Submission Progress */}
                          <div className="space-y-1 pt-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-500">Submissions Turned-In:</span>
                              <strong className="font-mono text-slate-800 dark:text-slate-200">
                                {cw.submittedCount} / {cw.totalStudents} ({percentSubmitted}%)
                              </strong>
                            </div>
                            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                              <div
                                className="h-full bg-brand-500 rounded-full transition-all duration-300"
                                style={{ width: `${percentSubmitted}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Card Action: View Submissions */}
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span className="text-[11px] font-mono text-slate-400">
                          Format: {cw.submissionFormat}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          icon={FileText}
                          onClick={() => {
                            setSelectedAssignmentId(cw.id);
                            setActiveTab('submissions');
                          }}
                        >
                          Review Submissions ({cw.submittedCount})
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ----------------------------------------------------------------- */}
          {/* TAB 2: DIGITAL SUBMISSIONS & GRADING LEDGER                       */}
          {/* ----------------------------------------------------------------- */}
          {activeTab === 'submissions' && activeAssignment && (
            <div className="space-y-4 animate-fade-in">
              {/* Assignment Switcher & Search Bar */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  {/* Select Assignment */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 shrink-0">
                      Task:
                    </span>
                    <select
                      value={selectedAssignmentId}
                      onChange={(e) => setSelectedAssignmentId(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 truncate max-w-sm sm:max-w-md"
                    >
                      {courseworkList.map((cw) => (
                        <option key={cw.id} value={cw.id}>
                          [{cw.code}] {cw.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Search Input */}
                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search student name or USN..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>

                {/* Filter Ribbon */}
                <div className="flex items-center gap-1.5 overflow-x-auto text-xs scrollbar-thin border-t border-slate-100 dark:border-slate-800 pt-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1 shrink-0">
                    Filter:
                  </span>
                  {[
                    { id: 'ALL', label: `All Scholars (${currentSubmissions.length})` },
                    { id: 'GRADED', label: `Graded (${currentSubmissions.filter((s) => s.status === 'GRADED').length})` },
                    { id: 'SUBMITTED', label: `On-Time Submissions (${currentSubmissions.filter((s) => !s.isLate && s.status !== 'PENDING').length})` },
                    { id: 'LATE', label: `Late (${currentSubmissions.filter((s) => s.isLate).length})` },
                    { id: 'PENDING', label: `Pending / Not Submitted (${currentSubmissions.filter((s) => s.status === 'PENDING').length})` },
                  ].map((filter) => {
                    const isSelected = submissionFilter === filter.id;
                    return (
                      <button
                        key={filter.id}
                        onClick={() => setSubmissionFilter(filter.id)}
                        className={cn(
                          'px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 text-xs',
                          isSelected
                            ? filter.id === 'PENDING'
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

              {/* Submissions Table */}
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-x-auto scrollbar-thin animate-fade-in">
                <table className="w-full text-left border-collapse min-w-[980px] text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-[11px] font-bold uppercase font-mono border-b border-slate-200 dark:border-slate-800">
                      <th className="py-4 px-5 w-32">USN / Roll No</th>
                      <th className="py-4 px-5">Student Scholar</th>
                      <th className="py-4 px-4 w-24 text-center">Section</th>
                      <th className="py-4 px-5">Digital Artifact File</th>
                      <th className="py-4 px-4 w-36 text-center">Submission Status</th>
                      <th className="py-4 px-4 w-28 text-center">Marks Awarded</th>
                      <th className="py-4 px-4 text-center w-28">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {filteredSubmissions.map((sub) => {
                      const isGraded = sub.status === 'GRADED';
                      const isPending = sub.status === 'PENDING';

                      return (
                        <tr key={sub.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                          {/* USN */}
                          <td className="py-4 px-5">
                            <span className="font-mono font-bold text-xs text-brand-600 dark:text-brand-400 bg-brand-500/10 px-2.5 py-1 rounded-md border border-brand-500/20">
                              {sub.regNumber}
                            </span>
                          </td>

                          {/* Student Name */}
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                                {sub.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                              </div>
                              <div className="min-w-0">
                                <span className="font-extrabold text-slate-900 dark:text-white block truncate">
                                  {sub.name}
                                </span>
                                <span className="text-[11px] text-slate-400 font-mono truncate block">
                                  {sub.email}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Section */}
                          <td className="py-4 px-4 text-center font-mono font-semibold text-slate-600 dark:text-slate-300">
                            Sec {sub.section}
                          </td>

                          {/* Digital Artifact */}
                          <td className="py-4 px-5">
                            {sub.fileName ? (
                              <div className="flex items-center gap-2">
                                <FileText className="w-4 h-4 text-brand-500 shrink-0" />
                                <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 truncate max-w-[200px]">
                                  {sub.fileName}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  ({sub.fileSize})
                                </span>
                              </div>
                            ) : (
                              <span className="text-slate-400 text-xs italic">
                                No file uploaded
                              </span>
                            )}
                          </td>

                          {/* Status Badge */}
                          <td className="py-4 px-4 text-center">
                            {isPending ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                                Missing
                              </span>
                            ) : sub.isLate ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                                Late Turn-in
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                                On-Time
                              </span>
                            )}
                          </td>

                          {/* Marks Awarded */}
                          <td className="py-4 px-4 text-center">
                            {isGraded ? (
                              <div>
                                <span className="font-mono font-black text-sm text-brand-600 dark:text-brand-400">
                                  {sub.marksAwarded} / {sub.maxMarks}
                                </span>
                                <span className="text-[10px] font-mono text-slate-400 block">
                                  ({sub.percentage}%)
                                </span>
                              </div>
                            ) : isPending ? (
                              <span className="text-slate-400 font-mono">—</span>
                            ) : (
                              <span className="text-amber-600 dark:text-amber-400 font-semibold text-xs">
                                Pending Grade
                              </span>
                            )}
                          </td>

                          {/* Action Button: Grade & Review */}
                          <td className="py-4 px-4 text-center">
                            <Button
                              variant={isGraded ? 'outline' : 'brand'}
                              size="sm"
                              icon={Edit3}
                              onClick={() => setActiveGradingModal(sub)}
                              disabled={isPending}
                            >
                              {isGraded ? 'Edit Grade' : 'Grade'}
                            </Button>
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
          {/* TAB 3: COHORT SUBMISSION ANALYTICS                                */}
          {/* ----------------------------------------------------------------- */}
          {activeTab === 'analytics' && (
            <div className="space-y-6 animate-fade-in">
              {/* Analytics KPI Ribbon */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    On-Time Turn-in Rate
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-black font-mono text-emerald-600 dark:text-emerald-400">
                      {analytics.onTimeRate}%
                    </span>
                    <span className="text-xs text-emerald-600 font-semibold">Compliant</span>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Average Rubric Score
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-black font-mono text-brand-600 dark:text-brand-400">
                      {analytics.avgScore}%
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">Cohort Mean</span>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Late Submissions
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-black font-mono text-amber-600 dark:text-amber-400">
                      {analytics.lateRate}%
                    </span>
                    <span className="text-xs text-amber-500 font-semibold">Penalized</span>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Missing Submissions
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-black font-mono text-rose-600 dark:text-rose-400">
                      {analytics.pendingRate}%
                    </span>
                    <span className="text-xs text-rose-500 font-semibold">Defaulters</span>
                  </div>
                </div>
              </div>

              {/* Subject Breakdown & Exemplary Showcase */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Subject Completion Progress */}
                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                  <div>
                    <h4 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                      Subject-Wise Coursework Completion
                    </h4>
                    <p className="text-xs text-slate-400">
                      Turn-in progress across all active assignments for {activeYear.title}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2">
                    {courseworkList.map((cw) => {
                      const percent = Math.round((cw.submittedCount / cw.totalStudents) * 100);
                      return (
                        <div key={cw.id} className="space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              [{cw.code}] {cw.title}
                            </span>
                            <span className="font-mono font-bold text-brand-600 dark:text-brand-400">
                              {cw.submittedCount}/{cw.totalStudents} ({percent}%)
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                            <div
                              className="h-full bg-brand-500 rounded-full transition-all duration-300"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Exemplary High Scorer Submissions */}
                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                  <div>
                    <h4 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <Award className="w-5 h-5 text-amber-500" />
                      Exemplary Student Submissions
                    </h4>
                    <p className="text-xs text-slate-400">
                      Top evaluated coursework with flawless code architecture and documentation
                    </p>
                  </div>

                  <div className="space-y-3 pt-1">
                    {(currentSubmissions.filter((s) => s.marksAwarded === s.maxMarks).slice(0, 3)).map((topSub) => (
                      <div
                        key={topSub.id}
                        className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-black text-sm shrink-0 shadow-sm">
                            100%
                          </div>
                          <div className="min-w-0">
                            <h5 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                              {topSub.name}
                            </h5>
                            <p className="text-xs text-slate-400 font-mono">
                              {topSub.regNumber} &bull; Section {topSub.section}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-sm font-black font-mono text-emerald-600 dark:text-emerald-400 block">
                            {topSub.marksAwarded} / {topSub.maxMarks} pts
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            Full Score
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* GRADING & FEEDBACK EVALUATION MODAL                                   */}
      {/* --------------------------------------------------------------------- */}
      {activeGradingModal && activeAssignment && (
        <GradingModal
          submission={activeGradingModal}
          assignment={activeAssignment}
          onSaveGrade={handleSaveGrade}
          onClose={() => setActiveGradingModal(null)}
        />
      )}

      {/* --------------------------------------------------------------------- */}
      {/* CREATE COURSEWORK ASSIGNMENT MODAL                                    */}
      {/* --------------------------------------------------------------------- */}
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
