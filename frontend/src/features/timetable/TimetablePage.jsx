/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Spectacular Timetable & Faculty Scheduling Explorer
 *
 * View 1: Clean Department Name Widgets (no other details)
 * View 2: Academic Year Selector (1st Year, 2nd Year with Lateral Entry, 3rd Year, 4th Year)
 * View 3: Spectacular Timetable Matrix & Dedicated Faculties Allocated Feature
 *         (Uncongested, spacious period layout, day-timeline view, and faculty profiles)
 */

import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  BookOpen,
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
  UserCheck,
  MapPin,
  GraduationCap,
  Layers,
  CheckCircle2,
  Info,
  CalendarDays,
  Users,
  Search,
  Filter,
  Coffee,
  Utensils,
  LayoutGrid,
  List,
  Mail,
  SlidersHorizontal,
  ChevronRight
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useNotification } from '../../context/NotificationContext';
import { departmentsList, academicYearsList, timeSlots, weekDays, generateTimetable } from './timetableData';
import { SlotDetailModal } from './SlotDetailModal';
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

export function TimetablePage() {
  const { notify } = useNotification();
  const [selectedDeptId, setSelectedDeptId] = useState(null);
  const [selectedYearNumber, setSelectedYearNumber] = useState(null);
  
  // Tab states: 'grid' | 'faculties' | 'courses'
  const [activeTab, setActiveTab] = useState('grid');
  
  // Grid Day view: 'ALL' for matrix, or 'Monday', 'Tuesday', etc. for day timeline
  const [selectedDayFilter, setSelectedDayFilter] = useState('ALL');
  
  // Layout density: 'comfortable' (wide, spacious) vs 'standard'
  const [isComfortableDensity, setIsComfortableDensity] = useState(true);
  
  // Faculty tab display mode: 'cards' vs 'table'
  const [facultyViewMode, setFacultyViewMode] = useState('cards');
  const [facultySearchQuery, setFacultySearchQuery] = useState('');
  
  const [activeModalSlot, setActiveModalSlot] = useState(null);

  // Active Department
  const activeDepartment = useMemo(() => {
    if (!selectedDeptId) return null;
    return departmentsList.find((d) => d.id === selectedDeptId) || departmentsList[0];
  }, [selectedDeptId]);

  // Active Year
  const activeYear = useMemo(() => {
    if (!selectedYearNumber) return null;
    return academicYearsList.find((y) => y.yearNumber === selectedYearNumber) || academicYearsList[1];
  }, [selectedYearNumber]);

  // Generated Timetable Data for selected Department & Year
  const timetableData = useMemo(() => {
    if (!activeDepartment || !activeYear) return null;
    return generateTimetable(activeDepartment.code, activeYear.yearNumber);
  }, [activeDepartment, activeYear]);

  // Filtered faculty list
  const filteredFacultyRoster = useMemo(() => {
    if (!timetableData?.facultyRoster) return [];
    if (!facultySearchQuery.trim()) return timetableData.facultyRoster;
    const q = facultySearchQuery.toLowerCase();
    return timetableData.facultyRoster.filter(
      (f) =>
        f.faculty.toLowerCase().includes(q) ||
        f.name.toLowerCase().includes(q) ||
        f.code.toLowerCase().includes(q) ||
        (f.designation && f.designation.toLowerCase().includes(q))
    );
  }, [timetableData, facultySearchQuery]);

  // CSV Export utility
  const handleExportCSV = () => {
    if (!timetableData || !activeDepartment || !activeYear) return;
    const headers = ['Day', 'Period 1 (08:45)', 'Period 2 (09:40)', 'Period 3 (10:50)', 'Period 4 (11:45)', 'Period 5 (01:30)', 'Period 6 (02:25)', 'Period 7 (03:20)'];
    const rows = weekDays.map((day) => {
      const schedule = timetableData.days[day] || {};
      return [
        `"${day}"`,
        `"${schedule.p1 ? `${schedule.p1.code} (${schedule.p1.room})` : '-'}"`,
        `"${schedule.p2 ? `${schedule.p2.code} (${schedule.p2.room})` : '-'}"`,
        `"${schedule.p3 ? `${schedule.p3.code} (${schedule.p3.room})` : '-'}"`,
        `"${schedule.p4 ? `${schedule.p4.code} (${schedule.p4.room})` : '-'}"`,
        `"${schedule.p5 ? `${schedule.p5.code} (${schedule.p5.room})` : '-'}"`,
        `"${schedule.p6 ? `${schedule.p6.code} (${schedule.p6.room})` : '-'}"`,
        `"${schedule.p7 ? `${schedule.p7.code} (${schedule.p7.room})` : '-'}"`
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${activeDepartment.code}_${activeYear.title}_Timetable.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify.success(`Exported ${activeDepartment.code} ${activeYear.title} timetable.`);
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
            title="Timetable Scheduling"
            subtitle="Master academic schedule dispatcher, lecture halls, and continuous faculty teaching assignments."
            badge={<Badge variant="brand" dot>Academic Term 2026</Badge>}
          />

          {/* Section Prompt */}
          <div className="flex items-center justify-between pt-1">
            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              Academic Departments
            </h3>
            <span className="text-xs font-semibold text-slate-400">
              Select a department to view year-wise timetable schedules
            </span>
          </div>

          {/* Grid of Department Name Only Widgets (No other details) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {departmentsList.map((dept) => {
              const Icon = iconMap[dept.iconName] || Calendar;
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
      {/* VIEW 2: YEAR SELECTION (1st Year, 2nd Year, 3rd Year, 4th Year)       */}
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
            <Badge variant="brand">{activeDepartment.code} Academic Hub</Badge>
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
                {activeDepartment.building} • Select a student cohort year to inspect the weekly timetable.
              </p>
            </div>
          </div>

          {/* Section Heading */}
          <div className="flex items-center justify-between pt-2">
            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              Select Student Academic Year
            </h3>
            <span className="text-xs font-semibold text-slate-400">
              Click a year to view weekly timetable schedule
            </span>
          </div>

          {/* Grid of Year Selection Cards (1st Year, 2nd Year, 3rd Year, 4th Year) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {academicYearsList.map((year) => {
              const isSecondYear = year.yearNumber === 2;

              return (
                <div
                  key={year.id}
                  onClick={() => setSelectedYearNumber(year.yearNumber)}
                  className={cn(
                    'group relative p-6 rounded-3xl bg-white dark:bg-slate-900 border transition-all duration-300 cursor-pointer shadow-sm hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between overflow-hidden',
                    isSecondYear
                      ? 'border-brand-500/60 dark:border-brand-500/50 ring-1 ring-brand-500/20'
                      : 'border-slate-200/90 dark:border-slate-800 hover:border-brand-500/60'
                  )}
                >
                  <div className="space-y-4">
                    {/* Top Row: Year Title and Badges */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className="w-10 h-10 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-black text-sm font-mono shadow-sm shadow-brand-500/20">
                            Y{year.yearNumber}
                          </span>
                          <div>
                            <h4 className="text-xl font-black text-slate-900 dark:text-white tracking-tight group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                              {year.title}
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                              {year.semesters} • {year.cohortName}
                            </p>
                          </div>
                        </div>
                      </div>

                      <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
                        {year.badge}
                      </span>
                    </div>

                    {/* Lateral Entry Highlight Ribbon for 2nd Year */}
                    {isSecondYear && (
                      <div className="p-3 rounded-2xl bg-brand-50 dark:bg-brand-950/40 border border-brand-500/30 flex items-center gap-2.5 text-xs text-brand-700 dark:text-brand-300 font-semibold">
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

                  {/* Open Schedule Button Indicator */}
                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold text-brand-600 dark:text-brand-400">
                    <span>Open {year.title} Timetable Matrix</span>
                    <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* VIEW 3: SPECTACULAR TIMETABLE & FACULTIES ALLOCATED                   */}
      {/* --------------------------------------------------------------------- */}
      {selectedDeptId && selectedYearNumber && activeDepartment && activeYear && timetableData && (
        <div className="space-y-6 animate-fade-in">
          {/* Breadcrumb Navigation Bar */}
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

            {/* Utility Actions: Print & Export */}
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" icon={Printer} onClick={handlePrint}>
                Print Schedule
              </Button>
              <Button variant="outline" size="sm" icon={Download} onClick={handleExportCSV}>
                Export CSV
              </Button>
            </div>
          </div>

          {/* Active Schedule Header Hero */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-brand-600 via-indigo-600 to-brand-700 text-white shadow-xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-3 py-1 rounded-lg text-xs font-mono font-bold bg-white/20 border border-white/25">
                    {activeDepartment.code}
                  </span>
                  <span className="px-3 py-1 rounded-lg text-xs font-mono font-bold bg-white/20 border border-white/25">
                    {activeYear.title} ({activeYear.semesters})
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-400/20 text-emerald-100 border border-emerald-300/30">
                    Live Active Timetable
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {activeDepartment.name} — {activeYear.title} Timetable
                </h2>

                <p className="text-xs text-white/90 flex flex-wrap items-center gap-x-4 gap-y-1 font-medium">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-brand-200" />
                    Venue: <strong className="text-white">{timetableData.room}</strong>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-brand-200" />
                    Cohort: {timetableData.section}
                  </span>
                </p>

                {timetableData.lateralEntryNote && (
                  <p className="text-xs text-brand-100 bg-black/15 p-2 rounded-xl backdrop-blur-sm border border-white/10 flex items-center gap-2 mt-2">
                    <Sparkles className="w-4 h-4 text-brand-200 shrink-0" />
                    <span>{timetableData.lateralEntryNote}</span>
                  </p>
                )}
              </div>

              {/* View Switcher Pills (Matching the Screenshot Request) */}
              <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-black/20 backdrop-blur-md self-start md:self-center shrink-0">
                <button
                  onClick={() => setActiveTab('grid')}
                  className={cn(
                    'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
                    activeTab === 'grid'
                      ? 'bg-white text-slate-900 shadow-md'
                      : 'text-white/80 hover:text-white'
                  )}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Weekly Matrix</span>
                </button>
                <button
                  onClick={() => setActiveTab('faculties')}
                  className={cn(
                    'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
                    activeTab === 'faculties'
                      ? 'bg-white text-slate-900 shadow-md'
                      : 'text-white/80 hover:text-white'
                  )}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Faculties Allocated ({timetableData.facultyRoster.length})</span>
                </button>
                <button
                  onClick={() => setActiveTab('courses')}
                  className={cn(
                    'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
                    activeTab === 'courses'
                      ? 'bg-white text-slate-900 shadow-md'
                      : 'text-white/80 hover:text-white'
                  )}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Course Venues ({timetableData.facultyRoster.length})</span>
                </button>
              </div>
            </div>
          </div>

          {/* ----------------------------------------------------------------- */}
          {/* TAB 1: SPACIOUS, UNCONGESTED WEEKLY TIMETABLE MATRIX              */}
          {/* ----------------------------------------------------------------- */}
          {activeTab === 'grid' && (
            <div className="space-y-4 animate-fade-in">
              {/* Top Controls Toolbar: Day Filter & Density Toggle */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
                {/* Day Filter Ribbon */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs w-full sm:w-auto scrollbar-thin">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1 shrink-0">
                    Day View:
                  </span>
                  <button
                    onClick={() => setSelectedDayFilter('ALL')}
                    className={cn(
                      'px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 text-xs',
                      selectedDayFilter === 'ALL'
                        ? 'bg-brand-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                    )}
                  >
                    All Days (Matrix)
                  </button>
                  {weekDays.map((day) => {
                    const isSelected = selectedDayFilter === day;
                    return (
                      <button
                        key={day}
                        onClick={() => setSelectedDayFilter(day)}
                        className={cn(
                          'px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 text-xs',
                          isSelected
                            ? 'bg-brand-600 text-white shadow-xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                        )}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>

                {/* Right Side: Legend & Density Switcher */}
                <div className="flex items-center gap-4 text-xs shrink-0 self-end sm:self-auto">
                  <div className="hidden lg:flex items-center gap-3 text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                      <span>Theory</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      <span>Practical Lab</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      <span>Tutorial</span>
                    </span>
                  </div>

                  {/* Density Mode Switcher */}
                  <button
                    onClick={() => setIsComfortableDensity(!isComfortableDensity)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-200 transition-colors"
                    title={isComfortableDensity ? 'Switch to Compact Layout' : 'Switch to Comfortable Layout'}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                    <span>{isComfortableDensity ? 'Spacious Mode' : 'Compact Mode'}</span>
                  </button>
                </div>
              </div>

              {/* CASE A: ALL DAYS FULL MATRIX (WIDE, SPACIOUS, UNCONGESTED) */}
              {selectedDayFilter === 'ALL' && (
                <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-x-auto scrollbar-thin">
                  <table className={cn(
                    'w-full text-left border-collapse',
                    isComfortableDensity ? 'min-w-[1520px]' : 'min-w-[1380px]'
                  )}>
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-[11px] font-bold uppercase font-mono border-b border-slate-200 dark:border-slate-800">
                        {/* Day Column (Sticky Left with subtle shadow) */}
                        <th className="py-4 px-5 w-32 text-center sticky left-0 bg-slate-100 dark:bg-slate-800 z-20 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                          Day
                        </th>

                        {/* Periods 1 & 2 */}
                        <PeriodHeader label="Period 1" time="08:45 - 09:40 AM" />
                        <PeriodHeader label="Period 2" time="09:40 - 10:35 AM" />

                        {/* Tea Break Column */}
                        <th className="py-3 px-2 w-14 text-center bg-slate-100/70 dark:bg-slate-800/40 border-l border-slate-200/60 dark:border-slate-800/60">
                          <div className="flex flex-col items-center justify-center gap-1">
                            <Coffee className="w-4 h-4 text-slate-400" />
                            <span className="text-[9px] font-bold text-slate-400 tracking-wider">TEA</span>
                          </div>
                        </th>

                        {/* Periods 3 & 4 */}
                        <PeriodHeader label="Period 3" time="10:50 - 11:45 AM" />
                        <PeriodHeader label="Period 4" time="11:45 - 12:40 PM" />

                        {/* Lunch Break Column */}
                        <th className="py-3 px-2 w-16 text-center bg-amber-500/10 dark:bg-amber-500/15 border-l border-r border-amber-500/20 text-amber-700 dark:text-amber-300">
                          <div className="flex flex-col items-center justify-center gap-1">
                            <Utensils className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                            <span className="text-[9px] font-extrabold tracking-wider">LUNCH</span>
                          </div>
                        </th>

                        {/* Periods 5, 6 & 7 */}
                        <PeriodHeader label="Period 5" time="01:30 - 02:25 PM" />
                        <PeriodHeader label="Period 6" time="02:25 - 03:20 PM" />
                        <PeriodHeader label="Period 7" time="03:20 - 04:15 PM" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                      {weekDays.map((day, idx) => {
                        const daySchedule = timetableData.days[day] || {};

                        return (
                          <tr key={day} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                            {/* Day Header Column */}
                            <td className="py-5 px-5 font-bold text-slate-900 dark:text-white text-center sticky left-0 bg-white dark:bg-slate-900 z-10 border-r border-slate-200/80 dark:border-slate-800 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                              <span className="block text-sm font-extrabold">{day}</span>
                              <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase">
                                Day {idx + 1}
                              </span>
                            </td>

                            {/* Period 1 */}
                            <SlotCell slot={daySchedule.p1} day={day} timeLabel="08:45 - 09:40 AM" onSlotClick={setActiveModalSlot} isComfortable={isComfortableDensity} />

                            {/* Period 2 */}
                            <SlotCell slot={daySchedule.p2} day={day} timeLabel="09:40 - 10:35 AM" onSlotClick={setActiveModalSlot} isComfortable={isComfortableDensity} />

                            {/* Tea Break Intermission Column */}
                            <td className="py-3 px-1 text-center bg-slate-50/70 dark:bg-slate-800/30 border-l border-slate-200/60 dark:border-slate-800/60">
                              <div className="flex flex-col items-center justify-center gap-1.5 h-full opacity-60">
                                <Coffee className="w-3.5 h-3.5 text-slate-400" />
                                <span className="[writing-mode:vertical-lr] text-[8px] font-bold uppercase tracking-widest text-slate-400 rotate-180">
                                  Break
                                </span>
                              </div>
                            </td>

                            {/* Period 3 */}
                            <SlotCell slot={daySchedule.p3} day={day} timeLabel="10:50 - 11:45 AM" onSlotClick={setActiveModalSlot} isComfortable={isComfortableDensity} />

                            {/* Period 4 */}
                            <SlotCell slot={daySchedule.p4} day={day} timeLabel="11:45 - 12:40 PM" onSlotClick={setActiveModalSlot} isComfortable={isComfortableDensity} />

                            {/* Lunch Break Intermission Column */}
                            <td className="py-3 px-1 text-center bg-amber-50/50 dark:bg-amber-950/20 border-l border-r border-amber-500/20 text-amber-700/80 dark:text-amber-300/80">
                              <div className="flex flex-col items-center justify-center gap-1.5 h-full">
                                <Utensils className="w-3.5 h-3.5 text-amber-500" />
                                <span className="[writing-mode:vertical-lr] text-[8px] font-extrabold uppercase tracking-widest rotate-180">
                                  Lunch
                                </span>
                              </div>
                            </td>

                            {/* Period 5 */}
                            <SlotCell slot={daySchedule.p5} day={day} timeLabel="01:30 - 02:25 PM" onSlotClick={setActiveModalSlot} isComfortable={isComfortableDensity} />

                            {/* Period 6 */}
                            <SlotCell slot={daySchedule.p6} day={day} timeLabel="02:25 - 03:20 PM" onSlotClick={setActiveModalSlot} isComfortable={isComfortableDensity} />

                            {/* Period 7 */}
                            <SlotCell slot={daySchedule.p7} day={day} timeLabel="03:20 - 04:15 PM" onSlotClick={setActiveModalSlot} isComfortable={isComfortableDensity} />
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* CASE B: SINGLE DAY TIMELINE FLOW (ZERO CONGESTION CHRONOLOGICAL CARDS) */}
              {selectedDayFilter !== 'ALL' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                        {selectedDayFilter} Complete Class Timeline
                      </h4>
                      <p className="text-xs text-slate-400">
                        Chronological sequence of all academic periods and room venues for {selectedDayFilter}
                      </p>
                    </div>
                    <Badge variant="brand">{selectedDayFilter}</Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {timeSlots.map((ts) => {
                      if (ts.isBreak) {
                        return (
                          <div
                            key={ts.id}
                            className="p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-800/50 border border-dashed border-slate-300 dark:border-slate-700 flex items-center gap-3 text-slate-500"
                          >
                            <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center shrink-0 shadow-xs">
                              {ts.isLunch ? <Utensils className="w-5 h-5 text-amber-500" /> : <Coffee className="w-5 h-5 text-slate-400" />}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{ts.label}</p>
                              <p className="text-[11px] font-mono text-slate-400">{ts.time}</p>
                            </div>
                          </div>
                        );
                      }

                      const currentSchedule = timetableData.days[selectedDayFilter] || {};
                      const slotData = currentSchedule[ts.id];

                      if (!slotData) {
                        return (
                          <div
                            key={ts.id}
                            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between opacity-60"
                          >
                            <div>
                              <p className="text-[11px] font-mono text-slate-400">{ts.label} • {ts.time}</p>
                              <p className="text-xs font-bold text-slate-500">Free / Independent Study</p>
                            </div>
                            <span className="text-xs font-mono text-slate-300">—</span>
                          </div>
                        );
                      }

                      const isLab = slotData.type === 'LAB';
                      const isTutorial = slotData.type === 'TUTORIAL';

                      return (
                        <div
                          key={ts.id}
                          onClick={() => setActiveModalSlot({ slot: slotData, day: selectedDayFilter, timeLabel: ts.time })}
                          className={cn(
                            'p-5 rounded-3xl border transition-all duration-200 cursor-pointer shadow-xs hover:shadow-lg hover:-translate-y-1 flex flex-col justify-between space-y-3',
                            isLab
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-500/40 text-emerald-950 dark:text-emerald-100'
                              : isTutorial
                              ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-500/40 text-amber-950 dark:text-amber-100'
                              : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 text-slate-900 dark:text-slate-100'
                          )}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-extrabold text-brand-600 dark:text-brand-400 bg-brand-500/10 px-2.5 py-0.5 rounded-lg border border-brand-500/20">
                                {slotData.code}
                              </span>
                              <span className="text-[10px] font-mono font-bold text-slate-400">
                                {ts.label} ({ts.time})
                              </span>
                            </div>

                            <h5 className="text-sm font-extrabold leading-snug">
                              {slotData.name}
                            </h5>
                          </div>

                          <div className="pt-2 border-t border-slate-200/50 dark:border-slate-800 flex items-center justify-between text-xs">
                            <span className="flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              <span>{slotData.room}</span>
                            </span>
                            <span className={cn(
                              'px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase font-mono',
                              isLab ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' : 'bg-blue-500/20 text-blue-700 dark:text-blue-300'
                            )}>
                              {slotData.type}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ----------------------------------------------------------------- */}
          {/* TAB 2: DEDICATED FACULTIES ALLOCATED FEATURE                      */}
          {/* ----------------------------------------------------------------- */}
          {activeTab === 'faculties' && (
            <div className="space-y-6 animate-fade-in">
              {/* Faculties Allocated Toolbar */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search faculty name or subject..."
                    value={facultySearchQuery}
                    onChange={(e) => setFacultySearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div className="flex items-center justify-between w-full sm:w-auto gap-3">
                  <span className="text-xs font-semibold text-slate-400">
                    Showing {filteredFacultyRoster.length} allocated faculty members
                  </span>

                  {/* View Mode Toggle: Cards vs Table */}
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                    <button
                      onClick={() => setFacultyViewMode('cards')}
                      className={cn(
                        'p-1.5 rounded-lg text-xs font-bold transition-all',
                        facultyViewMode === 'cards' ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-xs' : 'text-slate-400'
                      )}
                      title="Cards View"
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setFacultyViewMode('table')}
                      className={cn(
                        'p-1.5 rounded-lg text-xs font-bold transition-all',
                        facultyViewMode === 'table' ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-xs' : 'text-slate-400'
                      )}
                      title="Table View"
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Display Mode A: Faculty Profile Cards Grid */}
              {facultyViewMode === 'cards' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredFacultyRoster.map((fac, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3.5">
                        {/* Faculty Profile Top */}
                        <div className="flex items-start gap-3.5">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-sm shadow-brand-500/25 relative">
                            {fac.faculty.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                            <span className="w-3 h-3 rounded-full bg-emerald-400 border-2 border-white dark:border-slate-900 absolute -bottom-0.5 -right-0.5" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                              {fac.faculty}
                            </h4>
                            <p className="text-xs text-brand-600 dark:text-brand-400 font-semibold truncate">
                              {fac.designation}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">
                              {activeDepartment.name}
                            </p>
                          </div>
                        </div>

                        {/* Assigned Course Card */}
                        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="font-mono font-bold text-xs text-brand-600 dark:text-brand-400">
                              {fac.code}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-brand-500/10 text-brand-700 dark:text-brand-300">
                              {fac.type || 'THEORY'}
                            </span>
                          </div>
                          <h5 className="text-xs font-bold text-slate-800 dark:text-slate-100 line-clamp-1">
                            {fac.name}
                          </h5>
                          {fac.specialization && (
                            <p className="text-[10px] text-slate-400 truncate pt-0.5">
                              Area: {fac.specialization}
                            </p>
                          )}
                        </div>

                        {/* Venue & Teaching Load */}
                        <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              <span>Classroom Venue:</span>
                            </span>
                            <strong className="text-slate-800 dark:text-slate-100 font-mono">{fac.room}</strong>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              <span>Teaching Hours:</span>
                            </span>
                            <strong className="text-slate-800 dark:text-slate-100 font-mono">{fac.hours} hrs / week</strong>
                          </div>
                        </div>
                      </div>

                      {/* Contact & Cabin Footer */}
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                        <span className="truncate max-w-[160px]">{fac.cabin || 'Faculty Cabin'}</span>
                        <a
                          href={`mailto:${fac.email || 'faculty@university.edu'}`}
                          className="text-brand-600 dark:text-brand-400 font-bold hover:underline flex items-center gap-1"
                        >
                          <Mail className="w-3 h-3" />
                          <span>Email</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Display Mode B: Faculty Table View */}
              {facultyViewMode === 'table' && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 uppercase font-mono text-[10px] font-bold border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-3.5 px-5">Allocated Faculty</th>
                        <th className="py-3.5 px-4">Academic Designation</th>
                        <th className="py-3.5 px-5">Assigned Subject</th>
                        <th className="py-3.5 px-4 w-28">Type</th>
                        <th className="py-3.5 px-4 w-28">Weekly Hours</th>
                        <th className="py-3.5 px-5">Assigned Venue</th>
                        <th className="py-3.5 px-4">Office Cabin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {filteredFacultyRoster.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-xs shrink-0 border border-brand-500/20">
                                {item.faculty.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                              </div>
                              <div>
                                <span className="font-bold text-slate-900 dark:text-white block">
                                  {item.faculty}
                                </span>
                                <span className="text-[10px] text-slate-400 block font-mono">
                                  {item.email || 'faculty@university.edu'}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-slate-600 dark:text-slate-300 font-medium">
                            {item.designation}
                          </td>
                          <td className="py-4 px-5">
                            <div className="space-y-0.5">
                              <span className="font-mono font-bold text-brand-600 dark:text-brand-400 text-xs">
                                {item.code}
                              </span>
                              <span className="text-slate-800 dark:text-slate-200 block font-semibold text-xs">
                                {item.name}
                              </span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase font-mono bg-brand-500/10 text-brand-700 dark:text-brand-300">
                              {item.type || 'THEORY'}
                            </span>
                          </td>
                          <td className="py-4 px-4 font-mono font-bold text-slate-800 dark:text-slate-200">
                            {item.hours} hrs / week
                          </td>
                          <td className="py-4 px-5 text-slate-700 dark:text-slate-300 font-semibold flex items-center gap-1.5 pt-4">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>{item.room}</span>
                          </td>
                          <td className="py-4 px-4 text-slate-500 dark:text-slate-400 text-xs">
                            {item.cabin || 'Cabin Wing'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ----------------------------------------------------------------- */}
          {/* TAB 3: COURSE SCHEDULE & VENUE DIRECTORY TABLE                    */}
          {/* ----------------------------------------------------------------- */}
          {activeTab === 'courses' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Course Schedule & Venue Directory
                  </h3>
                  <p className="text-xs text-slate-400">
                    Courses and room allocations for {activeDepartment.name} • {activeYear.title}
                  </p>
                </div>
                <Badge variant="teal">{timetableData.facultyRoster.length} Active Courses</Badge>
              </div>

              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 uppercase font-mono text-[10px] font-bold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-3.5 px-5 w-28">Course Code</th>
                      <th className="py-3.5 px-5">Course Title</th>
                      <th className="py-3.5 px-4 w-32">Weekly Hours</th>
                      <th className="py-3.5 px-5">Assigned Venue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {timetableData.facultyRoster.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-4 px-5">
                          <span className="font-mono font-bold text-brand-600 dark:text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-md border border-brand-500/20">
                            {item.code}
                          </span>
                        </td>
                        <td className="py-4 px-5 font-bold text-slate-900 dark:text-white">
                          {item.name}
                        </td>
                        <td className="py-4 px-4 font-mono font-bold text-slate-800 dark:text-slate-200">
                          {item.hours} hrs / week
                        </td>
                        <td className="py-4 px-5 text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1.5 pt-4">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{item.room}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* TIMETABLE SLOT DETAIL POPUP MODAL                                     */}
      {/* --------------------------------------------------------------------- */}
      {activeModalSlot && (
        <SlotDetailModal
          slot={activeModalSlot.slot}
          day={activeModalSlot.day}
          timeLabel={activeModalSlot.timeLabel}
          departmentName={activeDepartment?.name}
          yearTitle={activeYear?.title}
          onClose={() => setActiveModalSlot(null)}
        />
      )}
    </div>
  );
}

// Sub-component for individual Timetable Period Column Headers
function PeriodHeader({ label, time }) {
  return (
    <th className="py-4 px-4 text-center border-l border-slate-200/60 dark:border-slate-800/60 min-w-[145px]">
      <div className="space-y-0.5">
        <span className="block text-slate-900 dark:text-white font-extrabold text-xs">
          {label}
        </span>
        <span className="block text-[10px] text-slate-400 font-normal font-mono">
          {time}
        </span>
      </div>
    </th>
  );
}

// Sub-component for individual Timetable Slot Cells
function SlotCell({ slot, day, timeLabel, onSlotClick, isComfortable }) {
  if (!slot) {
    return (
      <td className="py-4 px-3 text-center border-l border-slate-200/60 dark:border-slate-800/60">
        <span className="text-slate-300 dark:text-slate-700 text-xs font-mono">—</span>
      </td>
    );
  }

  const isLab = slot.type === 'LAB';
  const isTutorial = slot.type === 'TUTORIAL';
  const isMentoring = slot.type === 'MENTORING';
  const isLibrary = slot.type === 'LIBRARY';

  return (
    <td
      className="p-2 border-l border-slate-200/60 dark:border-slate-800/60"
      onClick={() => onSlotClick({ slot, day, timeLabel })}
    >
      <div
        className={cn(
          'rounded-2xl transition-all duration-150 cursor-pointer text-left border shadow-xs hover:shadow-md hover:scale-[1.02] flex flex-col justify-between',
          isComfortable ? 'p-3 min-h-[105px]' : 'p-2.5 min-h-[95px]',
          isLab
            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-500/30 text-emerald-950 dark:text-emerald-100 hover:border-emerald-500'
            : isTutorial
            ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-500/30 text-amber-950 dark:text-amber-100 hover:border-amber-500'
            : isMentoring || isLibrary
            ? 'bg-purple-50/70 dark:bg-purple-950/30 border-purple-500/30 text-purple-950 dark:text-purple-100 hover:border-purple-500'
            : 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-500/30 text-slate-900 dark:text-slate-100 hover:border-blue-500'
        )}
      >
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-1.5">
            <span className="font-mono font-extrabold text-[11px] text-brand-600 dark:text-brand-400 bg-white dark:bg-slate-900/60 px-2 py-0.5 rounded-md border border-brand-500/20 shadow-2xs">
              {slot.code}
            </span>
            <span className={cn(
              'px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wider',
              isLab ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' :
              isTutorial ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300' :
              'bg-blue-500/20 text-blue-700 dark:text-blue-300'
            )}>
              {slot.type}
            </span>
          </div>

          <h5 className="font-bold text-[11px] leading-snug line-clamp-2">
            {slot.name}
          </h5>
        </div>

        {/* Room / Venue Pill */}
        <div className="pt-2 mt-1 border-t border-slate-200/50 dark:border-slate-700/50 flex items-center justify-between text-[10px]">
          <span className="text-[10px] text-slate-600 dark:text-slate-300 font-semibold truncate flex items-center gap-1.5 bg-white/70 dark:bg-slate-900/70 px-2 py-0.5 rounded-md border border-slate-200/50 dark:border-slate-700/50">
            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
            <span className="truncate">{slot.room}</span>
          </span>
        </div>
      </div>
    </td>
  );
}

export default TimetablePage;
