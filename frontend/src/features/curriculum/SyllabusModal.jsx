/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Spectacular Subject Syllabus & Reference Guide Modal
 *
 * Detailed syllabus display with unit breakdown, textbooks,
 * reference guides, laboratory experiments, and print/export utility.
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  BookOpen,
  Bookmark,
  FileText,
  ExternalLink,
  Printer,
  Copy,
  Check,
  Award,
  Clock,
  Layers,
  GraduationCap,
  Sparkles,
  ChevronRight,
  UserCheck,
  CheckCircle2,
  FolderOpen
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

export function SyllabusModal({ subject, departmentName, onClose }) {
  const [activeTab, setActiveTab] = useState('syllabus');
  const [copied, setCopied] = useState(false);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!subject) return null;

  const handleCopyOutline = () => {
    const outline = `
${subject.code} - ${subject.name}
Department: ${departmentName}
Semester: ${subject.semester} | Credits: ${subject.credits} | L-T-P: ${subject.ltp}
Faculty In-Charge: ${subject.faculty} (${subject.facultyDesignation})

UNITS:
${subject.units?.map((u) => `Unit ${u.unitNumber}: ${u.title} (${u.hours}h)`).join('\n') || 'Lab Course Modules'}

TEXTBOOKS:
${subject.textbooks?.map((b) => `• ${b.title} by ${b.author} (${b.publisher}, ${b.year})`).join('\n') || 'Refer Lab Manual'}
    `.trim();

    navigator.clipboard.writeText(outline);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-slate-950/70 backdrop-blur-md animate-fade-in">
      <div
        className="relative w-full max-w-5xl my-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header Banner */}
        <div className="p-6 pb-5 bg-gradient-to-r from-brand-600 via-indigo-600 to-brand-700 text-white shrink-0 relative overflow-hidden">
          {/* Subtle background decoration */}
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-start justify-between gap-4 relative z-10">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-lg text-xs font-mono font-bold bg-white/20 text-white border border-white/25 shadow-sm">
                  {subject.code}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/15 text-white">
                  Semester {subject.semester}
                </span>
                <span className={cn(
                  'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wide',
                  subject.type === 'PRACTICAL'
                    ? 'bg-emerald-400/25 text-emerald-200 border border-emerald-300/30'
                    : subject.type === 'ELECTIVE'
                    ? 'bg-purple-400/25 text-purple-200 border border-purple-300/30'
                    : 'bg-blue-400/25 text-blue-100 border border-blue-300/30'
                )}>
                  {subject.type}
                </span>
                <span className="text-xs text-white/80 font-medium">
                  {departmentName}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug">
                {subject.name}
              </h2>

              <p className="text-xs text-white/80 flex flex-wrap items-center gap-y-1 gap-x-4 pt-1 font-medium">
                <span className="flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-brand-200" />
                  Allocated: <strong className="text-white font-bold">{subject.faculty}</strong> ({subject.facultyDesignation})
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-brand-200" />
                  {subject.contactHours || 45} Contact Hours
                </span>
                <span className="flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-brand-200" />
                  Internal: {subject.internalMarks || 40}m | External: {subject.externalMarks || 60}m
                </span>
              </p>
            </div>

            {/* Close Button & Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handlePrint}
                className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors"
                title="Print / Save as PDF"
              >
                <Printer className="w-4 h-4" />
              </button>
              <button
                onClick={handleCopyOutline}
                className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors flex items-center gap-1.5 text-xs font-semibold"
                title="Copy Course Outline"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick HUD Ribbon in Header */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-3.5 border-t border-white/15">
            <div className="p-2 rounded-xl bg-black/15 backdrop-blur-sm">
              <p className="text-[10px] text-white/70 font-semibold uppercase tracking-wider">Credits</p>
              <p className="text-base font-extrabold text-white font-mono">{subject.credits}.0 Credits</p>
            </div>
            <div className="p-2 rounded-xl bg-black/15 backdrop-blur-sm">
              <p className="text-[10px] text-white/70 font-semibold uppercase tracking-wider">L-T-P Format</p>
              <p className="text-base font-extrabold text-white font-mono">{subject.ltp || '3-0-0'}</p>
            </div>
            <div className="p-2 rounded-xl bg-black/15 backdrop-blur-sm">
              <p className="text-[10px] text-white/70 font-semibold uppercase tracking-wider">Course Units</p>
              <p className="text-base font-extrabold text-white font-mono">
                {subject.units?.length ? `${subject.units.length} Theory Units` : `${subject.labExperiments?.length || 10} Experiments`}
              </p>
            </div>
            <div className="p-2 rounded-xl bg-black/15 backdrop-blur-sm">
              <p className="text-[10px] text-white/70 font-semibold uppercase tracking-wider">Regulation</p>
              <p className="text-base font-extrabold text-white">CBCS 2026</p>
            </div>
          </div>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex items-center gap-1 px-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 shrink-0 overflow-x-auto">
          {[
            { id: 'syllabus', label: 'Detailed Syllabus', icon: BookOpen, count: subject.units?.length || subject.labExperiments?.length },
            { id: 'books', label: 'Reference Books & Textbooks', icon: Bookmark, count: (subject.textbooks?.length || 0) + (subject.referenceBooks?.length || 0) },
            { id: 'guides', label: 'Reference Guides & Web Resources', icon: ExternalLink, count: subject.referenceGuides?.length || 0 },
            { id: 'outcomes', label: 'Objectives & Outcomes', icon: Award, count: subject.outcomes?.length || 5 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-2 py-3 px-3.5 text-xs font-bold border-b-2 transition-all whitespace-nowrap',
                  isActive
                    ? 'border-brand-600 text-brand-600 dark:text-brand-400 bg-white dark:bg-slate-800/80 shadow-xs rounded-t-lg'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                )}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span className={cn(
                    'px-1.5 py-0.2 rounded-full text-[10px] font-mono',
                    isActive ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 font-bold' : 'bg-slate-200/60 dark:bg-slate-800 text-slate-500'
                  )}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Modal Scrollable Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-700 dark:text-slate-300">
          
          {/* TAB 1: DETAILED SYLLABUS */}
          {activeTab === 'syllabus' && (
            <div className="space-y-6 animate-fade-in">
              {/* Theory Units */}
              {subject.units && subject.units.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                      5-Unit Core Academic Modules
                    </h4>
                    <span className="text-xs text-slate-400 font-medium font-mono">
                      Total Contact Hours: {subject.contactHours || 60} hrs
                    </span>
                  </div>

                  <div className="space-y-3.5">
                    {subject.units.map((unit) => (
                      <div
                        key={unit.unitNumber}
                        className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 hover:border-brand-500/40 transition-colors shadow-xs"
                      >
                        <div className="flex items-start justify-between gap-3 mb-2.5">
                          <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-xl bg-brand-600 text-white flex items-center justify-center font-mono font-bold text-xs shrink-0 shadow-sm shadow-brand-500/20">
                              U{unit.unitNumber}
                            </span>
                            <div>
                              <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                                {unit.title}
                              </h5>
                              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-semibold font-mono">
                                Unit {unit.unitNumber} • Allocated Time: {unit.hours} Lecture Hours
                              </p>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 text-xs font-mono font-bold border border-brand-500/20">
                            {unit.hours}h
                          </span>
                        </div>

                        <div className="pl-10 space-y-1.5 pt-1">
                          <ul className="list-disc list-outside space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pl-4 marker:text-brand-500">
                            {unit.topics.map((t, i) => (
                              <li key={i} className="leading-relaxed">
                                {t}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Lab Course Experiments */}
              {subject.labExperiments && subject.labExperiments.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      Practical Laboratory Experiments Curriculum
                    </h4>
                    <span className="text-xs text-slate-400 font-medium font-mono">
                      {subject.labExperiments.length} Hands-on Practicals
                    </span>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold uppercase font-mono text-[10px]">
                        <tr>
                          <th className="py-3 px-4 w-16">Exp #</th>
                          <th className="py-3 px-4">Experiment Title & Practical Objective</th>
                          <th className="py-3 px-4 w-44">Software / Toolchain</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {subject.labExperiments.map((exp) => (
                          <tr key={exp.expNo} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="py-3 px-4 font-mono font-bold text-brand-600 dark:text-brand-400">
                              #{exp.expNo < 10 ? `0${exp.expNo}` : exp.expNo}
                            </td>
                            <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-100">
                              {exp.title}
                            </td>
                            <td className="py-3 px-4 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                                {exp.software}
                              </span>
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

          {/* TAB 2: REFERENCE BOOKS & TEXTBOOKS */}
          {activeTab === 'books' && (
            <div className="space-y-6 animate-fade-in">
              {/* Prescribed Textbooks */}
              <div className="space-y-3">
                <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                  Prescribed Textbooks (Mandatory Curriculum)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {subject.textbooks?.map((book, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-brand-500/10 text-brand-600 dark:text-brand-400 font-mono text-[10px] font-bold border border-brand-500/20">
                            Textbook #{idx + 1}
                          </span>
                          {book.year && (
                            <span className="text-xs text-slate-400 font-mono">{book.year}</span>
                          )}
                        </div>
                        <h5 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                          {book.title}
                        </h5>
                        <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                          Author(s): <strong className="text-slate-900 dark:text-white">{book.author}</strong>
                        </p>
                      </div>

                      <div className="pt-3 mt-3 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-500 flex items-center justify-between">
                        <span>{book.publisher} • {book.edition}</span>
                        {book.isbn && <span className="font-mono text-[10px]">ISBN: {book.isbn}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reference Books */}
              {subject.referenceBooks && subject.referenceBooks.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                    <Bookmark className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    Recommended Reference Books & Advanced Reading
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {subject.referenceBooks.map((ref, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs"
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 font-mono text-[10px] font-bold border border-purple-500/20">
                            Reference #{idx + 1}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">{ref.year}</span>
                        </div>
                        <h5 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                          {ref.title}
                        </h5>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {ref.author} • {ref.publisher} ({ref.edition})
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: REFERENCE GUIDES & WEB RESOURCES */}
          {activeTab === 'guides' && (
            <div className="space-y-5 animate-fade-in">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                  <ExternalLink className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                  Curated Reference Guides, Lab Manuals & Online Courses
                </h4>
                <Badge variant="teal">Verified Resources</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {subject.referenceGuides?.map((guide, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 hover:border-brand-500/40 transition-colors shadow-xs flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20">
                          {guide.type}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                      <h5 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {guide.title}
                      </h5>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        {guide.note}
                      </p>
                    </div>

                    <div className="pt-3 mt-3 border-t border-slate-200/60 dark:border-slate-700/60">
                      {guide.url && guide.url !== '#' ? (
                        <a
                          href={guide.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700 dark:text-brand-400 hover:underline"
                        >
                          Access Resource
                          <ChevronRight className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                          <FolderOpen className="w-3.5 h-3.5" />
                          Institutional Intranet Repository
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Standard Department Resources Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-brand-500/10 via-indigo-500/10 to-teal-500/10 border border-brand-500/20 space-y-2">
                <h5 className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Continuous Quality & Accreditation Alignment
                </h5>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  All syllabi, unit lesson plans, reference texts, and digital coursewares are audited annually by the 
                  Institutional Board of Studies (BOS) in compliance with NBA Tier-1 outcome-based education (OBE) and AICTE model curriculum guidelines.
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: OBJECTIVES & OUTCOMES */}
          {activeTab === 'outcomes' && (
            <div className="space-y-6 animate-fade-in">
              {/* Course Objectives */}
              <div className="space-y-3">
                <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                  Course Educational Objectives
                </h4>
                <ul className="space-y-2">
                  {subject.objectives?.map((obj, i) => (
                    <li key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 text-xs">
                      <span className="w-5 h-5 rounded-full bg-brand-500/15 text-brand-600 dark:text-brand-400 font-mono font-bold flex items-center justify-center shrink-0 text-[10px]">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed text-slate-700 dark:text-slate-200">{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Course Outcomes (COs) */}
              <div className="space-y-3">
                <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  Course Outcomes (CO) & Bloom's Taxonomy Mapping
                </h4>
                <div className="space-y-2.5">
                  {subject.outcomes?.map((co) => (
                    <div
                      key={co.code}
                      className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-brand-600 dark:text-brand-400">
                            {co.code}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
                            {co.level}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                          {co.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Modal Sticky Bottom Action Footer */}
        <div className="p-4 px-6 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/80 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <span>Subject Code: <strong className="text-slate-800 dark:text-white font-mono">{subject.code}</strong></span>
            <span>•</span>
            <span>Regulation: <strong className="text-slate-800 dark:text-white font-semibold">CBCS 2026</strong></span>
          </div>

          <div className="flex items-center gap-2.5">
            <Button variant="outline" size="sm" icon={Printer} onClick={handlePrint}>
              Print Syllabus
            </Button>
            <Button variant="primary" size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
