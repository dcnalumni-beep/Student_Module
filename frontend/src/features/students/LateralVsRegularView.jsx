/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Regular vs. Lateral Entry Student Comparative Analytics View
 *
 * Visual representations including Recharts Grouped Bar Charts,
 * longitudinal adaptation curves, competency gap benchmarks, and institutional recommendations.
 */

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import {
  GitCompare,
  TrendingUp,
  Award,
  Zap,
  BookOpen,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  ShieldCheck,
  BarChart3,
  Users
} from 'lucide-react';
import { regularVsLateralStats, departmentCohortBreakdown } from './studentsComparisonData';
import { cn } from '../../utils/cn';

export function LateralVsRegularView() {
  const { regular, lateral, competencyComparison, adaptationCurve } = regularVsLateralStats;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Benchmark KPI Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Cohort Population */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Cohort Population
          </span>
          <div className="flex items-baseline justify-between mt-1.5">
            <div>
              <span className="text-xl font-black font-mono text-blue-600 dark:text-blue-400">
                {regular.count}
              </span>
              <span className="text-[10px] text-slate-400 block font-semibold">Regular (78.5%)</span>
            </div>
            <div className="text-right">
              <span className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400">
                {lateral.count}
              </span>
              <span className="text-[10px] text-slate-400 block font-semibold">Lateral (21.5%)</span>
            </div>
          </div>
        </div>

        {/* Average CGPA */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Overall Average CGPA
          </span>
          <div className="flex items-baseline justify-between mt-1.5">
            <div>
              <span className="text-xl font-black font-mono text-slate-900 dark:text-white">
                {regular.avgCgpa.toFixed(2)}
              </span>
              <span className="text-[10px] text-blue-600 dark:text-blue-400 block font-bold">Regular</span>
            </div>
            <div className="text-right">
              <span className="text-xl font-black font-mono text-slate-900 dark:text-white">
                {lateral.avgCgpa.toFixed(2)}
              </span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block font-bold">Lateral</span>
            </div>
          </div>
        </div>

        {/* Practical Lab Mastery Edge */}
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-950 dark:text-emerald-100 shadow-xs">
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block flex items-center gap-1">
            <Wrench className="w-3.5 h-3.5 text-emerald-600" />
            <span>Practical Lab Mastery</span>
          </span>
          <div className="flex items-baseline justify-between mt-1.5">
            <div>
              <span className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400">
                {lateral.practicalLabScore}%
              </span>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-bold block">Lateral (+5.6% Edge)</span>
            </div>
            <div className="text-right">
              <span className="text-base font-bold font-mono text-slate-500">
                {regular.practicalLabScore}%
              </span>
              <span className="text-[10px] text-slate-400 block">Regular</span>
            </div>
          </div>
        </div>

        {/* Theoretical Mathematics Gap */}
        <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/25 text-blue-950 dark:text-blue-100 shadow-xs">
          <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5 text-blue-600" />
            <span>Theoretical Math</span>
          </span>
          <div className="flex items-baseline justify-between mt-1.5">
            <div>
              <span className="text-xl font-black font-mono text-blue-600 dark:text-blue-400">
                {regular.theoryMathScore}%
              </span>
              <span className="text-[10px] text-blue-700 dark:text-blue-300 font-bold block">Regular (+8.3% Edge)</span>
            </div>
            <div className="text-right">
              <span className="text-base font-bold font-mono text-slate-500">
                {lateral.theoryMathScore}%
              </span>
              <span className="text-[10px] text-slate-400 block">Lateral</span>
            </div>
          </div>
        </div>

        {/* Attendance Compliance */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Attendance Rate
          </span>
          <div className="flex items-baseline justify-between mt-1.5">
            <div>
              <span className="text-xl font-black font-mono text-slate-900 dark:text-white">
                {regular.avgAttendance}%
              </span>
              <span className="text-[10px] text-slate-400 block">Regular</span>
            </div>
            <div className="text-right">
              <span className="text-xl font-black font-mono text-slate-900 dark:text-white">
                {lateral.avgAttendance}%
              </span>
              <span className="text-[10px] text-slate-400 block">Lateral</span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Charts Grid: Grouped Bar & Adaptation Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recharts Grouped Bar Chart: Academic Competency Benchmarking */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                Academic Competency Breakdown
              </h4>
              <p className="text-xs text-slate-400">
                Direct benchmark between Regular Admitted and Direct Lateral Entry cohorts
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs shrink-0">
              <span className="flex items-center gap-1.5 font-bold text-blue-600 dark:text-blue-400">
                <span className="w-3 h-3 rounded-full bg-blue-500" />
                <span>Regular (78.5%)</span>
              </span>
              <span className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span>Lateral Entry (21.5%)</span>
              </span>
            </div>
          </div>

          <div className="w-full h-80 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={competencyComparison}
                margin={{ top: 10, right: 10, left: -10, bottom: 25 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.5} />
                <XAxis
                  dataKey="metric"
                  tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis domain={[60, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '1rem',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                  formatter={(val) => [`${val}%`, '']}
                />
                <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
                <Bar dataKey="regular" name="Regular Admitted (%)" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="lateral" name="Lateral Entry (%)" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recharts Line/Area Chart: Longitudinal Semester Adaptation Curve */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <h4 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Longitudinal Semester Adaptation Curve (Sem 3 - 6)
            </h4>
            <p className="text-xs text-slate-400">
              Illustrating how lateral entry scholars bridge the initial theoretical gap by Sem 6
            </p>
          </div>

          <div className="w-full h-80 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={adaptationCurve}
                margin={{ top: 10, right: 15, left: -15, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.5} />
                <XAxis dataKey="semester" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }} />
                <YAxis domain={[7.5, 8.5]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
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
                <Line
                  type="monotone"
                  dataKey="regular"
                  name="Regular Students CGPA"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="lateral"
                  name="Lateral Entry Students CGPA"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Institutional Actionable Insights & Recommendations */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 text-white border border-slate-800 shadow-md space-y-4">
        <div className="flex items-center gap-2 text-brand-300 font-bold text-xs uppercase tracking-wider">
          <Lightbulb className="w-4 h-4 text-brand-400" />
          <span>Institutional Academic Insights & Strategic Recommendations</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300">
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
            <h5 className="font-bold text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Practical Lab Mastery Advantage</span>
            </h5>
            <p className="leading-relaxed">
              Lateral entry scholars hold a persistent <strong>+5.6% performance advantage</strong> in laboratory coursework and circuit/hardware synthesis due to rigorous polytechnic diploma foundations.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
            <h5 className="font-bold text-amber-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              <span>Theory Bridge Course Impact</span>
            </h5>
            <p className="leading-relaxed">
              The initial 0.46 CGPA gap in Semester 3 narrows to virtually zero (0.03 delta) by Semester 6 following mandatory departmental bridge courses in Mathematics & Transform Calculus.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
            <h5 className="font-bold text-indigo-400 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              <span>Recommended Team Pairing</span>
            </h5>
            <p className="leading-relaxed">
              Capstone project committees should pair Regular scholars (high theoretical rigor) with Lateral scholars (practical prototyping speed) to yield maximum team innovation velocity.
            </p>
          </div>
        </div>
      </div>

      {/* Cross-Department Regular vs. Lateral Entry Granular Ledger */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              Department-Wise Cohort Comparative Analysis
            </h4>
            <p className="text-xs text-slate-400">
              Examining Regular vs. Lateral Entry performance across all 9 academic disciplines
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold border border-blue-200 dark:border-blue-800/60">
              Blue: Regular Admitted
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-200 dark:border-emerald-800/60">
              Emerald: Lateral Entry
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-x-auto scrollbar-thin">
          <table className="w-full text-left border-collapse text-xs min-w-[780px]">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase font-mono text-[10px] font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3.5 px-5">Department</th>
                <th className="py-3.5 px-4 text-center">Regular Count</th>
                <th className="py-3.5 px-4 text-center">Lateral Count</th>
                <th className="py-3.5 px-4 text-center">Regular CGPA</th>
                <th className="py-3.5 px-4 text-center">Lateral CGPA</th>
                <th className="py-3.5 px-4 text-center">CGPA Delta</th>
                <th className="py-3.5 px-4 text-center">Regular Lab</th>
                <th className="py-3.5 px-4 text-center">Lateral Lab</th>
                <th className="py-3.5 px-4 text-center">Practical Edge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {departmentCohortBreakdown.map((row) => {
                const isLateralLeading = parseFloat(row.delta) > 0;
                const labEdge = (row.lateralLab - row.regularLab).toFixed(1);

                return (
                  <tr key={row.dept} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-5 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-brand-500/10 text-brand-600 border border-brand-500/20">
                        {row.dept}
                      </span>
                      <span>{row.deptName}</span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono text-slate-600 dark:text-slate-300">
                      {row.regularCount}
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {row.lateralCount}
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-bold text-blue-600 dark:text-blue-400">
                      {row.regularCgpa.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {row.lateralCgpa.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={cn(
                        'px-2 py-0.5 rounded-full text-[10px] font-mono font-extrabold',
                        isLateralLeading
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      )}>
                        {row.delta}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono text-slate-600 dark:text-slate-300">
                      {row.regularLab}%
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {row.lateralLab}%
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        +{labEdge}% Lab
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
