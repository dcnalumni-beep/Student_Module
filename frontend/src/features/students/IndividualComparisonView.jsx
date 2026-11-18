/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Individual Scholar Head-to-Head Comparative Analytics View
 *
 * Features interactive 6-axis Recharts Radar Chart, delta metric cards,
 * side-by-side competency comparisons, and automated comparative summaries.
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
  Legend
} from 'recharts';
import {
  Users,
  GraduationCap,
  Award,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeftRight,
  Sparkles,
  TrendingUp,
  FileText,
  Clock,
  Layers,
  Activity,
  Zap,
  Target,
  Filter,
  Search,
  X,
  RotateCcw,
  SlidersHorizontal,
  Check
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

export function IndividualComparisonView({ students, preselectedIds = [] }) {
  // Initialize with preselected students or defaults
  const [studentAId, setStudentAId] = useState(preselectedIds[0] || students[0]?.id || 'STU-CSE-01');
  const [studentBId, setStudentBId] = useState(preselectedIds[1] || students[1]?.id || 'STU-CSE-02');

  // Filter States for Scholar A
  const [searchA, setSearchA] = useState('');
  const [deptA, setDeptA] = useState('ALL');
  const [categoryA, setCategoryA] = useState('ALL');
  const [standingA, setStandingA] = useState('ALL');

  // Filter States for Scholar B
  const [searchB, setSearchB] = useState('');
  const [deptB, setDeptB] = useState('ALL');
  const [categoryB, setCategoryB] = useState('ALL');
  const [standingB, setStandingB] = useState('ALL');

  // Benchmark Overlay toggle in Radar Chart
  const [showBenchmark, setShowBenchmark] = useState(true);

  // Swap Scholar A and Scholar B
  const handleSwapScholars = () => {
    const tempId = studentAId;
    setStudentAId(studentBId);
    setStudentBId(tempId);

    const tempSearch = searchA;
    const tempDept = deptA;
    const tempCategory = categoryA;
    const tempStanding = standingA;

    setSearchA(searchB);
    setDeptA(deptB);
    setCategoryA(categoryB);
    setStandingA(standingB);

    setSearchB(tempSearch);
    setDeptB(tempDept);
    setCategoryB(tempCategory);
    setStandingB(tempStanding);
  };

  // Extract all available unique departments
  const availableDepts = useMemo(() => {
    const set = new Set();
    students.forEach((s) => {
      if (s.dept) set.add(s.dept);
    });
    return Array.from(set);
  }, [students]);

  // Filtering Helper
  const filterList = (list, { search, dept, category, standing }) => {
    return list.filter((s) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = s.name?.toLowerCase().includes(q);
        const matchUsn = s.usn?.toLowerCase().includes(q);
        if (!matchName && !matchUsn) return false;
      }
      if (dept !== 'ALL' && s.dept !== dept) return false;
      if (category === 'REGULAR' && s.category !== 'REGULAR') return false;
      if (category === 'LATERAL_ENTRY' && s.category !== 'LATERAL_ENTRY') return false;
      if (standing === 'DISTINCTION' && s.cgpa < 8.5) return false;
      if (standing === 'FIRST_CLASS' && (s.cgpa < 7.0 || s.cgpa >= 8.5)) return false;
      if (standing === 'AT_RISK' && s.arrears === 0 && s.attendance >= 75) return false;
      return true;
    });
  };

  const filteredStudentsA = useMemo(
    () => filterList(students, { search: searchA, dept: deptA, category: categoryA, standing: standingA }),
    [students, searchA, deptA, categoryA, standingA]
  );

  const filteredStudentsB = useMemo(
    () => filterList(students, { search: searchB, dept: deptB, category: categoryB, standing: standingB }),
    [students, searchB, deptB, categoryB, standingB]
  );

  // Auto-switch to first matching scholar if current selection is filtered out
  useEffect(() => {
    if (filteredStudentsA.length > 0 && !filteredStudentsA.some((s) => s.id === studentAId)) {
      setStudentAId(filteredStudentsA[0].id);
    }
  }, [filteredStudentsA, studentAId]);

  useEffect(() => {
    if (filteredStudentsB.length > 0 && !filteredStudentsB.some((s) => s.id === studentBId)) {
      setStudentBId(filteredStudentsB[0].id);
    }
  }, [filteredStudentsB, studentBId]);

  const studentA = useMemo(() => students.find((s) => s.id === studentAId) || students[0], [students, studentAId]);
  const studentB = useMemo(() => students.find((s) => s.id === studentBId) || students[1], [students, studentBId]);

  // Reset all filters
  const handleResetFilters = () => {
    setSearchA('');
    setDeptA('ALL');
    setCategoryA('ALL');
    setStandingA('ALL');
    setSearchB('');
    setDeptB('ALL');
    setCategoryB('ALL');
    setStandingB('ALL');
  };

  const hasActiveFilters = Boolean(
    searchA || deptA !== 'ALL' || categoryA !== 'ALL' || standingA !== 'ALL' ||
    searchB || deptB !== 'ALL' || categoryB !== 'ALL' || standingB !== 'ALL'
  );

  // Combined Radar Data for Recharts
  const radarChartData = useMemo(() => {
    if (!studentA || !studentB) return [];
    return studentA.radarData.map((item, idx) => {
      const bScore = studentB.radarData[idx]?.score || 0;
      return {
        subject: item.subject,
        [studentA.name]: item.score,
        [studentB.name]: bScore,
        benchmark: item.benchmark,
      };
    });
  }, [studentA, studentB]);

  // Quick Preset Handlers
  const handlePreset = (idA, idB) => {
    handleResetFilters();
    setStudentAId(idA);
    setStudentBId(idB);
  };

  // Cohort Filter Presets
  const handleCohortFilterPreset = (type) => {
    if (type === 'REGULAR_VS_LATERAL') {
      setCategoryA('REGULAR');
      setCategoryB('LATERAL_ENTRY');
    } else if (type === 'SAME_DEPT_CSE') {
      setDeptA('CSE');
      setDeptB('CSE');
    } else if (type === 'SAME_DEPT_AIDS') {
      setDeptA('AI&DS');
      setDeptB('AI&DS');
    } else if (type === 'DISTINCTION') {
      setStandingA('DISTINCTION');
      setStandingB('DISTINCTION');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Selector Ribbon & Filters */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              Head-to-Head Scholar Comparative Engine
            </h3>
            <p className="text-xs text-slate-400">
              Select any two students to compare academic velocity, competency radar, and attendance metrics.
            </p>
          </div>

          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Quick Benchmark:
            </span>
            <button
              onClick={() => handlePreset('STU-CSE-01', 'STU-CSE-02')}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-brand-500 hover:text-white transition-all"
            >
              Aditya (Regular) vs Sneha (Lateral)
            </button>
            <button
              onClick={() => handlePreset('STU-CSE-01', 'STU-AI-01')}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-brand-500 hover:text-white transition-all"
            >
              CSE Lead vs AI&DS Gold Medalist
            </button>
            <button
              onClick={() => handlePreset('STU-ECE-01', 'STU-ECE-02')}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-brand-500 hover:text-white transition-all"
            >
              ECE Regular vs ECE Lateral Watchlist
            </button>
          </div>
        </div>

          {/* Global Filter Presets Bar */}
          <div className="pt-3 pb-1 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 mr-1">
                <Filter className="w-3.5 h-3.5 text-brand-500" />
                Filter Presets:
              </span>
              <button
                onClick={() => handleCohortFilterPreset('REGULAR_VS_LATERAL')}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-bold transition-all border',
                  categoryA === 'REGULAR' && categoryB === 'LATERAL_ENTRY'
                    ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 border-brand-300 dark:border-brand-700 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-700 hover:bg-slate-100'
                )}
              >
                Regular vs. Lateral Entry
              </button>
              <button
                onClick={() => handleCohortFilterPreset('SAME_DEPT_CSE')}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-bold transition-all border',
                  deptA === 'CSE' && deptB === 'CSE'
                    ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 border-brand-300 dark:border-brand-700 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-700 hover:bg-slate-100'
                )}
              >
                Same Dept: CSE
              </button>
              <button
                onClick={() => handleCohortFilterPreset('SAME_DEPT_AIDS')}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-bold transition-all border',
                  deptA === 'AI&DS' && deptB === 'AI&DS'
                    ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 border-brand-300 dark:border-brand-700 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-700 hover:bg-slate-100'
                )}
              >
                Same Dept: AI&DS
              </button>
              <button
                onClick={() => handleCohortFilterPreset('DISTINCTION')}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-bold transition-all border',
                  standingA === 'DISTINCTION' && standingB === 'DISTINCTION'
                    ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 border-brand-300 dark:border-brand-700 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-700 hover:bg-slate-100'
                )}
              >
                Distinction Scholars (≥8.5 CGPA)
              </button>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                onClick={handleSwapScholars}
                title="Swap Scholar A and Scholar B"
                className="px-2.5 py-1 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-brand-600 hover:text-white transition-all flex items-center gap-1.5 border border-slate-200 dark:border-slate-700"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Swap A & B</span>
              </button>

              {hasActiveFilters && (
                <button
                  onClick={handleResetFilters}
                  className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:text-rose-700 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 transition-all"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Filters
                </button>
              )}
            </div>
          </div>

        {/* Filter-Enabled Student Pickers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          {/* Picker A (Blue Series) */}
          <div className="p-4 rounded-2xl bg-blue-50/40 dark:bg-blue-950/20 border border-blue-200/70 dark:border-blue-900/50 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-xs shadow-blue-500/50" />
                <span>Select Scholar A (Blue Series)</span>
              </label>
              <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/50 px-2 py-0.5 rounded-md">
                {filteredStudentsA.length} Available
              </span>
            </div>

            {/* Scholar A Filter Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {/* Search A */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search name / USN..."
                  value={searchA}
                  onChange={(e) => setSearchA(e.target.value)}
                  className="w-full pl-8 pr-6 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                {searchA && (
                  <button
                    onClick={() => setSearchA('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Department Filter A */}
              <select
                value={deptA}
                onChange={(e) => setDeptA(e.target.value)}
                className="px-2 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="ALL">All Depts</option>
                {availableDepts.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>

              {/* Admission Category Filter A */}
              <select
                value={categoryA}
                onChange={(e) => setCategoryA(e.target.value)}
                className="px-2 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="ALL">All Cohorts</option>
                <option value="REGULAR">Regular Admitted</option>
                <option value="LATERAL_ENTRY">Lateral Entry</option>
              </select>
            </div>

            {/* Main Scholar A Select */}
            <select
              value={studentAId}
              onChange={(e) => setStudentAId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-800/90 border-2 border-blue-400/60 dark:border-blue-600/60 text-xs font-black text-slate-900 dark:text-white shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {filteredStudentsA.length === 0 ? (
                <option disabled value="">No scholars match these filters</option>
              ) : (
                filteredStudentsA.map((s) => (
                  <option key={s.id} value={s.id}>
                    [{s.usn}] {s.name} &bull; {s.dept} ({s.categoryLabel}) — CGPA: {s.cgpa.toFixed(2)}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Picker B (Emerald Series) */}
          <div className="p-4 rounded-2xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-xs shadow-emerald-500/50" />
                <span>Select Scholar B (Emerald Series)</span>
              </label>
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/50 px-2 py-0.5 rounded-md">
                {filteredStudentsB.length} Available
              </span>
            </div>

            {/* Scholar B Filter Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {/* Search B */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search name / USN..."
                  value={searchB}
                  onChange={(e) => setSearchB(e.target.value)}
                  className="w-full pl-8 pr-6 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                {searchB && (
                  <button
                    onClick={() => setSearchB('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Department Filter B */}
              <select
                value={deptB}
                onChange={(e) => setDeptB(e.target.value)}
                className="px-2 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="ALL">All Depts</option>
                {availableDepts.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>

              {/* Admission Category Filter B */}
              <select
                value={categoryB}
                onChange={(e) => setCategoryB(e.target.value)}
                className="px-2 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="ALL">All Cohorts</option>
                <option value="REGULAR">Regular Admitted</option>
                <option value="LATERAL_ENTRY">Lateral Entry</option>
              </select>
            </div>

            {/* Main Scholar B Select */}
            <select
              value={studentBId}
              onChange={(e) => setStudentBId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-800/90 border-2 border-emerald-400/60 dark:border-emerald-600/60 text-xs font-black text-slate-900 dark:text-white shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {filteredStudentsB.length === 0 ? (
                <option disabled value="">No scholars match these filters</option>
              ) : (
                filteredStudentsB.map((s) => (
                  <option key={s.id} value={s.id}>
                    [{s.usn}] {s.name} &bull; {s.dept} ({s.categoryLabel}) — CGPA: {s.cgpa.toFixed(2)}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>
      </div>

      {/* Side-by-Side Scholar Profile Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Scholar A Profile */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border-2 border-blue-500/30 dark:border-blue-500/40 shadow-sm relative overflow-hidden">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-black text-lg shrink-0 shadow-md shadow-blue-500/20">
                {studentA.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
              </div>
              <div>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  {studentA.usn}
                </span>
                <h4 className="text-lg font-black text-slate-900 dark:text-white mt-1">
                  {studentA.name}
                </h4>
                <p className="text-xs text-slate-400">
                  {studentA.deptName} &bull; {studentA.yearTitle}
                </p>
              </div>
            </div>

            <span className={cn(
              'px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase font-mono',
              studentA.category === 'LATERAL_ENTRY'
                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                : 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30'
            )}>
              {studentA.category === 'LATERAL_ENTRY' ? 'Lateral Entry' : 'Regular'}
            </span>
          </div>

          {/* Quick Metrics */}
          <div className="mt-5 grid grid-cols-3 gap-2 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 text-center">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">CGPA</span>
              <span className="text-lg font-black font-mono text-slate-900 dark:text-white block mt-0.5">
                {studentA.cgpa.toFixed(2)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Attendance</span>
              <span className="text-lg font-black font-mono text-emerald-600 dark:text-emerald-400 block mt-0.5">
                {studentA.attendance}%
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Coursework</span>
              <span className="text-lg font-black font-mono text-brand-600 dark:text-brand-400 block mt-0.5">
                {studentA.courseworkScore}%
              </span>
            </div>
          </div>
        </div>

        {/* Scholar B Profile */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border-2 border-emerald-500/30 dark:border-emerald-500/40 shadow-sm relative overflow-hidden">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center font-black text-lg shrink-0 shadow-md shadow-emerald-500/20">
                {studentB.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
              </div>
              <div>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  {studentB.usn}
                </span>
                <h4 className="text-lg font-black text-slate-900 dark:text-white mt-1">
                  {studentB.name}
                </h4>
                <p className="text-xs text-slate-400">
                  {studentB.deptName} &bull; {studentB.yearTitle}
                </p>
              </div>
            </div>

            <span className={cn(
              'px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase font-mono',
              studentB.category === 'LATERAL_ENTRY'
                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                : 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30'
            )}>
              {studentB.category === 'LATERAL_ENTRY' ? 'Lateral Entry' : 'Regular'}
            </span>
          </div>

          {/* Quick Metrics */}
          <div className="mt-5 grid grid-cols-3 gap-2 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 text-center">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">CGPA</span>
              <span className="text-lg font-black font-mono text-slate-900 dark:text-white block mt-0.5">
                {studentB.cgpa.toFixed(2)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Attendance</span>
              <span className="text-lg font-black font-mono text-emerald-600 dark:text-emerald-400 block mt-0.5">
                {studentB.attendance}%
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Coursework</span>
              <span className="text-lg font-black font-mono text-brand-600 dark:text-brand-400 block mt-0.5">
                {studentB.courseworkScore}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Delta KPI Comparison Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* CGPA Delta */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            CGPA Difference
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {Math.abs(studentA.cgpa - studentB.cgpa).toFixed(2)}
            </span>
            <span className={cn(
              'text-xs font-bold px-1.5 py-0.5 rounded',
              studentA.cgpa >= studentB.cgpa ? 'bg-blue-500/10 text-blue-600' : 'bg-emerald-500/10 text-emerald-600'
            )}>
              {studentA.cgpa >= studentB.cgpa ? `${studentA.name.split(' ')[0]} +` : `${studentB.name.split(' ')[0]} +`}
            </span>
          </div>
        </div>

        {/* Attendance Delta */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Attendance Rate Delta
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {Math.abs(studentA.attendance - studentB.attendance).toFixed(1)}%
            </span>
            <span className={cn(
              'text-xs font-bold px-1.5 py-0.5 rounded',
              studentA.attendance >= studentB.attendance ? 'bg-blue-500/10 text-blue-600' : 'bg-emerald-500/10 text-emerald-600'
            )}>
              {studentA.attendance >= studentB.attendance ? `${studentA.name.split(' ')[0]} +` : `${studentB.name.split(' ')[0]} +`}
            </span>
          </div>
        </div>

        {/* Practical Lab Delta */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Practical Lab Mastery
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {Math.abs(studentA.practicalScore - studentB.practicalScore).toFixed(1)}%
            </span>
            <span className={cn(
              'text-xs font-bold px-1.5 py-0.5 rounded',
              studentA.practicalScore >= studentB.practicalScore ? 'bg-blue-500/10 text-blue-600' : 'bg-emerald-500/10 text-emerald-600'
            )}>
              {studentA.practicalScore >= studentB.practicalScore ? `${studentA.name.split(' ')[0]} +` : `${studentB.name.split(' ')[0]} +`}
            </span>
          </div>
        </div>

        {/* Theory Score Delta */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Theory & CAT Exams
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {Math.abs(studentA.theoryScore - studentB.theoryScore).toFixed(1)}%
            </span>
            <span className={cn(
              'text-xs font-bold px-1.5 py-0.5 rounded',
              studentA.theoryScore >= studentB.theoryScore ? 'bg-blue-500/10 text-blue-600' : 'bg-emerald-500/10 text-emerald-600'
            )}>
              {studentA.theoryScore >= studentB.theoryScore ? `${studentA.name.split(' ')[0]} +` : `${studentB.name.split(' ')[0]} +`}
            </span>
          </div>
        </div>
      </div>

      {/* 6-Axis Recharts Radar Competency Visual Chart */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              6-Axis Competency Radar Diagram
            </h4>
            <p className="text-xs text-slate-400">
              Multi-dimensional evaluation covering Theory, Practical Labs, Coursework, Attendance, CATs, and Projects.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs shrink-0">
            <button
              onClick={() => setShowBenchmark(!showBenchmark)}
              className={cn(
                'px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border flex items-center gap-1.5',
                showBenchmark
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
                  : 'bg-transparent text-slate-400 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
              )}
            >
              <Target className="w-3.5 h-3.5" />
              <span>{showBenchmark ? 'Hide Benchmark Polygon' : 'Show Benchmark Polygon'}</span>
            </button>
            <span className="flex items-center gap-1.5 font-bold text-blue-600 dark:text-blue-400">
              <span className="w-3 h-3 rounded-full bg-blue-500" />
              <span>{studentA.name}</span>
            </span>
            <span className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span>{studentB.name}</span>
            </span>
          </div>
        </div>

        {/* Radar Graphic Container */}
        <div className="w-full h-80 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarChartData} outerRadius="75%">
              <PolarGrid stroke="#cbd5e1" strokeDasharray="3 3" opacity={0.6} />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '1rem',
                  color: '#fff',
                  fontSize: '12px'
                }}
              />
              <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
              {showBenchmark && (
                <Radar
                  name="Institutional Benchmark"
                  dataKey="benchmark"
                  stroke="#94a3b8"
                  fill="#94a3b8"
                  fillOpacity={0.15}
                  strokeDasharray="4 4"
                />
              )}
              <Radar
                name={studentA.name}
                dataKey={studentA.name}
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.4}
              />
              <Radar
                name={studentB.name}
                dataKey={studentB.name}
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.35}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Side-by-Side Curricular Strengths & Identified Focus Areas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Scholar A Strengths */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-blue-500" />
              <span>{studentA.name}&apos;s Core Competency Matrix</span>
            </h5>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 border border-blue-500/20">
              {studentA.categoryLabel}
            </span>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Demonstrated Strengths:</span>
            <div className="flex flex-wrap gap-1.5">
              {studentA.strengths?.map((st, i) => (
                <span key={i} className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 flex items-center gap-1">
                  <Check className="w-3 h-3 text-blue-500" />
                  {st}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Identified Growth Areas:</span>
            <div className="flex flex-wrap gap-1.5">
              {studentA.areasToImprove?.map((area, i) => (
                <span key={i} className="px-2.5 py-1 rounded-xl text-xs font-medium bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {area}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Scholar B Strengths */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-500" />
              <span>{studentB.name}&apos;s Core Competency Matrix</span>
            </h5>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
              {studentB.categoryLabel}
            </span>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Demonstrated Strengths:</span>
            <div className="flex flex-wrap gap-1.5">
              {studentB.strengths?.map((st, i) => (
                <span key={i} className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 flex items-center gap-1">
                  <Check className="w-3 h-3 text-emerald-500" />
                  {st}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Identified Growth Areas:</span>
            <div className="flex flex-wrap gap-1.5">
              {studentB.areasToImprove?.map((area, i) => (
                <span key={i} className="px-2.5 py-1 rounded-xl text-xs font-medium bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {area}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Automated Analytical Takeaways */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-brand-950 via-slate-900 to-indigo-950 text-white border border-brand-500/30 space-y-3">
        <div className="flex items-center gap-2 text-brand-300 font-bold text-xs uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-brand-400" />
          <span>Automated Comparative Analytical Intelligence</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
          {studentA.name} ({studentA.categoryLabel}) and {studentB.name} ({studentB.categoryLabel}) demonstrate complimentary strengths.
          {studentA.theoryScore > studentB.theoryScore
            ? ` ${studentA.name} leads in abstract theoretical analysis (+${(studentA.theoryScore - studentB.theoryScore).toFixed(1)}%).`
            : ` ${studentB.name} demonstrates superior theoretical examination velocity (+${(studentB.theoryScore - studentA.theoryScore).toFixed(1)}%).`}
          {studentB.practicalScore > studentA.practicalScore
            ? ` Meanwhile, ${studentB.name} outperforms in hands-on lab experiments and mini-project synthesis (+${(studentB.practicalScore - studentA.practicalScore).toFixed(1)}%), highlighting polytechnic diploma mastery.`
            : ` Meanwhile, ${studentA.name} demonstrates greater experimental lab precision (+${(studentA.practicalScore - studentB.practicalScore).toFixed(1)}%).`}
        </p>
      </div>
    </div>
  );
}
