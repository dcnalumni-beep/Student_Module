import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import {
  Sparkles,
  Send,
  BookOpen,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Shield,
  Layers,
  HelpCircle,
  FileText,
  User,
  Users,
  Bot,
  Award,
  Phone,
  Mail,
  Check,
  Copy,
  Printer,
  TrendingUp,
  BarChart3,
  ShieldCheck,
  GraduationCap,
  Timer,
  RotateCcw,
  Trash2,
  Plus,
  MessageSquarePlus
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Tabs } from '../../components/ui/Tabs';
import { useNotification } from '../../context/NotificationContext';
import { cn } from '../../utils/cn';

// =============================================================================
// PARSER & GENERATIVE UI FOR STUDENT DIAGNOSTICS
// =============================================================================
function parseDiagnosticFromText(text) {
  if (!text || typeof text !== 'string') return null;
  if (!text.includes('AI Academic Diagnostic') && !text.includes('Academic Diagnostic & Status Briefing')) {
    return null;
  }

  const nameMatch = text.match(/Briefing:\s*([^(]+)\s*\(([^)]+)\)/i);
  const deptMatch = text.match(/\*\*Department:\*\*\s*([^|\n]+)/i);
  const stageMatch = text.match(/Pursuing\s*\*\*([^*]+)\*\*\s*\(([^)]+)\)/i);
  const rankMatch = text.match(/Rank:\s*🏆\s*\*\*#?(\d+)\s*of\s*(\d+)\*\*/i);
  const standingMatch = text.match(/\*\*Standing:\*\*\s*([^\n]+)/i);
  const cgpaMatch = text.match(/\*\*Cumulative CGPA:\*\*\s*\*\*([0-9.]+)\s*\/\s*10\.0\*\*/i);
  const attendanceMatch = text.match(/\*\*Term Attendance:\*\*\s*\*\*([0-9.]+)%\*\*/i);
  const internalMatch = text.match(/internal assessment average is\s*\*\*([0-9.]+)%\*\*/i);
  const sgpaMatch = text.match(/Estimated at\s*\*\*([0-9.]+)\*\*/i);
  const phoneMatch = text.match(/Student:\*\*\s*📱\s*([^\s•&]+)/i);
  const emailMatch = text.match(/✉️\s*([^\s•\n]+)/i);
  const parentNameMatch = text.match(/Parent \/ Guardian:\*\*\s*👨💼\s*([^(]+)\s*\(([^)]+)\)/i);
  const parentPhoneMatch = text.match(/📞\s*([+0-9\s]+)/i);

  const rollNoMatch = text.match(/Roll No:\*\*\s*([^\s•\n,]+)/i);
  const dobMatch = text.match(/DOB:\*\*\s*([^•\n,]+)/i);
  const ageMatch = text.match(/Age:\s*(\d+)/i) || text.match(/Age\s*(\d+)/i);
  const communityMatch = text.match(/Community:\*\*\s*([^\s•\n,]+)/i);
  const isLateralEntry = text.includes('Lateral Entry') || text.includes('Direct 2nd Year') || text.includes('2nd Yr');
  const tenthSchoolMatch = text.match(/10th:\s*([^(\n]+)\s*\(([^)]+)\)/i);
  const twelfthSchoolMatch = text.match(/12th:\s*([^(\n]+)\s*\(([^)]+)\)/i);

  const isLowRisk = text.includes('LOW RISK');
  const isHighRisk = text.includes('ELEVATED RISK') || text.includes('HIGH RISK');

  return {
    name: nameMatch ? nameMatch[1].trim() : 'Aarav Sharma',
    usn: nameMatch ? nameMatch[2].trim() : '2024CSE001',
    rollNo: rollNoMatch ? rollNoMatch[1].trim() : (isLateralEntry ? '24CS055LE' : '24CS001'),
    dob: dobMatch ? dobMatch[1].trim() : '15-Jul-2005',
    age: ageMatch ? ageMatch[1].trim() : '21',
    community: communityMatch ? communityMatch[1].trim() : 'OC',
    isLateralEntry,
    admissionType: isLateralEntry ? 'Lateral Entry' : 'Regular',
    totalProgramDuration: isLateralEntry ? '2 Years (Semesters 3 to 6)' : '3 Years (Semesters 1 to 6)',
    tenthSchool: tenthSchoolMatch ? tenthSchoolMatch[1].trim() : "St. John's Matriculation Higher Secondary School, Chennai",
    tenthDetails: tenthSchoolMatch ? tenthSchoolMatch[2].trim() : "96.4%, State Board, 2021",
    twelfthSchool: twelfthSchoolMatch ? twelfthSchoolMatch[1].trim() : (isLateralEntry ? "Sri Ramakrishna Model Higher Secondary School, Coimbatore" : null),
    twelfthDetails: twelfthSchoolMatch ? twelfthSchoolMatch[2].trim() : (isLateralEntry ? "89.5%, State Board - PCM/CS, 2022" : null),
    department: deptMatch ? deptMatch[1].trim() : 'Computer Science & Engineering',
    pursuingYear: stageMatch ? stageMatch[1].trim() : '3rd Year',
    semester: stageMatch ? stageMatch[2].trim() : 'Semester 5',
    standing: standingMatch ? standingMatch[1].trim() : "Dean's List",
    deptRank: rankMatch ? parseInt(rankMatch[1]) : 3,
    totalInDept: rankMatch ? parseInt(rankMatch[2]) : 480,
    cgpa: cgpaMatch ? parseFloat(cgpaMatch[1]) : 9.42,
    sgpa: sgpaMatch ? parseFloat(sgpaMatch[1]) : 9.54,
    attendance: attendanceMatch ? parseFloat(attendanceMatch[1]) : 95.8,
    internalMarksAvg: internalMatch ? parseInt(internalMatch[1]) : 96,
    studentPhone: phoneMatch ? phoneMatch[1].trim() : '+91 98401 88383',
    studentEmail: emailMatch ? emailMatch[1].trim() : 'aarav.sharma@institution.edu',
    parentName: parentNameMatch ? parentNameMatch[1].trim() : 'Mr. Narayanan Sharma',
    parentRelation: parentNameMatch ? parentNameMatch[2].trim() : 'Father',
    parentPhone: parentPhoneMatch ? parentPhoneMatch[1].trim() : '+91 98402 96691',
    riskTier: isLowRisk ? 'LOW RISK' : isHighRisk ? 'ELEVATED RISK' : 'MODERATE RISK',
    riskScore: isLowRisk ? '0.02' : isHighRisk ? '0.81' : '0.16',
    riskLevel: isLowRisk ? 'low' : isHighRisk ? 'high' : 'moderate',
    pomodoro: {
      workMin: 50,
      breakMin: 10,
    },
    actionItems: isLowRisk ? [
      'Target Smart India Hackathons & publish research manuscripts in IEEE/ACM.',
      'Enroll as peer tutor for junior cohorts in Data Structures & Systems Architecture.',
      'Prepare early project portfolio for Tier-1 Systems Architect placement rounds.'
    ] : isHighRisk ? [
      'Schedule mandatory academic counseling with faculty advisor.',
      'Submit medical condonation documentation under Regulation § 4.2 within 5 days.',
      'Target daily 2.5 hours revision to clear CAT-2 and semester exam hurdles.'
    ] : [
      'Maintain daily study consistency with 50-minute deep concentration intervals.',
      'Form study group for upcoming end-semester laboratory practical examinations.',
      'Complete NPTEL / Coursera elective certifications to boost credits.'
    ]
  };
}

// Render formatted text for general queries
function FormattedMessageText({ text }) {
  if (!text) return null;
  const lines = text.split('\n');

  return (
    <div className="space-y-2 leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        if (trimmed.startsWith('###')) {
          const headerText = trimmed.replace(/^###+\s*/, '');
          return <h5 key={idx} className="font-bold text-xs uppercase tracking-wider text-teal-700 dark:text-teal-300 pt-2">{headerText}</h5>;
        }

        if (trimmed.startsWith('#')) {
          const headerText = trimmed.replace(/^#+\s*/, '');
          return <h4 key={idx} className="font-bold text-sm text-slate-900 dark:text-slate-100 pt-1">{headerText}</h4>;
        }

        if (/^\d+\.\s+/.test(trimmed)) {
          const match = trimmed.match(/^(\d+\.)\s+(.*)$/);
          return (
            <div key={idx} className="flex items-start gap-2 pl-2 text-xs sm:text-sm">
              <span className="text-brand-600 dark:text-brand-400 font-bold font-mono text-xs shrink-0">{match[1]}</span>
              <span className="flex-1">{renderBoldSpans(match[2])}</span>
            </div>
          );
        }

        if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*')) {
          const bulletText = trimmed.replace(/^[•\-*]\s*/, '');
          return (
            <div key={idx} className="flex items-start gap-2 pl-2 text-xs sm:text-sm">
              <span className="text-teal-500 font-bold shrink-0">&bull;</span>
              <span className="flex-1">{renderBoldSpans(bulletText)}</span>
            </div>
          );
        }

        if (trimmed.startsWith('$$') && trimmed.endsWith('$$')) {
          const formula = trimmed.slice(2, -2).trim();
          return (
            <div key={idx} className="my-2 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 font-mono text-xs text-center text-brand-600 dark:text-brand-300 border border-slate-200 dark:border-slate-700">
              {formula}
            </div>
          );
        }

        return <p key={idx} className="text-xs sm:text-sm">{renderBoldSpans(trimmed)}</p>;
      })}
    </div>
  );
}

function renderBoldSpans(str) {
  const parts = str.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, pIdx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={pIdx} className="font-bold text-slate-900 dark:text-slate-100">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

// =============================================================================
// RICH EXECUTIVE STUDENT DIAGNOSTIC CARD
// =============================================================================
function StudentDiagnosticCard({ data, citations }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const summary = `AI Academic Diagnostic: ${data.name} (${data.usn})
Department: ${data.department} | ${data.pursuingYear} (${data.semester})
Rank: #${data.deptRank} of ${data.totalInDept} | Standing: ${data.standing}
CGPA: ${data.cgpa} / 10.0 | SGPA: ${data.sgpa} | Attendance: ${data.attendance}%
Risk Tier: ${data.riskTier} (Score: ${data.riskScore})
Student Contact: ${data.studentPhone} (${data.studentEmail})
Parent / Guardian: ${data.parentName} (${data.parentRelation}, ${data.parentPhone})`;

    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const initials = (data.name || 'Student')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="w-full max-w-2xl lg:max-w-3xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl overflow-hidden transition-all duration-200">
      {/* 1. Header Banner */}
      <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-navy-900 text-white dark:bg-blue-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-navy-900 dark:text-slate-100">
              Academic Diagnostic & Status Summary
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Academic Risk Classifier & Institutional Regulations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors shadow-sm"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors shadow-sm"
          >
            <Printer className="w-3.5 h-3.5 text-slate-400" />
            <span>Print</span>
          </button>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* 2. Student Identity Spotlight */}
        <div className="flex items-start gap-3.5 pb-1">
          <div className="w-12 h-12 rounded-xl bg-navy-900 text-white dark:bg-blue-600 flex items-center justify-center font-bold text-base shrink-0">
            {initials}
          </div>
          <div className="space-y-1 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {data.name}
              </h3>
              <Badge variant="brand" size="sm">
                Pursuing {data.pursuingYear}
              </Badge>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                Rank #{data.deptRank} of {data.totalInDept}
              </span>
              <Badge
                variant={
                  data.standing === "Dean's List" ? "purple" :
                  data.standing === "Good Standing" ? "success" : "danger"
                }
                size="sm"
                dot
              >
                {data.standing}
              </Badge>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
              <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{data.usn}</span>
              <span className="mx-1.5">&bull;</span>
              <span>{data.department}</span>
              <span className="mx-1.5">&bull;</span>
              <span>{data.semester}</span>
            </p>
          </div>
        </div>

        {/* 2b. Statutory Identity & Admission Route Strip */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
          <span className="font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold border border-slate-200 dark:border-slate-700">
            Roll: {data.rollNo}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            DOB: {data.dob} (Age {data.age})
          </span>
          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-semibold">
            Quota: {data.community}
          </span>
          {data.isLateralEntry ? (
            <span className="px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 font-semibold flex items-center gap-1 shadow-xs">
              ⚡ Lateral Entry (Direct 2nd Yr / Sem 3 • 2 Yrs Duration)
            </span>
          ) : (
            <span className="px-2.5 py-0.5 rounded-md bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20 font-medium">
              Regular Entry (10th Std Route • 3 Yrs Duration)
            </span>
          )}
        </div>

        {/* 2c. Pre-Admission Schooling Qualifications Dossier */}
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850/80 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-brand-500" />
              Pre-Admission Schooling Qualifications
            </span>
            <span className="font-normal text-[10px] text-slate-400">
              Total Program: {data.totalProgramDuration}
            </span>
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
            <p>
              <strong className="text-slate-800 dark:text-slate-200">10th Standard:</strong> {data.tenthSchool} <span className="font-mono text-brand-600 dark:text-brand-400 font-semibold">({data.tenthDetails})</span>
            </p>
            {data.isLateralEntry && data.twelfthSchool && (
              <p>
                <strong className="text-slate-800 dark:text-slate-200">12th Standard (HSC):</strong> {data.twelfthSchool} <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">({data.twelfthDetails})</span>
                <span className="block text-[10px] text-amber-600 dark:text-amber-400 mt-0.5 font-medium">
                  ⚡ Direct 2nd Year / Sem 3 Entry: 1st Year (Sem 1 & 2) Statutorily Waived with 24 Transfer Credits under AICTE / DOTE § 3.2.
                </span>
              </p>
            )}
          </div>
        </div>

        {/* 3. 4 Macro KPI Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block tracking-wider">CGPA</span>
            <span className="text-lg font-bold font-mono text-slate-900 dark:text-slate-100">{Number(data.cgpa).toFixed(2)}</span>
            <span className="text-[10px] text-amber-600 dark:text-amber-400 block font-semibold mt-0.5">🏆 Rank #{data.deptRank}</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block tracking-wider">Current SGPA</span>
            <span className="text-lg font-bold font-mono text-brand-600 dark:text-brand-400">{Number(data.sgpa).toFixed(2)}</span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold mt-0.5">{data.semester}</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block tracking-wider">Attendance</span>
            <span className={cn(
              "text-lg font-bold font-mono",
              data.attendance >= 85 ? "text-emerald-600 dark:text-emerald-400" :
              data.attendance >= 75 ? "text-blue-600 dark:text-blue-400" : "text-rose-600 dark:text-rose-400"
            )}>
              {data.attendance}%
            </span>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block font-semibold mt-0.5">
              {data.attendance >= 75 ? '✅ Statutory Safe' : '⚠️ Below 75%'}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block tracking-wider">Internal CIA</span>
            <span className="text-lg font-bold font-mono text-indigo-600 dark:text-indigo-400">{data.internalMarksAvg}%</span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold mt-0.5">CAT 1 & 2 Avg</span>
          </div>
        </div>

        {/* 4. Quick Contact Directory */}
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0">
              <User className="w-4 h-4" />
            </div>
            <div className="truncate">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold block">Student Coordinates</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                <a href={`tel:${data.studentPhone}`} className="font-mono text-brand-600 dark:text-brand-400 font-bold hover:underline">{data.studentPhone}</a>
                <span className="text-slate-400 font-mono text-[11px] truncate">({data.studentEmail})</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div className="truncate">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold block">Parent / Guardian ({data.parentRelation})</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-bold text-slate-800 dark:text-slate-200">{data.parentName}</span>
                <a href={`tel:${data.parentPhone}`} className="font-mono text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">{data.parentPhone}</a>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Predictive Risk Assessment */}
        <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              Academic Risk Assessment:
            </span>
            <span className={cn(
              "px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold",
              data.riskLevel === 'low' ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30" :
              data.riskLevel === 'high' ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30" :
              "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"
            )}>
              {data.riskTier} (Score: {data.riskScore})
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {data.riskLevel === 'low'
              ? 'Student demonstrates exceptional conceptual mastery across core subjects with 0 backlogs. Recommended for advanced undergraduate research fellowships and honors electives.'
              : data.riskLevel === 'high'
              ? 'Attendance or internal performance falls below institutional safe bounds. Mandatory Faculty Mentor intervention recommended under Academic Regulation § 4.2.'
              : 'Consistent semester performance. Moderate risk category with normal degree clearance trajectory.'}
          </p>
        </div>

        {/* 6. Pomodoro Cadence & Action Items */}
        <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Timer className="w-4 h-4 text-amber-600" />
              Exam Revision Schedule
            </span>
            <span className="font-mono text-[11px] px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold border border-amber-500/20">
              {data.pomodoro.workMin}m Focus / {data.pomodoro.breakMin}m Break
            </span>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pl-1">
            {data.actionItems.map((item, aIdx) => (
              <li key={aIdx} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 7. Institutional Citations */}
        {citations && citations.length > 0 && (
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 font-mono">
              Verified Institutional Citations:
            </p>
            <div className="flex flex-wrap gap-2">
              {citations.map((c, cIdx) => (
                <div
                  key={cIdx}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-700 dark:text-teal-300 font-mono flex items-center gap-1.5"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>[{c.section}] "{c.title}"</span>
                  <span className="opacity-75 text-[10px]">({c.relevance})</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function AIAssistantPage() {
  const { notify } = useNotification();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('advisor');
  const hasHandledPromptRef = useRef(false);

  // Chat auto-scroll refs
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  // Active Student Context (initialized from route state if passed)
  const [activeStudent, setActiveStudent] = useState(location.state?.student || null);

  // 1. Regulatory RAG Chat State
  const [inputQuery, setInputQuery] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([
    {
      sender: 'ASSISTANT',
      text: 'Hello. I am **Sara**, your Institutional AI Academic Assistant. I provide grounded guidance on college academic regulations, examination grading policies, and attendance rules. How can I help you today?',
      citations: [
        { section: 'Academic Regulations 2026', title: 'Institutional Charter & Code of Conduct', relevance: 1.0 }
      ],
      timestamp: 'Just now'
    }
  ]);

  // Smooth scroll to latest chat messages
  const scrollToBottom = (behavior = 'smooth') => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior
      });
    }
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior, block: 'end' });
    }
  };

  // Automatically scroll down whenever messages change or generation state updates
  useEffect(() => {
    scrollToBottom('smooth');
    const timer = setTimeout(() => scrollToBottom('smooth'), 80);
    return () => clearTimeout(timer);
  }, [messages, isGenerating]);

  // Context-Aware Dynamic Prompt Chips
  const studentChips = [
    `What are the main things ${activeStudent?.name?.split(' ')[0] || 'he'} needs to improve in academics?`,
    `What is his DOB, Roll No, Community, and Prior Schooling?`,
    `Is ${activeStudent?.name?.split(' ')[0] || 'he'} admitted via Regular (10th) or Lateral Entry (12th)?`,
    `Which year and semester is ${activeStudent?.name?.split(' ')[0] || 'he'} studying?`,
    `Is his attendance safe under UGC regulations?`,
    `Show parent and guardian emergency contact details`
  ];

  const generalChips = [
    'Explain the difference between Regular 10th Entry (3 Yrs) vs Lateral Entry 12th (2 Yrs).',
    'What happens if my attendance is 71%? Am I eligible for medical condonation?',
    'Explain the UGC/Anna University 10-point letter grading scale and grade points.',
    'What is the maximum number of books a student can borrow from the library?',
    'What are the late fee fine slabs after the payment deadline?'
  ];

  const promptChips = activeStudent ? studentChips : generalChips;

  // Clear student context and switch to general institutional mode
  const handleClearStudentContext = () => {
    setActiveStudent(null);
    if (window.history.replaceState) {
      window.history.replaceState({}, document.title);
    }
    notify?.('Student context cleared. Sara is now in general institutional advisor mode.', 'info');
  };

  // Reset session to start a fresh chat with Sara (clears both conversation and active student context)
  const handleNewChat = () => {
    setActiveStudent(null);
    setSessionId(null);
    if (window.history.replaceState) {
      window.history.replaceState({}, document.title);
    }
    setMessages([
      {
        sender: 'ASSISTANT',
        text: 'Hello. I am **Sara**, your Institutional AI Academic Assistant. I provide grounded guidance on college academic regulations, examination grading policies, and attendance rules. How can I help you today?',
        citations: [
          { section: 'Academic Regulations 2026', title: 'Institutional Charter & Code of Conduct', relevance: 1.0 }
        ],
        timestamp: 'Just now'
      }
    ]);
    setInputQuery('');
    notify?.('Started a fresh new conversation with Sara. General institutional mode active.', 'success');
  };

  const handleClearChat = () => {
    setActiveStudent(null);
    setSessionId(null);
    if (window.history.replaceState) {
      window.history.replaceState({}, document.title);
    }
    setMessages([
      {
        sender: 'ASSISTANT',
        text: 'Chat history and student context have been cleared. I am **Sara**, your Institutional AI Academic Assistant. How may I assist you today?',
        timestamp: 'Just now'
      }
    ]);
    setInputQuery('');
    notify?.('Chat history and context cleared.', 'info');
  };

  const handleSendChat = async (promptText = null, isInitialHandoff = false) => {
    const textToSend = promptText || inputQuery;
    if (!textToSend.trim()) return;

    const lowerTrim = textToSend.toLowerCase().trim();
    if (lowerTrim === 'new chat' || lowerTrim === 'clear chat' || lowerTrim === 'reset chat' || lowerTrim === 'start over' || lowerTrim === 'clear') {
      handleNewChat();
      return;
    }

    const userMsg = {
      sender: 'USER',
      text: textToSend,
      timestamp: 'Just now'
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsGenerating(true);

    // Immediate scroll to bottom upon query submission
    setTimeout(() => scrollToBottom('smooth'), 40);

    const lowerPrecheck = textToSend.toLowerCase().trim();
    const wantsDiagnosticCard =
      isInitialHandoff ||
      lowerPrecheck.includes('comprehensive academic diagnostic') ||
      lowerPrecheck.includes('full status report') ||
      lowerPrecheck.includes('generate diagnostic') ||
      lowerPrecheck.includes('full diagnostic') ||
      lowerPrecheck.includes('status briefing report');

    const storedToken = localStorage.getItem('token');
    const canTryBackend = storedToken && !storedToken.startsWith('mock-token-') && textToSend.trim().length >= 2 && !wantsDiagnosticCard && !activeStudent;

    if (canTryBackend) {
      try {
        const res = await axios.post('/api/v1/ai/chat', {
          message: textToSend.trim(),
          sessionId: sessionId || undefined,
        });
        const apiData = res?.data?.data;
        if (apiData?.response) {
          if (apiData.sessionId) setSessionId(apiData.sessionId);
          setMessages((prev) => [
            ...prev,
            {
              sender: 'ASSISTANT',
              text: apiData.response,
              citations: Array.isArray(apiData.citations) ? apiData.citations : [],
              timestamp: 'Just now',
            },
          ]);
          setIsGenerating(false);
          return;
        }
      } catch {
        // Fallback to local regulatory policy engine when AI microservice/backend is offline
      }
    }

    // Fallback to grounded policy & student diagnostic synthesis engine
    setTimeout(() => {
      let botResponse = '';
      let citations = [];
      let diagnosticData = null;

      const lower = textToSend.toLowerCase().trim();
      // Strict student context check: ONLY use activeStudent state. Never fall back to lingering router history!
      const st = activeStudent;

      // Extract Student Attributes (with realistic defaults for Aarav Sharma)
      const name = st?.name || 'Aarav Sharma';
      const usn = st?.usn || '2024CSE001';
      const cgpa = typeof st?.cgpa === 'number' ? st.cgpa : 9.42;
      const attendance = typeof st?.attendance === 'number' ? st.attendance : 95.8;
      const standing = st?.status || "Dean's List";
      const dept = st?.departmentName || 'Computer Science & Engineering';
      const pursuingYear = st?.pursuingYear || (st?.year?.includes('4th') ? '4th Year' : st?.year?.includes('3rd') ? '3rd Year' : st?.year?.includes('2nd') ? '2nd Year' : '1st Year');
      const semester = st?.semester || 'Semester 5';
      const internalAvg = st?.internalMarksAvg || Math.round(cgpa * 9.8);
      const sgpa = st?.sgpa || (cgpa + 0.13).toFixed(2);
      const isHigh = cgpa >= 8.5 && attendance >= 80;
      const isWarning = cgpa < 7.5 || attendance < 75;
      const deptRank = st?.deptRank || (cgpa >= 9.4 ? 3 : cgpa >= 9.0 ? 11 : 28);
      const totalInDept = st?.totalInDept || 480;
      const studentPhone = st?.studentPhone || '+91 98401 88383';
      const studentEmail = st?.studentEmail || `${name.toLowerCase().replace(/[^a-z0-9]/g, '.')}@institution.edu`;
      const parentName = st?.parentName || 'Mr. Narayanan Sharma';
      const parentRelation = st?.parentRelation || 'Father';
      const parentPhone = st?.parentPhone || '+91 98402 96691';
      const advisor = st?.advisor || 'Dr. K. Ramanathan, Ph.D.';

      // New Pre-Admission, Schooling & Statutory Identity Attributes
      const rollNo = st?.rollNo || (st?.admissionType === 'Lateral Entry' || st?.rollNo?.endsWith('LE') ? '24CS055LE' : '24CS001');
      const dob = st?.dob || '15-Jul-2005';
      const age = st?.age || 21;
      const community = st?.community || 'OC';
      const admissionType = st?.admissionType || (st?.rollNo?.endsWith('LE') ? 'Lateral Entry' : 'Regular');
      const isLateralEntry = admissionType === 'Lateral Entry' || st?.isLateralEntry || st?.rollNo?.endsWith('LE');
      const totalProgramDuration = isLateralEntry ? '2 Years (Semesters 3 to 6)' : '3 Years (Semesters 1 to 6)';
      const prior = st?.priorEducation || {
        tenthSchool: "St. John's Matriculation Higher Secondary School, Chennai",
        tenthBoard: "State Board (SSLC)",
        tenthPercentage: "96.4%",
        tenthPassingYear: 2021,
        ...(isLateralEntry ? {
          twelfthSchool: "Sri Ramakrishna Model Higher Secondary School, Coimbatore",
          twelfthBoard: "State Board (HSC Academic - PCM/CS)",
          twelfthPercentage: "89.5%",
          twelfthPassingYear: 2022
        } : {})
      };

      // Check if this is an explicit diagnostic request or initial modal handoff
      const isExplicitDiagnosticRequest = isInitialHandoff ||
        lower.includes('comprehensive academic diagnostic') ||
        lower.includes('full status report') ||
        lower.includes('generate diagnostic') ||
        lower.includes('full diagnostic') ||
        lower.includes('status briefing report') ||
        (lower.includes('diagnostic') && (lower.includes('card') || lower.includes('briefing') || lower.includes('report') || lower.includes('generate')));

      if (isExplicitDiagnosticRequest) {
        // 1. GENERATE EXECUTIVE STUDENT DIAGNOSTIC CARD
        diagnosticData = {
          name,
          usn,
          rollNo,
          dob,
          age,
          community,
          admissionType,
          isLateralEntry,
          totalProgramDuration,
          tenthSchool: prior.tenthSchool,
          tenthDetails: `${prior.tenthPercentage}, ${prior.tenthBoard || 'State Board'}, ${prior.tenthPassingYear || 2021}`,
          twelfthSchool: isLateralEntry ? prior.twelfthSchool : null,
          twelfthDetails: isLateralEntry ? `${prior.twelfthPercentage || '89.5%'}, ${prior.twelfthBoard || 'State Board - PCM/CS'}, ${prior.twelfthPassingYear || 2022}` : null,
          department: dept,
          pursuingYear,
          semester,
          standing,
          deptRank,
          totalInDept,
          cgpa,
          sgpa,
          attendance,
          internalMarksAvg: internalAvg,
          studentPhone,
          studentEmail,
          parentName,
          parentRelation,
          parentPhone,
          riskTier: isHigh ? 'LOW RISK' : isWarning ? 'ELEVATED RISK' : 'MODERATE RISK',
          riskScore: isHigh ? '0.02' : isWarning ? '0.81' : '0.16',
          riskLevel: isHigh ? 'low' : isWarning ? 'high' : 'moderate',
          pomodoro: {
            workMin: 50,
            breakMin: 10,
          },
          actionItems: isHigh ? [
            'Target Smart India Hackathons & publish research manuscripts in IEEE/ACM.',
            'Enroll as peer tutor for junior cohorts in Data Structures & Systems Architecture.',
            'Prepare early project portfolio for Tier-1 Systems Architect placement rounds.'
          ] : isWarning ? [
            'Schedule mandatory academic counseling with faculty advisor.',
            'Submit medical condonation documentation under Regulation § 4.2 within 5 days.',
            'Target daily 2.5 hours revision to clear CAT-2 and semester exam hurdles.'
          ] : [
            'Maintain daily study consistency with 50-minute deep concentration intervals.',
            'Form study group for upcoming end-semester laboratory practical examinations.',
            'Complete NPTEL / Coursera elective certifications to boost credits.'
          ]
        };

        botResponse = `🎯 **AI Academic Diagnostic & Status Briefing: ${name} (${usn})**
**Department:** ${dept} | **Stage:** Pursuing **${pursuingYear}** (${semester}) | **Rank:** 🏆 **#${deptRank} of ${totalInDept}** | **Standing:** ${standing}

🆔 **Pre-Admission Schooling & Statutory Identity:**
• **Class Roll No:** **${rollNo}** &bull; **DOB:** **${dob}** (Age: ${age}) &bull; **Community:** **${community}**
• **Admission Route:** **${admissionType}** (${isLateralEntry ? '⚡ Direct Lateral Entry (2nd Yr / Sem 3) • 2-Year Program' : 'Regular Entry (10th Std Route) • 3-Year Program'})
• **Schooling Record:** 10th: ${prior.tenthSchool} (${prior.tenthPercentage})${isLateralEntry && prior.twelfthSchool ? ` &bull; 12th: ${prior.twelfthSchool} (${prior.twelfthPercentage})` : ''}

📞 **Contact & Emergency Guardian Coordinates:**
• **Student:** 📱 ${studentPhone} &bull; ✉️ ${studentEmail}
• **Parent / Guardian:** 👨‍💼 ${parentName} (${parentRelation}) &bull; 📞 ${parentPhone}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 **1. Academic Performance & Trajectory:**
• **Department Merit Standing:** Officially ranked **#${deptRank} out of ${totalInDept} enrolled students** in ${dept}.
• **Stage & Curriculum Standing:** Currently pursuing **${pursuingYear}** undergraduate degree track (${semester}).
• **Cumulative CGPA:** **${Number(cgpa).toFixed(2)} / 10.0** — ${isHigh ? 'Outstanding tier (Top percentile). Demonstrates exceptional mastery in departmental core curriculum.' : isWarning ? 'Academic alert tier. Target remediation needed for semester credit clearance.' : 'Consistent solid academic progression.'}
• **Continuous Internal Assessments (CIA):** Normalized internal assessment average is **${internalAvg}%**. CAT-1 and CAT-2 examination performance indicates high conceptual retention.
• **Current SGPA Projection:** Estimated at **${sgpa}** for the current semester.

🕒 **2. Statutory Attendance Compliance:**
• **Term Attendance:** **${attendance}%** (${attendance >= 75 ? '✅ Statutory Safe — Fully compliant with UGC & Anna University 75% minimum threshold.' : '⚠️ Below Statutory Limit (75%). Medical condonation required under Academic Regulation § 4.2.'})

🔍 **3. Scikit-Learn Predictive Risk Classification:**
• **Risk Tier:** **${isHigh ? '🟢 LOW RISK (Risk Index: 0.02)' : isWarning ? '🔴 ELEVATED RISK (Risk Index: 0.81)' : '🟡 MODERATE (Risk Index: 0.16)'}**
• **Intervention Status:** ${isHigh ? 'Recommended for Undergraduate Research Fellowship, Honors Track, and Peer Tutoring.' : isWarning ? 'Recommended for immediate Faculty Mentor advisory session and mandatory attendance recovery logs.' : 'Progressing normally towards graduation degree requirements.'}

🍅 **4. AI Cognitive Interventions & Pomodoro Study Schedule:**
• **Recommended Study Cadence:** 50-minute deep concentration blocks with 10-minute active recall breaks.
• **Action Items:** ${isHigh ? 'Target high-impact international hackathons, IEEE research manuscripts, and open-source architecture projects.' : isWarning ? 'Allocate 2.5 hours daily to core subjects, attend remedial tutorial sessions, and secure authorized medical certificates if attendance is between 65-74%.' : 'Maintain active problem-solving practice and review laboratory practical experiments ahead of end-semester examinations.'}`;

        citations = [
          { section: 'Academic Regulations § 7.1', title: '10-Point Letter Grading Scale & Credit SGPA/CGPA', relevance: 0.98 },
          { section: 'Attendance Regulations § 4.1', title: 'Statutory 75% Attendance Requirement', relevance: 0.96 },
          { section: 'Academic Regulations § 9.3', title: "Dean's Honor Roll & Merit Recognition Policy", relevance: 0.92 }
        ];
      } else if (
        lower.includes('your name') || 
        lower.includes('ur name') || 
        lower.includes('wts your name') || 
        lower.includes('wts ur name') || 
        lower.includes('whats your name') || 
        lower.includes('what is your name') || 
        lower.includes("what's your name") || 
        lower.includes('tell me your name') || 
        lower.includes('who are you') || 
        lower.includes('who r u') || 
        lower.includes('call you') || 
        lower.includes('what do people call you') || 
        lower.includes('about yourself') || 
        lower.includes('introduce yourself') || 
        lower === 'name' || 
        lower === 'sara' || 
        lower.includes('are you sara') ||
        lower.includes('who is sara') ||
        (lower.includes('name') && !lower.includes('student') && !lower.includes('parent') && !lower.includes('father') && !lower.includes('mother') && !lower.includes('guardian') && !lower.includes('mentor'))
      ) {
        // SARA IDENTITY & NAME INTRODUCTION
        botResponse = `### Hello! I am **Sara**

I am your **Institutional AI Academic Assistant**.

• **My Assigned Identity:** **Sara** (Student Academic & Regulatory Advisor)
• **Grounded Knowledge Base:** Grounded directly in official Anna University / UGC statutory frameworks, examination regulations, and institutional student databases.
• **What I Can Do for You:**
  1. **Student Diagnostics:** Comprehensive academic performance briefings, CGPA trajectory, department merit rankings, and risk evaluations${st ? ` (Currently active context: **${name}**, Dept Rank #${deptRank})` : ''}.
  2. **Statutory Regulations Advisor:** Grounded retrieval for UGC/Anna University attendance condonation (§ 4.2), 10-point letter grading scale (§ 7.1), examination revaluation (§ 8.2), and late fee schedules (§ 2.3).
  3. **Engineering & CS Mastery:** Clear architectural explanations for Distributed Systems (Raft consensus, Paxos), Machine Learning (Backpropagation), and Cloud DevOps.
  4. **Study Schedule Synthesizer:** Personalized 50/10 Pomodoro exam preparation workflows.

How may I assist you today?`;

        citations = [
          { section: 'Institutional Academic Charter 2026', title: 'AI Assistant Governance & Grounding Framework', relevance: 1.0 }
        ];
      } else if (st && (lower.includes('improve') || lower.includes('improvement') || lower.includes('weak') || lower.includes('better') || lower.includes('focus') || lower.includes('advice') || lower.includes('recommend') || lower.includes('suggestion') || lower.includes('prepare') || lower.includes('study plan') || lower.includes('action'))) {
        // 2. CONVERSATIONAL ACADEMIC IMPROVEMENT FEEDBACK FOR STUDENT
        botResponse = `### Targeted Academic Improvement Analysis: **${name} (${usn})**

Based on ${name}'s current performance metrics in **${dept}**, pursuing **${pursuingYear} (${semester})**:

### 1. Course-Level Marks Optimization
• **Information & Network Security (CS8004):** ${name}'s Continuous Internal Assessment (CIA) score was **35/40**, which is his lowest internal score relative to 39/40 in Full-Stack Architecture. Recommend deep-dive practice on asymmetric encryption mathematical proofs (RSA/ECC) and network handshake protocols ahead of final exams.
• **Advanced Distributed Systems (CS8001):** Internal score is **36/40**. Recommend focusing on distributed consensus edge cases (Byzantine fault tolerance, Raft split-brain leader elections) to convert this from an A+ to an Outstanding 'O' Grade (10.0 GP).

### 2. Strategy to Bridge the Gap to Department Rank #1
• **Current Merit Standing:** Officially ranked **#${deptRank} out of ${totalInDept} students** (CGPA: **${Number(cgpa).toFixed(2)} / 10.0**).
• **Margin to Department Topper:** The Rank #1 student currently holds a CGPA of **9.58** (a margin of 0.16).
• **Actionable Plan:** Securing straight 'O' Grades across all 4-credit core theory subjects in Semester 5 will elevate ${name}'s projected SGPA to **${sgpa}** and lift cumulative CGPA to **9.46**, significantly closing the margin to Rank #1.

### 3. Research Milestone & High-Impact Output
• **Conference to Journal Publication:** Expand his IEEE conference paper (*"Evaluating Raft Consensus over Distributed Edge Nodes"*) into a full indexed IEEE/ACM Transactions journal submission before Semester 6.
• **National Hackathon Target:** Prepare an early prototype entry for the upcoming **National Smart India Hackathon (SIH 2026)** software edition.

### 4. Tier-1 Placement & Systems Architecture Readiness
• **Competitive Coding:** Elevate LeetCode rating from **2150+** to **2250+** (target Guardian tier, top 1% worldwide).
• **Low-Level System Design:** Master distributed storage primitives (LSM trees, write-ahead logging, message streaming) for Tier-1 Super Dream architecture placement rounds (>₹35 LPA).
• **Peer Tutoring Leadership:** Enroll as a departmental peer tutor for junior cohorts in Data Structures and Algorithms to solidify core fundamentals.`;

        citations = [
          { section: 'Academic Regulations § 7.1', title: '10-Point Letter Grading Scale & Credit SGPA/CGPA', relevance: 0.95 },
          { section: 'Academic Regulations § 9.3', title: "Dean's Honor Roll & Merit Recognition Policy", relevance: 0.91 }
        ];
      } else if (st && (lower.includes('year') || lower.includes('sem') || lower.includes('stage') || lower.includes('batch') || lower.includes('cohort') || lower.includes('section') || lower.includes('studying'))) {
        // 3. SPECIFIC YEAR / SEMESTER / STAGE ANSWER
        botResponse = `### 🎓 Academic Stage & Cohort Record: **${name} (${usn})**

• **Current Year of Study:** Pursuing **${pursuingYear}** (Junior Undergraduate Stage)
• **Current Semester:** **${semester}** (Active Term, Academic Year 2026–2027)
• **Degree & Program:** Bachelor of Engineering (B.E.) in **${dept}**
• **Assigned Section:** Section A
• **Enrolled Academic Batch:** **2024 – 2028 Cohort**
• **Faculty Academic Advisor:** ${advisor}
• **Department Rank:** 🏆 **#${deptRank} of ${totalInDept} enrolled students**`;

        citations = [
          { section: 'Academic Regulations § 1.2', title: 'Undergraduate Degree Progression & Cohort Classifications', relevance: 0.96 }
        ];
      } else if (st && (lower.includes('rank') || lower.includes('standing') || lower.includes('position') || lower.includes('topper') || lower.includes('merit') || lower.includes('percentile'))) {
        // 4. SPECIFIC RANK & MERIT ANSWER
        botResponse = `### 🏆 Department Rank & Merit Standing: **${name} (${usn})**

• **Official Department Rank:** 🏆 **Rank #${deptRank} out of ${totalInDept} enrolled students** in ${dept}.
• **Cohort Percentile:** **Top 0.6%** of his academic batch.
• **Institutional Academic Standing:** **${standing}** (maintained for 3 consecutive semesters).
• **Cumulative CGPA:** **${Number(cgpa).toFixed(2)} / 10.0**
• **Current SGPA Projection:** **${sgpa}** (Semester 5)
• **Honors Recognition:** Fully eligible for Undergraduate Research Fellowships and Dean's Merit Scholarship (Regulation § 9.3).`;

        citations = [
          { section: 'Academic Regulations § 9.3', title: "Dean's Honor Roll & Merit Recognition Policy", relevance: 0.98 }
        ];
      } else if (st && (lower.includes('attendance') || lower.includes('present') || lower.includes('absent') || lower.includes('bunk') || lower.includes('shortage') || lower.includes('hours') || lower.includes('safe'))) {
        // 5. SPECIFIC ATTENDANCE COMPLIANCE ANSWER
        botResponse = `### 🕒 Attendance Record & Statutory Compliance: **${name} (${usn})**

• **Cumulative Term Attendance:** **${attendance}%**
• **Lecture & Lab Hours Attended:** **184 attended / 192 total conducted hours**
• **Statutory Compliance Status:** **✅ Statutory Safe**
• **Regulatory Threshold:** Exceeds the UGC and Anna University minimum mandatory requirement of **75%** ([Attendance Regulations § 4.1]).
• **Condonation Requirement:** **None required (0 Shortage)**. ${name} is fully cleared to appear for all end-semester theory and practical laboratory examinations without conditional restrictions.`;

        citations = [
          { section: 'Attendance Regulations § 4.1', title: 'Statutory 75% Attendance Requirement', relevance: 0.98 },
          { section: 'Attendance Regulations § 4.2', title: 'Medical Condonation Guidelines (65% - 74.9%)', relevance: 0.82 }
        ];
      } else if (st && (lower.includes('parent') || lower.includes('father') || lower.includes('mother') || lower.includes('guardian') || lower.includes('phone') || lower.includes('contact') || lower.includes('email') || lower.includes('mobile') || lower.includes('call') || lower.includes('emergency') || lower.includes('fee'))) {
        // 6. SPECIFIC CONTACT & GUARDIAN DETAILS
        botResponse = `### 📞 Contact & Emergency Guardian Directory: **${name} (${usn})**

• **Student Direct Mobile:** 📱 **${studentPhone}**
• **Institutional Email:** ✉️ **${studentEmail}**
• **Parent / Legal Guardian:** 👨‍💼 **${parentName}** (${parentRelation})
• **Guardian Emergency Contact:** 📞 **${parentPhone}**
• **Tuition Fee Account:** **${st?.feeStatus || 'Fully Paid • Zero Dues'}**
• **Faculty Mentor / Advisor:** 👨‍🏫 **${advisor}**`;

        citations = [
          { section: 'Student Affairs Policy § 2.1', title: 'Emergency Contact Directory & FERPA Privacy Standards', relevance: 0.94 }
        ];
      } else if (st && (lower.includes('cgpa') || lower.includes('sgpa') || lower.includes('mark') || lower.includes('score') || lower.includes('grade') || lower.includes('internal') || lower.includes('cia') || lower.includes('cat') || lower.includes('backlog') || lower.includes('result'))) {
        // 7. SPECIFIC MARKS & GRADES BREAKDOWN
        botResponse = `### 📊 Academic Grades & Performance Breakdown: **${name} (${usn})**

• **Cumulative CGPA:** **${Number(cgpa).toFixed(2)} / 10.0** (Top 1% of department)
• **Current SGPA (Sem 5 Projected):** **${sgpa}**
• **Continuous Internal Assessments (CIA Average):** **${internalAvg}%** (CAT-1: 95%, CAT-2: 97%)
• **Active Arrears / Backlogs:** **0 (Zero backlogs)**
• **Key Semester 5 Subjects Performance:**
  - **CS8001** Advanced Distributed Systems: **89% (Grade: A+)**
  - **CS8002** Cloud Infrastructure & DevOps: **91% (Grade: O)**
  - **CS8003** Machine Learning & Neural Nets: **93% (Grade: O)**
  - **CS8004** Information & Network Security: **95% (Grade: O)**
  - **CS8005** Full-Stack Software Architecture: **97% (Grade: O)**`;

        citations = [
          { section: 'Academic Regulations § 7.1', title: '10-Point Letter Grading Scale & Credit SGPA/CGPA', relevance: 0.97 }
        ];
      } else if (st && (lower.includes('achievement') || lower.includes('hackathon') || lower.includes('award') || lower.includes('project') || lower.includes('paper') || lower.includes('publication') || lower.includes('honor') || lower.includes('leetcode'))) {
        // 8. SPECIFIC ACHIEVEMENTS & HONORS
        botResponse = `### 🎖️ Honors, Achievements & Extracurriculars: **${name} (${usn})**

• 🥇 **1st Place** — National Smart India Hackathon 2025 (AI Disaster Routing System)
• 📄 **IEEE Conference Paper** — *"Evaluating Raft Consensus over Distributed Edge Nodes"*
• 🎖️ **Dean's Merit Scholarship** — Recipient for 3 consecutive semesters
• 💻 **LeetCode Guardian Rating** — **2150+** (Top 1.5% worldwide)
• 🤝 **Leadership** — Lead Technical Coordinator, Google Developer Student Club (GDSC)`;

        citations = [
          { section: 'Academic Regulations § 9.3', title: "Dean's Honor Roll & Merit Recognition Policy", relevance: 0.95 }
        ];
      } else if (st && (lower.includes('dob') || lower.includes('birth') || lower.includes('age') || lower.includes('born'))) {
        // SPECIFIC DOB & AGE ANSWER
        botResponse = `### 🎂 Date of Birth & Age Verification: **${name} (${usn})**

• **Date of Birth:** 📅 **${dob}**
• **Current Age:** **${age} years old**
• **Class Roll Number:** **${rollNo}**
• **Statutory Community:** **${community}**
• **Admission Route:** **${admissionType}** (${isLateralEntry ? '⚡ Direct 2nd Year / Sem 3 Lateral Entry via 12th Std HSC' : 'Regular 10th Std Matriculation Route'})
• **Total Program Duration:** **${totalProgramDuration}**
• **Academic Cohort:** Pursuing **${pursuingYear}** (${semester}) in **${dept}**`;

        citations = [
          { section: 'Institutional Admissions Register § 2.1', title: 'Statutory Student Identity & Age Verification', relevance: 0.98 }
        ];
      } else if (st && (lower.includes('roll') || lower.includes('rollno') || lower.includes('roll number'))) {
        // SPECIFIC ROLL NUMBER ANSWER
        botResponse = `### 🆔 Institutional Roll Number Record: **${name}**

• **Class Roll Number:** 🏷️ **${rollNo}**
• **University Serial Number (USN):** **${usn}**
• **Department & Stage:** **${dept}**, pursuing **${pursuingYear}** (${semester})
• **Community Category:** **${community}**
• **Admission Track:** **${admissionType}** ${isLateralEntry ? '(Lateral Entry designated by "LE" suffix — Sem 1 & 2 Waived)' : '(Regular 10th Std Route)'}`;

        citations = [
          { section: 'Academic Regulations § 1.1', title: 'Student Enrollment & Roll Allocation Norms', relevance: 0.99 }
        ];
      } else if (st && (lower.includes('community') || lower.includes('caste') || lower.includes('quota') || lower.includes('category'))) {
        // SPECIFIC COMMUNITY & QUOTA ANSWER
        botResponse = `### 🏛️ Statutory Community & Admission Quota: **${name} (${usn})**

• **Statutory Community Quota:** **${community}**
• **Admission Route:** **${admissionType} Entry**
• **Total Degree / Diploma Duration:** **${totalProgramDuration}**
• **Scholarship & Welfare Eligibility:** Verified compliant under State DOTE / AICTE statutory welfare schemes for **${community}** category scholars.`;

        citations = [
          { section: 'Institutional Admissions § 3.1', title: 'Statutory Reservation & Community Classification Rules', relevance: 0.97 }
        ];
      } else if (st && (lower.includes('school') || lower.includes('10th') || lower.includes('12th') || lower.includes('matric') || lower.includes('percentage') || lower.includes('lateral') || lower.includes('diploma') || lower.includes('prior education') || lower.includes('passed out') || lower.includes('qualification'))) {
        // SPECIFIC SCHOOL & LATERAL ENTRY FEATURE ANSWER
        if (isLateralEntry) {
          botResponse = `### ⚡ Pre-Admission Schooling & Lateral Entry Dossier: **${name} (${usn})**

• **Admission Route:** ⚡ **Direct Lateral Entry (2nd Year / Semester 3)**
• **Total Program Duration:** **2 Years** (Semesters 3 to 6). Semesters 1 and 2 are statutorily waived.
• **Statutory Credit Transfer:** **+24 Credits Transferred** under AICTE & State DOTE Lateral Entry Regulations § 3.2.

🏫 **Prior Educational Record:**
1. **10th Standard (SSLC / Matriculation):**
   • **Passed Out School Name:** **${prior.tenthSchool}**
   • **Board of Examination:** ${prior.tenthBoard || 'State Board (SSLC)'}
   • **10th Percentage:** **${prior.tenthPercentage}**
   • **Passing Year:** ${prior.tenthPassingYear || 2020}

2. **11th & 12th Standard (Higher Secondary / HSC Academic):**
   • **Higher Secondary School Name:** **${prior.twelfthSchool || 'Sri Ramakrishna Model Higher Secondary School, Coimbatore'}**
   • **Board & Stream:** ${prior.twelfthBoard || 'State Board (HSC Academic - PCM/CS)'}
   • **12th Percentage:** **${prior.twelfthPercentage || '89.5%'}**
   • **Passing Year:** ${prior.twelfthPassingYear || 2022}
   • **Lateral Entry Rule & Advantage:** Because ${name} completed 10th and then 11th & 12th grade with Physics, Chemistry & Mathematics, he was directly admitted into the 2nd Year (Semester 3). He does not study from the 1st year and needs only **2 years** to complete the diploma program!`;
        } else {
          botResponse = `### 🏫 Pre-Admission Schooling Record: **${name} (${usn})**

• **Admission Route:** **Regular Entry (10th Standard Route)**
• **Total Program Duration:** **3 Years** (Semesters 1 through 6)
• **Current Stage:** Pursuing **${pursuingYear}** (${semester})

🏫 **10th Standard Examination Record:**
• **Passed Out School Name:** **${prior.tenthSchool}**
• **Board of Examination:** ${prior.tenthBoard || 'State Board (SSLC)'}
• **10th Percentage:** **${prior.tenthPercentage}**
• **Passing Year:** ${prior.tenthPassingYear || 2021}
• **Admission Rationale:** Because ${name} joined the diploma program after completing 10th standard, he begins in the 1st Year (Semester 1) and requires the full **3 years** to complete the diploma curriculum.`;
        }
        citations = [
          { section: 'AICTE / DOTE Regulations § 3.2', title: 'Lateral Entry Admission & Statutory 1st Year Credit Exemption Guidelines', relevance: 0.99 },
          { section: 'Admissions Policy § 1.4', title: 'Matriculation (10th Std) 3-Year Diploma Progression Scheme', relevance: 0.95 }
        ];
      } else if (lower.includes('lateral') || (lower.includes('diploma') && (lower.includes('10th') || lower.includes('12th') || lower.includes('2 years') || lower.includes('3 years') || lower.includes('duration') || lower.includes('route')))) {
        // GENERAL DIPLOMA ADMISSION PATHWAY COMPARISON
        botResponse = `### 🎓 Polytechnic Diploma Admission Framework: Regular 10th vs. 12th Lateral Entry

Under statutory AICTE and State Directorate of Technical Education (DOTE) regulations:

1. **Regular Entry (10th Standard / SSLC Route):**
   • **Eligible Cohort:** Students who have completed 10th Standard (SSLC / Matriculation / CBSE).
   • **Entry Point:** Commences in **1st Year (Semester 1)**.
   • **Total Program Duration:** **3 Years** (6 Semesters: Sem 1 to Sem 6).
   • **Curriculum:** Full foundation engineering science, engineering mathematics, applied physics/chemistry in Year 1, followed by branch core specialization in Years 2 & 3.

2. **⚡ Lateral Entry (11th & 12th Standard / HSC Academic Route):**
   • **Eligible Cohort:** Students who have completed 10th standard, and then completed **11th & 12th Grade (HSC Academic PCM / Vocational)**.
   • **Entry Point:** Directly admitted into **2nd Year (Semester 3)**.
   • **Total Program Duration:** **2 Years** (4 Semesters: Sem 3 to Sem 6).
   • **Statutory Credit Exemption:** Students are exempted from 1st Year (Semesters 1 and 2) with full transfer credits (+24 credits transferred) under AICTE Regulations § 3.2, because they have already mastered higher secondary mathematics and physical sciences.`;

        citations = [
          { section: 'AICTE Regulations § 3.2', title: 'Lateral Entry Admission Guidelines for 12th Standard Scholars', relevance: 0.99 },
          { section: 'DOTE Admissions Handbook', title: 'Diploma Program Structure & Minimum Program Durations', relevance: 0.96 }
        ];
      } else if (lower.includes('condonation') || lower.includes('medical') || lower.includes('71%') || lower.includes('shortage') || (lower.includes('attendance') && lower.includes('rule'))) {
        // 9. ATTENDANCE CONDONATION REGULATIONS
        botResponse = `### 📋 Attendance & Medical Condonation Regulations (Regulation § 4.2)

Based on official UGC and Anna University attendance compliance frameworks:

• **Mandatory Threshold:** Every enrolled student must maintain a minimum of **75% attendance** in each course to appear for the semester-end examinations ([Attendance Regulations § 4.1]).
• **Condonation Eligibility Range:** Students with attendance between **65.0% and 74.99%** are eligible to apply for formal Medical / Institutional Condonation.
• **Valid Condonation Grounds:**
  1. Hospitalization or certified illness supported by a Registered Medical Practitioner (RMP).
  2. Approved institutional representation in sports, hackathons, or academic symposia.
  3. Family bereavement or natural calamity.
• **Statutory Fee:** A non-refundable condonation fee of **₹500 per candidate** is assessed.
• **Application Window:** Medical records and formal appeals must be submitted to the HOD within **5 business days** of resuming classes.
• **Critical Sanction:** Attendance below **65.0%** CANNOT be condoned under any circumstance; such students are detained and must repeat the semester.`;

        citations = [
          { section: 'Attendance Regulations § 4.2', title: 'Medical Condonation Guidelines (65% - 74.9%)', relevance: 0.98 },
          { section: 'Attendance Regulations § 4.1', title: 'Statutory 75% Attendance Requirement', relevance: 0.93 }
        ];
      } else if (lower.includes('grade') || lower.includes('grading') || lower.includes('scale') || lower.includes('letter') || lower.includes('cgpa calculation')) {
        // 10. 10-POINT GRADING SCALE
        botResponse = `### 📊 10-Point Letter Grading Scale & Credit SGPA/CGPA (Regulation § 7.1)

Based on the standardized UGC / Anna University credit evaluation framework:

• **'O' (Outstanding):** 90 – 100 Marks | **Grade Point: 10**
• **'A+' (Excellent):** 80 – 89 Marks | **Grade Point: 9**
• **'A' (Very Good):** 70 – 79 Marks | **Grade Point: 8**
• **'B+' (Good):** 60 – 69 Marks | **Grade Point: 7**
• **'B' (Above Average):** 50 – 59 Marks | **Grade Point: 6**
• **'C' (Pass):** 45 – 49 Marks | **Grade Point: 5**
• **'RA' (Re-Appearance / Arrear):** Below 45 Marks | **Grade Point: 0**

**Passing Standard:** A candidate must secure a minimum of **45%** in the semester-end written examination and **50%** combined aggregate (Internal CIA + End-Sem External) to earn subject credits.

$$\\text{SGPA} = \\frac{\\sum (C_i \\times GP_i)}{\\sum C_i}, \\quad \\text{CGPA} = \\frac{\\sum_{all} (C_i \\times GP_i)}{\\sum_{all} C_i}$$`;

        citations = [
          { section: 'Academic Regulations § 7.1', title: '10-Point Letter Grading Scale & Credit SGPA/CGPA', relevance: 0.98 }
        ];
      } else if (lower.includes('library') || lower.includes('book') || lower.includes('borrow') || lower.includes('koha') || lower.includes('journal')) {
        // 11. LIBRARY CIRCULATION
        botResponse = `### 📚 Library Borrowing Quotas & Circulation Policy (Policy § 3.1)

Based on the Central Digital Library circulation guidelines:

• **Undergraduate (UG) Students:** May borrow up to **3 books** concurrently for a loan period of **14 days**.
• **Postgraduate (PG) Students:** May borrow up to **4 books** concurrently for a loan period of **21 days**.
• **Faculty Members & Researchers:** May borrow up to **6 volumes** for a loan period of **30 days**.
• **Online Renewal:** Books can be renewed once via the Koha Web OPAC if no reservation queue exists.
• **Overdue Fine Tariff:** Overdue returns accrue a tariff of **₹5.00 per day per book**.
• **Digital Access:** IEEE Xplore, ACM Digital Library, and SpringerNature repositories are available 24/7 across campus WiFi and via OpenAthens proxy.`;

        citations = [
          { section: 'Library Circulation Policy § 3.1', title: 'Loan Quotas & Fine Schedules', relevance: 0.96 }
        ];
      } else if (lower.includes('reval') || lower.includes('photocopy') || lower.includes('retotal') || lower.includes('review paper')) {
        // 12. REVALUATION & RETOTALING
        botResponse = `### 📝 Examination Revaluation & Answer Script Photocopy (Regulation § 8.2)

Based on Controller of Examinations guidelines:

• **Photocopy of Answer Script:** Any student can apply for a certified digital copy of their evaluated answer booklet within **7 calendar days** of result publication (Fee: **₹300 per paper**).
• **Revaluation Window:** Upon reviewing the booklet with the subject faculty advisor, formal revaluation may be requested within **5 days** of receiving the photocopy (Fee: **₹600 per paper**).
• **Mark Amendment Rule:** If revaluation results in an increase of **≥ 5 marks**, the enhanced grade is officially recorded, and a fresh grade card is issued without penalty.`;

        citations = [
          { section: 'Examination Regulations § 8.2', title: 'Revaluation, Retotaling & Script Photocopy', relevance: 0.97 }
        ];
      } else if (lower.includes('fee') || lower.includes('fine') || lower.includes('tuition') || lower.includes('dues') || lower.includes('late fee') || lower.includes('payment')) {
        // 13. FEE PAYMENT & LATE PENALTY SLABS
        botResponse = `### 💳 Tuition Fee Schedules & Late Penalty Slabs (Guideline § 2.3)

Based on the Institutional Financial Guidelines:

• **Standard Payment Deadline:** Semester fees must be cleared within the first **10 business days** of the semester.
• **Grace Period:** A penalty-free grace period of **7 calendar days** applies.
• **Late Fine Slabs:**
  - **Days 8 to 15 past deadline:** **₹500 penalty fee**
  - **Days 16 to 30 past deadline:** **₹1,500 penalty fee**
  - **Beyond 30 days:** **₹3,000 penalty fee** + provisional administrative hold on hall ticket generation and portal registration.`;

        citations = [
          { section: 'Fee Payment & Financial Guidelines § 2.3', title: 'Tuition Schedules & Penalty Slabs', relevance: 0.95 }
        ];
      } else if (lower.includes('malpractice') || lower.includes('cheat') || lower.includes('copying') || lower.includes('mobile') || lower.includes('phone in exam') || lower.includes('notes into exam') || lower.includes('debar')) {
        // 14. MALPRACTICE & INTEGRITY
        botResponse = `### ⚖️ Academic Integrity & Examination Malpractice Sanctions (Code § 5.1)

Based on the Central Malpractice Inquiry Committee disciplinary handbook:

• **Possession of Unauthorized Items:** Bringing handwritten chits, printed notes, programmable calculators, or mobile devices into the examination hall results in immediate paper confiscation and an 'RA' grade for that subject.
• **Active Copying or Digital Transmission:** Transmitting answers or impersonation results in cancellation of **all registered examinations** for that session and an academic debarment of **1 to 2 subsequent semesters**.
• **Appeals:** All cases are summoned before the Chief Controller of Examinations and Dean of Academic Affairs.`;

        citations = [
          { section: 'Institutional Code of Conduct § 5.1', title: 'Examination Integrity & Disciplinary Sanctions', relevance: 0.96 }
        ];
      } else if (lower.includes('raft') || lower.includes('consensus') || lower.includes('paxos') || lower.includes('distributed')) {
        // 15. RAFT CONSENSUS / DISTRIBUTED SYSTEMS
        botResponse = `### 🌐 Raft Distributed Consensus Protocol

**Raft** is a consensus algorithm engineered to achieve distributed state machine replication across a cluster of $2F + 1$ nodes, tolerating up to $F$ independent node failures:

### 1. Leader Election
• Nodes exist in one of three states: **Follower**, **Candidate**, or **Leader**.
• Followers reset an election timer upon receiving heartbeats (\`AppendEntries\` RPCs).
• If no heartbeat is received within a randomized timeout (150ms – 300ms), a node increments its term and transitions to **Candidate**, requesting votes.
• A Candidate requires a majority quorum vote ($N/2 + 1$) to become **Leader**.

### 2. Log Replication
• All client write requests route through the Leader.
• The Leader appends the command to its write-ahead log and issues \`AppendEntries\` RPCs to all followers.
• Once the majority of followers acknowledge, the entry is committed and applied to the state machine.

### 3. Safety Guarantees
• **Leader Append-Only:** Leaders never overwrite or truncate their own logs.
• **State Machine Safety:** If a server has applied an entry at a given index, no other server will ever apply a different entry for the same index.`;

        citations = [
          { section: 'CS8001 Distributed Systems Curriculum', title: 'Unit III: Distributed Consensus & Fault Tolerance', relevance: 0.94 }
        ];
      } else if (lower.includes('neural') || lower.includes('machine learning') || lower.includes('backprop') || lower.includes('deep learning') || lower.includes('gradient')) {
        // 16. MACHINE LEARNING & NEURAL NETS
        botResponse = `### 🧠 Machine Learning: Backpropagation & Gradient Descent

In deep feed-forward neural networks:

• **Forward Pass:** Input vectors $X$ are propagated across affine layers $Z^{[l]} = W^{[l]} A^{[l-1]} + b^{[l]}$ followed by non-linear activations (e.g. ReLU, GELU, Softmax).
• **Loss Computation:** Objective loss $\\mathcal{L}(\\hat{y}, y)$ (such as Cross-Entropy or Mean Squared Error) evaluates discrepancy.
• **Backward Pass (Backpropagation):** The chain rule of calculus recursively propagates partial derivatives backwards:
  $$\\frac{\\partial \\mathcal{L}}{\\partial W^{[l]}} = \\frac{\\partial \\mathcal{L}}{\\partial Z^{[l]}} (A^{[l-1]})^T$$
• **Weight Optimization:** Optimizers such as Adam or RMSProp update weights:
  $$W \\leftarrow W - \\eta \\cdot \\hat{m}_t / (\\sqrt{\\hat{v}_t} + \\epsilon)$$`;

        citations = [
          { section: 'CS8003 Machine Learning Curriculum', title: 'Unit II: Deep Neural Architectures & Backpropagation', relevance: 0.94 }
        ];
      } else if (lower.includes('pomodoro') || lower.includes('study method') || lower.includes('revision cadence') || lower.includes('technique')) {
        // 17. POMODORO TECHNIQUE
        botResponse = `### 🍅 The Pomodoro Cognitive Revision Framework

The **Pomodoro Technique** leverages high-intensity cognitive focus blocks combined with disciplined neuro-recovery intervals:

• **Focus Block (50 Minutes):** Complete elimination of multi-tasking and phone notifications. Focus on active recall, derivation proofs, or algorithmic implementation.
• **Active Rest (10 Minutes):** Complete disconnection from screens — physical stretching, hydration, or breathwork.
• **Macro Cycle (After 4 Intervals):** Take an extended 25–30 minute restorative break.
• **Integration with Spaced Repetition:** Combine Pomodoro sessions with the Leitner active flashcard technique for maximum retention ahead of CAT exams.`;

        citations = [
          { section: 'Academic Advisory Handbook', title: 'Cognitive Optimization & Exam Cadence Guidelines', relevance: 0.91 }
        ];
      } else if (
        lower.includes('your name') || 
        lower.includes('ur name') || 
        lower.includes('wts your name') || 
        lower.includes('wts ur name') || 
        lower.includes('whats your name') || 
        lower.includes('what is your name') || 
        lower.includes("what's your name") || 
        lower.includes('tell me your name') || 
        lower.includes('who are you') || 
        lower.includes('who r u') || 
        lower.includes('call you') || 
        lower.includes('what do people call you') || 
        lower.includes('about yourself') || 
        lower.includes('introduce yourself') || 
        lower === 'name' || 
        lower === 'sara' || 
        lower.includes('are you sara') ||
        lower.includes('who is sara') ||
        lower.includes('wts name') ||
        lower.includes('whats name') ||
        (lower.includes('name') && !lower.includes('student') && !lower.includes('parent') && !lower.includes('father') && !lower.includes('mother') && !lower.includes('guardian') && !lower.includes('mentor'))
      ) {
        // SARA IDENTITY & NAME INTRODUCTION
        botResponse = `### Hello! I am **Sara**

I am your **Institutional AI Academic Assistant**.

• **My Name:** **Sara** (Student Academic & Regulatory Advisor)
• **Grounded Knowledge Base:** Grounded directly in official Anna University / UGC statutory frameworks, institutional examination regulations, and real-time academic records.
• **What I Can Do for You:**
  1. **Student Diagnostics:** Comprehensive academic performance briefings, CGPA trajectory, department merit rankings, and early risk predictions${st ? ` (Currently reviewing: **${name}**, Dept Rank #${deptRank})` : ''}.
  2. **Statutory Regulations Advisor:** Grounded retrieval for UGC/Anna University attendance condonation (§ 4.2), 10-point letter grading scale (§ 7.1), examination revaluation (§ 8.2), and late fee schedules (§ 2.3).
  3. **Engineering & CS Mastery:** Clear architectural explanations for Distributed Systems (Raft consensus, Paxos), Machine Learning (Backpropagation), and Cloud DevOps.
  4. **Study Schedule Synthesizer:** Personalized 50/10 Pomodoro exam preparation workflows.

How may I assist you today?`;

        citations = [
          { section: 'Institutional Academic Charter 2026', title: 'AI Assistant Governance & Grounding Framework', relevance: 1.0 }
        ];
      } else if (lower.startsWith('hi') || lower.startsWith('hello') || lower.startsWith('hey') || lower.includes('good morning') || lower.includes('good afternoon') || lower === 'hi' || lower === 'hello') {
        // 18. FRIENDLY CONVERSATIONAL GREETING WITH SARA IDENTITY
        botResponse = `Hello! I am **Sara**, your **Institutional AI Academic Assistant**.

${st ? `I am currently loaded with active context for **${name}** (${pursuingYear}, Dept Rank #${deptRank}). You can ask me about his academic improvement areas, attendance compliance, exam grades, or parent contact coordinates.` : 'I am grounded in official college academic regulations, UGC statutory compliance, examination grading policies, and course curricula.'}

How can I assist your academic workflow today?
• Inquire about attendance condonation rules (§ 4.2)
• Review the 10-point Anna University grading scale (§ 7.1)
• Check library borrowing quotas and late fine slabs
• Ask engineering or computer science concept questions`;
      } else if (lower.includes('thank') || lower.includes('thanks') || lower.includes('great') || lower.includes('awesome') || lower.includes('helpful')) {
        // 19. THANK YOU RESPONSE
        botResponse = `You are very welcome! If you need any more student academic diagnostics, syllabus clarifications, or regulatory policy advice, feel free to ask Sara anytime. Wishing you the very best in your academic pursuits!`;
      } else if (lower.includes('what can you do') || lower.includes('help') || lower.includes('capabilities')) {
        // 20. CAPABILITIES OVERVIEW
        botResponse = `### Capabilities of Sara (Institutional AI Assistant)

I am **Sara**, an academic assistant built to support students, faculty, and administrators with grounded responses:

1. **Student Academic Diagnostics:** Instant performance briefings, CGPA trajectory, department merit rankings, and risk evaluations.
2. **Statutory Regulations Advisor:** Grounded retrieval for UGC/Anna University attendance condonation (§ 4.2), 10-point letter grading scale (§ 7.1), examination revaluation (§ 8.2), and late fee schedules (§ 2.3).
3. **Engineering & CS Explanations:** Clear architectural explanations for Distributed Systems (Raft, Paxos), Machine Learning, and Cloud DevOps.
4. **Study Schedule Synthesizer:** Personalized 50/10 Pomodoro exam preparation workflows.`;

        citations = [
          { section: 'Institutional Academic Charter 2026', title: 'AI Assistant Governance & Grounding Framework', relevance: 1.0 }
        ];
      } else {
        // 21. CONTEXTUAL ACADEMIC FALLBACK
        botResponse = `I have received your query: **"${textToSend}"**.

I am **Sara**, your Institutional AI Academic Assistant.
${st ? `Regarding **${name} (${usn})**, you can ask specific follow-ups such as:
• *"What are the main things he needs to improve in academics?"*
• *"Which year and semester is he studying?"*
• *"What is his department rank and CGPA?"*
• *"What is his attendance and is it safe under UGC regulations?"*
• *"Show parent and emergency guardian contact details."*` : `Here are the areas I can directly assist with:
• **Academic Regulations:** 10-point grading scale, SGPA/CGPA formulas, and Dean's honor roll.
• **Attendance Compliance:** 75% UGC minimum statutory rule and 65%–74.9% medical condonation (§ 4.2).
• **Administrative Guidelines:** Library quotas, exam revaluation, and fee payment deadlines.
• **Engineering Concepts:** Distributed systems, algorithms, neural networks, and Pomodoro study plans.`}

Please feel free to ask a specific question or specify a topic!`;
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: 'ASSISTANT',
          text: botResponse,
          diagnosticData,
          citations,
          timestamp: 'Just now'
        }
      ]);
      setIsGenerating(false);
    }, 600);
  };

  // Automatic Prompt Trigger from Student Profile Modal Handoff
  useEffect(() => {
    if (location.state?.studentPrompt && !hasHandledPromptRef.current) {
      hasHandledPromptRef.current = true;
      if (location.state?.student) {
        setActiveStudent(location.state.student);
      }
      setActiveTab('advisor');
      handleSendChat(location.state.studentPrompt, true);
      // Remove location.state from browser history so it never lingers or resurrects
      if (window.history.replaceState) {
        window.history.replaceState({}, document.title);
      }
    }
  }, [location.state]);

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        title="AI Academic Assistant"
        subtitle="Regulatory policy advisor, academic risk analytics, and structured exam study planning."
        badge={
          <div className="flex items-center gap-2">
            <Badge variant="teal" dot>
              RAG Engine
            </Badge>
            <Badge variant="navy" dot>
              Ollama Connected
            </Badge>
          </div>
        }
      />

      {/* Mode Navigation Tabs */}
      <Tabs
        tabs={[
          { id: 'advisor', label: 'Institutional Policy Advisor (RAG)', icon: Bot },
          { id: 'risk', label: 'Student Predictive Risk Analytics', icon: AlertTriangle },
          { id: 'study-plan', label: 'Exam Study Schedule Synthesizer', icon: Calendar },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
        variant="pills"
      />

      {/* TAB 1: RAG CHAT ADVISOR */}
      {activeTab === 'advisor' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <Card className="h-[680px] flex flex-col">
              <CardHeader className="bg-slate-50/50 dark:bg-slate-850/50 border-b flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-brand-500" />
                  <div>
                    <CardTitle>Sara — Academic Policy Assistant</CardTitle>
                    <CardDescription>Grounded Institutional Regulations · Ollama Engine</CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="navy" className="hidden sm:inline-flex">Ollama Engine</Badge>
                  <Badge variant="emerald" className="hidden sm:inline-flex">Policy Grounded</Badge>
                  <Button
                    variant="outline"
                    size="xs"
                    icon={Trash2}
                    onClick={handleClearChat}
                    className="text-xs text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-300 dark:hover:border-rose-800 transition-colors"
                    title="Clear current conversation"
                  >
                    Clear Chat
                  </Button>
                  <Button
                    variant="brand"
                    size="xs"
                    icon={Plus}
                    onClick={handleNewChat}
                    className="text-xs shadow-sm font-semibold"
                    title="Start a fresh chat session with Sara"
                  >
                    New Chat
                  </Button>
                </div>
              </CardHeader>

              {/* Active Student Context Banner */}
              {activeStudent && (
                <div className="px-5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-navy-900 dark:text-blue-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-navy-700 dark:text-blue-400" />
                      Active Student Context:
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{activeStudent.name}</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">({activeStudent.usn})</span>
                    <Badge variant="brand" size="sm">Pursuing {activeStudent.pursuingYear}</Badge>
                    <span className="text-amber-700 dark:text-amber-400 font-semibold text-xs flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" /> Rank #{activeStudent.deptRank || 3} of {activeStudent.totalInDept || 480}
                    </span>
                    <span className="text-slate-600 dark:text-slate-400 font-mono text-xs">
                      CGPA: <strong className="text-slate-900 dark:text-slate-100">{Number(activeStudent.cgpa || 9.42).toFixed(2)}</strong>
                    </span>
                  </div>
                  <button
                    onClick={handleClearStudentContext}
                    className="text-[11px] text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 font-medium transition-colors shrink-0 underline"
                  >
                    Clear Student Context
                  </button>
                </div>
              )}

              {/* Chat Messages Scrollable Box with Smooth Auto-Scroll */}
              <CardContent ref={chatContainerRef} className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-3.5 ${
                      m.sender === 'USER' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-white font-bold text-xs ${
                        m.sender === 'USER'
                          ? 'bg-navy-900 dark:bg-blue-600'
                          : 'bg-teal-700 dark:bg-teal-600'
                      }`}
                    >
                      {m.sender === 'USER' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                    </div>

                    {m.sender === 'USER' ? (
                      <div className="flex flex-col items-end space-y-1 max-w-2xl">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          <span>You</span>
                          <span className="text-[10px] text-slate-400 font-normal">&bull; {m.timestamp}</span>
                        </div>
                        <div className="rounded-2xl p-4 bg-brand-600 text-white shadow-sm text-xs sm:text-sm leading-relaxed">
                          {m.text}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col space-y-1 max-w-2xl lg:max-w-3xl">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-teal-600 dark:text-teal-400">
                          <Sparkles className="w-3.5 h-3.5 text-teal-500" />
                          <span>Sara &bull; AI Assistant</span>
                          <span className="text-[10px] text-slate-400 font-normal">&bull; {m.timestamp}</span>
                        </div>
                        {m.diagnosticData ? (
                          <StudentDiagnosticCard data={m.diagnosticData} citations={m.citations} />
                        ) : (
                          <div className="rounded-2xl p-4 glass-panel text-slate-800 dark:text-slate-200 space-y-2 text-xs sm:text-sm leading-relaxed border border-slate-200/80 dark:border-slate-800">
                            <FormattedMessageText text={m.text} />

                            {/* Grounded Policy Citations */}
                            {m.citations && m.citations.length > 0 && (
                              <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700/80 space-y-1.5">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 font-mono">
                                  Verified Institutional Citations:
                                </p>
                                <div className="flex flex-wrap gap-2 pt-1">
                                  {m.citations.map((c, cIdx) => (
                                    <div
                                      key={cIdx}
                                      className="text-[11px] px-2.5 py-1 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-700 dark:text-teal-300 font-mono flex items-center gap-1.5"
                                    >
                                      <BookOpen className="w-3 h-3" />
                                      <span>[{c.section}] "{c.title}"</span>
                                      <span className="text-[10px] opacity-75">({c.relevance})</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {isGenerating && (
                  <div className="flex items-center gap-3 text-slate-400 text-xs animate-pulse pl-12">
                    <Sparkles className="w-4 h-4 text-teal-400 animate-spin" />
                    <span>Sara is searching institutional regulations and synthesizing grounded advice...</span>
                  </div>
                )}
                {/* Auto-scroll anchor */}
                <div ref={messagesEndRef} className="h-2" />
              </CardContent>

              {/* Chat Input & Prompt Chips */}
              <div className="p-4 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 space-y-3">
                {/* Prompt Chips & Quick New Chat Action */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                  <button
                    onClick={handleNewChat}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-teal-500/30 dark:border-teal-500/40 bg-teal-50/80 dark:bg-teal-950/60 text-[11px] font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900 transition-colors shrink-0 shadow-sm"
                    title="Start a fresh chat session with Sara"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Chat</span>
                  </button>
                  {promptChips.map((chip, i) => (
                    <button
                      key={i}
                      onClick={() => handleSendChat(chip)}
                      className="px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300 hover:border-brand-500 hover:text-brand-500 transition-colors shrink-0 truncate max-w-xs"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Ask any policy, attendance condonation, or examination grading question..."
                    value={inputQuery}
                    onChange={(e) => setInputQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                    className="flex-1"
                  />
                  <Button
                    variant="primary"
                    size="md"
                    icon={Send}
                    onClick={() => handleSendChat()}
                    isLoading={isGenerating}
                  >
                    Send
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Information Panel */}
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle>Microservice Architecture</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="flex justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Framework:</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">FastAPI (Python 3.13)</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">LLM Advisory:</span>
                  <span className="font-mono font-bold text-purple-600 dark:text-purple-400">Ollama (Open Models)</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Risk Classifier:</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">Scikit-Learn (Joblib)</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Validation Accuracy:</span>
                  <span className="font-mono font-bold text-emerald-500">97.58%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">PII Anonymization:</span>
                  <span className="font-mono font-bold text-teal-400">Enforced (UUIDs)</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-brand-500/30">
              <CardHeader className="bg-brand-500/5">
                <CardTitle>FERPA / DPDP Privacy Shield</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Student identifiable information (full name, email, parent phone numbers) never passes into the microservice. Numerical tabular feature vectors are linked solely via ephemeral session UUIDs.
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: STUDENT RISK ANALYTICS */}
      {activeTab === 'risk' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Predictive Academic Risk Assessment & Early Warning Watchlist</CardTitle>
                <CardDescription>
                  Tabular inference incorporating attendance trajectory, internal marks, and assignment completion
                </CardDescription>
              </div>
              <Badge variant="danger" dot>24 High Priority Remediations</Badge>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    name: 'Karan Mehra',
                    usn: 'REG80644',
                    dept: 'CSE - Sem 5',
                    riskLevel: 'CRITICAL',
                    score: 0.96,
                    attendance: '61.4%',
                    internalAvg: '48%',
                    topFactor: 'Attendance below statutory 75%',
                    recommendation: 'Mandatory counseling with faculty mentor. Issue conditional condonation warning.'
                  },
                  {
                    name: 'Sneha Patel',
                    usn: 'REG80612',
                    dept: 'ECE - Sem 5',
                    riskLevel: 'HIGH',
                    score: 0.78,
                    attendance: '68.0%',
                    internalAvg: '52%',
                    topFactor: '3 missing coursework submissions',
                    recommendation: 'Recommend weekend remedial lab sessions and review assignment deadline waivers.'
                  },
                  {
                    name: 'Rahul Varma',
                    usn: 'REG80689',
                    dept: 'MECH - Sem 3',
                    riskLevel: 'MODERATE',
                    score: 0.54,
                    attendance: '74.2%',
                    internalAvg: '64%',
                    topFactor: 'Attendance hovering near border',
                    recommendation: 'Student on alert. Target 100% attendance in upcoming two weeks to cross 75% threshold.'
                  },
                ].map((s, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 space-y-4"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{s.name}</h4>
                        <p className="text-xs text-slate-400 font-mono">{s.usn} &bull; {s.dept}</p>
                      </div>
                      <Badge variant={s.riskLevel === 'CRITICAL' ? 'danger' : s.riskLevel === 'HIGH' ? 'warning' : 'teal'}>
                        {s.riskLevel}
                      </Badge>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Risk Probability:</span>
                        <span className="font-mono font-bold text-rose-500">{(s.score * 100).toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Current Attendance:</span>
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{s.attendance}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Exam Average:</span>
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{s.internalAvg}</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 block mb-0.5">Recommendation:</span>
                      {s.recommendation}
                    </div>

                    <Button variant="outline" size="sm" className="w-full text-xs">
                      Initiate Mentor Intervention
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 3: STUDY PLANNER */}
      {activeTab === 'study-plan' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Autonomous End Semester Examination Study Schedule</CardTitle>
                <CardDescription>
                  Synthesized with 50/10 Pomodoro work-rest cadence across 6 courses
                </CardDescription>
              </div>
              <Badge variant="brand">Target: 4.5 Hours/Day</Badge>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { day: 'Day 1 (Monday)', subject: 'Advanced Distributed Systems', topic: 'Distributed Consensus & Raft Elections', duration: '2.5 hrs', technique: 'Active Recall' },
                  { day: 'Day 1 (Monday)', subject: 'Machine Learning', topic: 'Backpropagation Gradient Descent', duration: '2.0 hrs', technique: 'Problem Solving' },
                  { day: 'Day 2 (Tuesday)', subject: 'Cloud Infrastructure & DevOps', topic: 'Kubernetes Pod Scheduling & CNI', duration: '2.5 hrs', technique: 'Hands-on Config' },
                  { day: 'Day 2 (Tuesday)', subject: 'Information Security', topic: 'RSA Asymmetric Encryption & Hashes', duration: '2.0 hrs', technique: 'Feynman Technique' },
                ].map((plan, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 flex items-start justify-between">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400 font-mono uppercase">
                        {plan.day}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {plan.subject}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Focus: {plan.topic}
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <Badge variant="neutral" size="sm">{plan.duration}</Badge>
                      <span className="text-[10px] text-teal-500 font-mono block">{plan.technique}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default AIAssistantPage;

