import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  ArrowRight,
  TrendingUp,
  CreditCard,
  BookMarked,
  FileText,
  Activity,
  Layers,
  Award,
  HeartPulse,
  School,
  BarChart3,
  ShieldCheck,
  Code2,
  Cpu,
  Server,
  Wrench,
  Building2,
  Network,
  Cloud,
  Zap
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';

export function DashboardDispatcher() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = user?.role || 'SUPER_ADMIN';

  // ---------------------------------------------------------------------------
  // 1. STUDENT VIEW
  // ---------------------------------------------------------------------------
  if (role === 'STUDENT') {
    return (
      <div className="space-y-8 animate-fade-in">
        {/* PSG Polytechnic College Institutional Header Hero (Solid Deep Royal Navy - Ultra High Contrast) */}
        <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-[#070e24] via-[#0d1a45] to-[#081028] border-2 border-blue-500/40 shadow-2xl shadow-blue-950/70 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-center gap-5 relative z-10">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white p-2 border-2 border-blue-400 shadow-xl shadow-blue-600/30 shrink-0 flex items-center justify-center">
              <img
                src="/psg-ptc-logo.png"
                alt="PSG PTC Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight font-sans">
                  PSG Polytechnic College
                </h2>
                <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-blue-600 text-white shadow-sm border border-blue-400/40">
                  Autonomous
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-sm border border-emerald-400/30">
                  Govt. Aided &bull; Estd. 1939
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 font-medium">
                Peelamedu, Coimbatore &bull; <span className="italic text-amber-300 font-bold">"Knowledge and Service"</span> &bull; Academic Year 2026–2027
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 relative z-10">
            <div className="px-4 py-2.5 rounded-2xl bg-black/60 border border-blue-400/40 text-right backdrop-blur-md shadow-inner">
              <div className="text-[10px] font-mono font-bold text-slate-300 uppercase tracking-wider">Accreditation</div>
              <div className="text-xs sm:text-sm font-black text-blue-300 font-mono tracking-wide">NBA &bull; ISO 9001:2015</div>
            </div>
          </div>
        </div>

        <PageHeader
          title={`Welcome back, ${user.firstName}!`}
          subtitle={`Enrolled: B.E. Computer Science & Engineering | USN: ${user.registrationNumber || 'REG80611'} | Section A`}
          badge={<Badge variant="success" dot>Good Academic Standing</Badge>}
        >
          <Button variant="primary" size="sm" icon={Sparkles} onClick={() => window.location.href = '/ai-assistant'}>
            Launch AI Study Planner
          </Button>
        </PageHeader>

        {/* Student Top Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            title="Cumulative CGPA"
            value="8.84"
            subtitle="Semester 5 | UGC 10-Pt Scale"
            icon={Award}
            color="brand"
            trend={{ value: '+0.22', isPositive: true, label: 'vs last sem' }}
          />
          <StatCard
            title="Overall Attendance"
            value="86.5%"
            subtitle="184 of 212 hours attended"
            icon={CheckCircle2}
            color="emerald"
            trend={{ value: 'Above 75% threshold', isPositive: true }}
          />
          <StatCard
            title="Pending Coursework"
            value="2"
            subtitle="Assignments due this week"
            icon={FileText}
            color="amber"
            trend={{ value: 'Due in 2 days', isPositive: null }}
          />
          <StatCard
            title="Outstanding Dues"
            value="₹0.00"
            subtitle="Term tuition cleared"
            icon={CreditCard}
            color="teal"
            trend={{ value: 'Zero Overdue', isPositive: true }}
          />
        </div>

        {/* Course Performance & AI Insights Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div>
                <CardTitle>Current Semester Subject Enrollment & Attendance</CardTitle>
                <CardDescription>B.E. CSE Semester 5 Active Courses</CardDescription>
              </div>
              <Badge variant="brand">6 Courses Enrolled</Badge>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {[
                  { code: 'CS8001', name: 'Advanced Distributed Systems', attended: 36, total: 40, pct: 90, grade: 'A+' },
                  { code: 'CS8002', name: 'Cloud Infrastructure & DevOps', attended: 32, total: 38, pct: 84.2, grade: 'A' },
                  { code: 'CS8003', name: 'Machine Learning & Neural Nets', attended: 42, total: 44, pct: 95.4, grade: 'O' },
                  { code: 'CS8004', name: 'Information & Network Security', attended: 34, total: 40, pct: 85, grade: 'A' },
                  { code: 'CS8005', name: 'Full-Stack Software Architecture', attended: 40, total: 42, pct: 95.2, grade: 'O' },
                ].map((c, i) => (
                  <div key={i} className="py-3.5 flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                          {c.code}
                        </span>
                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {c.name}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Attendance: {c.attended}/{c.total} classes ({c.pct}%)
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-24 hidden sm:block">
                        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{ width: `${c.pct}%` }}
                          />
                        </div>
                      </div>
                      <Badge variant="purple" size="md">
                        Grade {c.grade}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* AI Academic Co-Pilot Card */}
          <Card className="lg:col-span-1 border-teal-500/30">
            <CardHeader className="bg-teal-500/5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-teal-400" />
                <CardTitle>AI Academic Co-Pilot</CardTitle>
              </div>
              <Badge variant="teal">Model Active</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                  Upcoming Exam Recommendation:
                </span>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Your Distributed Consensus score is currently at 72%. We recommend allocating 45 mins daily to Paxos & Raft algorithms using your AI study schedule.
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Predicted End-Sem SGPA:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100 font-mono">8.92</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Detention Risk:</span>
                  <span className="font-bold text-emerald-500 font-mono">0.02 (VERY LOW)</span>
                </div>
              </div>

              <Button
                variant="primary"
                size="sm"
                className="w-full"
                onClick={() => window.location.href = '/ai-assistant'}
              >
                Chat with Policy Advisor
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. FACULTY VIEW
  // ---------------------------------------------------------------------------
  if (role === 'FACULTY') {
    return (
      <div className="space-y-8 animate-fade-in">
        <PageHeader
          title={`Faculty Portal: ${user.firstName} ${user.lastName}`}
          subtitle="Department of Computer Science & Engineering | Academic Year 2026-27"
          badge={<Badge variant="brand" dot>Active Workload: 18 Credits</Badge>}
        >
          <Button variant="primary" size="sm" icon={CheckCircle2} onClick={() => window.location.href = '/attendance'}>
            Launch Class Roll-Call
          </Button>
        </PageHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            title="Allocated Subjects"
            value="3"
            subtitle="Across 4 cohort sections"
            icon={BookOpen}
            color="brand"
          />
          <StatCard
            title="Today's Lecture Periods"
            value="4"
            subtitle="Next: 11:30 AM (LH-204)"
            icon={Calendar}
            color="teal"
          />
          <StatCard
            title="Pending Submissions"
            value="38"
            subtitle="Assignment 2: Cloud Infra"
            icon={FileText}
            color="amber"
          />
          <StatCard
            title="Students Under Radar"
            value="7"
            subtitle="Attendance < 75% in your papers"
            icon={AlertTriangle}
            color="rose"
          />
        </div>

        {/* Schedule & Quick Attendance */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Today's Teaching Schedule & Room Reservations</CardTitle>
              <CardDescription>Timetable slots verified against collision engine</CardDescription>
            </div>
            <Badge variant="emerald">Live Day Order</Badge>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {[
                { time: '09:00 AM - 10:00 AM', code: 'CS8001', subject: 'Advanced Distributed Systems', section: 'CSE-A', room: 'LH-204', status: 'COMPLETED' },
                { time: '11:30 AM - 12:30 PM', code: 'CS8002', subject: 'Cloud Infrastructure & DevOps', section: 'CSE-B', room: 'LH-206', status: 'UPCOMING' },
                { time: '02:00 PM - 04:00 PM', code: 'CS8005L', subject: 'Cloud Systems Architecture Lab', section: 'CSE-A (Batch 1)', room: 'Systems Lab 3', status: 'PENDING' },
              ].map((slot, i) => (
                <div key={i} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                        {slot.time}
                      </span>
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        [{slot.code}] {slot.subject}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Target: Section {slot.section} | Room: {slot.room}
                    </div>
                  </div>
                  <div>
                    {slot.status === 'COMPLETED' ? (
                      <Badge variant="neutral">Roll-Call Completed</Badge>
                    ) : (
                      <Button variant="primary" size="xs" icon={CheckCircle2}>
                        Take Attendance
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 3. EXECUTIVE / SUPER ADMIN / PRINCIPAL / HOD / ACCOUNTANT / LIBRARIAN VIEW
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-8 animate-fade-in">
      {/* PSG Polytechnic College Institutional Header Hero (Solid Deep Royal Navy - Ultra High Contrast) */}
      <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-[#070e24] via-[#0d1a45] to-[#081028] border-2 border-blue-500/40 shadow-2xl shadow-blue-950/70 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-5 relative z-10">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white p-2 border-2 border-blue-400 shadow-xl shadow-blue-600/30 shrink-0 flex items-center justify-center">
            <img
              src="/psg-ptc-logo.png"
              alt="PSG PTC Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight font-sans">
                PSG Polytechnic College
              </h2>
              <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-blue-600 text-white shadow-sm border border-blue-400/40">
                Autonomous
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-sm border border-emerald-400/30">
                Govt. Aided &bull; Estd. 1939
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 font-medium">
              Peelamedu, Coimbatore &bull; <span className="italic text-amber-300 font-bold">"Knowledge and Service"</span> &bull; Academic Year 2026–2027
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 relative z-10">
          <div className="px-4 py-2.5 rounded-2xl bg-black/60 border border-blue-400/40 text-right backdrop-blur-md shadow-inner">
            <div className="text-[10px] font-mono font-bold text-slate-300 uppercase tracking-wider">Accreditation</div>
            <div className="text-xs sm:text-sm font-black text-blue-300 font-mono tracking-wide">NBA &bull; ISO 9001:2015</div>
          </div>
        </div>
      </div>

      <PageHeader
        title={`Executive Control Center`}
        subtitle={`Session Role: [${role}] — Comprehensive Institutional ERP & Cognitive Risk Analytics`}
        badge={<Badge variant="brand" dot>Autonomous System Live</Badge>}
      >
        <Button variant="outline" size="sm" icon={HeartPulse} onClick={() => window.location.href = '/academic-health'}>
          Academic Health
        </Button>
        <Button variant="outline" size="sm" icon={BarChart3} onClick={() => window.location.href = '/reports'}>
          View Visual Analytics
        </Button>
        <Button variant="primary" size="sm" icon={Sparkles} onClick={() => window.location.href = '/ai-assistant'}>
          AI Risk Inspector
        </Button>
      </PageHeader>

      {/* Top 3 Macro KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard
          title="Total Active Students"
          value="1,842"
          subtitle="Across 9 Academic Departments"
          icon={GraduationCap}
          color="brand"
          trend={{ value: '+4.2%', isPositive: true, label: 'admissions 2026' }}
        />
        <StatCard
          title="Full-Time Faculty"
          value="128"
          subtitle="94% Ph.D. / M.Tech qualified"
          icon={Users}
          color="teal"
          trend={{ value: '1:14.3', isPositive: null, label: 'Faculty-Student ratio' }}
        />
        <StatCard
          title="Daily Campus Attendance"
          value="91.4%"
          subtitle="Today's live roll-call rate"
          icon={CheckCircle2}
          color="emerald"
          trend={{ value: '+0.8%', isPositive: true }}
        />
      </div>

      {/* Academic Departments Section */}
      <div className="flex items-center justify-between pt-2">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <School className="w-5 h-5 text-brand-600 dark:text-brand-400" />
          Academic Departments
        </h3>
        <Badge variant="brand">9 Departments</Badge>
      </div>

      {/* Department Widgets Grid with Demographics Preview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {[
          {
            code: 'CSE',
            name: 'Computer Science & Engineering',
            icon: Code2,
            hoverBorder: 'hover:border-blue-500/60 hover:shadow-blue-500/10',
            iconBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
            students: { total: 480, male: 278, female: 202, malePct: 57.9 },
            faculty: { total: 32, male: 18, female: 14, malePct: 56.3 },
          },
          {
            code: 'ECE',
            name: 'Electronics & Communication Engineering',
            icon: Cpu,
            hoverBorder: 'hover:border-purple-500/60 hover:shadow-purple-500/10',
            iconBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
            students: { total: 360, male: 216, female: 144, malePct: 60.0 },
            faculty: { total: 26, male: 14, female: 12, malePct: 53.8 },
          },
          {
            code: 'EEE',
            name: 'Electrical & Electronics Engineering',
            icon: Zap,
            hoverBorder: 'hover:border-yellow-500/60 hover:shadow-yellow-500/10',
            iconBg: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20',
            students: { total: 310, male: 195, female: 115, malePct: 62.9 },
            faculty: { total: 22, male: 13, female: 9, malePct: 59.1 },
          },
          {
            code: 'AI&DS',
            name: 'Artificial Intelligence & Data Science',
            icon: Sparkles,
            hoverBorder: 'hover:border-teal-500/60 hover:shadow-teal-500/10',
            iconBg: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
            students: { total: 240, male: 132, female: 108, malePct: 55.0 },
            faculty: { total: 18, male: 9, female: 9, malePct: 50.0 },
          },
          {
            code: 'IT',
            name: 'Information Technology',
            icon: Server,
            hoverBorder: 'hover:border-indigo-500/60 hover:shadow-indigo-500/10',
            iconBg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
            students: { total: 280, male: 156, female: 124, malePct: 55.7 },
            faculty: { total: 20, male: 10, female: 10, malePct: 50.0 },
          },
          {
            code: 'CN',
            name: 'Computer Networking',
            icon: Network,
            hoverBorder: 'hover:border-cyan-500/60 hover:shadow-cyan-500/10',
            iconBg: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
            students: { total: 180, male: 112, female: 68, malePct: 62.2 },
            faculty: { total: 14, male: 8, female: 6, malePct: 57.1 },
          },
          {
            code: 'CC',
            name: 'Cloud Computing',
            icon: Cloud,
            hoverBorder: 'hover:border-sky-500/60 hover:shadow-sky-500/10',
            iconBg: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
            students: { total: 210, male: 126, female: 84, malePct: 60.0 },
            faculty: { total: 16, male: 9, female: 7, malePct: 56.3 },
          },
          {
            code: 'MECH',
            name: 'Mechanical Engineering',
            icon: Wrench,
            hoverBorder: 'hover:border-amber-500/60 hover:shadow-amber-500/10',
            iconBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
            students: { total: 260, male: 224, female: 36, malePct: 86.2 },
            faculty: { total: 18, male: 14, female: 4, malePct: 77.8 },
          },
          {
            code: 'CIVIL',
            name: 'Civil Engineering',
            icon: Building2,
            hoverBorder: 'hover:border-rose-500/60 hover:shadow-rose-500/10',
            iconBg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
            students: { total: 222, male: 164, female: 58, malePct: 73.9 },
            faculty: { total: 14, male: 9, female: 5, malePct: 64.3 },
          },
        ].map((dept) => {
          const DeptIcon = dept.icon;
          return (
            <div
              key={dept.code}
              onClick={() => navigate(`/departments/${dept.code}`)}
              className={cn(
                'group relative p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800',
                'shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden',
                dept.hoverBorder
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border transition-transform group-hover:scale-105', dept.iconBg)}>
                    <DeptIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-1">
                      {dept.name}
                    </h4>
                    <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500">
                      {dept.code} &bull; Academic Wing
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-brand-600 dark:group-hover:text-brand-400 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
              </div>

              {/* Demographic Summary Strip on Card */}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1 font-medium">
                    <GraduationCap className="w-3.5 h-3.5 text-blue-500" />
                    Students: <strong>{dept.students.total}</strong>
                  </span>
                  <div className="flex items-center gap-1 text-[11px] font-mono font-semibold">
                    <span className="text-blue-600 dark:text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded">
                      ♂ {dept.students.male}
                    </span>
                    <span className="text-rose-600 dark:text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
                      ♀ {dept.students.female}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1 font-medium">
                    <Users className="w-3.5 h-3.5 text-purple-500" />
                    Faculty: <strong>{dept.faculty.total}</strong>
                  </span>
                  <div className="flex items-center gap-1 text-[11px] font-mono font-semibold">
                    <span className="text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">
                      ♂ {dept.faculty.male}
                    </span>
                    <span className="text-fuchsia-600 dark:text-fuchsia-400 bg-fuchsia-500/10 px-1.5 py-0.5 rounded">
                      ♀ {dept.faculty.female}
                    </span>
                  </div>
                </div>

                {/* Mini Visual Split Progress Bar */}
                <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex shadow-inner">
                  <div
                    style={{ width: `${dept.students.malePct}%` }}
                    className="h-full bg-gradient-to-r from-blue-600 to-indigo-500"
                  />
                  <div
                    style={{ width: `${100 - dept.students.malePct}%` }}
                    className="h-full bg-gradient-to-r from-pink-500 to-rose-600"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DashboardDispatcher;

