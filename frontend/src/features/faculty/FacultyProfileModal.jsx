/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * 360° Comprehensive Faculty Profile Drawer & Academic Dossier
 *
 * Displays full academic credentials, doctoral thesis research, active teaching coursework,
 * student feedback metrics, Scopus/IEEE publications, patents, sponsored grants, and student mentorship duties.
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Award,
  BookOpen,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Briefcase,
  FileText,
  Star,
  Users,
  Building2,
  ExternalLink,
  Printer,
  ShieldCheck,
  Zap,
  BookmarkCheck,
  Send,
  UserCheck
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

export function FacultyProfileModal({ faculty, isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('dossier'); // 'dossier' | 'teaching' | 'research' | 'mentorship'

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !faculty) return null;

  // Print Dossier
  const handlePrint = () => {
    window.print();
  };

  const isMale = faculty.gender === 'Male';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-fade-in">
      <div
        className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh] animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Decorative Banner */}
        <div className="h-28 bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 relative shrink-0">
          <div className="absolute inset-0 bg-white/5 opacity-40 mix-blend-overlay" />
          
          {/* Institutional Brand Pill */}
          <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 text-white z-10 shadow-xs">
            <div className="w-5 h-5 rounded bg-white p-0.5 border border-white/40 shrink-0 flex items-center justify-center overflow-hidden">
              <img src="/psg-ptc-logo.png" alt="PSG PTC" className="w-full h-full object-contain" />
            </div>
            <span className="text-xs font-bold tracking-tight">PSG Polytechnic College</span>
            <span className="text-[10px] opacity-80">&bull; Estd. 1939</span>
          </div>

          {/* Close & Print Buttons */}
          <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
            <button
              onClick={handlePrint}
              title="Print Faculty Dossier"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all border border-white/20 shadow-xs"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              title="Close Profile"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all border border-white/20 shadow-xs"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Faculty Header Identity Card */}
        <div className="px-6 sm:px-8 pb-5 pt-0 -mt-12 relative border-b border-slate-100 dark:border-slate-800/80 shrink-0">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              {/* Avatar */}
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-brand-700 via-indigo-700 to-purple-700 text-white border-4 border-white dark:border-slate-900 shadow-xl flex items-center justify-center font-black text-2xl shrink-0 relative">
                {faculty.name.replace('Dr. ', '').replace('Prof. ', '').split(' ').map((n) => n[0]).slice(0, 2).join('')}
                {faculty.isDoctorate && (
                  <span
                    title="Verified Doctorate (Ph.D.)"
                    className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-amber-500 text-white border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-xs"
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>

              {/* Name & Title */}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20">
                    {faculty.empId}
                  </span>
                  <span className={cn(
                    'text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider font-mono border',
                    isMale
                      ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30'
                      : 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30'
                  )}>
                    {faculty.gender}
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {faculty.dept} Dept
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1.5 truncate">
                  {faculty.name}
                </h3>
                <p className="text-xs font-bold text-brand-600 dark:text-brand-400">
                  {faculty.designation} &bull; {faculty.deptName}
                </p>
              </div>
            </div>

            {/* Current Status Pill */}
            <div className="shrink-0 sm:text-right">
              <span className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase font-mono tracking-wider',
                faculty.currentStatus === 'AVAILABLE'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                  : faculty.currentStatus === 'IN_LECTURE'
                  ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30'
                  : faculty.currentStatus === 'IN_LAB'
                  ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              )}>
                <span className={cn(
                  'w-2 h-2 rounded-full',
                  faculty.currentStatus === 'AVAILABLE' ? 'bg-emerald-500 animate-pulse' : 'bg-current'
                )} />
                <span>{faculty.currentStatus?.replace('_', ' ')}</span>
              </span>
              <p className="text-[11px] text-slate-400 mt-1 italic">
                {faculty.statusMessage}
              </p>
            </div>
          </div>

          {/* Quick Contact & Room Strip */}
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-slate-600 dark:text-slate-300 font-medium">
            <span className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <a href={`mailto:${faculty.email}`} className="hover:text-brand-600 underline font-mono">
                {faculty.email}
              </a>
            </span>
            <span className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-mono">{faculty.phone}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{faculty.officeRoom}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-slate-400" />
              <span>{faculty.experienceYears} Years Academic Experience</span>
            </span>
          </div>
        </div>

        {/* Tab Navigation Ribbon */}
        <div className="px-6 sm:px-8 bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-2 overflow-x-auto scrollbar-thin shrink-0 py-2">
          {[
            { id: 'dossier', label: 'Academic Dossier & Pedagogy', icon: GraduationCap },
            { id: 'teaching', label: 'Teaching & Active Coursework', icon: BookOpen },
            { id: 'research', label: 'Research, Publications & Patents', icon: Award },
            { id: 'mentorship', label: 'Mentorship & Timetable Schedule', icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0',
                  isSelected
                    ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-2xs border border-slate-200/80 dark:border-slate-600'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1 scrollbar-thin">
          {/* =============================================================== */}
          {/* TAB 1: ACADEMIC DOSSIER & PEDAGOGY                              */}
          {/* =============================================================== */}
          {activeTab === 'dossier' && (
            <div className="space-y-6 animate-fade-in">
              {/* Biography Statement */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 space-y-2">
                <span className="text-[11px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Academic Biography</span>
                </span>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {faculty.bio}
                </p>
              </div>

              {/* Highest Degree & Doctoral Thesis Box */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-brand-500" />
                  <span>Highest Academic Credentials & Thesis</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Degree Conferred</span>
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white block">
                      {faculty.highestDegree}
                    </span>
                    <span className="text-xs text-brand-600 dark:text-brand-400 font-semibold block">
                      {faculty.doctorateAlmaMater}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Experience & Service</span>
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white block">
                      {faculty.experienceYears} Years
                    </span>
                    <span className="text-xs text-slate-400 block font-mono">
                      Serving since {new Date(faculty.joiningDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })}
                    </span>
                  </div>
                </div>

                {faculty.thesisTitle && (
                  <div className="p-3.5 rounded-xl bg-purple-500/5 border border-purple-500/20 text-xs space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 block">
                      Doctoral Research Thesis
                    </span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 italic">
                      &ldquo;{faculty.thesisTitle}&rdquo;
                    </p>
                  </div>
                )}
              </div>

              {/* Research Clusters & Specialization Tags */}
              <div className="space-y-2.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400 block">
                  Subject Specializations & Research Clusters
                </span>
                <div className="flex flex-wrap gap-2">
                  {faculty.specializations?.map((spec, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-xl text-xs font-bold bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/60 shadow-2xs"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              {/* Institutional Roles & Committee Responsibilities */}
              {faculty.institutionalRoles && faculty.institutionalRoles.length > 0 && (
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span>Institutional Positions & Committee Appointments</span>
                  </h4>
                  <ul className="space-y-2 text-xs">
                    {faculty.institutionalRoles.map((role, i) => (
                      <li key={i} className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{role}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 2: TEACHING & ACTIVE COURSEWORK                             */}
          {/* =============================================================== */}
          {activeTab === 'teaching' && (
            <div className="space-y-6 animate-fade-in">
              {/* Teaching Pedagogy Vital Signs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Workload */}
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Weekly Teaching Workload
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl font-black font-mono text-brand-600 dark:text-brand-400">
                      {faculty.weeklyWorkloadHours}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">Hours / Week</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-1">AICTE Standard Norm Compliant</span>
                </div>

                {/* Student Feedback Rating */}
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span>Student Feedback Rating</span>
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl font-black font-mono text-amber-600 dark:text-amber-400">
                      {faculty.studentRating}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">/ 5.0 Rating</span>
                  </div>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block mt-1">
                    Top 5% Faculty Tier
                  </span>
                </div>

                {/* Term Pass Rate */}
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Subject Pass Rate Record
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400">
                      {faculty.passPercentage}%
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">Term Clearance</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-1">Statutory University Exams</span>
                </div>
              </div>

              {/* Active Courses Taught Ledger */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-brand-500" />
                      <span>Current Academic Semester Teaching Allocations</span>
                    </h4>
                    <p className="text-xs text-slate-400">
                      Theory modules and laboratory practicums currently in session
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {faculty.activeSubjects?.map((subj, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20">
                            {subj.code}
                          </span>
                          <span className={cn(
                            'text-[10px] font-bold uppercase px-2 py-0.5 rounded-full font-mono',
                            subj.type === 'Laboratory'
                              ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300'
                              : 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                          )}>
                            {subj.type}
                          </span>
                        </div>
                        <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                          {subj.name}
                        </h5>
                        <p className="text-xs text-slate-400">
                          {subj.sem} &bull; Section {subj.section} &bull; {subj.credits} Credits &bull; Room: {subj.room}
                        </p>
                      </div>

                      <div className="sm:text-right shrink-0">
                        <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 block">
                          {subj.studentsEnrolled} Scholars Enrolled
                        </span>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                          Attendance Sync Active
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 3: RESEARCH, PUBLICATIONS & PATENTS                         */}
          {/* =============================================================== */}
          {activeTab === 'research' && (
            <div className="space-y-6 animate-fade-in">
              {/* Research Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Publications</span>
                  <span className="text-2xl font-black font-mono text-brand-600 dark:text-brand-400 block mt-0.5">
                    {faculty.researchStats?.totalPublications}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {faculty.researchStats?.scopusIndexed} Scopus Indexed
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Patents Granted</span>
                  <span className="text-2xl font-black font-mono text-amber-600 dark:text-amber-400 block mt-0.5">
                    {faculty.researchStats?.patentsGranted}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {faculty.researchStats?.patentsFiled} Filed & Published
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Research Citations</span>
                  <span className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400 block mt-0.5">
                    {faculty.researchStats?.citations}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">
                    h-index: {faculty.researchStats?.hIndex} &bull; i10: {faculty.researchStats?.i10Index}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Funded R&D Grants</span>
                  <span className="text-2xl font-black font-mono text-purple-600 dark:text-purple-400 block mt-0.5">
                    {faculty.researchStats?.fundedGrantsAmount}
                  </span>
                  <span className="text-[10px] text-purple-600 dark:text-purple-400 block mt-0.5 font-bold">
                    Govt & Industry Sponsored
                  </span>
                </div>
              </div>

              {/* Funding Agencies */}
              {faculty.researchStats?.fundingAgencies && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1">
                    Grant Agencies:
                  </span>
                  {faculty.researchStats.fundingAgencies.map((agency, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-600"
                    >
                      {agency}
                    </span>
                  ))}
                </div>
              )}

              {/* Featured Publications List */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-brand-500" />
                  <span>Featured Peer-Reviewed Publications & Journals</span>
                </h4>

                <div className="space-y-3">
                  {faculty.featuredPublications?.map((pub, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 space-y-1.5"
                    >
                      <h5 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        {pub.title}
                      </h5>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-brand-600 dark:text-brand-400">{pub.journal}</span>
                        <span>&bull;</span>
                        <span className="font-mono">{pub.year}</span>
                        <span>&bull;</span>
                        <span className="font-mono text-[11px] text-slate-400">DOI: {pub.doi}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 4: MENTORSHIP & TIMETABLE SCHEDULE                          */}
          {/* =============================================================== */}
          {activeTab === 'mentorship' && (
            <div className="space-y-6 animate-fade-in">
              {/* Mentorship Allocation Box */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-brand-500/10 via-white dark:via-slate-900 to-indigo-500/5 border border-brand-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                    <span>Student Mentorship & Class Advisory</span>
                  </h4>
                  <span className="px-2.5 py-1 rounded-full text-xs font-mono font-black bg-brand-600 text-white">
                    {faculty.menteeCount} Mentees Allocated
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Serving as official <strong>Class Advisor for {faculty.classAdvisorFor}</strong>. Mentorship encompasses academic performance tracking, statutory attendance counseling, career advising, and project supervision.
                </p>
              </div>

              {/* Consultation Timetable & Cabin Hours */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-500" />
                    <span>Weekly Office Hours & Consultation Schedule</span>
                  </h4>
                  <span className="text-xs font-mono font-bold text-slate-500">
                    {faculty.officeRoom}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Consultation Window</span>
                    <span className="text-sm font-black text-slate-900 dark:text-white block mt-0.5">
                      {faculty.officeHours}
                    </span>
                  </div>
                  <Button
                    variant="brand"
                    size="sm"
                    icon={Send}
                    onClick={() => window.open(`mailto:${faculty.email}?subject=Consultation%20Appointment%20Request`)}
                  >
                    Email Faculty
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 sm:px-8 py-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between shrink-0">
          <span className="text-xs text-slate-400 font-mono">
            Institution ID: {faculty.empId} &bull; {faculty.dept} Department
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="brand"
              size="sm"
              icon={Printer}
              onClick={handlePrint}
            >
              Print Academic Dossier
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
