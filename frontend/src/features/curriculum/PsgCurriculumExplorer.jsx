import React, { useState, useMemo } from 'react';
import {
  Building2,
  Layers,
  BookOpen,
  Calculator,
  FileText,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Search,
  Info,
  History,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Tabs } from '../../components/ui/Tabs';
import { Modal } from '../../components/ui/Modal';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import {
  PSG_VERIFICATION_STATUSES,
  PSG_CURRICULUM_SOURCES,
  PSG_DEPARTMENTS,
  PSG_SCHEMES,
  PSG_SUBJECTS,
  PSG_ELECTIVES,
  PSG_ASSESSMENT_STRUCTURE,
} from './psgOfficialData';
import { calculateCurriculumCredits } from './creditEngine';
import { cn } from '../../utils/cn';

const EXPLORER_TABS = [
  { id: 'departments', label: 'Department Directory', icon: Building2 },
  { id: 'schemes', label: 'Academic Schemes', icon: Layers },
  { id: 'explorer', label: 'Curriculum Explorer', icon: BookOpen },
  { id: 'credits', label: 'Credit Summary', icon: Calculator },
  { id: 'electives', label: 'Electives & Sources', icon: FileText },
  { id: 'admin', label: 'Admin Review', icon: ShieldCheck },
];

function StatusBadge({ status }) {
  const meta = PSG_VERIFICATION_STATUSES[status] || { label: status, variant: 'neutral' };
  return <Badge variant={meta.variant} size="xs">{meta.label}</Badge>;
}

export function PsgCurriculumExplorer() {
  const { notify } = useNotification();
  const { hasRole } = useAuth();
  const isAdmin = hasRole(['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'ADMINISTRATIVE_STAFF']);

  const [subTab, setSubTab] = useState('departments');
  const [fundingFilter, setFundingFilter] = useState('ALL');
  const [selectedDept, setSelectedDept] = useState('DME');
  const [selectedScheme, setSelectedScheme] = useState('SCH-2024');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [selectedSem, setSelectedSem] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState(null);

  // Admin local review state (audit preview — does NOT touch DB)
  const [reviewLog, setReviewLog] = useState([]);
  const [approvedIds, setApprovedIds] = useState([]);
  const [calcHistory, setCalcHistory] = useState([]);

  const filteredDepts = useMemo(() => {
    if (fundingFilter === 'ALL') return PSG_DEPARTMENTS;
    return PSG_DEPARTMENTS.filter((d) => d.fundingMode === fundingFilter);
  }, [fundingFilter]);

  const activeSchemeObj = useMemo(
    () => PSG_SCHEMES.find((s) => s.id === selectedScheme) || PSG_SCHEMES[2],
    [selectedScheme]
  );

  const explorerSubjects = useMemo(() => {
    return PSG_SUBJECTS.filter((s) => {
      if (selectedDept !== 'ALL' && s.deptCode !== selectedDept) return false;
      if (selectedScheme !== 'ALL' && s.schemeId !== selectedScheme) return false;
      if (selectedYear !== 'ALL' && String(s.yearOfStudy) !== String(selectedYear)) return false;
      if (selectedSem !== 'ALL' && String(s.semester) !== String(selectedSem)) return false;
      const q = searchQuery.trim().toLowerCase();
      if (q && !s.title.toLowerCase().includes(q) && !s.classification.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [selectedDept, selectedScheme, selectedYear, selectedSem, searchQuery]);

  const creditReport = useMemo(
    () =>
      calculateCurriculumCredits({
        subjects: explorerSubjects,
        scheme: activeSchemeObj,
        includeAuditInTotals: false,
        officialCgpaFormula: null,
      }),
    [explorerSubjects, activeSchemeObj]
  );

  const handleLogCalculation = () => {
    const entry = {
      id: `CALC-${Date.now().toString().slice(-5)}`,
      dept: selectedDept,
      scheme: selectedScheme,
      totalSubjects: creditReport.totalSubjects,
      verifiedCredits: creditReport.verifiedProgramTotal,
      unverifiedCount: creditReport.unverifiedSubjectsCount,
      timestamp: new Date().toLocaleTimeString(),
    };
    setCalcHistory((prev) => [entry, ...prev].slice(0, 6));
    notify.info('Credit audit calculation recorded in session history.');
  };

  const handleApprovePreview = (subject) => {
    if (!isAdmin) return;
    if (approvedIds.includes(subject.id)) return;
    setApprovedIds((prev) => [...prev, subject.id]);
    setReviewLog((prev) => [
      {
        id: `REV-${Date.now().toString().slice(-5)}`,
        subjectId: subject.id,
        title: subject.title,
        action: 'MARKED_REVIEWED_STAGING',
        timestamp: new Date().toLocaleString(),
      },
      ...prev,
    ]);
    notify.success(`Staged review logged for "${subject.title}" (DB unchanged until approved import).`);
  };

  const sourceMap = useMemo(() => {
    const map = {};
    PSG_CURRICULUM_SOURCES.forEach((s) => {
      map[s.id] = s;
    });
    return map;
  }, []);

  return (
    <div className="space-y-6">
      {/* Integrity Notice Banner */}
      <Card className="border-l-4 border-l-amber-500 bg-amber-50/45 dark:bg-amber-950/20">
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <strong className="text-[#0F172A] dark:text-white">Verified PSG Polytechnic Official Staging Data:</strong>{' '}
              Extracted from <span className="font-mono font-semibold">psgpolytech.ac.in</span> (2026-12-20). Detailed syllabus PDFs, subject codes, credits, weekly L-T-P hours, marks splits, and CGPA formulae are hosted on the restricted college intranet and are explicitly marked <span className="font-mono font-semibold">NOT PUBLISHED</span> — zero values are fabricated.
            </div>
          </div>
          <Badge variant="warning" className="shrink-0">Official Staging</Badge>
        </CardContent>
      </Card>

      {/* 4 Color-Coded Overview Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Diploma Programmes"
          value={PSG_DEPARTMENTS.length}
          subtitle="4 Aided • 13 Self-Supporting"
          icon={Building2}
          color="brand"
        />
        <StatCard
          title="Schemes Identified"
          value={PSG_SCHEMES.length}
          subtitle="2018 • 2021 • 2024 Schemes"
          icon={Layers}
          color="navy"
        />
        <StatCard
          title="Extracted Subjects"
          value={PSG_SUBJECTS.length}
          subtitle="Across DME, DIT, DCN, DCE"
          icon={BookOpen}
          color="teal"
        />
        <StatCard
          title="Verified Credits"
          value="0"
          subtitle="Awaiting official intranet PDFs"
          icon={AlertTriangle}
          color="amber"
        />
      </div>

      <Tabs tabs={EXPLORER_TABS} activeTab={subTab} onChange={setSubTab} variant="pills" />

      {/* A. DEPARTMENT DIRECTORY */}
      {subTab === 'departments' && (
        <Card>
          <CardHeader className="flex-wrap">
            <div>
              <CardTitle>PSG Polytechnic Official Department Directory</CardTitle>
              <CardDescription>All 17 Diploma programme tracks verified from psgpolytech.ac.in</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'ALL', label: 'All (17)' },
                { id: 'AIDED', label: 'Aided (4)' },
                { id: 'SELF_SUPPORTING', label: 'Self-Supporting (13)' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFundingFilter(f.id)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors',
                    fundingFilter === f.id
                      ? 'bg-[#0F172A] text-white border-[#0F172A] dark:bg-blue-600 dark:border-blue-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[880px]">
                <thead>
                  <tr className="bg-[#F8FAFC] dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    <th className="py-3.5 px-4">Code</th>
                    <th className="py-3.5 px-4">Department / Programme</th>
                    <th className="py-3.5 px-4">Mode</th>
                    <th className="py-3.5 px-4">Schemes</th>
                    <th className="py-3.5 px-4 text-center">Semesters</th>
                    <th className="py-3.5 px-4">Availability</th>
                    <th className="py-3.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredDepts.map((d) => (
                    <tr
                      key={d.id}
                      onClick={() => {
                        setSelectedDept(d.code);
                        if (d.schemes.length > 0) setSelectedScheme(d.schemes[d.schemes.length - 1]);
                        setSubTab('explorer');
                      }}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 cursor-pointer"
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-700 dark:text-blue-400">{d.code}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#0F172A] dark:text-white">{d.name}</div>
                        <div className="text-xs text-slate-500">
                          {d.stream} Stream {d.sandwich ? '• Sandwich (4-yr / 8 sem) available' : ''} • Intake: {d.intake}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={d.fundingMode === 'AIDED' ? 'navy' : 'blue'} size="xs">
                          {d.fundingMode === 'AIDED' ? 'Aided' : 'Self-Supporting'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-700 dark:text-slate-300">
                        {d.schemes.length > 0 ? d.schemes.map((s) => s.replace('SCH-', '')).join(', ') : 'NOT VERIFIED'}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono tabular-nums">
                        {d.semesters}{d.sandwich ? ' / 8' : ''}
                      </td>
                      <td className="py-3.5 px-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300">{d.availability}</td>
                      <td className="py-3.5 px-4"><StatusBadge status={d.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* B. ACADEMIC SCHEME MANAGEMENT */}
      {subTab === 'schemes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {PSG_SCHEMES.map((sch) => (
            <Card
              key={sch.id}
              padding="p-5"
              className={cn(
                'border-l-4 flex flex-col justify-between space-y-4',
                sch.status === 'CURRENT'
                  ? 'border-l-emerald-600 bg-emerald-50/25 dark:bg-emerald-950/15'
                  : sch.status === 'TRANSITIONAL'
                  ? 'border-l-blue-600 bg-blue-50/25 dark:bg-blue-950/15'
                  : 'border-l-slate-500 bg-slate-50/70 dark:bg-slate-800/40'
              )}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-lg font-bold text-[#0F172A] dark:text-white">{sch.name}</h4>
                  <Badge variant={sch.status === 'CURRENT' ? 'success' : sch.status === 'TRANSITIONAL' ? 'blue' : 'neutral'}>
                    {sch.status}
                  </Badge>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{sch.notes}</p>
                <dl className="space-y-2 text-xs sm:text-sm pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Regulation Year</dt>
                    <dd className="font-mono font-semibold text-[#0F172A] dark:text-white">{sch.regulationYear}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Observed Depts</dt>
                    <dd className="font-mono text-right font-medium text-slate-800 dark:text-slate-200">{sch.departmentsObserved.join(', ')}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Effective Batches</dt>
                    <dd className="font-mono text-amber-700 dark:text-amber-400">{sch.effectiveBatches}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Practicum (ILE)</dt>
                    <dd className="font-medium text-right text-slate-800 dark:text-slate-200">{sch.includesPracticum}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">CGPA Formula</dt>
                    <dd className="font-mono text-rose-700 dark:text-rose-400">NOT PUBLISHED</dd>
                  </div>
                </dl>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSelectedScheme(sch.id);
                  setSelectedDept('ALL');
                  setSubTab('explorer');
                }}
              >
                Explore {sch.name} Subjects
              </Button>
            </Card>
          ))}
        </div>
      )}

      {/* C. CURRICULUM EXPLORER */}
      {subTab === 'explorer' && (
        <div className="space-y-4">
          <Card padding="p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                aria-label="Filter by department"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
              >
                <option value="ALL">All Departments</option>
                {PSG_DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.code}>{d.code} — {d.name}</option>
                ))}
              </select>

              <select
                value={selectedScheme}
                onChange={(e) => setSelectedScheme(e.target.value)}
                aria-label="Filter by academic scheme"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
              >
                <option value="ALL">All Schemes</option>
                {PSG_SCHEMES.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.status})</option>
                ))}
              </select>

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                aria-label="Filter by year of study"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
              >
                <option value="ALL">All Years</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
              </select>

              <select
                value={selectedSem}
                onChange={(e) => setSelectedSem(e.target.value)}
                aria-label="Filter by semester"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
              >
                <option value="ALL">All Semesters</option>
                {[1, 2, 3, 4, 5, 6].map((sem) => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </select>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search subject..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Official Extracted Subjects ({explorerSubjects.length})</CardTitle>
                <CardDescription>Click any row to view source metadata and verification details</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm min-w-[920px]">
                  <thead>
                    <tr className="bg-[#F8FAFC] dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      <th className="py-3.5 px-4">Subject Code</th>
                      <th className="py-3.5 px-4">Subject Name</th>
                      <th className="py-3.5 px-3">Dept / Scheme</th>
                      <th className="py-3.5 px-3 text-center">Sem</th>
                      <th className="py-3.5 px-3">Course Type</th>
                      <th className="py-3.5 px-3 text-center">Credits</th>
                      <th className="py-3.5 px-3 text-center">Weekly Hrs</th>
                      <th className="py-3.5 px-3 text-center">Total Marks</th>
                      <th className="py-3.5 px-4">Verification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {explorerSubjects.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-10 text-center text-sm text-slate-500">
                          No publicly extracted subjects for this Department / Scheme combination yet. Syllabus PDFs require college intranet access.
                        </td>
                      </tr>
                    ) : (
                      explorerSubjects.map((sub) => (
                        <tr
                          key={sub.id}
                          onClick={() => setSelectedSubject(sub)}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 cursor-pointer"
                        >
                          <td className="py-3 px-4 font-mono text-xs text-slate-500">{sub.code}</td>
                          <td className="py-3 px-4 font-medium text-[#0F172A] dark:text-white">{sub.title}</td>
                          <td className="py-3 px-3 font-mono text-xs">
                            <span className="font-semibold text-blue-700 dark:text-blue-400">{sub.deptCode}</span>
                            <span className="text-slate-400"> • {sub.schemeId.replace('SCH-', '')}</span>
                          </td>
                          <td className="py-3 px-3 text-center font-mono">S{sub.semester}</td>
                          <td className="py-3 px-3">
                            <Badge variant={sub.classification === 'PRACTICAL' ? 'teal' : sub.classification === 'PRACTICUM' ? 'purple' : sub.classification === 'AUDIT' ? 'neutral' : sub.classification === 'ELECTIVE' ? 'warning' : 'blue'} size="xs">
                              {sub.classification.replace(/_/g, ' ')}
                            </Badge>
                          </td>
                          <td className="py-3 px-3 text-center font-mono text-xs text-amber-700 dark:text-amber-400">
                            {sub.creditVerified && sub.credits !== null ? sub.credits : 'N/P'}
                          </td>
                          <td className="py-3 px-3 text-center font-mono text-xs text-slate-500">{sub.weeklyHours === 'NOT PUBLISHED' ? 'N/P' : sub.weeklyHours}</td>
                          <td className="py-3 px-3 text-center font-mono text-xs text-slate-500">{sub.totalMarks ?? 'N/P'}</td>
                          <td className="py-3 px-4"><StatusBadge status={sub.status} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* D. CREDIT SUMMARY (DRIVEN BY CONFIGURABLE CREDIT ENGINE) */}
      {subTab === 'credits' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-white">
                Credit Calculation Engine Summary ({selectedDept} • {activeSchemeObj?.name})
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Totals include ONLY officially verified credit values — zero assumed defaults
              </p>
            </div>
            <Button variant="primary" size="sm" icon={History} onClick={handleLogCalculation}>
              Record Calculation Audit
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Verified Credits Total" value={creditReport.verifiedProgramTotal ?? 'N/P'} subtitle="Strictly verified rows only" icon={Calculator} color="navy" />
            <StatCard title="Verified Subjects" value={creditReport.verifiedSubjectsCount} subtitle={`Out of ${creditReport.totalSubjects} extracted`} icon={CheckCircle2} color="emerald" />
            <StatCard title="Unverified Subjects" value={creditReport.unverifiedSubjectsCount} subtitle="Awaiting syllabus PDF" icon={AlertTriangle} color="rose" />
            <StatCard title="Audit / Elective Slots" value={`${creditReport.auditSubjectsCount} / ${creditReport.electiveSlotsCount}`} subtitle="Audit excluded by default" icon={Info} color="teal" />
          </div>

          <Card padding="p-5" className="border-l-4 border-l-[#0F172A] space-y-3">
            <h4 className="text-sm font-bold text-[#0F172A] dark:text-white">Transparent Calculation Log</h4>
            <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
              {creditReport.explanation.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
            {calcHistory.length > 0 && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
                <p className="text-xs font-semibold uppercase text-slate-500 mb-2">Session Calculation History</p>
                <div className="space-y-1 text-xs font-mono text-slate-600 dark:text-slate-300">
                  {calcHistory.map((h) => (
                    <div key={h.id}>[{h.timestamp}] {h.id} — {h.dept} / {h.scheme}: {h.totalSubjects} subjects, {h.unverifiedCount} unverified, Verified Total: {h.verifiedCredits ?? 'NOT PUBLISHED'}</div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* E. ELECTIVES & ASSESSMENT & SOURCES */}
      {subTab === 'electives' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Verified Elective Slots &amp; Groups</CardTitle>
                <CardDescription>Selection and credit requirements await official syllabus books</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PSG_ELECTIVES.map((el) => (
                <div key={el.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 border-l-4 border-l-amber-500 bg-amber-50/30 dark:bg-amber-950/15 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#0F172A] dark:text-white">{el.deptCode} • Sem {el.semester}</span>
                    <StatusBadge status={el.status} />
                  </div>
                  <h4 className="text-sm font-semibold text-[#0F172A] dark:text-white">{el.name}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{el.note}</p>
                  <div className="text-xs font-mono text-slate-500 pt-1">
                    Credits: {el.requiredCredits} • Min Select: {el.minSelect}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Assessment Structure &amp; Official Source Registry</CardTitle>
                <CardDescription>Primary sources and intranet portals tracked for verification provenance</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {PSG_ASSESSMENT_STRUCTURE.map((a) => (
                  <div key={a.id} className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/40 space-y-1">
                    <div className="text-xs font-bold text-[#0F172A] dark:text-white">{a.classification}</div>
                    <div className="text-xs font-mono text-slate-600 dark:text-slate-300">Internal: {a.internal}</div>
                    <div className="text-xs font-mono text-slate-600 dark:text-slate-300">External: {a.external}</div>
                    <div className="text-xs text-amber-700 dark:text-amber-400">Attendance: {a.minAttendance}</div>
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto pt-2">
                <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[720px]">
                  <thead>
                    <tr className="bg-[#F8FAFC] dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      <th className="py-3 px-4">Source ID</th>
                      <th className="py-3 px-4">Source Title</th>
                      <th className="py-3 px-4">Access</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {PSG_CURRICULUM_SOURCES.map((src) => (
                      <tr key={src.id}>
                        <td className="py-3 px-4 font-mono font-semibold text-blue-700 dark:text-blue-400">{src.id}</td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#0F172A] dark:text-white">{src.title}</div>
                          <div className="text-xs font-mono text-slate-500 flex items-center gap-1">
                            <ExternalLink className="w-3 h-3" /> {src.url}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-xs">{src.accessType}</td>
                        <td className="py-3 px-4 font-mono text-xs">{src.extractionDate}</td>
                        <td className="py-3 px-4"><StatusBadge status={src.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* F. ADMINISTRATIVE REVIEW CONTROLS */}
      {subTab === 'admin' && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Administrative Curriculum Review Queue</CardTitle>
              <CardDescription>
                {isAdmin
                  ? 'Review extracted records before approving future database import (session preview; DB unchanged).'
                  : 'Read-only view. Only authorized administrators/HODs can mark staging records reviewed.'}
              </CardDescription>
            </div>
            <Badge variant="navy">{approvedIds.length} Reviewed</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
              {PSG_SUBJECTS.filter((s) => s.status !== 'OFFICIAL_WEBSITE_VERIFIED').slice(0, 12).map((sub) => {
                const isReviewed = approvedIds.includes(sub.id);
                return (
                  <div key={sub.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-[#0F172A] dark:text-white">{sub.title}</div>
                      <div className="text-xs font-mono text-slate-500">
                        {sub.deptCode} • {sub.schemeId} • Sem {sub.semester} • Credits: NOT PUBLISHED
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={sub.status} />
                      {isAdmin && (
                        <Button
                          size="xs"
                          variant={isReviewed ? 'secondary' : 'primary'}
                          disabled={isReviewed}
                          onClick={() => handleApprovePreview(sub)}
                        >
                          {isReviewed ? 'Reviewed' : 'Mark Reviewed'}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            {reviewLog.length > 0 && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700 text-xs font-mono space-y-1 text-slate-600 dark:text-slate-300">
                <p className="font-semibold text-[#0F172A] dark:text-white font-sans">Audit History</p>
                {reviewLog.map((r) => (
                  <div key={r.id}>[{r.timestamp}] {r.subjectId} ({r.title}) → {r.action}</div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* SUBJECT DETAIL MODAL */}
      <Modal
        isOpen={Boolean(selectedSubject)}
        onClose={() => setSelectedSubject(null)}
        title={selectedSubject?.title || 'Subject Details'}
        size="lg"
      >
        {selectedSubject && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="navy">{selectedSubject.deptCode}</Badge>
              <Badge variant="blue">{selectedSubject.schemeId}</Badge>
              <Badge variant="neutral">Semester {selectedSubject.semester}</Badge>
              <StatusBadge status={selectedSubject.status} />
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-700">
              <div><dt className="text-xs text-slate-500 uppercase">Subject Code</dt><dd className="font-mono font-semibold text-amber-700 dark:text-amber-400">{selectedSubject.code}</dd></div>
              <div><dt className="text-xs text-slate-500 uppercase">Course Classification</dt><dd className="font-semibold">{selectedSubject.classification.replace(/_/g, ' ')}</dd></div>
              <div><dt className="text-xs text-slate-500 uppercase">Credits</dt><dd className="font-mono text-amber-700 dark:text-amber-400">{selectedSubject.creditVerified ? selectedSubject.credits : 'NOT PUBLISHED / NOT VERIFIED'}</dd></div>
              <div><dt className="text-xs text-slate-500 uppercase">Weekly Hours (L-T-P)</dt><dd className="font-mono">{selectedSubject.weeklyHours}</dd></div>
              <div><dt className="text-xs text-slate-500 uppercase">Internal / External Marks</dt><dd className="font-mono">{selectedSubject.internalMarks ?? 'NOT PUBLISHED'} / {selectedSubject.externalMarks ?? 'NOT PUBLISHED'}</dd></div>
              <div><dt className="text-xs text-slate-500 uppercase">Source Reference</dt><dd className="font-mono text-xs">{sourceMap[selectedSubject.sourceId]?.title || selectedSubject.sourceId}</dd></div>
            </dl>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default PsgCurriculumExplorer;
