/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Coursework Grading & Feedback Evaluation Modal
 */

import React, { useState } from 'react';
import {
  X,
  Award,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Download,
  Save,
  MessageSquare,
  ShieldCheck
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../utils/cn';

export function GradingModal({ submission, assignment, onSaveGrade, onClose }) {
  if (!submission || !assignment) return null;

  const [marks, setMarks] = useState(
    submission.marksAwarded !== null ? String(submission.marksAwarded) : ''
  );
  const [feedback, setFeedback] = useState(submission.feedback || '');
  const [error, setError] = useState('');

  const numMarks = parseFloat(marks);
  const isInvalid = isNaN(numMarks) || numMarks < 0 || numMarks > assignment.maxMarks;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isInvalid) {
      setError(`Marks awarded must be between 0 and maximum ${assignment.maxMarks} points.`);
      return;
    }
    setError('');
    onSaveGrade(submission.id, numMarks, feedback);
  };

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
        <div className="p-6 bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 text-white border-b border-slate-800 relative">
          <div className="flex items-start justify-between relative z-10">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30 uppercase">
                  {assignment.code}
                </span>
                <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold bg-white/10 text-slate-300">
                  Max: {assignment.maxMarks} Points
                </span>
              </div>
              <h3 className="text-xl font-black text-white tracking-tight">
                Evaluate Coursework Submission
              </h3>
              <p className="text-xs text-slate-300 truncate max-w-md">
                {assignment.title}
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Student Profile & Artifact Card */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-sm">
                {submission.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {submission.name}
                </h4>
                <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                  {submission.regNumber}
                </span>
                <span className="text-slate-400 block text-[11px]">
                  Section {submission.section} &bull; {submission.category}
                </span>
              </div>
            </div>

            {/* Submission Status Badge */}
            <div className="text-right">
              {submission.isLate ? (
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 block">
                  {submission.lateBy || 'Late Submission'}
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 block">
                  On-Time Turn-in
                </span>
              )}
              <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                {submission.submittedAt || 'Uploaded on schedule'}
              </span>
            </div>
          </div>

          {/* Attached Digital Artifact File */}
          {submission.fileName && (
            <div className="p-3.5 rounded-2xl bg-brand-500/5 border border-brand-500/20 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-5 h-5 text-brand-600 dark:text-brand-400 shrink-0" />
                <div className="min-w-0">
                  <span className="font-mono font-bold text-slate-900 dark:text-white truncate block">
                    {submission.fileName}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    File Size: {submission.fileSize} &bull; Uploaded Archive
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-brand-600 dark:text-brand-400 hover:bg-slate-50 transition-colors shrink-0 flex items-center gap-1.5 shadow-2xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Artifact</span>
              </button>
            </div>
          )}

          {/* Marks Entry Field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Marks Awarded (Max: {assignment.maxMarks} Points)
              </label>
              <span className="text-xs font-mono font-bold text-brand-600 dark:text-brand-400">
                {numMarks && !isNaN(numMarks) ? `${((numMarks / assignment.maxMarks) * 100).toFixed(1)}%` : '—'}
              </span>
            </div>
            <div className="relative">
              <input
                type="number"
                step="0.5"
                min="0"
                max={assignment.maxMarks}
                placeholder={`0.0 to ${assignment.maxMarks}.0`}
                value={marks}
                onChange={(e) => {
                  setMarks(e.target.value);
                  setError('');
                }}
                className={cn(
                  'w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border text-sm font-mono font-bold focus:outline-none focus:ring-2',
                  error
                    ? 'border-rose-500 focus:ring-rose-500 text-rose-600'
                    : 'border-slate-200 dark:border-slate-700 focus:ring-brand-500 text-slate-900 dark:text-white'
                )}
                required
              />
            </div>
            {error && <p className="text-xs text-rose-500 font-semibold">{error}</p>}
          </div>

          {/* Feedback & Rubric Notes Field */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-brand-500" />
              <span>Faculty Evaluation Feedback & Rubric Notes</span>
            </label>
            <textarea
              rows={3}
              placeholder="Provide constructive feedback, rubric justifications, or improvement areas..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Dialog Action Buttons */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <Button variant="outline" size="sm" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="brand" size="sm" type="submit" icon={Save}>
              Save Evaluation & Grade
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
