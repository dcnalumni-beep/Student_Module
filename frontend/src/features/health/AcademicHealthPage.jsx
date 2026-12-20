import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  HeartPulse,
  AlertTriangle,
  BarChart3,
  Server,
  Database,
  Cpu,
  ShieldCheck,
  RefreshCw,
  GraduationCap,
  FileText,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

export function AcademicHealthPage() {
  const navigate = useNavigate();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 500);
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

  const totals = useMemo(() => {
    const totalStudents = departments.reduce((acc, d) => acc + d.students, 0);
    const totalRisk = departments.reduce((acc, d) => acc + d.riskStudents, 0);
    return { totalStudents, totalRisk, count: departments.length };
  }, []);

  const subsystems = [
    { name: 'Node.js REST API Gateway', meta: 'Port :3000', status: 'ONLINE', latency: '12ms', icon: Server },
    { name: 'Python AI Microservice', meta: 'Port :8000', status: 'ONLINE', latency: '48ms', icon: Cpu },
    { name: 'MySQL Database Server', meta: 'Port :3306', status: 'ONLINE', latency: '4ms', icon: Database },
    { name: 'Academic Risk Classifier', meta: 'v1.0', status: 'LOADED', latency: '2ms', icon: ShieldCheck },
    { name: 'Regulation Policy Index', meta: '24 Rules', status: 'ACTIVE', latency: '1ms', icon: FileText },
  ];

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Academic Health & System Status"
        subtitle="Departmental cohort health metrics, pass rate trajectories, and service status."
        badge={<Badge variant="success" dot>All Subsystems Operational</Badge>}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              onClick={handleRefresh}
            >
              {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={BarChart3}
              onClick={() => navigate('/reports')}
            >
              Visual Analytics
            </Button>
          </div>
        }
      />

      {/* 4 Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Overall Pass Rate"
          value="89.6%"
          subtext="+1.8% vs previous semester"
          icon={HeartPulse}
          tone="emerald"
        />
        <StatCard
          label="Monitored Cohorts"
          value={totals.totalStudents.toLocaleString()}
          subtext={`Across ${totals.count} Academic Departments`}
          icon={GraduationCap}
          tone="navy"
        />
        <StatCard
          label="Active At-Risk Cases"
          value={totals.totalRisk}
          subtext="Flagged for faculty intervention"
          icon={AlertTriangle}
          tone="rose"
        />
        <StatCard
          label="Subsystems Operational"
          value="5 / 5"
          subtext="API, AI, Database, Model & Index"
          icon={Activity}
          tone="teal"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Academic Departments & Cohort Health</CardTitle>
              <CardDescription>Student headcount, faculty allocation, and pass rates</CardDescription>
            </div>
            <Badge variant="navy">{departments.length} Departments</Badge>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {departments.map((dept) => (
                <div key={dept.code} className="py-3 flex items-center justify-between hover:bg-slate-50/60 dark:hover:bg-slate-800/40 px-2 rounded-lg transition-colors">
                  <div className="space-y-0.5 min-w-0 pr-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-navy-700 dark:text-blue-400">
                        {dept.code}
                      </span>
                      <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {dept.name}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {dept.students} Students · {dept.faculty} Faculty · {dept.riskStudents} At-Risk
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      {dept.passRate}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {dept.attendance} Att.
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Service Telemetry</CardTitle>
              <CardDescription>Core backend & institutional services</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {subsystems.map((svc, sIdx) => {
              const Icon = svc.icon;
              const borders = [
                'border-l-4 border-l-blue-600 bg-blue-50/40 dark:bg-blue-950/20',
                'border-l-4 border-l-[#0F172A] bg-slate-100/80 dark:bg-slate-800/60',
                'border-l-4 border-l-teal-600 bg-teal-50/40 dark:bg-teal-950/20',
                'border-l-4 border-l-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/20',
                'border-l-4 border-l-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/20',
              ];
              return (
                <div
                  key={svc.name}
                  className={`p-3.5 rounded-lg border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between gap-3 ${borders[sIdx % borders.length]}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#0F172A] text-white dark:bg-slate-700 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">{svc.name}</div>
                      <div className="text-xs font-mono text-slate-600 dark:text-slate-400">{svc.meta}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      {svc.status}
                    </div>
                    <div className="text-xs font-mono text-slate-500">{svc.latency}</div>
                  </div>
                </div>
              );
            })}

            <div className="pt-2">
              <Button
                variant="secondary"
                size="sm"
                className="w-full"
                onClick={() => navigate('/reports')}
              >
                Open Reports & Analytics
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default AcademicHealthPage;
