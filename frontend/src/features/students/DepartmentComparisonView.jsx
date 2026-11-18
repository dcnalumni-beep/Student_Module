/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Department-Wise Student & Cohort Benchmarking View
 *
 * Features multi-department Recharts bar charts, percentile distribution curves,
 * sortable benchmark matrix, and academic merit ranker showcases.
 */

import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import {
  Building2,
  BarChart3,
  TrendingUp,
  Award,
  Trophy,
  Users,
  CheckCircle2,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { departmentsList, departmentPercentiles } from './studentsComparisonData';
import { cn } from '../../utils/cn';

export function DepartmentComparisonView() {
  const [sortField, setSortField] = useState('avgCgpa');
  const [sortAsc, setSortAsc] = useState(false);

  // Sorted Department Matrix
  const sortedDepartments = useMemo(() => {
    return [...departmentsList].sort((a, b) => {
      if (sortAsc) return a[sortField] > b[sortField] ? 1 : -1;
      return a[sortField] < b[sortField] ? 1 : -1;
    });
  }, [sortField, sortAsc]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top 3 Department Podium Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Rank 1: AI&DS */}
        <div className="p-5 rounded-3xl bg-gradient-to-br from-amber-500/15 via-white dark:via-slate-900 to-amber-500/5 border-2 border-amber-400/50 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase font-mono bg-amber-500 text-white shadow-xs flex items-center gap-1">
              <Trophy className="w-3 h-3" />
              <span>Rank 1 &bull; Gold Tier</span>
            </span>
            <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
              AI&DS Department
            </span>
          </div>
          <div className="mt-3">
            <h4 className="text-lg font-black text-slate-900 dark:text-white">
              Artificial Intelligence & Data Science
            </h4>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-amber-200/50 dark:border-amber-800/40">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Mean CGPA</span>
                <span className="text-base font-black font-mono text-amber-600 dark:text-amber-400 block">8.48</span>
              </div>
              <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-amber-200/50 dark:border-amber-800/40">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Distinction</span>
                <span className="text-base font-black font-mono text-purple-600 dark:text-purple-400 block">51.0%</span>
              </div>
              <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-amber-200/50 dark:border-amber-800/40">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Attendance</span>
                <span className="text-base font-black font-mono text-emerald-600 dark:text-emerald-400 block">89.6%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Rank 2: CSE */}
        <div className="p-5 rounded-3xl bg-gradient-to-br from-slate-200/30 via-white dark:via-slate-900 to-slate-200/10 border-2 border-slate-300 dark:border-slate-700 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase font-mono bg-slate-500 text-white shadow-xs flex items-center gap-1">
              <Award className="w-3 h-3" />
              <span>Rank 2 &bull; Silver Tier</span>
            </span>
            <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400">
              CSE Department
            </span>
          </div>
          <div className="mt-3">
            <h4 className="text-lg font-black text-slate-900 dark:text-white">
              Computer Science & Engineering
            </h4>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Mean CGPA</span>
                <span className="text-base font-black font-mono text-slate-800 dark:text-slate-200 block">8.35</span>
              </div>
              <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Distinction</span>
                <span className="text-base font-black font-mono text-purple-600 dark:text-purple-400 block">46.5%</span>
              </div>
              <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Attendance</span>
                <span className="text-base font-black font-mono text-emerald-600 dark:text-emerald-400 block">88.2%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Rank 3: IT */}
        <div className="p-5 rounded-3xl bg-gradient-to-br from-amber-700/10 via-white dark:via-slate-900 to-amber-700/5 border-2 border-amber-600/30 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase font-mono bg-amber-700 text-white shadow-xs flex items-center gap-1">
              <Award className="w-3 h-3" />
              <span>Rank 3 &bull; Bronze Tier</span>
            </span>
            <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-500">
              IT Department
            </span>
          </div>
          <div className="mt-3">
            <h4 className="text-lg font-black text-slate-900 dark:text-white">
              Information Technology
            </h4>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Mean CGPA</span>
                <span className="text-base font-black font-mono text-amber-800 dark:text-amber-300 block">8.28</span>
              </div>
              <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Distinction</span>
                <span className="text-base font-black font-mono text-purple-600 dark:text-purple-400 block">44.0%</span>
              </div>
              <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Attendance</span>
                <span className="text-base font-black font-mono text-emerald-600 dark:text-emerald-400 block">87.5%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Charts Grid: Cross-Department Bar & Percentile Area Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recharts Bar Chart: Cross-Department CGPA & Attendance Comparison */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                Cross-Department Academic Benchmark
              </h4>
              <p className="text-xs text-slate-400">
                Average CGPA and Attendance across all 9 academic disciplines
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs shrink-0">
              <span className="flex items-center gap-1.5 font-bold text-brand-600 dark:text-brand-400">
                <span className="w-3 h-3 rounded-full bg-brand-500" />
                <span>Average CGPA (10)</span>
              </span>
              <span className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span>Attendance (%)</span>
              </span>
            </div>
          </div>

          <div className="w-full h-80 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={departmentsList}
                margin={{ top: 10, right: 10, left: -15, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.5} />
                <XAxis dataKey="code" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '1rem',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
                <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
                <Bar
                  dataKey={(d) => (d.avgCgpa * 10).toFixed(1)}
                  name="CGPA Scaled (×10)"
                  fill="#4f46e5"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="avgAttendance"
                  name="Attendance Rate (%)"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recharts Area Chart: Percentile Distribution Curves */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <h4 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Cohort Percentile Distribution Curve
            </h4>
            <p className="text-xs text-slate-400">
              Distribution spread from Top 5% to Bottom 10% across departments
            </p>
          </div>

          <div className="w-full h-80 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={departmentPercentiles}
                margin={{ top: 10, right: 15, left: -15, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.5} />
                <XAxis dataKey="rank" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }} />
                <YAxis domain={[6.0, 10.0]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '1rem',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                  formatter={(val) => [`${val} CGPA`, '']}
                />
                <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="cse" name="CSE" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                <Area type="monotone" dataKey="aids" name="AI&DS" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                <Area type="monotone" dataKey="ece" name="ECE" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.15} />
                <Area type="monotone" dataKey="it" name="IT" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Department Benchmark Matrix Table */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              Department Comparative Benchmark Matrix
            </h4>
            <p className="text-xs text-slate-400">
              Click any column header to sort departments by academic metric
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-x-auto scrollbar-thin">
          <table className="w-full text-left border-collapse text-xs min-w-[760px]">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase font-mono text-[10px] font-bold border-b border-slate-200 dark:border-slate-800 cursor-pointer select-none">
              <tr>
                <th className="py-3.5 px-5">Department</th>
                <th className="py-3.5 px-4 text-center" onClick={() => handleSort('totalStudents')}>
                  Scholars {sortField === 'totalStudents' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="py-3.5 px-4 text-center" onClick={() => handleSort('avgCgpa')}>
                  Avg CGPA {sortField === 'avgCgpa' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="py-3.5 px-4 text-center" onClick={() => handleSort('avgAttendance')}>
                  Attendance % {sortField === 'avgAttendance' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="py-3.5 px-4 text-center" onClick={() => handleSort('distinctionRate')}>
                  Distinction Ratio {sortField === 'distinctionRate' && (sortAsc ? '▲' : '▼')}
                </th>
                <th className="py-3.5 px-4 text-center" onClick={() => handleSort('arrearRate')}>
                  Arrear Rate {sortField === 'arrearRate' && (sortAsc ? '▲' : '▼')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {sortedDepartments.map((dept) => (
                <tr key={dept.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-bold text-xs text-brand-600 dark:text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded border border-brand-500/20">
                        {dept.code}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {dept.name}
                      </span>
                    </div>
                  </td>

                  <td className="py-4 px-4 text-center font-mono font-semibold text-slate-700 dark:text-slate-300">
                    {dept.totalStudents}
                  </td>

                  <td className="py-4 px-4 text-center font-mono font-black text-sm text-brand-600 dark:text-brand-400">
                    {dept.avgCgpa.toFixed(2)}
                  </td>

                  <td className="py-4 px-4 text-center font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {dept.avgAttendance}%
                  </td>

                  <td className="py-4 px-4 text-center">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase font-mono bg-purple-500/15 text-purple-700 dark:text-purple-300">
                      {dept.distinctionRate}%
                    </span>
                  </td>

                  <td className="py-4 px-4 text-center">
                    <span className={cn(
                      'px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase font-mono',
                      dept.arrearRate > 8 ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    )}>
                      {dept.arrearRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
