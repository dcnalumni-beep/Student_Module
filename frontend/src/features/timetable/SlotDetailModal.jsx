/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Timetable Slot Detail Modal
 *
 * Detailed view of a specific lecture/lab slot, including allocated faculty,
 * classroom venue, syllabus summary, and attendance criteria.
 */

import React, { useEffect } from 'react';
import {
  X,
  Clock,
  MapPin,
  UserCheck,
  BookOpen,
  Calendar,
  CheckCircle2,
  Mail,
  ShieldCheck,
  Layers,
  Sparkles
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

export function SlotDetailModal({ slot, day, timeLabel, departmentName, yearTitle, onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!slot) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in">
      <div
        className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-brand-600 via-indigo-600 to-brand-700 text-white relative overflow-hidden">
          <div className="flex items-start justify-between gap-3 relative z-10">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-white/20 border border-white/30">
                  {slot.code}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/15">
                  {slot.type}
                </span>
              </div>
              <h3 className="text-xl font-black text-white tracking-tight leading-snug">
                {slot.name}
              </h3>
              <p className="text-xs text-white/80 font-medium">
                {departmentName} • {yearTitle}
              </p>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Time & Venue Ribbon */}
          <div className="mt-4 pt-3 border-t border-white/20 flex flex-wrap items-center gap-4 text-xs font-medium text-white/90">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-brand-200" />
              {day}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-brand-200" />
              {timeLabel}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-brand-200" />
              {slot.room}
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 text-slate-700 dark:text-slate-300">
          {/* Course Details Card */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                Course Information
              </h4>
              <Badge variant="brand">{slot.type}</Badge>
            </div>

            <div className="space-y-1">
              <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                {slot.name}
              </h5>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Course Code: <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{slot.code}</span>
              </p>
            </div>
          </div>

          {/* Academic Instructions & Guidelines */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/40">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Class Attendance Policy:</span>
              <strong className="text-slate-900 dark:text-white font-mono">≥ 75% Attendance Mandatory</strong>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/40">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Classroom / Lab Venue:</span>
              <strong className="text-slate-900 dark:text-white font-mono">{slot.room}</strong>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/40">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Assessment Component:</span>
              <strong className="text-slate-900 dark:text-white">Continuous Internal Assessment (CIA)</strong>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 px-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-end">
          <Button variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
