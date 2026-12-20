import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  LabelList
} from 'recharts';
import {
  User,
  BookOpen,
  CheckSquare,
  FileCheck2,
  FolderOpen,
  LayoutGrid,
  Printer,
  Sparkles,
  Phone,
  Mail,
  ShieldCheck,
  Award,
  GraduationCap,
  Upload,
  FileText,
  Layers,
  AlertCircle,
  CheckCircle2,
  Calculator,
  Trash2
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Tabs } from '../../components/ui/Tabs';
import { Modal } from '../../components/ui/Modal';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { enrichStudentProfile } from './studentEnrichment';
import { moveStudentToRecycleBin } from './studentStore';
import { cn } from '../../utils/cn';

const PROFILE_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'personal', label: 'Personal Information', icon: User },
  { id: 'academic', label: 'Academic Performance', icon: BookOpen },
  { id: 'attendance', label: 'Attendance', icon: CheckSquare },
  { id: 'examinations', label: 'Examinations', icon: FileCheck2 },
  { id: 'documents', label: 'Documents', icon: FolderOpen },
];

function getGradePointMeta(gp) {
  const val = Number(gp) || 0;
  if (val >= 10) return { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60', bar: 'bg-emerald-600', fill: '#059669' };
  if (val >= 9) return { pill: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60', bar: 'bg-blue-600', fill: '#2563EB' };
  if (val >= 8) return { pill: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800/60', bar: 'bg-teal-600', fill: '#0D9488' };
  if (val >= 7) return { pill: 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700', bar: 'bg-[#0F172A] dark:bg-slate-400', fill: '#0F172A' };
  if (val >= 6) return { pill: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60', bar: 'bg-amber-500', fill: '#D97706' };
  return { pill: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60', bar: 'bg-rose-600', fill: '#E11D48' };
}

function SemesterGradeTable({ semData }) {
  if (!semData) return null;

  if (semData.isExempted) {
    return (
      <Card className="border-l-4 border-l-amber-500 bg-amber-50/35 dark:bg-amber-950/15">
        <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base font-semibold text-[#0F172A] dark:text-white">
                {semData.semName}
              </span>
              <Badge variant="warning" size="xs">Lateral Entry Credit Transfer</Badge>
            </div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {semData.exemptionTitle}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
              {semData.exemptionReason}
            </p>
          </div>
          <div className="shrink-0 text-left sm:text-right px-4 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/60">
            <span className="block text-xs font-medium text-amber-700 dark:text-amber-400 uppercase tracking-wider">
              Credits Waived
            </span>
            <span className="font-mono text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
              {semData.creditsTransferred || 24}
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const marks = semData.marks || [];
  const totalCredits = semData.totalCredits ?? marks.reduce((sum, m) => sum + (Number(m.credits) || 0), 0);
  const earnedCredits = semData.earnedCredits ?? marks.reduce((sum, m) => sum + (m.gp > 0 ? Number(m.credits) || 0 : 0), 0);
  const totalCreditPoints = semData.totalCreditPoints ?? marks.reduce((sum, m) => sum + (Number(m.creditPoints) || 0), 0);
  const sgpa = semData.sgpa ?? (totalCredits > 0 ? totalCreditPoints / totalCredits : 0);
  const arrearCount = semData.arrearCount ?? marks.filter((m) => m.gp === 0).length;

  return (
    <Card className="overflow-hidden border-slate-200 dark:border-slate-800">
      <div className="px-5 py-3.5 bg-[#0F172A] dark:bg-[#090E1A] text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h4 className="text-base font-semibold tracking-tight">{semData.semName}</h4>
          <span className={cn(
            'inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border',
            semData.status === 'Current'
              ? 'bg-blue-600/25 text-blue-200 border-blue-400/30'
              : 'bg-emerald-600/25 text-emerald-200 border-emerald-400/30'
          )}>
            {semData.status || 'Completed'}
          </span>
          {arrearCount > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium bg-rose-600/30 text-rose-200 border border-rose-400/30">
              <AlertCircle className="w-3.5 h-3.5" />
              {arrearCount} Arrear{arrearCount > 1 ? 's' : ''} (RA)
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-mono tabular-nums">
          <span className="text-slate-300">
            Credits: <strong className="text-white">{earnedCredits}/{totalCredits}</strong>
          </span>
          <span className="text-slate-300">
            Credit Pts: <strong className="text-white">{totalCreditPoints}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-white/10 border border-white/20 text-white font-bold">
            SGPA: {Number(sgpa).toFixed(2)}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm sm:text-base min-w-[820px]">
          <thead>
            <tr className="bg-[#F8FAFC] dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              <th className="py-3.5 px-4">Code &amp; Subject</th>
              <th className="py-3.5 px-3 text-center">Credits</th>
              <th className="py-3.5 px-3 text-center">Internal (40)</th>
              <th className="py-3.5 px-3 text-center">External (60)</th>
              <th className="py-3.5 px-3 text-center">Total (100)</th>
              <th className="py-3.5 px-3 text-center">Grade</th>
              <th className="py-3.5 px-4 text-center w-44">Grade Point (10)</th>
              <th className="py-3.5 px-4 text-right">Credit Pts (Cr &times; GP)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {marks.map((m) => {
              const gpVal = typeof m.gp === 'number' ? m.gp : Number(m.gp) || 0;
              const creditPts = m.creditPoints ?? m.credits * gpVal;
              const meta = getGradePointMeta(gpVal);

              return (
                <tr key={m.code} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-mono text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-400 block">
                      {m.code}
                    </span>
                    <span className="font-medium text-[#0F172A] dark:text-slate-100">{m.subject}</span>
                  </td>
                  <td className="py-3.5 px-3 text-center font-mono font-medium tabular-nums text-slate-700 dark:text-slate-300">
                    {m.credits}
                  </td>
                  <td className="py-3.5 px-3 text-center font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {m.internal}
                  </td>
                  <td className="py-3.5 px-3 text-center font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {m.external}
                  </td>
                  <td className="py-3.5 px-3 text-center font-mono font-bold text-[#0F172A] dark:text-slate-100 tabular-nums">
                    {m.total}
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    <Badge variant={m.grade === 'RA' ? 'danger' : m.grade === 'O' ? 'success' : m.grade === 'A+' ? 'blue' : m.grade === 'A' ? 'teal' : 'neutral'} size="xs">
                      {m.grade}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-center gap-2.5">
                      <span className={cn('px-2 py-0.5 rounded-md border font-mono text-sm font-bold tabular-nums min-w-[3.1rem] text-center', meta.pill)}>
                        {gpVal.toFixed(1)}
                      </span>
                      <div className="w-16 h-2 rounded-full bg-slate-200/80 dark:bg-slate-700 overflow-hidden hidden sm:block">
                        <div
                          className={cn('h-full rounded-full transition-all', meta.bar)}
                          style={{ width: `${Math.min(100, Math.max(0, gpVal * 10))}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-[#0F172A] dark:text-slate-100 tabular-nums">
                    {creditPts.toFixed(1)}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-slate-100/80 dark:bg-slate-800/80 border-t-2 border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-[#0F172A] dark:text-slate-100">
              <td className="py-3.5 px-4">
                Semester Totals ({marks.length} Subjects)
              </td>
              <td className="py-3.5 px-3 text-center font-mono font-bold tabular-nums">
                {totalCredits}
              </td>
              <td colSpan={4} className="py-3.5 px-3 text-right font-mono text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
                SGPA = {totalCreditPoints.toFixed(1)} &divide; {totalCredits}
              </td>
              <td className="py-3.5 px-4 text-center">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#0F172A] dark:bg-blue-600 text-white font-mono font-bold tabular-nums">
                  {Number(sgpa).toFixed(2)} SGPA
                </span>
              </td>
              <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums">
                {totalCreditPoints.toFixed(1)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Card>
  );
}

function CumulativeSummaryCard({ totals, isLateralEntry }) {
  if (!totals) return null;
  return (
    <Card className="border-l-4 border-l-[#0F172A] dark:border-l-blue-500 bg-slate-100/70 dark:bg-slate-800/60">
      <CardContent className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#0F172A] dark:bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-base font-bold text-[#0F172A] dark:text-white">
              Cumulative All-Semesters Summary ({totals.gradedSemesterCount} Graded Semester{totals.gradedSemesterCount === 1 ? '' : 's'})
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              CGPA = Total Credit Points ({totals.totalCreditPoints.toFixed(1)}) &divide; Total Registered Credits ({totals.totalCreditsRegistered})
              {isLateralEntry && totals.exemptedCreditsTransferred > 0
                ? ` • ${totals.exemptedCreditsTransferred} Lateral Entry credits transferred (Sem 1 & 2 waived)`
                : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="px-3.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center">
            <span className="block text-[11px] uppercase tracking-wider text-slate-500 font-medium">Credits Earned</span>
            <span className="font-mono text-lg font-bold text-[#0F172A] dark:text-white tabular-nums">
              {totals.totalCreditsEarned} / {totals.totalCreditsRegistered}
            </span>
          </div>
          <div className="px-3.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center">
            <span className="block text-[11px] uppercase tracking-wider text-slate-500 font-medium">Credit Points</span>
            <span className="font-mono text-lg font-bold text-teal-700 dark:text-teal-400 tabular-nums">
              {totals.totalCreditPoints.toFixed(1)}
            </span>
          </div>
          <div className="px-4 py-2 rounded-lg bg-[#0F172A] dark:bg-blue-600 text-white text-center">
            <span className="block text-[11px] uppercase tracking-wider text-slate-300 dark:text-blue-100 font-medium">Cumulative CGPA</span>
            <span className="font-mono text-2xl font-bold tabular-nums">
              {totals.calculatedCgpa.toFixed(2)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ProgressionTooltip({ active, payload, isAllSemesters, overallCgpa }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  if (isAllSemesters) {
    const delta = item.delta;
    const vsCgpa = typeof item.score === 'number' ? Number((item.score - overallCgpa).toFixed(2)) : null;

    return (
      <div className="rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-3 text-white shadow-xl min-w-[230px] space-y-2">
        <div className="flex items-center justify-between gap-3 border-b border-slate-700/80 pb-1.5">
          <span className="text-sm font-bold text-white">{item.fullLabel || item.label}</span>
          <span
            className={cn(
              'px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide',
              item.arrearCount > 0
                ? 'bg-rose-500/20 text-rose-300'
                : item.status === 'Current'
                ? 'bg-blue-500/25 text-blue-200'
                : 'bg-emerald-500/20 text-emerald-300'
            )}
          >
            {item.arrearCount > 0 ? `${item.arrearCount} Arrear` : item.status === 'Current' ? 'Active' : 'Completed'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
          <span className="text-slate-400">SGPA</span>
          <span className="text-right font-mono font-bold text-white">{Number(item.score).toFixed(2)} / 10.00</span>

          <span className="text-slate-400">Credit Points</span>
          <span className="text-right font-mono text-slate-100">
            {Number(item.totalCreditPoints || 0).toFixed(1)} / {item.maxPoints} pts
          </span>

          <span className="text-slate-400">Credits</span>
          <span className="text-right font-mono text-slate-100">
            {item.earnedCredits} / {item.totalCredits} Cr
          </span>

          <span className="text-slate-400">Subjects</span>
          <span className="text-right font-mono text-slate-100">
            {item.passedCount}/{item.subjectCount} Passed
          </span>

          {item.avgMarks !== null && (
            <>
              <span className="text-slate-400">Avg Marks</span>
              <span className="text-right font-mono text-slate-100">{item.avgMarks}%</span>
            </>
          )}

          <span className="text-slate-400">vs Prev Sem</span>
          <span
            className={cn(
              'text-right font-mono font-semibold',
              delta === null
                ? 'text-slate-400'
                : delta > 0
                ? 'text-emerald-300'
                : delta < 0
                ? 'text-rose-300'
                : 'text-slate-200'
            )}
          >
            {delta === null ? 'Baseline' : `${delta > 0 ? '+' : ''}${delta.toFixed(2)}`}
          </span>

          {vsCgpa !== null && (
            <>
              <span className="text-slate-400">vs CGPA ({overallCgpa.toFixed(2)})</span>
              <span
                className={cn(
                  'text-right font-mono font-semibold',
                  vsCgpa > 0 ? 'text-teal-300' : vsCgpa < 0 ? 'text-amber-300' : 'text-slate-200'
                )}
              >
                {vsCgpa > 0 ? '+' : ''}
                {vsCgpa.toFixed(2)}
              </span>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-3 text-white shadow-xl min-w-[230px] max-w-[290px] space-y-2">
      <div className="border-b border-slate-700/80 pb-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold text-blue-300">{item.label}</span>
          <span className="px-2 py-0.5 rounded bg-slate-800 text-[11px] font-bold text-white">
            Grade: {item.grade}
          </span>
        </div>
        <p className="text-xs font-semibold text-white leading-snug mt-1">{item.subject}</p>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
        <span className="text-slate-400">Grade Point</span>
        <span className="text-right font-mono font-bold text-white">{Number(item.score).toFixed(1)} / 10</span>
        <span className="text-slate-400">Credits</span>
        <span className="text-right font-mono text-slate-100">{item.credits} Cr</span>
        <span className="text-slate-400">Credit Points</span>
        <span className="text-right font-mono text-emerald-300">
          {item.credits} × {Number(item.score).toFixed(0)} = {Number(item.creditPoints).toFixed(1)}
        </span>
        <span className="text-slate-400">Marks</span>
        <span className="text-right font-mono text-slate-100">{item.total} / 100</span>
      </div>
    </div>
  );
}

function InfoField({ label, value, mono = false }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
        {label}
      </dt>
      <dd className={cn('text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100', mono && 'font-mono')}>
        {value || '—'}
      </dd>
    </div>
  );
}

export function StudentProfileView({ student, department = null, onCloseModal = null }) {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const { user, hasRole } = useAuth();
  const canDeleteStudent = hasRole(['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'ADMINISTRATIVE_STAFF']);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedSemView, setSelectedSemView] = useState('ALL');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');

  const data = enrichStudentProfile(student, department);

  useEffect(() => {
    setSelectedSemView('ALL');
    setActiveTab('overview');
  }, [student?.usn]);

  if (!data) return null;

  const isAllSemesters = selectedSemView === 'ALL';
  const activeSemData =
    !isAllSemesters && data.semesterMarksBySem[selectedSemView]
      ? data.semesterMarksBySem[selectedSemView]
      : data.semesterMarksBySem[data.baseSem] ||
        Object.values(data.semesterMarksBySem)[0] ||
        { marks: [] };

  let prevGradedSgpa = null;
  const enrichedSgpaHistory = data.sgpaHistory.map((h) => {
    const semMarks = data.semesterMarksBySem[h.semNum]?.marks || [];
    const subjectCount = semMarks.length;
    const passedCount = semMarks.filter((m) => m.gp > 0).length;
    const avgMarks =
      subjectCount > 0
        ? Math.round(semMarks.reduce((acc, m) => acc + (Number(m.total) || 0), 0) / subjectCount)
        : null;
    const maxPoints = (h.totalCredits || 0) * 10;
    const delta =
      !h.isExempted && typeof h.sgpa === 'number' && prevGradedSgpa !== null
        ? Number((h.sgpa - prevGradedSgpa).toFixed(2))
        : null;
    if (!h.isExempted && typeof h.sgpa === 'number') {
      prevGradedSgpa = h.sgpa;
    }
    return {
      ...h,
      subjectCount,
      passedCount,
      avgMarks,
      maxPoints,
      delta,
    };
  });

  const totalSubjectsCount = enrichedSgpaHistory.reduce((acc, h) => acc + (h.isExempted ? 0 : h.subjectCount), 0);
  const totalMaxPoints = data.academicTotals.totalCreditsRegistered * 10;
  const hasAnyArrearSem = enrichedSgpaHistory.some((h) => !h.isExempted && h.arrearCount > 0);

  const sgpaChartData = enrichedSgpaHistory
    .filter((h) => !h.isExempted && typeof h.sgpa === 'number')
    .map((h) => ({
      label: h.sem,
      fullLabel: `Semester ${h.semNum}`,
      score: h.sgpa,
      barLabel: h.sgpa.toFixed(2),
      status: h.status,
      totalCredits: h.totalCredits,
      earnedCredits: h.earnedCredits,
      totalCreditPoints: h.totalCreditPoints,
      maxPoints: h.maxPoints,
      subjectCount: h.subjectCount,
      passedCount: h.passedCount,
      arrearCount: h.arrearCount,
      avgMarks: h.avgMarks,
      delta: h.delta,
      fill: h.arrearCount > 0 ? '#E11D48' : h.status === 'Current' ? '#2563EB' : '#0F172A',
    }));

  const subjectChartData =
    !isAllSemesters && !activeSemData?.isExempted
      ? (activeSemData.marks || []).map((m) => ({
          label: m.code,
          subject: m.subject,
          score: Number(m.gp) || 0,
          barLabel: `${Number(m.gp) || 0} (${m.grade})`,
          grade: m.grade,
          credits: m.credits,
          creditPoints: m.creditPoints,
          total: m.total,
          fill: getGradePointMeta(m.gp).fill,
        }))
      : [];

  const activeChartData = isAllSemesters ? sgpaChartData : subjectChartData;

  const initials = data.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const handleLaunchAIAssistant = () => {
    const admissionRouteDesc = data.isLateralEntry
      ? `Direct Lateral Entry into 2nd Year (Semester 3) after completing 11th & 12th Std (HSC PCM with ${data.priorEducation?.twelfthPercentage}). Semesters 1 & 2 statutorily waived with 24 credits.`
      : `Regular Admission into 1st Year (Semester 1) after 10th Std SSLC (${data.priorEducation?.tenthPercentage}). Full 3-year diploma curriculum.`;

    const schoolingDesc = data.isLateralEntry
      ? `10th: ${data.priorEducation?.tenthSchool} (${data.priorEducation?.tenthPercentage}, ${data.priorEducation?.tenthBoard}, ${data.priorEducation?.tenthPassingYear}) | 12th: ${data.priorEducation?.twelfthSchool} (${data.priorEducation?.twelfthPercentage}, ${data.priorEducation?.twelfthBoard}, ${data.priorEducation?.twelfthPassingYear})`
      : `10th: ${data.priorEducation?.tenthSchool} (${data.priorEducation?.tenthPercentage}, ${data.priorEducation?.tenthBoard}, ${data.priorEducation?.tenthPassingYear})`;

    const promptText = `Hello Sara, please provide a comprehensive academic diagnostic status report for student ${data.name} (USN: ${data.usn}, Roll No: ${data.rollNo}, DOB: ${data.dob} [Age: ${data.age}], Community: ${data.community}), currently pursuing ${data.pursuingYear} (${data.semester}) in ${data.departmentName}. Admission Route: ${data.admissionType} — ${admissionRouteDesc}. Pre-Admission Schooling Record: ${schoolingDesc}. The student holds Department Rank #${data.deptRank} of ${data.totalInDept} with a Cumulative CGPA of ${data.cgpa}, Current SGPA of ${data.sgpa}, Term Attendance of ${data.attendance}%, and is in "${data.status}" status. Student Contact: ${data.studentPhone} (${data.studentEmail}). Parent / Guardian: ${data.parentName} (${data.parentRelation}, Phone: ${data.parentPhone}).`;

    if (onCloseModal) onCloseModal();
    navigate('/ai-assistant', {
      state: {
        studentPrompt: promptText,
        student: data,
      },
    });
  };

  const handleConfirmDelete = () => {
    moveStudentToRecycleBin(student, {
      deletedBy: user?.fullName || user?.name || user?.role || 'Staff Administrator',
      reason: deleteReason,
    });
    setIsDeleteModalOpen(false);
    setDeleteReason('');
    notify.success(`Moved ${data.name} (${data.usn}) to the Recycle Bin. You can restore it anytime.`);
    if (onCloseModal) {
      onCloseModal();
    } else {
      navigate('/students');
    }
  };

  const standingVariant =
    data.status.includes("Dean") || data.status.includes('Distinction')
      ? 'success'
      : data.status.includes('Watchlist') || data.attendance < 75
      ? 'danger'
      : 'brand';

  return (
    <div className="space-y-6">
      {/* Compact Institutional Identity Summary Header */}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-900 dark:bg-brand-600 text-white flex items-center justify-center text-base font-semibold shrink-0">
                {initials}
              </div>

              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                    {data.name}
                  </h2>
                  <Badge variant={standingVariant} dot size="xs">
                    {data.status}
                  </Badge>
                  <Badge variant={data.isLateralEntry ? 'warning' : 'blue'} size="xs">
                    {data.admissionType}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                    USN: {data.usn}
                  </span>
                  <span>&bull;</span>
                  <span className="font-mono">Roll: {data.rollNo}</span>
                  <span>&bull;</span>
                  <span>{data.departmentName}</span>
                  <span>&bull;</span>
                  <span>{data.pursuingYear} ({data.semester}, Sec {data.section})</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button variant="outline" size="sm" icon={Printer} onClick={() => window.print()}>
                Print Transcript
              </Button>
              <Button variant="primary" size="sm" icon={Sparkles} onClick={handleLaunchAIAssistant}>
                Ask AI Advisor
              </Button>
              {canDeleteStudent && (
                <Button
                  variant="outline"
                  size="sm"
                  icon={Trash2}
                  onClick={() => setIsDeleteModalOpen(true)}
                  className="border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  Delete
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Organized 6-Tab Navigation */}
      <Tabs
        tabs={PROFILE_TABS}
        activeTab={activeTab}
        onChange={setActiveTab}
        variant="underline"
      />

      {/* ===================================================================== */}
      {/* TAB 1: OVERVIEW                                                       */}
      {/* ===================================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Cumulative CGPA"
              value={data.cgpa.toFixed(2)}
              subtitle={`Dept Rank #${data.deptRank} of ${data.totalInDept}`}
              icon={Award}
              color="brand"
            />
            <StatCard
              title="Current SGPA"
              value={data.sgpa.toFixed(2)}
              subtitle={data.semester}
              icon={GraduationCap}
              color="navy"
            />
            <StatCard
              title="Term Attendance"
              value={`${data.attendance}%`}
              subtitle={data.attendance >= 75 ? 'Statutory Safe (≥75%)' : 'Below 75% Cutoff'}
              icon={CheckSquare}
              color={data.attendance >= 75 ? 'teal' : 'rose'}
            />
            <StatCard
              title="Internal Avg (CIA)"
              value={`${data.internalMarksAvg}%`}
              subtitle="CAT-1, CAT-2 & Quiz"
              icon={BookOpen}
              color="emerald"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Enrollment & Standing Summary</CardTitle>
                  <CardDescription>Institutional cohort track and statutory compliance</CardDescription>
                </div>
                <Badge variant="neutral" size="xs">Demonstration Record</Badge>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-2 gap-4">
                  <InfoField label="Admission Pathway" value={data.entryYear} />
                  <InfoField label="Program Duration" value={data.totalProgramDuration} />
                  <InfoField label="Faculty Advisor" value={data.advisor} />
                  <InfoField label="Fee Account Status" value={data.feeStatus} />
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Honors & Co-Curricular Highlights</CardTitle>
                  <CardDescription>Verified institutional milestones</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                  {data.achievements.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Award className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: PERSONAL INFORMATION                                           */}
      {/* ===================================================================== */}
      {activeTab === 'personal' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Statutory Identity & Demographics</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <InfoField label="Full Legal Name" value={data.name} />
                <InfoField label="Gender" value={data.gender} />
                <InfoField label="Date of Birth (Age)" value={`${data.dob} (${data.age} yrs)`} />
                <InfoField label="Community Category" value={data.community} />
                <InfoField label="University Serial No (USN)" value={data.usn} mono />
                <InfoField label="Class Register Roll No" value={data.rollNo} mono />
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contact & Guardian Directory</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <InfoField
                  label="Student Phone"
                  value={
                    <a href={`tel:${data.studentPhone}`} className="text-brand-600 dark:text-brand-400 hover:underline inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" />
                      {data.studentPhone}
                    </a>
                  }
                  mono
                />
                <InfoField
                  label="Institutional Email"
                  value={
                    <a href={`mailto:${data.studentEmail}`} className="text-brand-600 dark:text-brand-400 hover:underline inline-flex items-center gap-1.5 break-all">
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      {data.studentEmail}
                    </a>
                  }
                />
                <InfoField label="Parent / Guardian Name" value={`${data.parentName} (${data.parentRelation})`} />
                <InfoField
                  label="Guardian Emergency Phone"
                  value={
                    <a href={`tel:${data.parentPhone}`} className="text-brand-600 dark:text-brand-400 hover:underline inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" />
                      {data.parentPhone}
                    </a>
                  }
                  mono
                />
              </dl>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: ACADEMIC PERFORMANCE (SUBJECT-WISE & ALL-SEMESTER GRADE PTS)   */}
      {/* ===================================================================== */}
      {activeTab === 'academic' && (
        <div className="space-y-6">
          {/* Curriculum Scheme & Regulation Mapping Notice (Phase 10 Integration) */}
          <Card className="border-l-4 border-l-blue-600 bg-blue-50/35 dark:bg-blue-950/15">
            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-[#0F172A] dark:text-white">
                  Applicable Curriculum &amp; Scheme Context
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  Cohort Track: <strong>{data.admissionType}</strong> &bull; Batch Year mapped in Student Management &bull; Subject-wise grade points below currently use demonstration CBCS records pending official PSG Polytechnic 2021/2024 Scheme syllabus PDF import.
                </p>
              </div>
              <Button variant="outline" size="xs" onClick={() => navigate('/subjects')}>
                Official Curriculum
              </Button>
            </CardContent>
          </Card>

          {/* 4 Color-Coded Academic Summary Widgets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Cumulative CGPA"
              value={data.academicTotals.calculatedCgpa.toFixed(2)}
              subtitle={`${data.academicTotals.gradedSemesterCount} graded semester${data.academicTotals.gradedSemesterCount === 1 ? '' : 's'} (Scale 10)`}
              icon={Award}
              color="brand"
            />
            <StatCard
              title="Credits Earned"
              value={`${data.academicTotals.totalCreditsEarned} / ${data.academicTotals.totalCreditsRegistered}`}
              subtitle={
                data.academicTotals.exemptedCreditsTransferred > 0
                  ? `+${data.academicTotals.exemptedCreditsTransferred} Lateral transferred`
                  : 'Registered curriculum credits'
              }
              icon={GraduationCap}
              color="navy"
            />
            <StatCard
              title="Total Credit Points"
              value={data.academicTotals.totalCreditPoints.toFixed(1)}
              subtitle="Sum of (Credits × Grade Pt)"
              icon={Calculator}
              color="teal"
            />
            <StatCard
              title="Active Arrears (RA)"
              value={data.academicTotals.totalArrears}
              subtitle={data.academicTotals.overallStatus}
              icon={data.academicTotals.totalArrears > 0 ? AlertCircle : CheckCircle2}
              color={data.academicTotals.totalArrears > 0 ? 'rose' : 'emerald'}
            />
          </div>

          {/* Clickable Semester Progression Strip */}
          <Card>
            <CardHeader className="flex-wrap">
              <div>
                <CardTitle>Semester SGPA Progression</CardTitle>
                <CardDescription>
                  Click any semester card to inspect subject-wise grade points, or keep All Semesters selected for cumulative CGPA trend
                </CardDescription>
              </div>
              <Badge variant="navy">{data.admissionType} Track</Badge>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedSemView('ALL')}
                  className={cn(
                    'text-left p-3.5 rounded-xl border transition-colors border-l-4 flex flex-col justify-between gap-2',
                    isAllSemesters
                      ? 'bg-[#0F172A] text-white border-[#0F172A] border-l-blue-400 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 border-l-[#0F172A] hover:border-slate-400'
                  )}
                >
                  <div className="flex items-center justify-between gap-1 text-xs">
                    <span className={cn('font-semibold flex items-center gap-1', isAllSemesters ? 'text-slate-100' : 'text-slate-700 dark:text-slate-300')}>
                      <Layers className="w-3.5 h-3.5 shrink-0" />
                      All Semesters
                    </span>
                    <span className={cn('text-[10px] font-bold uppercase tracking-wide', isAllSemesters ? 'text-blue-300' : 'text-slate-500')}>
                      CGPA
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className={cn('text-2xl font-bold font-mono tabular-nums', isAllSemesters ? 'text-white' : 'text-[#0F172A] dark:text-white')}>
                      {data.academicTotals.calculatedCgpa.toFixed(2)}
                    </span>
                    <span className={cn('text-[11px] font-semibold', isAllSemesters ? 'text-emerald-300' : 'text-emerald-700 dark:text-emerald-400')}>
                      {data.academicTotals.totalArrears > 0 ? `${data.academicTotals.totalArrears} RA` : 'All Pass'}
                    </span>
                  </div>
                  <div className={cn('text-xs font-mono space-y-0.5 pt-1.5 border-t', isAllSemesters ? 'border-slate-700/80 text-slate-300' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400')}>
                    <div>{data.academicTotals.totalCreditsEarned}/{data.academicTotals.totalCreditsRegistered} Cr &bull; {totalSubjectsCount} Subj</div>
                    <div>{data.academicTotals.totalCreditPoints.toFixed(1)}/{totalMaxPoints} pts</div>
                  </div>
                </button>

                {enrichedSgpaHistory.map((h) => {
                  const isActive = selectedSemView === h.semNum;
                  const hasArrear = !h.isExempted && h.arrearCount > 0;
                  return (
                    <button
                      key={h.sem}
                      type="button"
                      onClick={() => setSelectedSemView(h.semNum)}
                      className={cn(
                        'text-left p-3.5 rounded-xl border transition-colors border-l-4 flex flex-col justify-between gap-2',
                        isActive
                          ? 'bg-[#0F172A] text-white border-[#0F172A] border-l-blue-400 shadow-xs'
                          : hasArrear
                          ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800/60 border-l-rose-600 hover:border-rose-400'
                          : h.isExempted
                          ? 'bg-amber-50/45 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/60 border-l-amber-500 hover:border-amber-400'
                          : h.status === 'Current'
                          ? 'bg-blue-50/45 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800/60 border-l-blue-600 hover:border-blue-400'
                          : 'bg-emerald-50/35 dark:bg-emerald-950/15 border-emerald-200/80 dark:border-emerald-800/50 border-l-emerald-600 hover:border-emerald-400'
                      )}
                    >
                      <div className="flex items-center justify-between gap-1 text-xs">
                        <span className={cn('font-semibold', isActive ? 'text-slate-100' : 'text-slate-800 dark:text-slate-200')}>
                          {h.sem}
                        </span>
                        {h.isExempted ? (
                          <span className={cn('text-[10px] font-bold uppercase tracking-wide', isActive ? 'text-amber-300' : 'text-amber-700 dark:text-amber-400')}>Waived</span>
                        ) : hasArrear ? (
                          <span className={cn('text-[10px] font-bold uppercase tracking-wide', isActive ? 'text-rose-300' : 'text-rose-700 dark:text-rose-400')}>{h.arrearCount} RA</span>
                        ) : h.status === 'Current' ? (
                          <span className={cn('text-[10px] font-bold uppercase tracking-wide', isActive ? 'text-blue-300' : 'text-blue-700 dark:text-blue-400')}>Active</span>
                        ) : (
                          <span className={cn('text-[10px] font-bold uppercase tracking-wide', isActive ? 'text-emerald-300' : 'text-emerald-700 dark:text-emerald-400')}>Done</span>
                        )}
                      </div>

                      <div className="flex items-baseline justify-between gap-2">
                        <span className={cn('text-2xl font-bold font-mono tabular-nums', isActive ? 'text-white' : 'text-[#0F172A] dark:text-white')}>
                          {h.isExempted || h.sgpa === null ? 'Exempt' : h.sgpa.toFixed(2)}
                        </span>
                        {!h.isExempted && h.sgpa !== null && (
                          <span
                            className={cn(
                              'text-[11px] font-mono font-semibold',
                              h.delta === null
                                ? isActive ? 'text-slate-300' : 'text-slate-500'
                                : h.delta > 0
                                ? isActive ? 'text-emerald-300' : 'text-emerald-700 dark:text-emerald-400'
                                : h.delta < 0
                                ? isActive ? 'text-rose-300' : 'text-rose-700 dark:text-rose-400'
                                : isActive ? 'text-slate-300' : 'text-slate-500'
                            )}
                          >
                            {h.delta === null ? 'Base' : `${h.delta > 0 ? '+' : ''}${h.delta.toFixed(2)} ${h.delta > 0 ? '↑' : h.delta < 0 ? '↓' : '→'}`}
                          </span>
                        )}
                      </div>

                      <div className={cn('text-xs font-mono space-y-0.5 pt-1.5 border-t', isActive ? 'border-slate-700/80 text-slate-300' : 'border-slate-200/80 dark:border-slate-700/80 text-slate-600 dark:text-slate-400')}>
                        {h.isExempted ? (
                          <>
                            <div>24 Cr Transferred</div>
                            <div>DOTE Lateral Waiver</div>
                          </>
                        ) : (
                          <>
                            <div>{h.earnedCredits}/{h.totalCredits} Cr &bull; {h.subjectCount} Subj</div>
                            <div>{Number(h.totalCreditPoints || 0).toFixed(1)}/{h.maxPoints} pts</div>
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Grade Point / SGPA Visual Chart */}
              {activeChartData.length > 0 && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-slate-100">
                        {isAllSemesters
                          ? 'Semester-Wise SGPA Trend (10-Point Scale)'
                          : `${activeSemData.semName} — Subject Grade Points (10-Point Scale)`}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {isAllSemesters
                          ? 'Exact bar values shown above each semester; dashed line marks your cumulative CGPA'
                          : 'Hover any subject bar for credits, grade points (C × GP), and total marks'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-300">
                      {isAllSemesters ? (
                        <>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-xs bg-[#0F172A] dark:bg-slate-200" />
                            Completed
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-xs bg-blue-600" />
                            Active Sem
                          </span>
                          {hasAnyArrearSem && (
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-xs bg-rose-600" />
                              Has Arrear
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1.5 font-mono text-teal-700 dark:text-teal-400 font-semibold">
                            <span className="w-3.5 border-t-2 border-dashed border-teal-600" />
                            CGPA {data.academicTotals.calculatedCgpa.toFixed(2)}
                          </span>
                        </>
                      ) : (
                        <span className="font-mono text-sm font-semibold text-blue-700 dark:text-blue-400">
                          Sem SGPA: {Number(activeSemData.sgpa).toFixed(2)} / 10.00
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="h-[250px] w-full text-[#0F172A] dark:text-slate-100">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={activeChartData} margin={{ top: 26, right: 20, left: -10, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis
                          dataKey="label"
                          tick={{ fill: '#334155', fontSize: 12, fontWeight: 600 }}
                          axisLine={{ stroke: '#cbd5e1' }}
                          tickLine={false}
                        />
                        <YAxis
                          domain={[0, 10]}
                          ticks={[0, 2, 4, 6, 8, 10]}
                          tick={{ fill: '#475569', fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <ReferenceLine
                          y={isAllSemesters ? data.academicTotals.calculatedCgpa : Number(activeSemData.sgpa)}
                          stroke="#0D9488"
                          strokeDasharray="5 4"
                          strokeWidth={1.75}
                          label={{
                            value: isAllSemesters
                              ? `CGPA ${data.academicTotals.calculatedCgpa.toFixed(2)}`
                              : `SGPA ${Number(activeSemData.sgpa).toFixed(2)}`,
                            position: 'insideTopRight',
                            fill: '#0F766E',
                            fontSize: 11,
                            fontWeight: 700,
                          }}
                        />
                        <Tooltip
                          cursor={{ fill: 'rgba(148, 163, 184, 0.14)' }}
                          content={
                            <ProgressionTooltip
                              isAllSemesters={isAllSemesters}
                              overallCgpa={data.academicTotals.calculatedCgpa}
                            />
                          }
                        />
                        <Bar dataKey="score" radius={[6, 6, 0, 0]} barSize={isAllSemesters ? 48 : 42}>
                          <LabelList
                            dataKey="barLabel"
                            position="top"
                            offset={8}
                            style={{ fill: 'currentColor', fontSize: 12, fontWeight: 700, fontFamily: 'ui-monospace, monospace' }}
                          />
                          {activeChartData.map((entry, idx) => (
                            <Cell key={`cell-${idx}`} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Subject-Wise Grade Point Breakdown (Single Sem or All Semesters Stacked) */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-white">
                  {isAllSemesters
                    ? 'All Semesters — Subject-Wise Grade Points'
                    : `${activeSemData.semName} — Subject-Wise Grade Points`}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  Grade points on the 10-point CBCS scale (O: 10, A+: 9, A: 8, B+: 7, B: 6, RA: 0)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedSemView('ALL')}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition-colors',
                    isAllSemesters
                      ? 'bg-[#0F172A] text-white border-[#0F172A] dark:bg-blue-600 dark:border-blue-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                  )}
                >
                  All Semesters
                </button>
                {data.allSemesters.map((semNum) => {
                  const semInfo = data.semesterMarksBySem[semNum];
                  const isActive = selectedSemView === semNum;
                  return (
                    <button
                      key={semNum}
                      type="button"
                      onClick={() => setSelectedSemView(semNum)}
                      className={cn(
                        'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-mono font-semibold border transition-colors',
                        isActive
                          ? 'bg-[#0F172A] text-white border-[#0F172A] dark:bg-blue-600 dark:border-blue-600'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                      )}
                    >
                      Sem {semNum}{semInfo?.isExempted ? ' (Waived)' : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {isAllSemesters ? (
              <div className="space-y-5">
                {data.allSemesters.map((semNum) => (
                  <SemesterGradeTable key={semNum} semData={data.semesterMarksBySem[semNum]} />
                ))}
                <CumulativeSummaryCard totals={data.academicTotals} isLateralEntry={data.isLateralEntry} />
              </div>
            ) : (
              <SemesterGradeTable semData={activeSemData} />
            )}
          </div>

          {/* Pre-Admission Schooling Credentials */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>10th Standard (SSLC) Record</CardTitle>
                  <CardDescription>Pre-admission secondary schooling credentials</CardDescription>
                </div>
                <Badge variant="success">{data.priorEducation?.tenthPercentage}</Badge>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <InfoField label="School Name" value={data.priorEducation?.tenthSchool} />
                  </div>
                  <InfoField label="Examination Board" value={data.priorEducation?.tenthBoard} />
                  <InfoField label="Passing Year" value={data.priorEducation?.tenthPassingYear} mono />
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>
                    {data.isLateralEntry ? '12th HSC / Lateral Entry Pathway' : 'Regular 3-Year Curriculum Track'}
                  </CardTitle>
                  <CardDescription>Admission classification &amp; credit rules</CardDescription>
                </div>
                <Badge variant={data.isLateralEntry ? 'warning' : 'blue'}>
                  {data.admissionType}
                </Badge>
              </CardHeader>
              <CardContent>
                {data.isLateralEntry ? (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <InfoField label="Higher Secondary School" value={data.priorEducation?.twelfthSchool} />
                    </div>
                    <InfoField label="Board / Stream" value={data.priorEducation?.twelfthBoard} />
                    <InfoField label="Score & Year" value={`${data.priorEducation?.twelfthPercentage} (${data.priorEducation?.twelfthPassingYear})`} mono />
                    <div className="sm:col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm text-amber-700 dark:text-amber-300">
                      {data.priorEducation?.exemptionStatus}
                    </div>
                  </dl>
                ) : (
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    Enrolled via Regular Admission directly into Semester 1 following 10th SSLC completion. Completing the full 6-semester curriculum across 3 academic years.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: ATTENDANCE                                                     */}
      {/* ===================================================================== */}
      {activeTab === 'attendance' && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Subject-Wise Attendance Breakdown</CardTitle>
              <CardDescription>Minimum 75% attendance required per subject for End-Semester Exam eligibility</CardDescription>
            </div>
            <Badge variant={data.attendance >= 75 ? 'success' : 'danger'} dot>
              Aggregate: {data.attendance}%
            </Badge>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 dark:divide-slate-800 py-2">
            {data.attendanceBreakdown.map((item) => (
              <div key={item.code} className="py-3.5 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-brand-600 dark:text-brand-400">
                      {item.code}
                    </span>
                    <span className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-sm text-slate-500 tabular-nums">
                      {item.attended} / {item.conducted} hrs
                    </span>
                    <Badge
                      variant={item.percentage >= 85 ? 'success' : item.percentage >= 75 ? 'brand' : 'danger'}
                      size="xs"
                    >
                      {item.percentage}% &bull; {item.status}
                    </Badge>
                  </div>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all',
                      item.percentage >= 85 ? 'bg-emerald-600' : item.percentage >= 75 ? 'bg-brand-600' : 'bg-rose-600'
                    )}
                    style={{ width: `${Math.min(100, item.percentage)}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: EXAMINATIONS                                                   */}
      {/* ===================================================================== */}
      {activeTab === 'examinations' && (
        <div className="space-y-6">
          {/* Semester Switcher & Semester-End Ledger */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-white">
                  Semester-End Examination Marks &amp; Grade Points
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  Switch between individual semesters or inspect All Semesters together
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedSemView('ALL')}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition-colors',
                    isAllSemesters
                      ? 'bg-[#0F172A] text-white border-[#0F172A] dark:bg-blue-600 dark:border-blue-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                  )}
                >
                  All Semesters
                </button>
                {data.allSemesters.map((semNum) => {
                  const semInfo = data.semesterMarksBySem[semNum];
                  const isActive = selectedSemView === semNum;
                  return (
                    <button
                      key={semNum}
                      type="button"
                      onClick={() => setSelectedSemView(semNum)}
                      className={cn(
                        'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-mono font-semibold border transition-colors',
                        isActive
                          ? 'bg-[#0F172A] text-white border-[#0F172A] dark:bg-blue-600 dark:border-blue-600'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                      )}
                    >
                      Sem {semNum}{semInfo?.isExempted ? ' (Waived)' : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {isAllSemesters ? (
              <div className="space-y-5">
                {data.allSemesters.map((semNum) => (
                  <SemesterGradeTable key={semNum} semData={data.semesterMarksBySem[semNum]} />
                ))}
                <CumulativeSummaryCard totals={data.academicTotals} isLateralEntry={data.isLateralEntry} />
              </div>
            ) : (
              <SemesterGradeTable semData={activeSemData} />
            )}
          </div>

          {/* Continuous Internal Assessment (CIA) Table */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Continuous Internal Assessment (CIA)</CardTitle>
                <CardDescription>Active term CAT-1, CAT-2, and Quiz evaluations</CardDescription>
              </div>
              <Badge variant="teal">Avg: {data.internalMarksAvg}%</Badge>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Subject</th>
                      <th className="py-3 px-4 text-center">CAT-1 (50)</th>
                      <th className="py-3 px-4 text-center">CAT-2 (50)</th>
                      <th className="py-3 px-4 text-center">Quiz / Lab (20)</th>
                      <th className="py-3 px-4 text-center">CIA Weight (40)</th>
                      <th className="py-3 px-4 text-right">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {data.internalMarks.map((m) => (
                      <tr key={m.code} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4">
                          <span className="font-mono text-[11px] font-semibold text-brand-600 dark:text-brand-400 block">
                            {m.code}
                          </span>
                          <span className="font-medium text-slate-900 dark:text-slate-100">{m.name}</span>
                        </td>
                        <td className="py-3 px-4 text-center font-mono">{m.cat1}</td>
                        <td className="py-3 px-4 text-center font-mono">{m.cat2}</td>
                        <td className="py-3 px-4 text-center font-mono">{m.quiz}</td>
                        <td className="py-3 px-4 text-center font-mono font-semibold">{m.normalized}</td>
                        <td className="py-3 px-4 text-right">
                          <Badge variant="teal" size="xs">{m.grade}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 6: DOCUMENTS                                                      */}
      {/* ===================================================================== */}
      {activeTab === 'documents' && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Digital Document Vault</CardTitle>
              <CardDescription>Admission, statutory quota, and verification certificates (Demonstration Records)</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              icon={Upload}
              onClick={() => notify.info('Document upload queue ready for backend attachment.')}
            >
              Upload Document
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Document Name</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Uploaded / Verified</th>
                    <th className="py-3 px-4">File</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.documents.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>{doc.name}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{doc.category}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-500">{doc.uploadedOn}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-500">{doc.fileSize}</td>
                      <td className="py-3 px-4">
                        <Badge variant={doc.status === 'VERIFIED' ? 'success' : 'warning'} dot size="xs">
                          {doc.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant={doc.imageDataUrl ? 'outline' : 'ghost'}
                          size="xs"
                          onClick={() => {
                            if (doc.imageDataUrl) {
                              setPreviewDoc(doc);
                            } else {
                              notify.info(`Viewing metadata for ${doc.name}.`);
                            }
                          }}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
      {/* Move to Recycle Bin Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeleteReason('');
        }}
        size="md"
        title="Move Student Record to Recycle Bin?"
        description="This will remove the student from active lists without erasing their data permanently."
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsDeleteModalOpen(false);
                setDeleteReason('');
              }}
            >
              Cancel
            </Button>
            <Button variant="danger" size="sm" icon={Trash2} onClick={handleConfirmDelete}>
              Move to Recycle Bin
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="rounded-lg border border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/30 p-3.5 text-sm">
            <p className="font-bold text-slate-900 dark:text-white">{data.name}</p>
            <p className="text-xs font-mono text-slate-600 dark:text-slate-300 mt-0.5">
              USN: {data.usn} &bull; {data.departmentName} &bull; {data.pursuingYear}
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="delete-student-reason"
              className="text-sm font-medium text-slate-700 dark:text-slate-200 block"
            >
              Reason for deletion <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              id="delete-student-reason"
              type="text"
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              placeholder="e.g. Duplicate entry, wrong scan, transferred out..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            You can restore this record anytime (or delete it permanently) from <strong>Recycle Bin</strong> in the sidebar.
          </p>
        </div>
      </Modal>

      {/* Scanned Paper Record Preview Modal */}
      <Modal
        isOpen={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        size="xl"
        title={previewDoc?.name || 'Document Preview'}
        description={
          previewDoc?.engine
            ? `Uploaded ${previewDoc.uploadedOn} • Read via ${previewDoc.engine} • Human Verified`
            : `Uploaded ${previewDoc?.uploadedOn || ''}`
        }
        footer={
          <Button variant="outline" size="sm" onClick={() => setPreviewDoc(null)}>
            Close Preview
          </Button>
        }
      >
        {previewDoc?.imageDataUrl && (
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-3 flex items-center justify-center max-h-[65vh] overflow-auto">
            <img
              src={previewDoc.imageDataUrl}
              alt={previewDoc.name}
              className="max-w-full rounded shadow-xs object-contain"
            />
          </div>
        )}
      </Modal>
    </div>
  );
}

export default StudentProfileView;
