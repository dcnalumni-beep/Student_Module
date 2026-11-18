/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Spectacular Students Directory & Comparative Analytics Engine
 *
 * Tab 1: Individual Scholar Comparison (6-Axis Recharts Radar & Delta Metrics)
 * Tab 2: Regular vs. Lateral Entry Analytics (Grouped Bar Charts & Longitudinal Adaptation Curves)
 * Tab 3: Department-Wise Comparison & Academic Benchmark Podium
 * Tab 4: Master Directory Roster with Dual View Modes (Visual Cards Grid & High-Density Table),
 *        Multi-Dimensional Filtering, Floating Comparison Dock, and 360° Scholar Profile Drawer.
 */

import React, { useState, useMemo } from 'react';
import {
  Users,
  GitCompare,
  Building2,
  List,
  Search,
  Filter,
  Download,
  Printer,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Award,
  Layers,
  GraduationCap,
  X,
  Plus,
  LayoutGrid,
  Table as TableIcon,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  Check,
  ShieldCheck,
  Eye,
  Activity,
  Zap,
  BookOpen,
  Wrench,
  Trophy,
  RotateCcw
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useNotification } from '../../context/NotificationContext';
import { masterStudentsList, departmentsList, regularVsLateralStats } from './studentsComparisonData';
import { IndividualComparisonView } from './IndividualComparisonView';
import { LateralVsRegularView } from './LateralVsRegularView';
import { DepartmentComparisonView } from './DepartmentComparisonView';
import { StudentProfileModal } from '../departments/StudentProfileModal';
import { cn } from '../../utils/cn';

export function StudentsPage() {
  const { notify } = useNotification();

  // Active Tab: 'individual' | 'lateral-vs-regular' | 'departments' | 'directory'
  const [activeTab, setActiveTab] = useState('individual');

  // Selected students for head-to-head comparison dock (up to 3)
  const [selectedForCompare, setSelectedForCompare] = useState(['STU-CSE-01', 'STU-CSE-02']);

  // Directory View Mode: 'grid' | 'table'
  const [viewMode, setViewMode] = useState('grid');

  // Directory Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL'); // 'ALL' | 'REGULAR' | 'LATERAL_ENTRY' | 'DISTINCTION' | 'AT_RISK'
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');

  // Sorting
  const [sortField, setSortField] = useState('cgpa');
  const [sortAsc, setSortAsc] = useState(false);

  // 360° Profile Modal State
  const [viewingStudent, setViewingStudent] = useState(null);

  // Toggle student selection for comparison
  const handleToggleCompare = (studentId) => {
    setSelectedForCompare((prev) => {
      if (prev.includes(studentId)) {
        return prev.filter((id) => id !== studentId);
      }
      if (prev.length >= 3) {
        notify.info('Maximum 3 scholars can be compared simultaneously.');
        return [prev[1], prev[2], studentId];
      }
      return [...prev, studentId];
    });
  };

  // Launch comparison with selected students
  const handleLaunchComparison = () => {
    if (selectedForCompare.length < 2) {
      notify.info('Please select at least 2 scholars to compare.');
      return;
    }
    setActiveTab('individual');
    notify.success(`Loaded ${selectedForCompare.length} scholars into Comparative Radar Engine.`);
  };

  // Quick Compare specific student
  const handleQuickCompare = (studentId) => {
    setSelectedForCompare((prev) => {
      if (prev.includes(studentId)) return prev;
      return [prev[0] || 'STU-CSE-01', studentId];
    });
    setActiveTab('individual');
  };

  // Sort handler
  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  // Reset Directory Filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('ALL');
    setSelectedDeptFilter('ALL');
    setYearFilter('ALL');
  };

  const hasActiveDirectoryFilters = Boolean(
    searchQuery.trim() ||
    categoryFilter !== 'ALL' ||
    selectedDeptFilter !== 'ALL' ||
    yearFilter !== 'ALL'
  );

  // Filtered & Sorted Directory Students
  const filteredDirectory = useMemo(() => {
    let result = masterStudentsList.filter((s) => {
      const matchesSearch =
        !searchQuery.trim() ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.usn.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.email?.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (selectedDeptFilter !== 'ALL' && s.dept !== selectedDeptFilter) return false;

      if (yearFilter !== 'ALL' && s.year !== parseInt(yearFilter, 10)) return false;

      if (categoryFilter === 'ALL') return true;
      if (categoryFilter === 'REGULAR') return s.category === 'REGULAR';
      if (categoryFilter === 'LATERAL_ENTRY') return s.category === 'LATERAL_ENTRY';
      if (categoryFilter === 'DISTINCTION') return s.cgpa >= 8.5;
      if (categoryFilter === 'AT_RISK') return s.arrears > 0 || s.attendance < 75;
      return true;
    });

    // Sorting
    result.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (typeof aVal === 'string') {
        return sortAsc
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      return sortAsc ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });

    return result;
  }, [searchQuery, categoryFilter, selectedDeptFilter, yearFilter, sortField, sortAsc]);

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['USN', 'Full Name', 'Department', 'Year', 'Category', 'CGPA', 'SGPA', 'Attendance %', 'Coursework %', 'Practical %', 'Status'];
    const rows = filteredDirectory.map((s) => [
      `"${s.usn}"`,
      `"${s.name}"`,
      `"${s.deptName}"`,
      `"${s.yearTitle}"`,
      `"${s.categoryLabel}"`,
      `"${s.cgpa}"`,
      `"${s.sgpa}"`,
      `"${s.attendance}%"`,
      `"${s.courseworkScore}%"`,
      `"${s.practicalScore}%"`,
      `"${s.standingLabel}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'University_Student_Directory_Comparative_Ledger.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify.success(`Exported ${filteredDirectory.length} scholar records.`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-fade-in pb-24 relative">
      {/* Page Header */}
      <PageHeader
        title="Student Directory & Comparative Analytics Engine"
        subtitle="Multi-dimensional comparative intelligence across individual scholars, Regular vs. Lateral Entry cohorts, and cross-department benchmarks."
        badge={<Badge variant="brand" dot>Executive Cohort Intelligence Active</Badge>}
      >
        <Button variant="outline" size="sm" icon={Printer} onClick={handlePrint}>
          Print Ledger
        </Button>
        <Button variant="outline" size="sm" icon={Download} onClick={handleExportCSV}>
          Export CSV ({filteredDirectory.length})
        </Button>
      </PageHeader>

      {/* Executive Institutional Hero Metric Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Enrolled Scholars */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-brand-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-brand-500" />
              <span>Total Enrolled Scholars</span>
            </span>
            <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Active
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-slate-900 dark:text-white">
              1,425
            </span>
            <span className="text-xs font-semibold text-slate-400">
              across 9 Departments
            </span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2">
            <span>Gender Distribution:</span>
            <span className="font-mono font-bold text-slate-700 dark:text-slate-300">58% M &bull; 42% F</span>
          </div>
        </div>

        {/* Card 2: Cohort Split (Regular vs Lateral) */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-brand-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Admissions Cohort Balance</span>
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-300">
              AICTE Model
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <div>
              <span className="text-2xl font-black font-mono text-blue-600 dark:text-blue-400">78.5%</span>
              <span className="text-[10px] text-slate-400 block font-bold">1,120 Regular</span>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black font-mono text-amber-600 dark:text-amber-400">21.5%</span>
              <span className="text-[10px] text-slate-400 block font-bold">305 Lateral Entry</span>
            </div>
          </div>
          {/* Progress Split Bar */}
          <div className="mt-3 w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
            <div className="h-full bg-blue-500 transition-all" style={{ width: '78.5%' }} title="Regular: 78.5%" />
            <div className="h-full bg-amber-500 transition-all" style={{ width: '21.5%' }} title="Lateral Entry: 21.5%" />
          </div>
        </div>

        {/* Card 3: Institutional Mean CGPA */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-brand-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-purple-500" />
              <span>Institutional Mean CGPA</span>
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-300">
              Scale 10
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-slate-900 dark:text-white">
              8.22
            </span>
            <span className="text-xs font-bold text-purple-600 dark:text-purple-400">
              42.8% Distinction
            </span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2">
            <span>Standard Deviation:</span>
            <span className="font-mono font-bold text-slate-700 dark:text-slate-300">&sigma; = 0.54</span>
          </div>
        </div>

        {/* Card 4: Statutory Attendance Compliance */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-brand-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Statutory Attendance</span>
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-300">
              &ge; 75% Cutoff
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-emerald-600 dark:text-emerald-400">
              87.4%
            </span>
            <span className="text-xs font-bold text-slate-400">
              Overall Rate
            </span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2">
            <span>Statutory Eligibility:</span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">94.2% Safe</span>
          </div>
        </div>
      </div>

      {/* Spectacular Navigation Tabs */}
      <div className="p-2 rounded-3xl bg-slate-100/90 dark:bg-slate-800/80 backdrop-blur-md flex flex-wrap items-center gap-2 border border-slate-200/80 dark:border-slate-700/80 shadow-xs">
        <button
          onClick={() => setActiveTab('individual')}
          className={cn(
            'px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all flex items-center gap-2',
            activeTab === 'individual'
              ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          )}
        >
          <GitCompare className="w-4 h-4 text-brand-500" />
          <span>Individual Head-to-Head</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 font-mono font-bold">
            6-Axis Radar
          </span>
        </button>

        <button
          onClick={() => setActiveTab('lateral-vs-regular')}
          className={cn(
            'px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all flex items-center gap-2',
            activeTab === 'lateral-vs-regular'
              ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          )}
        >
          <Sparkles className="w-4 h-4 text-emerald-500" />
          <span>Regular vs. Lateral Entry Analytics</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono font-bold">
            Cohort Curves
          </span>
        </button>

        <button
          onClick={() => setActiveTab('departments')}
          className={cn(
            'px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all flex items-center gap-2',
            activeTab === 'departments'
              ? 'bg-white dark:bg-slate-700 text-purple-600 dark:text-purple-300 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          )}
        >
          <Building2 className="w-4 h-4 text-purple-500" />
          <span>Department-Wise Benchmarks</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 font-mono font-bold">
            9 Disciplines
          </span>
        </button>

        <button
          onClick={() => setActiveTab('directory')}
          className={cn(
            'px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all flex items-center gap-2 ml-auto',
            activeTab === 'directory'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          )}
        >
          <List className="w-4 h-4" />
          <span>Master Directory Roster</span>
          <span className={cn(
            'text-[10px] px-2 py-0.5 rounded-full font-mono font-bold',
            activeTab === 'directory' ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
          )}>
            {masterStudentsList.length}
          </span>
        </button>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* TAB 1: INDIVIDUAL SCHOLAR HEAD-TO-HEAD COMPARISON (RADAR & DELTAS)    */}
      {/* --------------------------------------------------------------------- */}
      {activeTab === 'individual' && (
        <IndividualComparisonView
          students={masterStudentsList}
          preselectedIds={selectedForCompare}
        />
      )}

      {/* --------------------------------------------------------------------- */}
      {/* TAB 2: REGULAR VS. LATERAL ENTRY DEDICATED BENCHMARK                  */}
      {/* --------------------------------------------------------------------- */}
      {activeTab === 'lateral-vs-regular' && (
        <LateralVsRegularView />
      )}

      {/* --------------------------------------------------------------------- */}
      {/* TAB 3: DEPARTMENT-WISE COMPARISON & PODIUM MATRIX                     */}
      {/* --------------------------------------------------------------------- */}
      {activeTab === 'departments' && (
        <DepartmentComparisonView />
      )}

      {/* --------------------------------------------------------------------- */}
      {/* TAB 4: MASTER DIRECTORY ROSTER (GRID & TABLE MODES)                   */}
      {/* --------------------------------------------------------------------- */}
      {activeTab === 'directory' && (
        <div className="space-y-6 animate-fade-in">
          {/* Smart Multi-Dimensional Filter Toolbar */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              {/* Search Bar */}
              <div className="relative w-full md:w-96">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by scholar name, USN, or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* View Mode Toggle & Dropdowns */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Department Dropdown */}
                <select
                  value={selectedDeptFilter}
                  onChange={(e) => setSelectedDeptFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="ALL">All Departments ({departmentsList.length})</option>
                  {departmentsList.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.code} &mdash; {d.name}
                    </option>
                  ))}
                </select>

                {/* Year Dropdown */}
                <select
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="ALL">All Academic Years</option>
                  <option value="1">1st Year Only</option>
                  <option value="2">2nd Year Only</option>
                  <option value="3">3rd Year Only</option>
                </select>

                {/* View Mode Switcher */}
                <div className="p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center gap-1">
                  <button
                    onClick={() => setViewMode('grid')}
                    title="Visual Cards Grid View"
                    className={cn(
                      'p-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1',
                      viewMode === 'grid'
                        ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-900'
                    )}
                  >
                    <LayoutGrid className="w-4 h-4" />
                    <span className="hidden sm:inline">Cards</span>
                  </button>

                  <button
                    onClick={() => setViewMode('table')}
                    title="High-Density Table View"
                    className={cn(
                      'p-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1',
                      viewMode === 'table'
                        ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-900'
                    )}
                  >
                    <TableIcon className="w-4 h-4" />
                    <span className="hidden sm:inline">Table</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Category Filter Pills & Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1">
                  <Filter className="w-3 h-3 text-brand-500" />
                  Category:
                </span>
                {[
                  { id: 'ALL', label: `All Scholars (${masterStudentsList.length})` },
                  { id: 'REGULAR', label: 'Regular Admitted (1,120)' },
                  { id: 'LATERAL_ENTRY', label: 'Lateral Entry (305)' },
                  { id: 'DISTINCTION', label: 'Distinction (>= 8.5 CGPA)' },
                  { id: 'AT_RISK', label: 'Watchlist / At-Risk' },
                ].map((f) => {
                  const isSelected = categoryFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      onClick={() => setCategoryFilter(f.id)}
                      className={cn(
                        'px-3 py-1.5 rounded-xl font-bold transition-all text-xs',
                        isSelected
                          ? f.id === 'AT_RISK'
                            ? 'bg-rose-600 text-white shadow-xs'
                            : 'bg-brand-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      )}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>

              {hasActiveDirectoryFilters && (
                <button
                  onClick={handleResetFilters}
                  className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:text-rose-700 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 transition-all ml-auto"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* Directory Count Status Banner */}
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>
              Showing <strong className="text-slate-800 dark:text-white font-mono">{filteredDirectory.length}</strong> matching scholars
            </span>
            <span className="text-[11px]">
              Tip: Click &quot;360° Profile&quot; for complete multi-semester marksheets & AI advice.
            </span>
          </div>

          {/* --------------------------------------------------------------- */}
          {/* VIEW MODE 1: VISUAL SCHOLAR CARDS GRID                          */}
          {/* --------------------------------------------------------------- */}
          {viewMode === 'grid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredDirectory.map((student) => {
                const isChecked = selectedForCompare.includes(student.id);
                const isLateral = student.category === 'LATERAL_ENTRY';

                return (
                  <div
                    key={student.id}
                    className={cn(
                      'p-5 rounded-3xl bg-white dark:bg-slate-900 border transition-all duration-200 shadow-xs hover:shadow-md flex flex-col justify-between relative group',
                      isChecked
                        ? 'border-brand-500 ring-2 ring-brand-500/20'
                        : 'border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    )}
                  >
                    <div>
                      {/* Top Row: Avatar + Info + Category */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center font-black text-sm shrink-0 shadow-md shadow-brand-500/20">
                            {student.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                          </div>
                          <div className="min-w-0">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-brand-600 dark:text-brand-400 border border-slate-200 dark:border-slate-700">
                              {student.usn}
                            </span>
                            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mt-1 truncate">
                              {student.name}
                            </h4>
                            <p className="text-[11px] text-slate-400 truncate">
                              {student.deptName} &bull; {student.yearTitle}
                            </p>
                          </div>
                        </div>

                        <span className={cn(
                          'px-2 py-0.5 rounded-full text-[10px] font-black uppercase font-mono shrink-0',
                          isLateral
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                            : 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30'
                        )}>
                          {isLateral ? 'Lateral' : 'Regular'}
                        </span>
                      </div>

                      {/* Performance Metric Box */}
                      <div className="mt-4 grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-center">
                        <div>
                          <span className="text-[9px] uppercase font-bold text-slate-400 block">CGPA</span>
                          <span className="text-base font-black font-mono text-brand-600 dark:text-brand-400 block mt-0.5">
                            {student.cgpa.toFixed(2)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] uppercase font-bold text-slate-400 block">Attendance</span>
                          <span className={cn(
                            'text-base font-black font-mono block mt-0.5',
                            student.attendance >= 75 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                          )}>
                            {student.attendance}%
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] uppercase font-bold text-slate-400 block">Lab Score</span>
                          <span className="text-base font-black font-mono text-indigo-600 dark:text-indigo-400 block mt-0.5">
                            {student.practicalScore}%
                          </span>
                        </div>
                      </div>

                      {/* Key Competencies Chips */}
                      {student.strengths && student.strengths.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1">
                          {student.strengths.slice(0, 2).map((st, i) => (
                            <span key={i} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 truncate max-w-full">
                              {st}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Bottom Action Ribbon */}
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <button
                        onClick={() => handleToggleCompare(student.id)}
                        className={cn(
                          'px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border',
                          isChecked
                            ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                        )}
                      >
                        <GitCompare className="w-3.5 h-3.5" />
                        <span>{isChecked ? 'Selected' : 'Compare'}</span>
                      </button>

                      <Button
                        variant="outline"
                        size="sm"
                        icon={Eye}
                        onClick={() => setViewingStudent(student)}
                        className="text-xs"
                      >
                        360° Profile
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* --------------------------------------------------------------- */}
          {/* VIEW MODE 2: HIGH-DENSITY SORTABLE TABLE                        */}
          {/* --------------------------------------------------------------- */}
          {viewMode === 'table' && (
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-x-auto scrollbar-thin">
              <table className="w-full text-left border-collapse min-w-[1020px] text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-[11px] font-bold uppercase font-mono border-b border-slate-200 dark:border-slate-800 select-none">
                    <th className="py-4 px-4 w-12 text-center">Compare</th>
                    <th className="py-4 px-5 w-32 cursor-pointer" onClick={() => handleSort('usn')}>
                      USN {sortField === 'usn' && (sortAsc ? '▲' : '▼')}
                    </th>
                    <th className="py-4 px-5 cursor-pointer" onClick={() => handleSort('name')}>
                      Student Scholar {sortField === 'name' && (sortAsc ? '▲' : '▼')}
                    </th>
                    <th className="py-4 px-4 w-28 text-center cursor-pointer" onClick={() => handleSort('dept')}>
                      Department {sortField === 'dept' && (sortAsc ? '▲' : '▼')}
                    </th>
                    <th className="py-4 px-4 w-32 text-center cursor-pointer" onClick={() => handleSort('category')}>
                      Admission Type {sortField === 'category' && (sortAsc ? '▲' : '▼')}
                    </th>
                    <th className="py-4 px-4 w-24 text-center cursor-pointer" onClick={() => handleSort('cgpa')}>
                      CGPA (10) {sortField === 'cgpa' && (sortAsc ? '▲' : '▼')}
                    </th>
                    <th className="py-4 px-4 w-28 text-center cursor-pointer" onClick={() => handleSort('attendance')}>
                      Attendance % {sortField === 'attendance' && (sortAsc ? '▲' : '▼')}
                    </th>
                    <th className="py-4 px-4 w-28 text-center cursor-pointer" onClick={() => handleSort('practicalScore')}>
                      Practical Lab {sortField === 'practicalScore' && (sortAsc ? '▲' : '▼')}
                    </th>
                    <th className="py-4 px-4 text-center w-36">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredDirectory.map((student) => {
                    const isChecked = selectedForCompare.includes(student.id);
                    const isLateral = student.category === 'LATERAL_ENTRY';

                    return (
                      <tr
                        key={student.id}
                        className={cn(
                          'hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors',
                          isChecked && 'bg-brand-500/5 dark:bg-brand-500/10'
                        )}
                      >
                        {/* Checkbox */}
                        <td className="py-4 px-4 text-center">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleCompare(student.id)}
                            className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 border-slate-300 dark:border-slate-700 cursor-pointer"
                          />
                        </td>

                        {/* USN */}
                        <td className="py-4 px-5">
                          <span className="font-mono font-bold text-xs text-brand-600 dark:text-brand-400 bg-brand-500/10 px-2.5 py-1 rounded-md border border-brand-500/20">
                            {student.usn}
                          </span>
                        </td>

                        {/* Student Name */}
                        <td className="py-4 px-5">
                          <div
                            onClick={() => setViewingStudent(student)}
                            className="flex items-center gap-3 cursor-pointer group/name"
                          >
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs group-hover/name:scale-105 transition-all">
                              {student.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                            </div>
                            <div className="min-w-0">
                              <span className="font-extrabold text-slate-900 dark:text-white block truncate group-hover/name:text-brand-600 transition-colors">
                                {student.name}
                              </span>
                              <span className="text-[11px] text-slate-400 font-mono truncate block">
                                {student.email}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Department */}
                        <td className="py-4 px-4 text-center font-semibold text-slate-700 dark:text-slate-300">
                          {student.dept} &bull; {student.yearTitle}
                        </td>

                        {/* Admission Type */}
                        <td className="py-4 px-4 text-center">
                          <span className={cn(
                            'px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase font-mono',
                            isLateral
                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                              : 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30'
                          )}>
                            {isLateral ? 'Lateral Entry' : 'Regular'}
                          </span>
                        </td>

                        {/* CGPA */}
                        <td className="py-4 px-4 text-center font-mono font-black text-sm text-brand-600 dark:text-brand-400">
                          {student.cgpa.toFixed(2)}
                        </td>

                        {/* Attendance % */}
                        <td className="py-4 px-4 text-center">
                          <span className={cn(
                            'font-mono font-bold',
                            student.attendance >= 75 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                          )}>
                            {student.attendance}%
                          </span>
                        </td>

                        {/* Practical Lab Score */}
                        <td className="py-4 px-4 text-center font-mono font-bold text-slate-800 dark:text-slate-200">
                          {student.practicalScore}%
                        </td>

                        {/* Action */}
                        <td className="py-4 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              icon={GitCompare}
                              onClick={() => handleQuickCompare(student.id)}
                            >
                              Compare
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              icon={Eye}
                              onClick={() => setViewingStudent(student)}
                              title="View 360° Profile"
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* FLOATING GLASS COMPARISON DOCK                                        */}
      {/* --------------------------------------------------------------------- */}
      {selectedForCompare.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900/95 dark:bg-black/90 backdrop-blur-md text-white px-6 py-3.5 rounded-full shadow-2xl border border-white/15 flex items-center gap-4 animate-slide-up">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-bold text-slate-200">
              {selectedForCompare.length} Scholars In Dock:
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {selectedForCompare.map((id) => {
              const st = masterStudentsList.find((s) => s.id === id);
              if (!st) return null;
              return (
                <span
                  key={id}
                  className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-white/10 text-brand-300 border border-white/10 flex items-center gap-1.5"
                >
                  <span>{st.name.split(' ')[0]} ({st.category === 'LATERAL_ENTRY' ? 'Lateral' : 'Reg'})</span>
                  <button
                    onClick={() => handleToggleCompare(id)}
                    className="hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              );
            })}
          </div>

          <div className="flex items-center gap-2 pl-2 border-l border-white/20">
            <Button
              variant="brand"
              size="sm"
              icon={GitCompare}
              onClick={handleLaunchComparison}
            >
              Compare Head-to-Head
            </Button>
            <button
              onClick={() => setSelectedForCompare([])}
              className="text-xs text-slate-400 hover:text-white underline ml-1"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* 360° SCHOLAR PROFILE MODAL (MULTI-SEMESTER MARKS & AI MENTOR)         */}
      {/* --------------------------------------------------------------------- */}
      {viewingStudent && (
        <StudentProfileModal
          student={{
            ...viewingStudent,
            admissionType: viewingStudent.category === 'LATERAL_ENTRY' ? 'Lateral Entry' : 'Regular',
            isLateralEntry: viewingStudent.category === 'LATERAL_ENTRY',
          }}
          department={departmentsList.find((d) => d.code === viewingStudent.dept) || departmentsList[0]}
          isOpen={!!viewingStudent}
          onClose={() => setViewingStudent(null)}
        />
      )}
    </div>
  );
}

export default StudentsPage;
