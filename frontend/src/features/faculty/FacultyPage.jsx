/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Spectacular Faculty Directory & Academic Pedagogy Ledger
 *
 * Features comprehensive faculty roster across all 9 departments,
 * real-time institutional gender demographics (Total, Male, Female counts),
 * doctorate density, dual view modes (Visual Cards Grid vs High-Density Table),
 * multi-dimensional smart filtering, and 360° faculty profile drawers.
 */

import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  Download,
  Printer,
  Sparkles,
  ArrowRight,
  GraduationCap,
  Award,
  BookOpen,
  Briefcase,
  Star,
  MapPin,
  Mail,
  Phone,
  LayoutGrid,
  Table as TableIcon,
  ChevronUp,
  ChevronDown,
  RotateCcw,
  X,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Eye,
  Building2,
  Send
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useNotification } from '../../context/NotificationContext';
import { masterFacultyList, getFacultyDemographics } from './facultyData';
import { FacultyProfileModal } from './FacultyProfileModal';
import { cn } from '../../utils/cn';

export function FacultyPage() {
  const { notify } = useNotification();

  // View Mode: 'grid' | 'table'
  const [viewMode, setViewMode] = useState('grid');

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');
  const [selectedRankFilter, setSelectedRankFilter] = useState('ALL');
  const [genderFilter, setGenderFilter] = useState('ALL'); // 'ALL' | 'Male' | 'Female'
  const [phdOnlyFilter, setPhdOnlyFilter] = useState(false);

  // Sorting
  const [sortField, setSortField] = useState('name');
  const [sortAsc, setSortAsc] = useState(true);

  // Selected Faculty for 360° Profile Modal
  const [viewingFaculty, setViewingFaculty] = useState(null);

  // Master Demographics (Calculated from complete dataset)
  const masterDemographics = useMemo(() => getFacultyDemographics(masterFacultyList), []);

  // Filtered Faculty List
  const filteredFaculty = useMemo(() => {
    let result = masterFacultyList.filter((f) => {
      // Text Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = f.name.toLowerCase().includes(q);
        const matchEmpId = f.empId.toLowerCase().includes(q);
        const matchDept = f.dept.toLowerCase().includes(q) || f.deptName.toLowerCase().includes(q);
        const matchEmail = f.email.toLowerCase().includes(q);
        const matchSpecialization = f.specializations?.some((s) => s.toLowerCase().includes(q));
        if (!matchName && !matchEmpId && !matchDept && !matchEmail && !matchSpecialization) return false;
      }

      // Department Filter
      if (selectedDeptFilter !== 'ALL' && f.dept !== selectedDeptFilter) return false;

      // Designation Filter
      if (selectedRankFilter !== 'ALL' && f.rankCategory !== selectedRankFilter) return false;

      // Gender Filter
      if (genderFilter !== 'ALL' && f.gender !== genderFilter) return false;

      // Ph.D. Only Filter
      if (phdOnlyFilter && !f.isDoctorate) return false;

      return true;
    });

    // Sorting
    result.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (sortField === 'publications') {
        aVal = a.researchStats?.totalPublications || 0;
        bVal = b.researchStats?.totalPublications || 0;
      }

      if (typeof aVal === 'string') {
        return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }

      return sortAsc ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });

    return result;
  }, [searchQuery, selectedDeptFilter, selectedRankFilter, genderFilter, phdOnlyFilter, sortField, sortAsc]);

  // Dynamic demographics of filtered cohort
  const currentDemographics = useMemo(() => getFacultyDemographics(filteredFaculty), [filteredFaculty]);

  // Sort Handler
  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  // Reset Filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedDeptFilter('ALL');
    setSelectedRankFilter('ALL');
    setGenderFilter('ALL');
    setPhdOnlyFilter(false);
  };

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
    selectedDeptFilter !== 'ALL' ||
    selectedRankFilter !== 'ALL' ||
    genderFilter !== 'ALL' ||
    phdOnlyFilter
  );

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Emp ID', 'Title & Name', 'Gender', 'Department', 'Designation', 'Qualification', 'Experience', 'Email', 'Phone', 'Publications', 'Patents', 'Rating'];
    const rows = filteredFaculty.map((f) => [
      `"${f.empId}"`,
      `"${f.name}"`,
      `"${f.gender}"`,
      `"${f.deptName}"`,
      `"${f.designation}"`,
      `"${f.highestDegree}"`,
      `"${f.experienceYears} Yrs"`,
      `"${f.email}"`,
      `"${f.phone}"`,
      `"${f.researchStats?.totalPublications || 0}"`,
      `"${f.researchStats?.patentsGranted || 0}"`,
      `"${f.studentRating}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'University_Faculty_Directory_Ledger.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify.success(`Exported ${filteredFaculty.length} faculty member records.`);
  };

  const handlePrint = () => {
    window.print();
  };

  // Unique departments for filter dropdown
  const departmentOptions = useMemo(() => {
    const map = new Map();
    masterFacultyList.forEach((f) => {
      if (!map.has(f.dept)) {
        map.set(f.dept, { code: f.dept, name: f.deptName });
      }
    });
    return Array.from(map.values());
  }, []);

  return (
    <div className="space-y-8 animate-fade-in pb-24 relative">
      {/* Page Header */}
      <PageHeader
        title="Faculty Directory & Academic Pedagogy Ledger"
        subtitle="Complete institutional roster across all 9 departments featuring doctoral research credentials, teaching workloads, gender parity metrics, and student mentorship duties."
        badge={<Badge variant="brand" dot>Institutional Faculty Roster Active</Badge>}
      >
        <Button variant="outline" size="sm" icon={Printer} onClick={handlePrint}>
          Print Directory
        </Button>
        <Button variant="outline" size="sm" icon={Download} onClick={handleExportCSV}>
          Export CSV ({filteredFaculty.length})
        </Button>
      </PageHeader>

      {/* =================================================================== */}
      {/* EXECUTIVE INSTITUTIONAL FACULTY METRIC STRIP (TOTAL, MALE, FEMALE)  */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Faculty Strength */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-brand-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-brand-500" />
              <span>Total Faculty Strength</span>
            </span>
            <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Full-Time Active
            </span>
          </div>

          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-slate-900 dark:text-white">
              {masterDemographics.total}
            </span>
            <span className="text-xs font-semibold text-slate-400">
              Professors & Mentors
            </span>
          </div>

          <div className="mt-3 text-[11px] text-slate-500 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2">
            <span>Teacher-Student Ratio:</span>
            <span className="font-mono font-bold text-brand-600 dark:text-brand-400">
              {masterDemographics.studentFacultyRatio} (UGC Norm Safe)
            </span>
          </div>
        </div>

        {/* Card 2: Gender Parity & Distribution (MALE vs FEMALE COUNTS) */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-brand-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Gender Distribution</span>
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-300">
              Diversity Score: 40%
            </span>
          </div>

          <div className="mt-2.5 flex items-baseline justify-between">
            <div>
              <span className="text-2xl font-black font-mono text-blue-600 dark:text-blue-400">
                {masterDemographics.maleCount}
              </span>
              <span className="text-[10px] text-slate-400 block font-bold">
                Male ({masterDemographics.malePercentage}%)
              </span>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black font-mono text-rose-500 dark:text-rose-400">
                {masterDemographics.femaleCount}
              </span>
              <span className="text-[10px] text-slate-400 block font-bold">
                Female ({masterDemographics.femalePercentage}%)
              </span>
            </div>
          </div>

          {/* Interactive Visual Gender Split Bar */}
          <div className="mt-3 w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
            <div
              className="h-full bg-blue-500 transition-all duration-500"
              style={{ width: `${masterDemographics.malePercentage}%` }}
              title={`Male Faculty: ${masterDemographics.maleCount} (${masterDemographics.malePercentage}%)`}
            />
            <div
              className="h-full bg-rose-500 transition-all duration-500"
              style={{ width: `${masterDemographics.femalePercentage}%` }}
              title={`Female Faculty: ${masterDemographics.femaleCount} (${masterDemographics.femalePercentage}%)`}
            />
          </div>
        </div>

        {/* Card 3: Ph.D. Doctorate Density */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-brand-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-purple-500" />
              <span>Ph.D. Doctorate Density</span>
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-300">
              IIT / IISc / NIT
            </span>
          </div>

          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-purple-600 dark:text-purple-400">
              {masterDemographics.doctoratesCount}
            </span>
            <span className="text-xs font-bold text-slate-400">
              Holders ({masterDemographics.doctoratePercentage}%)
            </span>
          </div>

          <div className="mt-3 text-[11px] text-slate-500 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2">
            <span>Doctoral Research Leads:</span>
            <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
              {masterDemographics.byRank.hods} HODs + {masterDemographics.byRank.professors} Professors
            </span>
          </div>
        </div>

        {/* Card 4: Research, Patents & Pedagogy Quality */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:border-brand-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-emerald-500" />
              <span>Research Output & Quality</span>
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-300 flex items-center gap-1">
              <Star className="w-3 h-3 fill-emerald-500 text-emerald-500" />
              <span>{masterDemographics.avgStudentRating} Rating</span>
            </span>
          </div>

          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-slate-900 dark:text-white">
              {masterDemographics.totalPublications}+
            </span>
            <span className="text-xs font-semibold text-slate-400">
              Scopus / IEEE Papers
            </span>
          </div>

          <div className="mt-3 text-[11px] text-slate-500 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2">
            <span>Patents Commercialized:</span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
              {masterDemographics.totalPatentsGranted} Granted
            </span>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* MULTI-DIMENSIONAL SMART FILTER & SEARCH TOOLBAR                     */}
      {/* =================================================================== */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Instant Search Bar */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by faculty name, Emp ID, specialization, or email..."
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

          {/* Department, Designation & View Mode Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Department Dropdown */}
            <select
              value={selectedDeptFilter}
              onChange={(e) => setSelectedDeptFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="ALL">All Departments ({departmentOptions.length})</option>
              {departmentOptions.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.code} &mdash; {d.name}
                </option>
              ))}
            </select>

            {/* Designation Dropdown */}
            <select
              value={selectedRankFilter}
              onChange={(e) => setSelectedRankFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="ALL">All Academic Ranks</option>
              <option value="HOD">Head of Department (HOD)</option>
              <option value="PROFESSOR">Professors</option>
              <option value="ASSOCIATE_PROFESSOR">Associate Professors</option>
              <option value="ASSISTANT_PROFESSOR">Assistant Professors</option>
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

        {/* Gender Filter Pills & Ph.D. Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-brand-500" />
              Gender Filter:
            </span>

            {/* All Faculty Pill */}
            <button
              onClick={() => setGenderFilter('ALL')}
              className={cn(
                'px-3 py-1.5 rounded-xl font-bold transition-all text-xs',
                genderFilter === 'ALL'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              )}
            >
              All Faculty ({masterDemographics.total})
            </button>

            {/* Male Faculty Pill */}
            <button
              onClick={() => setGenderFilter('Male')}
              className={cn(
                'px-3 py-1.5 rounded-xl font-bold transition-all text-xs flex items-center gap-1.5',
                genderFilter === 'Male'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900 hover:bg-blue-100'
              )}
            >
              <span className="w-2 h-2 rounded-full bg-blue-400" />
              <span>Male Faculty ({masterDemographics.maleCount})</span>
            </button>

            {/* Female Faculty Pill */}
            <button
              onClick={() => setGenderFilter('Female')}
              className={cn(
                'px-3 py-1.5 rounded-xl font-bold transition-all text-xs flex items-center gap-1.5',
                genderFilter === 'Female'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900 hover:bg-rose-100'
              )}
            >
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              <span>Female Faculty ({masterDemographics.femaleCount})</span>
            </button>

            {/* Ph.D. Doctorate Only Toggle */}
            <button
              onClick={() => setPhdOnlyFilter(!phdOnlyFilter)}
              className={cn(
                'px-3 py-1.5 rounded-xl font-bold transition-all text-xs flex items-center gap-1.5 border ml-1',
                phdOnlyFilter
                  ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
              )}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Ph.D. Holders Only ({masterDemographics.doctoratesCount})</span>
            </button>
          </div>

          {hasActiveFilters && (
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

      {/* Roster Live Status & Count Indicator */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          Showing <strong className="text-slate-900 dark:text-white font-mono">{filteredFaculty.length}</strong> of{' '}
          <strong className="text-slate-900 dark:text-white font-mono">{masterDemographics.total}</strong> faculty members
          {genderFilter !== 'ALL' && ` (${genderFilter} filter applied)`}
        </span>
        <span className="text-[11px]">
          Click any faculty card or row to view the <strong>360° Academic & Research Profile</strong>.
        </span>
      </div>

      {/* =================================================================== */}
      {/* VIEW MODE 1: VISUAL FACULTY CARDS GRID                              */}
      {/* =================================================================== */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredFaculty.map((faculty) => {
            const isMale = faculty.gender === 'Male';

            return (
              <div
                key={faculty.id}
                onClick={() => setViewingFaculty(faculty)}
                className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-brand-500/50 dark:hover:border-brand-500/50 transition-all duration-200 shadow-xs hover:shadow-md flex flex-col justify-between relative group cursor-pointer"
              >
                <div>
                  {/* Top Row: Avatar + Identity + Gender Badge */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-brand-700 via-indigo-700 to-purple-700 text-white flex items-center justify-center font-black text-sm shrink-0 shadow-md shadow-brand-500/20 relative group-hover:scale-105 transition-transform">
                        {faculty.name.replace('Dr. ', '').replace('Prof. ', '').split(' ').map((n) => n[0]).slice(0, 2).join('')}
                        {faculty.isDoctorate && (
                          <span
                            title="Doctorate (Ph.D.)"
                            className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-500 text-white border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px]"
                          >
                            <GraduationCap className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-brand-600 dark:text-brand-400 border border-slate-200 dark:border-slate-700">
                            {faculty.empId}
                          </span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                            {faculty.dept}
                          </span>
                        </div>
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mt-1 truncate group-hover:text-brand-600 transition-colors">
                          {faculty.name}
                        </h4>
                        <p className="text-[11px] text-slate-400 truncate">
                          {faculty.designation}
                        </p>
                      </div>
                    </div>

                    <span className={cn(
                      'px-2 py-0.5 rounded-full text-[10px] font-black uppercase font-mono shrink-0 border',
                      isMale
                        ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30'
                        : 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30'
                    )}>
                      {faculty.gender}
                    </span>
                  </div>

                  {/* Academic Credentials Banner */}
                  <div className="mt-3.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Highest Degree</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 block truncate">
                      {faculty.highestDegree}
                    </span>
                    <span className="text-[11px] text-brand-600 dark:text-brand-400 font-semibold block truncate">
                      {faculty.doctorateAlmaMater}
                    </span>
                  </div>

                  {/* Research & Teaching Metric Strip */}
                  <div className="mt-3 grid grid-cols-3 gap-2 p-2 rounded-xl bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-center text-xs">
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Experience</span>
                      <span className="text-sm font-black font-mono text-slate-800 dark:text-slate-200 block mt-0.5">
                        {faculty.experienceYears} Yrs
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Scopus Papers</span>
                      <span className="text-sm font-black font-mono text-brand-600 dark:text-brand-400 block mt-0.5">
                        {faculty.researchStats?.totalPublications}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Student Rating</span>
                      <span className="text-sm font-black font-mono text-amber-600 dark:text-amber-400 block mt-0.5 flex items-center justify-center gap-0.5">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        <span>{faculty.studentRating}</span>
                      </span>
                    </div>
                  </div>

                  {/* Specializations Tags */}
                  {faculty.specializations && faculty.specializations.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {faculty.specializations.slice(0, 2).map((sp, i) => (
                        <span
                          key={i}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 truncate max-w-full"
                        >
                          {sp}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bottom Action Ribbon */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-mono">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate max-w-[130px]">{faculty.officeRoom}</span>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    icon={Eye}
                    onClick={(e) => {
                      e.stopPropagation();
                      setViewingFaculty(faculty);
                    }}
                    className="text-xs"
                  >
                    View Profile
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* =================================================================== */}
      {/* VIEW MODE 2: HIGH-DENSITY SORTABLE DATA TABLE                       */}
      {/* =================================================================== */}
      {viewMode === 'table' && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-x-auto scrollbar-thin">
          <table className="w-full text-left border-collapse min-w-[1020px] text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-[11px] font-bold uppercase font-mono border-b border-slate-200 dark:border-slate-800 select-none">
                <th className="py-4 px-4 w-28 cursor-pointer" onClick={() => handleSort('empId')}>
                  Emp ID {sortField === 'empId' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="py-4 px-5 cursor-pointer" onClick={() => handleSort('name')}>
                  Faculty Member {sortField === 'name' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="py-4 px-4 w-24 text-center cursor-pointer" onClick={() => handleSort('dept')}>
                  Department {sortField === 'dept' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="py-4 px-4 w-40 cursor-pointer" onClick={() => handleSort('designation')}>
                  Designation {sortField === 'designation' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="py-4 px-4 w-24 text-center cursor-pointer" onClick={() => handleSort('gender')}>
                  Gender {sortField === 'gender' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="py-4 px-5">Highest Credential</th>
                <th className="py-4 px-4 w-24 text-center cursor-pointer" onClick={() => handleSort('experienceYears')}>
                  Exp (Yrs) {sortField === 'experienceYears' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="py-4 px-4 w-24 text-center cursor-pointer" onClick={() => handleSort('publications')}>
                  Papers {sortField === 'publications' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="py-4 px-4 w-24 text-center cursor-pointer" onClick={() => handleSort('studentRating')}>
                  Rating {sortField === 'studentRating' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="py-4 px-4 text-center w-28">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredFaculty.map((faculty) => {
                const isMale = faculty.gender === 'Male';

                return (
                  <tr
                    key={faculty.id}
                    onClick={() => setViewingFaculty(faculty)}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group"
                  >
                    {/* Emp ID */}
                    <td className="py-4 px-4 font-mono font-bold text-xs text-brand-600 dark:text-brand-400">
                      {faculty.empId}
                    </td>

                    {/* Faculty Member Name & Email */}
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-700 to-indigo-700 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                          {faculty.name.replace('Dr. ', '').replace('Prof. ', '').split(' ').map((n) => n[0]).slice(0, 2).join('')}
                        </div>
                        <div className="min-w-0">
                          <span className="font-extrabold text-slate-900 dark:text-white block truncate group-hover:text-brand-600 transition-colors">
                            {faculty.name}
                          </span>
                          <span className="text-[11px] text-slate-400 font-mono truncate block">
                            {faculty.email}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Department */}
                    <td className="py-4 px-4 text-center font-bold text-slate-800 dark:text-slate-200">
                      {faculty.dept}
                    </td>

                    {/* Designation */}
                    <td className="py-4 px-4 font-medium text-slate-700 dark:text-slate-300">
                      {faculty.designation}
                    </td>

                    {/* Gender */}
                    <td className="py-4 px-4 text-center">
                      <span className={cn(
                        'px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase font-mono border',
                        isMale
                          ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30'
                          : 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30'
                      )}>
                        {faculty.gender}
                      </span>
                    </td>

                    {/* Highest Credential */}
                    <td className="py-4 px-5">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 block truncate max-w-xs">
                        {faculty.highestDegree}
                      </span>
                      <span className="text-[11px] text-slate-400 block truncate max-w-xs">
                        {faculty.doctorateAlmaMater}
                      </span>
                    </td>

                    {/* Experience */}
                    <td className="py-4 px-4 text-center font-mono font-bold text-slate-800 dark:text-slate-200">
                      {faculty.experienceYears} Yrs
                    </td>

                    {/* Publications */}
                    <td className="py-4 px-4 text-center font-mono font-bold text-brand-600 dark:text-brand-400">
                      {faculty.researchStats?.totalPublications}
                    </td>

                    {/* Rating */}
                    <td className="py-4 px-4 text-center font-mono font-bold text-amber-600 dark:text-amber-400">
                      {faculty.studentRating}
                    </td>

                    {/* Action */}
                    <td className="py-4 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="outline"
                        size="sm"
                        icon={Eye}
                        onClick={() => setViewingFaculty(faculty)}
                      >
                        Profile
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* =================================================================== */}
      {/* 360° FACULTY PROFILE MODAL / DRAWER                                 */}
      {/* =================================================================== */}
      {viewingFaculty && (
        <FacultyProfileModal
          faculty={viewingFaculty}
          isOpen={!!viewingFaculty}
          onClose={() => setViewingFaculty(null)}
        />
      )}
    </div>
  );
}

export default FacultyPage;
