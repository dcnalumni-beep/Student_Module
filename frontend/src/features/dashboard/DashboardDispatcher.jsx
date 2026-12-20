import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import {
  Users,
  GraduationCap,
  CheckCircle2,
  Award,
  Calendar,
  Clock,
  ArrowRight,
  FileText,
  BookOpen,
  AlertTriangle,
  Sparkles,
  CreditCard,
  Activity
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { departmentsList, masterStudentsList } from '../students/studentsComparisonData';
import { cn } from '../../utils/cn';

const UPCOMING_EVENTS = [
  {
    id: 'EVT-01',
    date: '18 Nov 2026',
    title: 'Medical Condonation & Attendance Lock Cutoff',
    meta: 'Academic Affairs • Statutory 75% Audit',
    status: 'Due Soon',
    variant: 'warning',
  },
  {
    id: 'EVT-02',
    date: '24 Nov 2026',
    title: 'End-Semester Theory Exam: CS8001 Distributed Systems',
    meta: '09:30 AM – 12:30 PM • Main Exam Hall A',
    status: 'Scheduled',
    variant: 'brand',
  },
  {
    id: 'EVT-03',
    date: '27 Nov 2026',
    title: 'End-Semester Theory Exam: CS8002 Cloud Infrastructure',
    meta: '09:30 AM – 12:30 PM • Main Exam Hall B',
    status: 'Scheduled',
    variant: 'brand',
  },
  {
    id: 'EVT-04',
    date: '04 Jan 2027',
    title: 'Even Semester Registration & Course Enrollment',
    meta: 'All Departments • Regular & Lateral Entry',
    status: 'Upcoming',
    variant: 'neutral',
  },
];

const RECENT_ACTIVITIES = [
  {
    id: 'ACT-01',
    actor: 'Examination Cell',
    action: 'Published Nov/Dec 2026 End-Semester Seating & Schedule',
    module: 'Examinations',
    time: '12 mins ago',
  },
  {
    id: 'ACT-02',
    actor: 'Dr. Sarah Connor (HOD, CSE)',
    action: 'Approved attendance condonation review for 4 Semester 5 scholars',
    module: 'Attendance',
    time: '48 mins ago',
  },
  {
    id: 'ACT-03',
    actor: 'Accounts Office',
    action: 'Reconciled ₹4,50,000 in Odd-Semester tuition fee receipts',
    module: 'Fees',
    time: '2 hours ago',
  },
  {
    id: 'ACT-04',
    actor: 'Prof. Alan Turing',
    action: 'Uploaded CAT-2 continuous assessment marks for CS8001',
    module: 'Results',
    time: '4 hours ago',
  },
];

export function DashboardDispatcher() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = user?.role || 'SUPER_ADMIN';

  // ---------------------------------------------------------------------------
  // 1. STUDENT ROLE DASHBOARD
  // ---------------------------------------------------------------------------
  if (role === 'STUDENT') {
    const studentSubjects = [
      { code: 'CS8001', name: 'Advanced Distributed Systems', attended: 36, total: 40, pct: 90.0, grade: 'A+' },
      { code: 'CS8002', name: 'Cloud Infrastructure & DevOps', attended: 32, total: 38, pct: 84.2, grade: 'A' },
      { code: 'CS8003', name: 'Machine Learning & Neural Nets', attended: 42, total: 44, pct: 95.4, grade: 'O' },
      { code: 'CS8004', name: 'Information & Network Security', attended: 34, total: 40, pct: 85.0, grade: 'A' },
      { code: 'CS8005', name: 'Full-Stack Software Architecture', attended: 40, total: 42, pct: 95.2, grade: 'O' },
    ];

    return (
      <div className="space-y-6">
        <PageHeader
          title={`Welcome, ${user.firstName} ${user.lastName}`}
          subtitle={`Academic Year 2026–2027 (Odd Semester) • B.E. CSE • USN: ${user.registrationNumber || '24CSE101'} • Demonstration Data`}
          badge={<Badge variant="success" dot>Good Standing</Badge>}
        >
          <Button variant="outline" size="sm" icon={FileText} onClick={() => navigate('/results')}>
            View Results
          </Button>
          <Button variant="primary" size="sm" icon={Sparkles} onClick={() => navigate('/ai-assistant')}>
            AI Assistant
          </Button>
        </PageHeader>

        {/* 4 Essential Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Cumulative CGPA"
            value="8.84"
            subtitle="10-Point CBCS Scale"
            icon={Award}
            color="brand"
            trend={{ value: '+0.22', isPositive: true, label: 'vs last term' }}
          />
          <StatCard
            title="Term Attendance"
            value="88.5%"
            subtitle="184 / 208 hours"
            icon={CheckCircle2}
            color="teal"
            trend={{ value: 'Above 75% cutoff', isPositive: true }}
          />
          <StatCard
            title="Pending Assignments"
            value="2"
            subtitle="Next due in 2 days"
            icon={FileText}
            color="amber"
          />
          <StatCard
            title="Fee Balance"
            value="₹0.00"
            subtitle="Term tuition settled"
            icon={CreditCard}
            color="emerald"
            trend={{ value: 'Cleared', isPositive: true }}
          />
        </div>

        {/* Attendance Overview & Upcoming Examinations */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div>
                <CardTitle>Subject Attendance & Performance Overview</CardTitle>
                <CardDescription>Semester 5 enrolled courses against statutory 75% minimum</CardDescription>
              </div>
              <Button variant="ghost" size="xs" rightIcon={ArrowRight} onClick={() => navigate('/attendance')}>
                Full Register
              </Button>
            </CardHeader>
            <CardContent className="divide-y divide-slate-100 dark:divide-slate-800 py-2">
              {studentSubjects.map((sub) => (
                <div key={sub.code} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-brand-600 dark:text-brand-400">
                        {sub.code}
                      </span>
                      <span className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 truncate">
                        {sub.name}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5 tabular-nums">
                      {sub.attended} / {sub.total} sessions attended
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="w-32 flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={cn(
                            'h-full rounded-full',
                            sub.pct >= 85 ? 'bg-emerald-600' : 'bg-brand-600'
                          )}
                          style={{ width: `${sub.pct}%` }}
                        />
                      </div>
                      <span className="font-mono text-sm font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                        {sub.pct}%
                      </span>
                    </div>
                    <Badge variant="neutral" size="xs">Grade {sub.grade}</Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Upcoming Examinations</CardTitle>
                <CardDescription>Academic Year 2026–2027</CardDescription>
              </div>
              <Button variant="ghost" size="xs" rightIcon={ArrowRight} onClick={() => navigate('/examinations')}>
                Schedule
              </Button>
            </CardHeader>
            <CardContent className="divide-y divide-slate-100 dark:divide-slate-800 py-2">
              {UPCOMING_EVENTS.slice(0, 3).map((evt) => (
                <div key={evt.id} className="py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs sm:text-sm font-semibold text-slate-500">{evt.date}</span>
                    <Badge variant={evt.variant} size="xs">{evt.status}</Badge>
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{evt.title}</p>
                  <p className="text-xs sm:text-sm text-slate-500">{evt.meta}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. FACULTY ROLE DASHBOARD
  // ---------------------------------------------------------------------------
  if (role === 'FACULTY') {
    const todaySlots = [
      { time: '09:00 – 10:00', code: 'CS8001', subject: 'Advanced Distributed Systems', section: 'CSE-A', room: 'LH-204', status: 'COMPLETED' },
      { time: '11:30 – 12:30', code: 'CS8002', subject: 'Cloud Infrastructure & DevOps', section: 'CSE-B', room: 'LH-206', status: 'UPCOMING' },
      { time: '14:00 – 16:00', code: 'CS8005L', subject: 'Cloud Architecture Lab', section: 'CSE-A (B1)', room: 'Lab 3', status: 'PENDING' },
    ];

    return (
      <div className="space-y-6">
        <PageHeader
          title={`Faculty Workspace: ${user.firstName} ${user.lastName}`}
          subtitle="Academic Year 2026–2027 (Odd Semester) • Department of Computer Science & Engineering • Demonstration Data"
          badge={<Badge variant="brand">Workload: 18 Credits</Badge>}
        >
          <Button variant="outline" size="sm" icon={Calendar} onClick={() => navigate('/timetable')}>
            Timetable
          </Button>
          <Button variant="primary" size="sm" icon={CheckCircle2} onClick={() => navigate('/attendance')}>
            Record Attendance
          </Button>
        </PageHeader>

        {/* 4 Essential Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Allocated Courses" value="3" subtitle="Across 4 sections" icon={BookOpen} color="brand" />
          <StatCard title="Today's Sessions" value="4" subtitle="Next: 11:30 AM (LH-206)" icon={Clock} color="teal" />
          <StatCard title="Pending Grading" value="38" subtitle="Assignment 2 submissions" icon={FileText} color="amber" />
          <StatCard title="Attendance Watchlist" value="7" subtitle="Below 75% threshold" icon={AlertTriangle} color="rose" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div>
                <CardTitle>Today's Teaching Schedule</CardTitle>
                <CardDescription>Verified timetable slots and roll-call status</CardDescription>
              </div>
              <Button variant="ghost" size="xs" rightIcon={ArrowRight} onClick={() => navigate('/attendance')}>
                Attendance Module
              </Button>
            </CardHeader>
            <CardContent className="divide-y divide-slate-100 dark:divide-slate-800 py-2">
              {todaySlots.map((slot) => (
                <div key={slot.code} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold px-2.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {slot.time}
                      </span>
                      <span className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">
                        [{slot.code}] {slot.subject}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500">
                      Section {slot.section} &bull; Room {slot.room}
                    </p>
                  </div>
                  <div>
                    {slot.status === 'COMPLETED' ? (
                      <Badge variant="success" dot>Completed</Badge>
                    ) : (
                      <Button variant="outline" size="xs" onClick={() => navigate('/attendance')}>
                        Mark Roll-Call
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Upcoming Academic Events</CardTitle>
                <CardDescription>Examination & submission deadlines</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="divide-y divide-slate-100 dark:divide-slate-800 py-2">
              {UPCOMING_EVENTS.slice(0, 3).map((evt) => (
                <div key={evt.id} className="py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs sm:text-sm font-semibold text-slate-500">{evt.date}</span>
                    <Badge variant={evt.variant} size="xs">{evt.status}</Badge>
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{evt.title}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 3. EXECUTIVE / ADMIN / PRINCIPAL / HOD / STAFF OVERVIEW DASHBOARD
  // ---------------------------------------------------------------------------
  const performanceChartData = departmentsList.slice(0, 7).map((d) => ({
    dept: d.code,
    avgCgpa: d.avgCgpa,
    attendance: d.avgAttendance,
  }));

  const watchlistCount = masterStudentsList.filter((s) => s.attendance < 75 || s.arrears > 0).length;

  return (
    <div className="space-y-6">
      {/* 1. Page Title & Academic-Year Context */}
      <PageHeader
        title="Institutional Overview"
        subtitle={`PSG Polytechnic College (Autonomous) • Academic Year 2026–2027 (Odd Semester) • Role: ${role} • Demonstration Rollup`}
        badge={<Badge variant="teal">Odd Semester Live</Badge>}
      >
        <Button variant="outline" size="sm" icon={Users} onClick={() => navigate('/students')}>
          Student Directory
        </Button>
        <Button variant="primary" size="sm" icon={Sparkles} onClick={() => navigate('/reports')}>
          Reports & Analytics
        </Button>
      </PageHeader>

      {/* 2. Four Essential Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Enrolled Students"
          value="1,425"
          subtitle="1,120 Regular • 305 Lateral"
          icon={GraduationCap}
          color="brand"
          trend={{ value: '+4.2%', isPositive: true, label: '2026 intake' }}
        />
        <StatCard
          title="Faculty Strength"
          value="128"
          subtitle="Across 9 Departments"
          icon={Users}
          color="navy"
          trend={{ value: '1:11.1', isPositive: null, label: 'faculty ratio' }}
        />
        <StatCard
          title="Overall Attendance"
          value="87.4%"
          subtitle="75% statutory cutoff"
          icon={CheckCircle2}
          color="teal"
          trend={{ value: '+0.8%', isPositive: true, label: 'this week' }}
        />
        <StatCard
          title="Mean Institutional CGPA"
          value="8.22"
          subtitle={`${watchlistCount} scholars on watchlist`}
          icon={Award}
          color="emerald"
          trend={{ value: '91.4% pass', isPositive: true }}
        />
      </div>

      {/* 3 & 4. Attendance Overview + Academic Performance Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Attendance Overview */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Attendance Overview</CardTitle>
              <CardDescription>Department-wise attendance rate vs. 75% UGC threshold</CardDescription>
            </div>
            <Button variant="ghost" size="xs" rightIcon={ArrowRight} onClick={() => navigate('/attendance')}>
              Register
            </Button>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {departmentsList.slice(0, 6).map((dept) => (
              <div key={dept.code} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 mr-1.5">
                      {dept.code}
                    </span>
                    <span className="text-slate-500 hidden sm:inline">{dept.name}</span>
                  </span>
                  <span className="font-mono text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    {dept.avgAttendance}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all',
                      dept.avgAttendance >= 87 ? 'bg-teal-600' : 'bg-brand-600'
                    )}
                    style={{ width: `${dept.avgAttendance}%` }}
                  />
                </div>
              </div>
            ))}

            <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm text-slate-500">
              <span>Compliance status (≥ 75%):</span>
              <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                94.2% Eligible
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Academic Performance Overview */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Academic Performance Overview</CardTitle>
              <CardDescription>Mean CGPA benchmark across primary engineering departments (Scale 10)</CardDescription>
            </div>
            <Button variant="ghost" size="xs" rightIcon={ArrowRight} onClick={() => navigate('/departments')}>
              All Departments
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="dept"
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[6, 10]}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="avgCgpa" name="Mean CGPA" fill="#0F172A" radius={[6, 6, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 5 & 6. Upcoming Examinations & Events + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Examinations & Events */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Upcoming Examinations & Events</CardTitle>
              <CardDescription>Key statutory dates and autonomous examination milestones</CardDescription>
            </div>
            <Button variant="ghost" size="xs" rightIcon={ArrowRight} onClick={() => navigate('/academic-calendar')}>
              Calendar
            </Button>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 dark:divide-slate-800 py-1">
            {UPCOMING_EVENTS.map((evt) => (
              <div key={evt.id} className="py-3.5 flex items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs sm:text-sm font-semibold text-brand-700 dark:text-brand-400">
                      {evt.date}
                    </span>
                    <Badge variant={evt.variant} size="xs">{evt.status}</Badge>
                  </div>
                  <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 truncate">
                    {evt.title}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    {evt.meta}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => navigate('/examinations')}
                  className="shrink-0"
                >
                  Details
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Recent Institutional Activities</CardTitle>
              <CardDescription>Latest operational updates across academic and administrative modules</CardDescription>
            </div>
            <Button variant="ghost" size="xs" rightIcon={ArrowRight} onClick={() => navigate('/audit-logs')}>
              Audit Logs
            </Button>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 dark:divide-slate-800 py-1">
            {RECENT_ACTIVITIES.map((item, idx) => {
              const modTones = [
                'bg-blue-600 text-white',
                'bg-teal-600 text-white',
                'bg-emerald-600 text-white',
                'bg-[#0F172A] text-white',
              ];
              return (
              <div key={item.id} className="py-3.5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5', modTones[idx % modTones.length])}>
                    <Activity className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">
                      {item.action}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      {item.actor} &bull; <span className="font-medium text-slate-600 dark:text-slate-300">{item.module}</span>
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-400 shrink-0">
                  {item.time}
                </span>
              </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default DashboardDispatcher;
