import React, { useState, useMemo, useEffect } from 'react';
import {
  CheckSquare,
  Download,
  UserCheck,
  UserX,
  Users,
  Search,
  Save,
  RefreshCw,
  Eye,
  AlertCircle
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardContent } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useNotification } from '../../context/NotificationContext';
import {
  departmentsList,
  academicYearsList,
  getSubjectsForDeptAndYear,
  generateStudentRoster
} from './attendanceData';
import { StudentAttendanceModal } from './StudentAttendanceModal';
import { cn } from '../../utils/cn';

export function AttendancePage() {
  const { notify } = useNotification();

  // Direct active defaults
  const [selectedDeptId, setSelectedDeptId] = useState(departmentsList[0]?.id || 'CSE');
  const [selectedYearNumber, setSelectedYearNumber] = useState(3);
  const [attendanceDate, setAttendanceDate] = useState('2026-11-17');
  const [selectedSubjectCode, setSelectedSubjectCode] = useState('');

  const [studentRoster, setStudentRoster] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [activeStudentModal, setActiveStudentModal] = useState(null);

  const activeDepartment = useMemo(
    () => departmentsList.find((d) => d.id === selectedDeptId) || departmentsList[0],
    [selectedDeptId]
  );

  const activeYear = useMemo(
    () => academicYearsList.find((y) => y.yearNumber === selectedYearNumber) || academicYearsList[0],
    [selectedYearNumber]
  );

  const availableSubjects = useMemo(
    () => getSubjectsForDeptAndYear(activeDepartment.code, activeYear.yearNumber),
    [activeDepartment, activeYear]
  );

  useEffect(() => {
    if (availableSubjects.length > 0) {
      setSelectedSubjectCode(availableSubjects[0].code);
    }
  }, [availableSubjects]);

  useEffect(() => {
    const roster = generateStudentRoster(activeDepartment.code, activeYear.yearNumber);
    setStudentRoster(roster);
  }, [activeDepartment, activeYear]);

  const metrics = useMemo(() => {
    const total = studentRoster.length;
    if (total === 0) return { total: 0, present: 0, absent: 0, onDuty: 0, shortageCount: 0, presentRate: '0.0' };
    const present = studentRoster.filter((s) => s.currentStatus === 'P').length;
    const absent = studentRoster.filter((s) => s.currentStatus === 'A').length;
    const onDuty = studentRoster.filter((s) => s.currentStatus === 'OD').length;
    const shortageCount = studentRoster.filter((s) => s.cumulativeRate < 75).length;
    const presentRate = ((present / total) * 100).toFixed(1);
    return { total, present, absent, onDuty, shortageCount, presentRate };
  }, [studentRoster]);

  const filteredRoster = useMemo(() => {
    return studentRoster.filter((s) => {
      const matchesSearch =
        !searchQuery.trim() ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.regNumber.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;
      if (statusFilter === 'ALL') return true;
      if (statusFilter === 'SHORTAGE') return s.cumulativeRate < 75;
      return s.currentStatus === statusFilter;
    });
  }, [studentRoster, searchQuery, statusFilter]);

  const handleStatusChange = (studentId, newStatus) => {
    setStudentRoster((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              currentStatus: newStatus,
              concurrencyVersion: s.concurrencyVersion + 1,
              lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            }
          : s
      )
    );
  };

  const handleMarkAllPresent = () => {
    setStudentRoster((prev) =>
      prev.map((s) => ({
        ...s,
        currentStatus: 'P',
        concurrencyVersion: s.concurrencyVersion + 1,
        lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }))
    );
    notify.success('Marked all students Present for the active session.');
  };

  const handleResetSession = () => {
    setStudentRoster(generateStudentRoster(activeDepartment.code, activeYear.yearNumber));
    notify.info('Attendance register reset to initial state.');
  };

  const handleCommitSession = () => {
    const txnId = `ATT-${Math.floor(10000 + Math.random() * 90000)}`;
    notify.success(`Attendance session saved (Reference #${txnId}) for ${selectedSubjectCode}.`);
  };

  const handleExportCSV = () => {
    if (!studentRoster.length) return;
    const headers = ['USN', 'Full Name', 'Section', 'Category', 'Session Status', 'Cumulative Rate (%)', 'Attended', 'Total Held'];
    const rows = studentRoster.map((s) => [
      `"${s.regNumber}"`,
      `"${s.name}"`,
      `"${s.section}"`,
      `"${s.category}"`,
      `"${s.currentStatus}"`,
      `"${s.cumulativeRate}%"`,
      `"${s.attended}"`,
      `"${s.totalConducted}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `${activeDepartment.code}_Y${activeYear.yearNumber}_Attendance_${attendanceDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify.success(`Exported ${studentRoster.length} attendance records.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Register"
        subtitle={`${activeDepartment.name} • ${activeYear.title} • Session Date: ${attendanceDate} (Demonstration Roster)`}
        badge={<Badge variant="teal">Statutory 75% Cutoff</Badge>}
      >
        <Button variant="outline" size="sm" icon={Download} onClick={handleExportCSV}>
          Export CSV
        </Button>
        <Button variant="outline" size="sm" icon={RefreshCw} onClick={handleResetSession}>
          Reset
        </Button>
        <Button variant="primary" size="sm" icon={Save} onClick={handleCommitSession}>
          Save Register
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Session Roster" value={metrics.total} subtitle={`${activeDepartment.code} • Year ${activeYear.yearNumber}`} icon={Users} color="brand" />
        <StatCard title="Present Today" value={metrics.present} subtitle={`${metrics.presentRate}% session rate`} icon={UserCheck} color="emerald" />
        <StatCard title="Absent / On-Duty" value={`${metrics.absent} / ${metrics.onDuty}`} subtitle="Absent vs OD" icon={UserX} color="amber" />
        <StatCard title="Below 75% Shortage" value={metrics.shortageCount} subtitle="Detention watchlist" icon={AlertCircle} color="rose" />
      </div>

      {/* Session Selection & Filter Toolbar */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
            <div className="lg:col-span-3">
              <select
                value={selectedDeptId}
                onChange={(e) => setSelectedDeptId(e.target.value)}
                aria-label="Select department"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
              >
                {departmentsList.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} — {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={selectedYearNumber}
                onChange={(e) => setSelectedYearNumber(parseInt(e.target.value, 10))}
                aria-label="Select academic year"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
              >
                {academicYearsList.map((y) => (
                  <option key={y.yearNumber} value={y.yearNumber}>
                    {y.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-4">
              <select
                value={selectedSubjectCode}
                onChange={(e) => setSelectedSubjectCode(e.target.value)}
                aria-label="Select course subject"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
              >
                {availableSubjects.map((s) => (
                  <option key={s.code} value={s.code}>
                    [{s.code}] {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                aria-label="Session date"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-slate-800 dark:text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search student or USN..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-1.5 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by roll-call status"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
              >
                <option value="ALL">All Statuses ({studentRoster.length})</option>
                <option value="P">Present ({metrics.present})</option>
                <option value="A">Absent ({metrics.absent})</option>
                <option value="OD">On-Duty ({metrics.onDuty})</option>
                <option value="L">Late</option>
                <option value="SHORTAGE">Below 75% Cutoff ({metrics.shortageCount})</option>
              </select>
            </div>

            <Button variant="outline" size="xs" icon={CheckSquare} onClick={handleMarkAllPresent}>
              Mark All Present
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Roll-Call Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm sm:text-base">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  <th className="py-3.5 px-4">USN</th>
                  <th className="py-3.5 px-4">Student Name</th>
                  <th className="py-3.5 px-4">Admission</th>
                  <th className="py-3.5 px-4">Cumulative Rate</th>
                  <th className="py-3.5 px-4 text-center">Session Roll-Call</th>
                  <th className="py-3.5 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredRoster.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                      No students match the active filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredRoster.map((student) => (
                    <tr key={student.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-mono text-sm font-semibold text-brand-700 dark:text-brand-400">
                        {student.regNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{student.name}</div>
                        <div className="text-xs sm:text-sm text-slate-500">Sec {student.section} &bull; v{student.concurrencyVersion}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={student.category === 'LATERAL_ENTRY' ? 'warning' : 'blue'} size="xs">
                          {student.category === 'LATERAL_ENTRY' ? 'Lateral' : 'Regular'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              'font-mono text-base font-bold tabular-nums',
                              student.cumulativeRate >= 75 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                            )}
                          >
                            {student.cumulativeRate}%
                          </span>
                          <span className="text-xs sm:text-sm text-slate-500 font-mono">
                            ({student.attended}/{student.totalConducted})
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1">
                          {[
                            { key: 'P', label: 'P', active: 'bg-emerald-600 text-white border-emerald-600' },
                            { key: 'A', label: 'A', active: 'bg-rose-600 text-white border-rose-600' },
                            { key: 'L', label: 'L', active: 'bg-amber-600 text-white border-amber-600' },
                            { key: 'OD', label: 'OD', active: 'bg-brand-600 text-white border-brand-600' },
                          ].map((btn) => (
                            <button
                              key={btn.key}
                              type="button"
                              onClick={() => handleStatusChange(student.id, btn.key)}
                              className={cn(
                                'px-2.5 py-1 rounded-md text-xs font-mono font-semibold border transition-colors',
                                student.currentStatus === btn.key
                                  ? btn.active
                                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                              )}
                            >
                              {btn.label}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button variant="ghost" size="xs" icon={Eye} onClick={() => setActiveStudentModal(student)}>
                          Inspect
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {activeStudentModal && (
        <StudentAttendanceModal
          student={activeStudentModal}
          departmentName={activeDepartment?.name}
          yearTitle={activeYear?.title}
          onClose={() => setActiveStudentModal(null)}
        />
      )}
    </div>
  );
}

export default AttendancePage;
