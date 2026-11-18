import React, { useState } from 'react';
import {
  Activity,
  HeartPulse,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  School,
  Server,
  Database,
  Cpu,
  ShieldCheck,
  RefreshCw,
  Users,
  GraduationCap
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

export function AcademicHealthPage() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const departments = [
    { code: 'CSE', name: 'Computer Science & Engineering', students: 480, faculty: 32, passRate: '94.2%', riskStudents: 8, attendance: '92.4%' },
    { code: 'ECE', name: 'Electronics & Communication', students: 360, faculty: 26, passRate: '89.5%', riskStudents: 14, attendance: '88.1%' },
    { code: 'EEE', name: 'Electrical & Electronics Engineering', students: 310, faculty: 22, passRate: '88.7%', riskStudents: 11, attendance: '89.5%' },
    { code: 'AI&DS', name: 'Artificial Intelligence & Data Science', students: 240, faculty: 18, passRate: '96.1%', riskStudents: 3, attendance: '94.8%' },
    { code: 'IT', name: 'Information Technology', students: 280, faculty: 20, passRate: '91.0%', riskStudents: 9, attendance: '90.2%' },
    { code: 'CN', name: 'Computer Networking', students: 180, faculty: 14, passRate: '93.5%', riskStudents: 5, attendance: '91.8%' },
    { code: 'CC', name: 'Cloud Computing', students: 210, faculty: 16, passRate: '95.0%', riskStudents: 4, attendance: '93.2%' },
    { code: 'MECH', name: 'Mechanical Engineering', students: 260, faculty: 18, passRate: '84.6%', riskStudents: 19, attendance: '86.5%' },
    { code: 'CIVIL', name: 'Civil Engineering', students: 222, faculty: 14, passRate: '82.0%', riskStudents: 15, attendance: '85.0%' },
  ];

  const subsystems = [
    { name: 'Node.js REST API Gateway', port: ':3000', status: 'ONLINE', latency: '12ms', icon: Server },
    { name: 'Python AI Microservice', port: ':8000', status: 'ONLINE', latency: '48ms', icon: Cpu },
    { name: 'MySQL Database Server', port: ':3306', status: 'ONLINE', latency: '4ms', icon: Database },
    { name: 'Scikit-Learn Risk Model', version: 'v1.0 (97.6%)', status: 'LOADED', latency: '2ms', icon: ShieldCheck },
    { name: 'RAG Knowledge Regulations', items: '24 Rules', status: 'ACTIVE', latency: '1ms', icon: Sparkles },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        title="Academic Health & System Status"
        subtitle="Departmental cohort health metrics, pass rate trajectories, and core microservice engine status"
        badge={<Badge variant="success" dot>All Subsystems Operational</Badge>}
      >
        <Button
          variant="outline"
          size="sm"
          icon={RefreshCw}
          onClick={handleRefresh}
          className={isRefreshing ? 'animate-spin' : ''}
        >
          Refresh Telemetry
        </Button>
        <Button
          variant="primary"
          size="sm"
          icon={BarChart3}
          onClick={() => window.location.href = '/reports'}
        >
          Visual Analytics
        </Button>
      </PageHeader>

      {/* Macro Health Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Overall Academic Pass Rate"
          value="89.6%"
          subtitle="Autonomous Semester Average"
          icon={HeartPulse}
          color="emerald"
          trend={{ value: '+1.8%', isPositive: true, label: 'vs last semester' }}
        />
        <StatCard
          title="Monitored Student Cohorts"
          value="1,842"
          subtitle="Across 6 Academic Departments"
          icon={GraduationCap}
          color="brand"
          trend={{ value: '100% Synced', isPositive: true }}
        />
        <StatCard
          title="Active At-Risk Alerts"
          value="68"
          subtitle="Identified for early intervention"
          icon={AlertTriangle}
          color="rose"
          trend={{ value: '-12 cases', isPositive: true, label: 'resolved this term' }}
        />
        <StatCard
          title="Subsystems Operational"
          value="5 / 5"
          subtitle="API, AI, DB, Model & RAG"
          icon={Activity}
          color="teal"
          trend={{ value: '99.98% uptime', isPositive: true }}
        />
      </div>

      {/* Main Grid: Academic Departments Health (Col 2) + System Status (Col 1) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card 1: Academic Departments & Cohort Health */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Academic Departments & Cohort Health</CardTitle>
              <CardDescription>Live student headcount, faculty allocation, and pass percentages</CardDescription>
            </div>
            <Badge variant="brand">9 Departments</Badge>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {departments.map((dept, i) => (
                <div key={i} className="py-3.5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/40 px-2 rounded-lg transition-colors">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                        {dept.code}
                      </span>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {dept.name}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <span>{dept.students} Enrolled Students</span>
                      <span>&bull;</span>
                      <span>{dept.faculty} Faculty</span>
                      <span>&bull;</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">Avg Attendance: {dept.attendance}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono block">
                        {dept.passRate}
                      </span>
                      <span className="text-[10px] text-slate-400">Pass Rate</span>
                    </div>
                    <Badge variant={dept.riskStudents > 12 ? 'danger' : 'neutral'} size="sm">
                      {dept.riskStudents} At-Risk
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Card 2: System & Subsystem Status */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <div>
              <CardTitle>System & Subsystem Status</CardTitle>
              <CardDescription>Live microservices and database engines</CardDescription>
            </div>
            <Badge variant="emerald">Healthy</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {subsystems.map((svc, idx) => {
                const IconComponent = svc.icon;
                return (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 flex items-center justify-center border border-slate-200/60 dark:border-slate-700/60 text-brand-600 dark:text-brand-400 shrink-0">
                        <IconComponent className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                          {svc.name}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {svc.port || svc.version || svc.items}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold font-mono text-[11px] block">
                        {svc.status}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{svc.latency}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => window.location.href = '/reports'}
              >
                Open Full System Telemetry
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default AcademicHealthPage;
