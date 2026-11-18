/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Student Attendance Analytics & Statutory Audit Modal
 */

import React from 'react';
import {
  X,
  User,
  GraduationCap,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  BookOpen,
  Mail,
  Phone,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  FileText
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

export function StudentAttendanceModal({ student, departmentName, yearTitle, onClose }) {
  if (!student) return null;

  const isCompliant = student.cumulativeRate >= 75;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto animate-fade-in z-10">
        {/* Header Hero Banner */}
        <div className={cn(
          'p-6 text-white relative overflow-hidden',
          isCompliant
            ? 'bg-gradient-to-r from-slate-900 via-brand-900 to-indigo-900'
            : 'bg-gradient-to-r from-rose-950 via-slate-900 to-slate-950'
        )}>
          <div className="flex items-start justify-between relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center font-mono font-bold text-xl text-white shadow-inner">
                {student.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-white/20 border border-white/25">
                    {student.regNumber}
                  </span>
                  <span className="text-xs text-white/80 font-semibold">
                    Section {student.section}
                  </span>
                  {student.isLateral && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/30">
                      Lateral Entry
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-black text-white">{student.name}</h3>
                <p className="text-xs text-slate-300 font-medium">
                  {departmentName} • {yearTitle}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Statutory Status Alert Card */}
          <div className={cn(
            'p-4 rounded-2xl border flex items-center justify-between gap-4',
            isCompliant
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-100'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-950 dark:text-rose-100'
          )}>
            <div className="flex items-center gap-3">
              <div className={cn(
                'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                isCompliant ? 'bg-emerald-500/20 text-emerald-600' : 'bg-rose-500/20 text-rose-600'
              )}>
                {isCompliant ? <ShieldCheck className="w-6 h-6" /> : <ShieldAlert className="w-6 h-6" />}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider">
                  {isCompliant ? 'Statutory Attendance Requirement Met' : 'Statutory Defaulter Warning (<75%)'}
                </p>
                <p className="text-xs opacity-80">
                  {isCompliant
                    ? 'Eligible to appear for Continuous Assessment Tests and Semester End Examinations.'
                    : 'Below 75% regulatory cutoff. Requires academic dean condonation or medical leave proof.'}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className={cn(
                'text-2xl font-black font-mono block',
                isCompliant ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              )}>
                {student.cumulativeRate}%
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                {student.attended} / {student.totalHeld} Sessions
              </span>
            </div>
          </div>

          {/* Student Contact Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 flex items-center gap-3">
              <Mail className="w-4 h-4 text-brand-500 shrink-0" />
              <div className="min-w-0">
                <span className="block text-[10px] text-slate-400 font-medium">Institutional Email</span>
                <span className="font-mono text-slate-700 dark:text-slate-200 truncate block">{student.email}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 flex items-center gap-3">
              <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
              <div className="min-w-0">
                <span className="block text-[10px] text-slate-400 font-medium">Guardian Contact</span>
                <span className="font-mono text-slate-700 dark:text-slate-200">{student.phone}</span>
              </div>
            </div>
          </div>

          {/* Subject-Wise Breakdown Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-brand-500" />
                Subject-Wise Attendance Breakdown
              </h4>
              <span className="text-[11px] text-slate-400 font-medium">
                Current Term Progress
              </span>
            </div>

            <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
              {student.subjectAttendance.map((sub, idx) => {
                const subCompliant = sub.percentage >= 75;
                return (
                  <div key={idx} className="p-3.5 bg-white dark:bg-slate-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-brand-600 dark:text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded border border-brand-500/20 text-[11px]">
                          {sub.code}
                        </span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {sub.name}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 block">
                        Faculty: {sub.faculty}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="w-28 bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all duration-300',
                            subCompliant ? 'bg-emerald-500' : 'bg-rose-500'
                          )}
                          style={{ width: `${sub.percentage}%` }}
                        />
                      </div>
                      <span className={cn(
                        'font-mono font-bold text-xs min-w-[45px] text-right',
                        subCompliant ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      )}>
                        {sub.percentage}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly Trend Bars */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand-500" />
              Monthly Cumulative Trend (July - Nov 2026)
            </h4>

            <div className="grid grid-cols-5 gap-2 text-center">
              {student.monthlyTrends.map((trend, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">{trend.month}</span>
                  <span className="text-sm font-mono font-black text-slate-800 dark:text-slate-100 block mt-1">
                    {trend.percentage}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Session Remarks if any */}
          {student.remarks && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold block">Official Duty / Leave Remark:</strong>
                <span>{student.remarks}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-400 font-mono text-[11px]">
            Record Version: #{student.concurrencyVersion} • Last Synced: {student.lastUpdated}
          </span>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close Report
          </Button>
        </div>
      </div>
    </div>
  );
}
