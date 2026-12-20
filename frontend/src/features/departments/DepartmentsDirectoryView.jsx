import React, { useMemo, useState } from 'react';
import {
  Building2,
  GraduationCap,
  Users,
  CheckCircle2,
  Search,
  LayoutGrid,
  List,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { cn } from '../../utils/cn';

const parsePercent = (val) => {
  const num = parseFloat(String(val ?? '').replace('%', '').trim());
  return Number.isFinite(num) ? num : 0;
};

const ACCENT_STYLES = {
  blue: {
    stripe: 'bg-blue-600',
    icon: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60',
  },
  purple: {
    stripe: 'bg-violet-600',
    icon: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800/60',
  },
  yellow: {
    stripe: 'bg-amber-500',
    icon: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  },
  teal: {
    stripe: 'bg-teal-600',
    icon: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800/60',
  },
  indigo: {
    stripe: 'bg-indigo-600',
    icon: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/60',
  },
  cyan: {
    stripe: 'bg-cyan-600',
    icon: 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/50 dark:text-cyan-300 dark:border-cyan-800/60',
  },
  sky: {
    stripe: 'bg-sky-600',
    icon: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60',
  },
  amber: {
    stripe: 'bg-orange-500',
    icon: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800/60',
  },
  rose: {
    stripe: 'bg-rose-600',
    icon: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
  },
};

export function DepartmentsDirectoryView({ departmentsMap, metricsMap, onSelectDepartment }) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [viewMode, setViewMode] = useState('grid');

  const allDepartments = useMemo(() => Object.values(departmentsMap), [departmentsMap]);

  const totals = useMemo(() => {
    const count = allDepartments.length;
    const totalStudents = allDepartments.reduce((acc, d) => acc + (d.stats?.students || 0), 0);
    const totalMaleStudents = allDepartments.reduce((acc, d) => acc + (d.demographics?.students?.male || 0), 0);
    const totalFemaleStudents = allDepartments.reduce((acc, d) => acc + (d.demographics?.students?.female || 0), 0);
    const totalFaculty = allDepartments.reduce((acc, d) => acc + (d.stats?.faculty || 0), 0);
    const totalMaleFaculty = allDepartments.reduce((acc, d) => acc + (d.demographics?.faculty?.male || 0), 0);
    const totalFemaleFaculty = allDepartments.reduce((acc, d) => acc + (d.demographics?.faculty?.female || 0), 0);
    const totalAtRisk = allDepartments.reduce((acc, d) => acc + (d.stats?.atRisk || 0), 0);
    const avgPass =
      count > 0
        ? (allDepartments.reduce((acc, d) => acc + parsePercent(d.stats?.passRate), 0) / count).toFixed(1)
        : '0.0';
    const avgAttendance =
      count > 0
        ? (allDepartments.reduce((acc, d) => acc + parsePercent(d.stats?.attendance), 0) / count).toFixed(1)
        : '0.0';

    return {
      count,
      totalStudents,
      totalMaleStudents,
      totalFemaleStudents,
      totalFaculty,
      totalMaleFaculty,
      totalFemaleFaculty,
      totalAtRisk,
      avgPass,
      avgAttendance,
    };
  }, [allDepartments]);

  const filteredDepartments = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = allDepartments.filter((d) => {
      if (!q) return true;
      return (
        d.code.toLowerCase().includes(q) ||
        d.name.toLowerCase().includes(q) ||
        (d.hod?.name || '').toLowerCase().includes(q) ||
        (d.accreditation || '').toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'students') return (b.stats?.students || 0) - (a.stats?.students || 0);
      if (sortBy === 'faculty') return (b.stats?.faculty || 0) - (a.stats?.faculty || 0);
      if (sortBy === 'passRate') return parsePercent(b.stats?.passRate) - parsePercent(a.stats?.passRate);
      if (sortBy === 'attendance') return parsePercent(b.stats?.attendance) - parsePercent(a.stats?.attendance);
      return a.name.localeCompare(b.name);
    });
    return sorted;
  }, [allDepartments, search, sortBy]);

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Academic Departments"
        subtitle={`Directory of all ${totals.count} departments • Enrollment, faculty strength, pass rates & attendance`}
        breadcrumbs={[
          { label: 'Dashboard', to: '/' },
          { label: 'Departments' },
        ]}
        badge={<Badge variant="neutral">{totals.count} Departments</Badge>}
      />

      {/* Aggregate Institutional KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Departments"
          value={totals.count}
          subtitle={`${totals.totalAtRisk} total watchlist students`}
          icon={Building2}
          color="navy"
        />
        <StatCard
          title="Total Students"
          value={totals.totalStudents.toLocaleString()}
          subtitle={`${totals.totalMaleStudents.toLocaleString()} M • ${totals.totalFemaleStudents.toLocaleString()} F`}
          icon={GraduationCap}
          color="brand"
        />
        <StatCard
          title="Total Faculty"
          value={totals.totalFaculty.toLocaleString()}
          subtitle={`${totals.totalMaleFaculty} M • ${totals.totalFemaleFaculty} F`}
          icon={Users}
          color="pink"
        />
        <StatCard
          title="Mean Attendance"
          value={`${totals.avgAttendance}%`}
          subtitle={`Mean pass rate: ${totals.avgPass}%`}
          icon={CheckCircle2}
          color="emerald"
        />
      </div>

      {/* Filter & View Controls */}
      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-3 justify-between">
          <div className="w-full md:max-w-sm">
            <Input
              icon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search department code, name, or HOD..."
              aria-label="Search departments"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2">
              <label htmlFor="dept-sort" className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Sort by
              </label>
              <select
                id="dept-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 rounded-lg text-sm font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
              >
                <option value="name">Name (A–Z)</option>
                <option value="students">Students (High–Low)</option>
                <option value="faculty">Faculty (High–Low)</option>
                <option value="passRate">Pass Rate (High–Low)</option>
                <option value="attendance">Attendance (High–Low)</option>
              </select>
            </div>

            {search && (
              <Button variant="ghost" size="sm" icon={RotateCcw} onClick={() => setSearch('')}>
                Reset
              </Button>
            )}

            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                )}
              >
                <LayoutGrid className="w-4 h-4" />
                Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                  viewMode === 'table'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                )}
              >
                <List className="w-4 h-4" />
                Table
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      {filteredDepartments.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center space-y-3">
            <Building2 className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              No departments matched "{search}"
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Try searching by code (e.g., CSE, ECE, MECH) or clear your filter to see all {totals.count} departments.
            </p>
            <Button variant="outline" size="sm" onClick={() => setSearch('')}>
              Show All Departments
            </Button>
          </CardContent>
        </Card>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredDepartments.map((dept) => {
            const Icon = dept.icon || Building2;
            const style = ACCENT_STYLES[dept.accentColor] || ACCENT_STYLES.blue;
            const metrics = metricsMap?.[dept.code];

            return (
              <div
                key={dept.code}
                role="button"
                tabIndex={0}
                onClick={() => onSelectDepartment(dept.code)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectDepartment(dept.code);
                  }
                }}
                className="group relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs hover:shadow-md hover:border-brand-300 dark:hover:border-brand-700 transition-all cursor-pointer flex flex-col justify-between gap-4 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              >
                {/* Left Accent Stripe */}
                <div className={cn('absolute top-0 left-0 bottom-0 w-1', style.stripe)} />

                <div className="space-y-3 pl-2">
                  {/* Top Row: Icon + Code + Established */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={cn('w-11 h-11 rounded-xl border flex items-center justify-center shrink-0', style.icon)}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                            {dept.code}
                          </span>
                          <Badge variant="neutral" size="xs">
                            {dept.stats.ratio}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          Est. {dept.established}
                        </p>
                      </div>
                    </div>

                    {metrics?.placement?.rate && (
                      <Badge variant="emerald" size="xs">
                        {metrics.placement.rate} placed
                      </Badge>
                    )}
                  </div>

                  {/* Department Name & HOD */}
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-brand-700 dark:group-hover:text-brand-400 transition-colors leading-snug">
                      {dept.name}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 truncate">
                      HOD: {dept.hod?.name || '—'}
                    </p>
                  </div>

                  {/* 4 Key Department Stats */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 px-3 py-2">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Students</span>
                      <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                        {dept.stats.students}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 ml-1.5">
                        ({dept.demographics.students.male}M/{dept.demographics.students.female}F)
                      </span>
                    </div>
                    <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 px-3 py-2">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Faculty</span>
                      <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                        {dept.stats.faculty}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 ml-1.5">
                        ({dept.demographics.faculty.male}M/{dept.demographics.faculty.female}F)
                      </span>
                    </div>
                    <div className="rounded-lg bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 px-3 py-2">
                      <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 block">Pass Rate</span>
                      <span className="text-base font-bold text-emerald-800 dark:text-emerald-300 tabular-nums">
                        {dept.stats.passRate}
                      </span>
                    </div>
                    <div className="rounded-lg bg-teal-50/60 dark:bg-teal-950/30 border border-teal-100 dark:border-teal-900/50 px-3 py-2">
                      <span className="text-xs font-medium text-teal-700 dark:text-teal-400 block">Attendance</span>
                      <span className="text-base font-bold text-teal-800 dark:text-teal-300 tabular-nums">
                        {dept.stats.attendance}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Action Row */}
                <div className="pl-2 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm">
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate pr-2">
                    {dept.labs?.length || 0} Labs • {dept.stats.atRisk} Watchlist
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-brand-700 dark:text-brand-400 shrink-0 group-hover:translate-x-0.5 transition-transform">
                    View Details
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4 font-semibold">Department</th>
                  <th className="py-3.5 px-4 font-semibold">Head of Department</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Students</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Faculty</th>
                  <th className="py-3.5 px-4 font-semibold text-center">Ratio</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Pass Rate</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Attendance</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredDepartments.map((dept) => {
                  const Icon = dept.icon || Building2;
                  const style = ACCENT_STYLES[dept.accentColor] || ACCENT_STYLES.blue;
                  return (
                    <tr
                      key={dept.code}
                      onClick={() => onSelectDepartment(dept.code)}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className={cn('w-9 h-9 rounded-lg border flex items-center justify-center shrink-0', style.icon)}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 dark:text-slate-100">
                              {dept.name}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {dept.code} • Est. {dept.established}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                        {dept.hod?.name || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                        {dept.stats.students}
                        <span className="block text-xs font-normal text-slate-500">
                          {dept.demographics.students.male}M / {dept.demographics.students.female}F
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                        {dept.stats.faculty}
                        <span className="block text-xs font-normal text-slate-500">
                          {dept.demographics.faculty.male}M / {dept.demographics.faculty.female}F
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <Badge variant="neutral" size="xs">{dept.stats.ratio}</Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {dept.stats.passRate}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-teal-700 dark:text-teal-400 tabular-nums">
                        {dept.stats.attendance}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          variant="outline"
                          size="xs"
                          rightIcon={ArrowRight}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectDepartment(dept.code);
                          }}
                        >
                          Open
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

export default DepartmentsDirectoryView;
