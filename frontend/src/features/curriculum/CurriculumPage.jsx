/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Spectacular Curriculum & Master Subjects Explorer
 *
 * View 1: Clean Department Name Widgets (no extra cluttered details)
 * View 2: Comprehensive Department Curriculum Table with search, semester filters,
 *         faculty allocation, and deep 5-unit syllabus with reference guides.
 */

import React, { useState, useMemo } from 'react';
import {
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
  Search,
  ArrowLeft,
  ArrowRight,
  Download,
  Filter,
  FileText,
  Layers,
  GraduationCap,
  Clock,
  UserCheck,
  CheckCircle2,
  Calendar,
  Bookmark
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { useNotification } from '../../context/NotificationContext';
import { departmentsList, subjectsByDepartment } from './curriculumData';
import { SyllabusModal } from './SyllabusModal';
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
    accentText: 'text-blue-600 dark:text-blue-400',
    gradient: 'from-blue-600/10 to-indigo-600/5',
    activeTab: 'bg-blue-600 text-white shadow-blue-500/30'
  },
  teal: {
    bgHover: 'group-hover:border-teal-500/80 group-hover:shadow-teal-500/15',
    iconBg: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
    accentText: 'text-teal-600 dark:text-teal-400',
    gradient: 'from-teal-600/10 to-emerald-600/5',
    activeTab: 'bg-teal-600 text-white shadow-teal-500/30'
  },
  purple: {
    bgHover: 'group-hover:border-purple-500/80 group-hover:shadow-purple-500/15',
    iconBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    accentText: 'text-purple-600 dark:text-purple-400',
    gradient: 'from-purple-600/10 to-indigo-600/5',
    activeTab: 'bg-purple-600 text-white shadow-purple-500/30'
  },
  amber: {
    bgHover: 'group-hover:border-amber-500/80 group-hover:shadow-amber-500/15',
    iconBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    accentText: 'text-amber-600 dark:text-amber-400',
    gradient: 'from-amber-600/10 to-orange-600/5',
    activeTab: 'bg-amber-600 text-white shadow-amber-500/30'
  },
  indigo: {
    bgHover: 'group-hover:border-indigo-500/80 group-hover:shadow-indigo-500/15',
    iconBg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    accentText: 'text-indigo-600 dark:text-indigo-400',
    gradient: 'from-indigo-600/10 to-blue-600/5',
    activeTab: 'bg-indigo-600 text-white shadow-indigo-500/30'
  },
  orange: {
    bgHover: 'group-hover:border-orange-500/80 group-hover:shadow-orange-500/15',
    iconBg: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
    accentText: 'text-orange-600 dark:text-orange-400',
    gradient: 'from-orange-600/10 to-amber-600/5',
    activeTab: 'bg-orange-600 text-white shadow-orange-500/30'
  },
  rose: {
    bgHover: 'group-hover:border-rose-500/80 group-hover:shadow-rose-500/15',
    iconBg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    accentText: 'text-rose-600 dark:text-rose-400',
    gradient: 'from-rose-600/10 to-pink-600/5',
    activeTab: 'bg-rose-600 text-white shadow-rose-500/30'
  },
  cyan: {
    bgHover: 'group-hover:border-cyan-500/80 group-hover:shadow-cyan-500/15',
    iconBg: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    accentText: 'text-cyan-600 dark:text-cyan-400',
    gradient: 'from-cyan-600/10 to-teal-600/5',
    activeTab: 'bg-cyan-600 text-white shadow-cyan-500/30'
  },
  sky: {
    bgHover: 'group-hover:border-sky-500/80 group-hover:shadow-sky-500/15',
    iconBg: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
    accentText: 'text-sky-600 dark:text-sky-400',
    gradient: 'from-sky-600/10 to-blue-600/5',
    activeTab: 'bg-sky-600 text-white shadow-sky-500/30'
  }
};

export function CurriculumPage() {
  const { notify } = useNotification();
  const [selectedDeptId, setSelectedDeptId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [activeSyllabusSubject, setActiveSyllabusSubject] = useState(null);

  // Active Department Object
  const activeDepartment = useMemo(() => {
    if (!selectedDeptId) return null;
    return departmentsList.find((d) => d.id === selectedDeptId) || departmentsList[0];
  }, [selectedDeptId]);

  // Subjects for the active department
  const currentDepartmentSubjects = useMemo(() => {
    if (!activeDepartment) return [];
    return subjectsByDepartment[activeDepartment.id] || [];
  }, [activeDepartment]);

  // Filtered Subjects based on search, semester, and type
  const filteredSubjects = useMemo(() => {
    return currentDepartmentSubjects.filter((subj) => {
      // Semester filter
      if (selectedSemester !== 'ALL' && subj.semester !== parseInt(selectedSemester, 10)) {
        return false;
      }
      // Type filter
      if (selectedType !== 'ALL' && subj.type !== selectedType) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const codeMatch = subj.code.toLowerCase().includes(q);
        const nameMatch = subj.name.toLowerCase().includes(q);
        const facultyMatch = subj.faculty.toLowerCase().includes(q);
        return codeMatch || nameMatch || facultyMatch;
      }
      return true;
    });
  }, [currentDepartmentSubjects, selectedSemester, selectedType, searchQuery]);

  // Quick statistics for the active department
  const deptStats = useMemo(() => {
    const list = currentDepartmentSubjects;
    const totalCredits = list.reduce((acc, s) => acc + (s.credits || 0), 0);
    const theoryCount = list.filter((s) => s.type === 'THEORY').length;
    const labCount = list.filter((s) => s.type === 'PRACTICAL').length;
    const electiveCount = list.filter((s) => s.type === 'ELECTIVE').length;
    return {
      total: list.length,
      credits: totalCredits,
      theory: theoryCount,
      lab: labCount,
      elective: electiveCount
    };
  }, [currentDepartmentSubjects]);

  // CSV Export utility
  const handleExportCSV = () => {
    if (!activeDepartment || filteredSubjects.length === 0) return;
    const headers = ['Course Code', 'Subject Name', 'Semester', 'Type', 'Credits', 'L-T-P', 'Contact Hours', 'Allocated Faculty', 'Designation'];
    const rows = filteredSubjects.map((s) => [
      `"${s.code}"`,
      `"${s.name}"`,
      `"Semester ${s.semester}"`,
      `"${s.type}"`,
      s.credits,
      `"${s.ltp}"`,
      s.contactHours || 45,
      `"${s.faculty}"`,
      `"${s.facultyDesignation}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${activeDepartment.code}_Curriculum_Syllabus.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify.success(`Exported ${activeDepartment.code} curriculum catalog (${filteredSubjects.length} subjects).`);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* --------------------------------------------------------------------- */}
      {/* VIEW 1: DEPARTMENT SELECTION (Department Name ONLY Widgets)           */}
      {/* --------------------------------------------------------------------- */}
      {!selectedDeptId && (
        <>
          <PageHeader
            title="Curriculum & Subjects"
            subtitle="Explore university academic curriculum frameworks, semester-wise course catalogs, and verified course syllabi."
            badge={<Badge variant="brand" dot>CBCS Regulation 2026</Badge>}
          />

          {/* Section Prompt */}
          <div className="flex items-center justify-between pt-1">
            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              Academic Departments
            </h3>
            <span className="text-xs font-semibold text-slate-400">
              Select a department to view courses & syllabus
            </span>
          </div>

          {/* Grid of Department Name Only Widgets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {departmentsList.map((dept) => {
              const Icon = iconMap[dept.iconName] || BookOpen;
              const theme = themeStyles[dept.themeColor] || themeStyles.blue;

              return (
                <div
                  key={dept.id}
                  onClick={() => {
                    setSelectedDeptId(dept.id);
                    setSelectedSemester('ALL');
                    setSelectedType('ALL');
                    setSearchQuery('');
                  }}
                  className={cn(
                    'group relative p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800',
                    'shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer flex flex-col justify-between overflow-hidden',
                    theme.bgHover
                  )}
                >
                  {/* Subtle decorative background gradient */}
                  <div
                    className={cn(
                      'absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none',
                      theme.gradient
                    )}
                  />

                  {/* Pure Department Name Widget Content (No Clutter / Extra Stats) */}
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
                    <span>View Curriculum</span>
                    <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* VIEW 2: DEPARTMENT SUBJECTS CATALOG & TABLE VIEW                      */}
      {/* --------------------------------------------------------------------- */}
      {selectedDeptId && activeDepartment && (
        <div className="space-y-6 animate-fade-in">
          {/* Navigation Pill Back Button */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <button
              onClick={() => setSelectedDeptId(null)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-brand-500/50 shadow-xs transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Departments</span>
            </button>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={Download}
                onClick={handleExportCSV}
              >
                Export CSV
              </Button>
            </div>
          </div>

          {/* Department Header Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 text-white shadow-xl border border-slate-800/80 relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-72 h-72 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <span className="px-3 py-1 rounded-lg text-xs font-mono font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30">
                    {activeDepartment.code}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">
                    {activeDepartment.regulation}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {activeDepartment.name}
                </h2>
                <p className="text-xs text-slate-300 font-medium">
                  Degree: {activeDepartment.degree} • Master Curriculum & Semester Syllabi
                </p>
              </div>

              {/* Department Statistics Ribbon */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 px-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Courses</p>
                  <p className="text-xl font-extrabold text-white font-mono">{deptStats.total}</p>
                </div>
                <div className="p-3 px-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Credits</p>
                  <p className="text-xl font-extrabold text-brand-300 font-mono">{deptStats.credits}.0</p>
                </div>
                <div className="p-3 px-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Theory</p>
                  <p className="text-xl font-extrabold text-blue-300 font-mono">{deptStats.theory}</p>
                </div>
                <div className="p-3 px-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Practicals</p>
                  <p className="text-xl font-extrabold text-emerald-300 font-mono">{deptStats.lab}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Filters: Semester Hopper, Search & Type Filter */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-3.5">
            {/* Top row: Search and Type Filter */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by course code (e.g. CS301), subject title, or allocated faculty..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                <span className="text-xs font-bold text-slate-500 whitespace-nowrap hidden sm:inline">Type:</span>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full sm:w-auto py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="ALL">All Course Types</option>
                  <option value="THEORY">Theory Only</option>
                  <option value="PRACTICAL">Practicals / Labs</option>
                  <option value="ELECTIVE">Electives</option>
                </select>
              </div>
            </div>

            {/* Semester Hopper Navigation Pill Ribbon */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 text-xs scrollbar-thin">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-2 shrink-0">
                Semester:
              </span>
              {['ALL', '1', '2', '3', '4', '5', '6', '7', '8'].map((sem) => {
                const isSelected = selectedSemester === sem;
                return (
                  <button
                    key={sem}
                    onClick={() => setSelectedSemester(sem)}
                    className={cn(
                      'px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0',
                      isSelected
                        ? 'bg-brand-600 text-white shadow-sm shadow-brand-500/30'
                        : 'bg-slate-100 dark:bg-slate-800/70 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
                    )}
                  >
                    {sem === 'ALL' ? 'All Semesters' : `Sem ${sem}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Curriculum Master Subjects Table */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-4 px-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Prescribed Curriculum Courses
                </h3>
                <p className="text-xs text-slate-400">
                  Showing {filteredSubjects.length} of {currentDepartmentSubjects.length} total subjects in catalog
                </p>
              </div>
              <Badge variant="brand">{filteredSubjects.length} Records</Badge>
            </div>

            {filteredSubjects.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <BookOpen className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  No subjects found matching your criteria
                </h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Try clearing the search query or switching to another semester in the filter bar above.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedSemester('ALL');
                    setSelectedType('ALL');
                  }}
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 uppercase font-mono text-[10px] font-bold border-b border-slate-200/80 dark:border-slate-800">
                    <tr>
                      <th className="py-3.5 px-5 w-28">Course Code</th>
                      <th className="py-3.5 px-5">Subject Title</th>
                      <th className="py-3.5 px-4 w-24">Semester</th>
                      <th className="py-3.5 px-4 w-28">Type</th>
                      <th className="py-3.5 px-4 w-24">Credits</th>
                      <th className="py-3.5 px-4 w-24">L-T-P</th>
                      <th className="py-3.5 px-5">Allocated Faculty</th>
                      <th className="py-3.5 px-5 text-right w-36">Curriculum</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {filteredSubjects.map((subject) => (
                      <tr
                        key={subject.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        {/* Course Code */}
                        <td className="py-4 px-5">
                          <span className="font-mono font-bold text-brand-600 dark:text-brand-400 bg-brand-500/10 dark:bg-brand-500/20 px-2.5 py-1 rounded-lg border border-brand-500/20 text-xs">
                            {subject.code}
                          </span>
                        </td>

                        {/* Subject Title */}
                        <td className="py-4 px-5">
                          <div className="space-y-0.5">
                            <span className="font-bold text-slate-900 dark:text-slate-100 block text-xs sm:text-sm">
                              {subject.name}
                            </span>
                            <span className="text-[11px] text-slate-400 block font-medium">
                              {subject.contactHours || 45} Contact Hours • CBCS Tier-1
                            </span>
                          </div>
                        </td>

                        {/* Semester */}
                        <td className="py-4 px-4">
                          <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                            Sem {subject.semester}
                          </span>
                        </td>

                        {/* Type */}
                        <td className="py-4 px-4">
                          <span
                            className={cn(
                              'px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide',
                              subject.type === 'PRACTICAL'
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                : subject.type === 'ELECTIVE'
                                ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20'
                                : 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                            )}
                          >
                            {subject.type}
                          </span>
                        </td>

                        {/* Credits */}
                        <td className="py-4 px-4">
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                            {subject.credits}.0 C
                          </span>
                        </td>

                        {/* L-T-P */}
                        <td className="py-4 px-4">
                          <span className="font-mono text-slate-500 dark:text-slate-400 text-xs">
                            {subject.ltp || '3-0-0'}
                          </span>
                        </td>

                        {/* Allocated Faculty */}
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-[10px] shrink-0 border border-brand-500/20">
                              {subject.faculty.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                            </div>
                            <div className="space-y-0.5 min-w-0">
                              <span className="font-bold text-slate-900 dark:text-slate-100 text-xs block truncate">
                                {subject.faculty}
                              </span>
                              <span className="text-[10px] text-slate-400 block truncate">
                                {subject.facultyDesignation}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Actions: Syllabus Button */}
                        <td className="py-4 px-5 text-right">
                          <button
                            onClick={() => setActiveSyllabusSubject(subject)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-sm shadow-brand-500/25 transition-all transform hover:scale-105 active:scale-95"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Syllabus</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* DETAILED SYLLABUS MODAL                                               */}
      {/* --------------------------------------------------------------------- */}
      {activeSyllabusSubject && (
        <SyllabusModal
          subject={activeSyllabusSubject}
          departmentName={activeDepartment?.name || 'Department'}
          onClose={() => setActiveSyllabusSubject(null)}
        />
      )}
    </div>
  );
}

export default CurriculumPage;
