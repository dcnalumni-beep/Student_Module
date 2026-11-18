/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Official Student Examination Marksheet & Grade Transcript Modal
 */

import React from 'react';
import {
  X,
  Printer,
  Download,
  Award,
  GraduationCap,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  FileText,
  Calendar,
  Building2,
  ShieldCheck
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

export function StudentMarksheetModal({ student, series, departmentName, yearTitle, onClose }) {
  if (!student) return null;

  const isDistinction = student.classification === 'FIRST_CLASS_DISTINCTION';
  const isArrear = student.hasArrear;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-3xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto animate-fade-in z-10">
        {/* University Header Banner */}
        <div className="p-6 bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 text-white border-b border-slate-800 relative overflow-hidden">
          <div className="flex items-start justify-between relative z-10">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30 uppercase">
                  CBCS Autonomous Regulation 2026
                </span>
                <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold bg-white/10 text-slate-300">
                  {series?.title || 'Examination Series'}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
                <Award className="w-6 h-6 text-brand-400" />
                <span>Statement of Grades & Marks</span>
              </h3>
              <p className="text-xs text-slate-300">
                Autonomous University Examinations & Academic Evaluation Directorate
              </p>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Student Metadata Information Strip */}
        <div className="p-5 bg-slate-50 dark:bg-slate-800/40 border-b border-slate-200/80 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Registration No (USN)
            </span>
            <span className="font-mono font-black text-brand-600 dark:text-brand-400 text-sm mt-0.5 block">
              {student.regNumber}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Scholar Full Name
            </span>
            <span className="font-extrabold text-slate-900 dark:text-white text-sm mt-0.5 block truncate">
              {student.name}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Department & Year
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-200 text-xs mt-0.5 block">
              {departmentName} &bull; {yearTitle}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Result Classification
            </span>
            <span className={cn(
              'inline-block mt-0.5 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase font-mono',
              isArrear
                ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                : isDistinction
                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                : 'bg-blue-500/20 text-blue-700 dark:text-blue-300'
            )}>
              {isArrear ? 'Reappear / Arrear' : isDistinction ? 'Distinction' : 'First Class'}
            </span>
          </div>
        </div>

        {/* Detailed Marks & Grade Table */}
        <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
          <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase font-mono text-[10px] font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4 w-24">Course Code</th>
                  <th className="py-3 px-4">Course Title</th>
                  <th className="py-3 px-3 w-16 text-center">Credits</th>
                  <th className="py-3 px-3 w-24 text-center">Marks ({student.totalMax / student.subjectMarks.length})</th>
                  <th className="py-3 px-3 w-20 text-center">Grade</th>
                  <th className="py-3 px-3 w-20 text-center">Grade Point</th>
                  <th className="py-3 px-3 w-20 text-center">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {student.subjectMarks.map((subj) => (
                  <tr key={subj.code} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-600 dark:text-brand-400">
                      {subj.code}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                      {subj.name}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {subj.credits}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono font-extrabold text-slate-900 dark:text-white">
                      {subj.marksObtained}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono font-black">
                      <span className={cn(
                        'px-2 py-0.5 rounded text-xs',
                        subj.gradeLetter === 'O' ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300' :
                        subj.gradeLetter === 'A+' ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300' :
                        subj.gradeLetter === 'A' ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300' :
                        subj.gradeLetter === 'RA' ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300 font-extrabold' :
                        'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      )}>
                        {subj.gradeLetter}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono font-bold text-slate-700 dark:text-slate-300">
                      {subj.gradePoint.toFixed(1)}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span className={cn(
                        'text-[10px] font-extrabold font-mono uppercase px-2 py-0.5 rounded-full',
                        subj.isPass
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      )}>
                        {subj.isPass ? 'PASS' : 'REAPPEAR'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Transcript Grade Metrics Card */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Total Marks
              </span>
              <span className="text-xl font-black font-mono text-slate-900 dark:text-white block">
                {student.totalObtained} / {student.totalMax}
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                ({student.overallPercentage}%)
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Credits Registered
              </span>
              <span className="text-xl font-black font-mono text-slate-900 dark:text-white block">
                {student.subjectMarks.reduce((acc, s) => acc + s.credits, 0)} Credits
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                All Enrolled
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 block">
                Semester SGPA
              </span>
              <span className="text-2xl font-black font-mono text-brand-600 dark:text-brand-400 block">
                {student.sgpa.toFixed(2)}
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                10-Point Scale
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
                Cumulative CGPA
              </span>
              <span className="text-2xl font-black font-mono text-indigo-600 dark:text-indigo-400 block">
                {student.cgpa}
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                Overall Standing
              </span>
            </div>
          </div>
        </div>

        {/* Modal Footer with Actions */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-[11px] text-slate-400 font-mono">
            Autonomous Digital Transcript Signature verified &bull; Registrar Office
          </span>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" icon={Printer} onClick={handlePrint}>
              Print Marksheet
            </Button>
            <Button variant="brand" size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
