/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Coursework Assignment Creation & Dispatch Modal
 */

import React, { useState } from 'react';
import {
  X,
  PlusCircle,
  FileText,
  Calendar,
  Clock,
  BookOpen,
  Award,
  Layers,
  UploadCloud
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

export function CreateAssignmentModal({ subjects, departmentCode, yearNumber, onCreateAssignment, onClose }) {
  const [subjectCode, setSubjectCode] = useState(subjects[0]?.code || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [maxMarks, setMaxMarks] = useState('25');
  const [weightage, setWeightage] = useState('10% CIA Continuous Internal Assessment');
  const [dueDate, setDueDate] = useState('2026-11-30');
  const [dueTime, setDueTime] = useState('23:59');
  const [submissionFormat, setSubmissionFormat] = useState('.zip, .pdf, .tar.gz');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const selectedSubject = subjects.find((s) => s.code === subjectCode) || subjects[0];

    const newAssignment = {
      id: `CW-${departmentCode}${yearNumber}-${Date.now().toString().slice(-4)}`,
      code: selectedSubject.code,
      subjectName: selectedSubject.name,
      title: title.trim(),
      description: description.trim() || 'Complete the assigned technical problem formulation according to guidelines.',
      faculty: selectedSubject.faculty || 'Course Instructor',
      dueDate: `${dueDate} ${dueTime}:00`,
      dueDateFormatted: `${dueDate}, ${dueTime}`,
      maxMarks: parseInt(maxMarks, 10) || 25,
      weightage,
      status: 'ACTIVE',
      submissionFormat,
      totalStudents: 30,
      submittedCount: 0,
      gradedCount: 0,
      avgScore: 0,
    };

    onCreateAssignment(newAssignment);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto animate-fade-in z-10">
        {/* Header Hero Banner */}
        <div className="p-6 bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 text-white border-b border-slate-800 relative">
          <div className="flex items-start justify-between relative z-10">
            <div className="space-y-1">
              <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30 uppercase">
                {departmentCode} &bull; Year {yearNumber} Coursework Dispatcher
              </span>
              <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-brand-400" />
                <span>Create New Coursework Assignment</span>
              </h3>
              <p className="text-xs text-slate-300">
                Publish assignment brief, define submission rubric, and set deadlines.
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
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
          {/* Subject Dropdown */}
          <div className="space-y-1.5">
            <label className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-brand-500" />
              <span>Select Registered Subject</span>
            </label>
            <select
              value={subjectCode}
              onChange={(e) => setSubjectCode(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {subjects.map((sub) => (
                <option key={sub.code} value={sub.code}>
                  [{sub.code}] {sub.name}
                </option>
              ))}
            </select>
          </div>

          {/* Assignment Title */}
          <div className="space-y-1.5">
            <label className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Assignment Title
            </label>
            <input
              type="text"
              placeholder="e.g. Distributed Consensus: Raft vs. Paxos Protocol Implementation"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-brand-500"
              required
            />
          </div>

          {/* Description & Problem Formulation */}
          <div className="space-y-1.5">
            <label className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Detailed Instructions & Rubric Guidelines
            </label>
            <textarea
              rows={3}
              placeholder="Specify requirements, deliverables, constraints, and testing guidelines..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Max Marks & Weightage */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Max Marks (Points)
              </label>
              <input
                type="number"
                min="5"
                max="100"
                value={maxMarks}
                onChange={(e) => setMaxMarks(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-brand-500"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                CIA Weightage
              </label>
              <input
                type="text"
                value={weightage}
                onChange={(e) => setWeightage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {/* Deadline Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-brand-500" />
                <span>Due Date</span>
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-brand-500"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Clock className="w-3 h-3 text-brand-500" />
                <span>Cutoff Time</span>
              </label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-brand-500"
                required
              />
            </div>
          </div>

          {/* Allowed Format */}
          <div className="space-y-1.5">
            <label className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Accepted Digital Submission Formats
            </label>
            <input
              type="text"
              value={submissionFormat}
              onChange={(e) => setSubmissionFormat(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <Button variant="outline" size="sm" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="brand" size="sm" type="submit" icon={UploadCloud}>
              Publish Coursework
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
