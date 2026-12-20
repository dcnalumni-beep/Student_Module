import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  GitCompare,
  Building2,
  List,
  Search,
  Download,
  Plus,
  RotateCcw,
  Eye,
  Sparkles,
  UserCheck,
  CheckCircle2,
  ScanLine
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardContent } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';
import { Tabs } from '../../components/ui/Tabs';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { masterStudentsList, departmentsList } from './studentsComparisonData';
import { getActiveStudents, addCustomStudent, subscribeToStudentStore } from './studentStore';
import { IndividualComparisonView } from './IndividualComparisonView';
import { LateralVsRegularView } from './LateralVsRegularView';
import { DepartmentComparisonView } from './DepartmentComparisonView';
import { AddStudentModal } from './AddStudentModal';
import { ScanStudentRecordModal } from './ScanStudentRecordModal';
import { cn } from '../../utils/cn';

const DIRECTORY_TABS = [
  { id: 'directory', label: 'Student Directory', icon: List },
  { id: 'individual', label: 'Scholar Comparison', icon: GitCompare },
  { id: 'lateral-vs-regular', label: 'Regular vs Lateral', icon: Sparkles },
  { id: 'departments', label: 'Department Benchmarks', icon: Building2 },
];

export function StudentsPage() {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const { hasRole } = useAuth();
  const canScanRecords = hasRole(['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'ADMINISTRATIVE_STAFF', 'FACULTY']);

  // Default to practical enterprise Student Directory
  const [activeTab, setActiveTab] = useState('directory');

  // Live active students synced with localStorage & Recycle Bin
  const [storeVersion, setStoreVersion] = useState(0);
  useEffect(() => subscribeToStudentStore(() => setStoreVersion((v) => v + 1)), []);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [genderFilter, setGenderFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'DISTINCTION' | 'GOOD' | 'AT_RISK' | 'REGULAR' | 'LATERAL_ENTRY'

  // Comparison selection
  const [selectedForCompare, setSelectedForCompare] = useState(['STU-CSE-01', 'STU-CSE-02']);

  const allStudents = useMemo(
    () => getActiveStudents(masterStudentsList),
    [storeVersion]
  );

  const studentDemographics = useMemo(() => {
    const total = allStudents.length;
    const maleCount = allStudents.filter((s) => String(s.gender || '').toUpperCase().startsWith('M')).length;
    const femaleCount = allStudents.filter((s) => String(s.gender || '').toUpperCase().startsWith('F')).length;
    const lateralCount = allStudents.filter((s) => s.category === 'LATERAL_ENTRY').length;
    const regularCount = total - lateralCount;
    const eligibleCount = allStudents.filter((s) => s.attendance >= 75 && (!s.arrears || s.arrears === 0)).length;

    return {
      total,
      maleCount,
      femaleCount,
      malePct: total > 0 ? ((maleCount / total) * 100).toFixed(1) : '0.0',
      femalePct: total > 0 ? ((femaleCount / total) * 100).toFixed(1) : '0.0',
      regularCount,
      lateralCount,
      eligibleCount,
    };
  }, [allStudents]);

  const handleStudentAdded = (newStudent) => {
    addCustomStudent(newStudent);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedDeptFilter('ALL');
    setYearFilter('ALL');
    setGenderFilter('ALL');
    setStatusFilter('ALL');
  };

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
    selectedDeptFilter !== 'ALL' ||
    yearFilter !== 'ALL' ||
    genderFilter !== 'ALL' ||
    statusFilter !== 'ALL'
  );

  // Filtered directory data
  const filteredStudents = useMemo(() => {
    return allStudents.filter((s) => {
      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const match =
          s.name.toLowerCase().includes(q) ||
          s.usn.toLowerCase().includes(q) ||
          (s.email && s.email.toLowerCase().includes(q));
        if (!match) return false;
      }

      if (selectedDeptFilter !== 'ALL' && s.dept !== selectedDeptFilter) return false;
      if (yearFilter !== 'ALL' && Number(s.year) !== parseInt(yearFilter, 10)) return false;
      if (genderFilter === 'M' && !String(s.gender || '').toUpperCase().startsWith('M')) return false;
      if (genderFilter === 'F' && !String(s.gender || '').toUpperCase().startsWith('F')) return false;

      if (statusFilter === 'DISTINCTION') return s.cgpa >= 8.5;
      if (statusFilter === 'GOOD') return s.cgpa < 8.5 && s.arrears === 0 && s.attendance >= 75;
      if (statusFilter === 'AT_RISK') return s.arrears > 0 || s.attendance < 75;
      if (statusFilter === 'REGULAR') return s.category === 'REGULAR';
      if (statusFilter === 'LATERAL_ENTRY') return s.category === 'LATERAL_ENTRY';

      return true;
    });
  }, [allStudents, searchQuery, selectedDeptFilter, yearFilter, statusFilter]);

  const handleOpenProfile = (student) => {
    navigate(`/students/${encodeURIComponent(student.id)}`, { state: { student } });
  };

  const handleQuickCompare = (e, studentId) => {
    e.stopPropagation();
    setSelectedForCompare((prev) => {
      if (prev.includes(studentId)) return prev;
      return [prev[0] || 'STU-CSE-01', studentId];
    });
    setActiveTab('individual');
  };

  const handleExportCSV = () => {
    const headers = ['USN', 'Full Name', 'Department', 'Year', 'Admission Pathway', 'CGPA', 'Attendance %', 'Standing'];
    const rows = filteredStudents.map((s) => [
      `"${s.usn}"`,
      `"${s.name}"`,
      `"${s.deptName}"`,
      `"${s.yearTitle}"`,
      `"${s.categoryLabel}"`,
      `"${s.cgpa}"`,
      `"${s.attendance}%"`,
      `"${s.standingLabel}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', 'PSG_PTC_Student_Directory.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify.success(`Exported ${filteredStudents.length} student records.`);
  };

  // Structured Enterprise Table Columns
  const columns = [
    {
      header: 'USN',
      accessor: 'usn',
      cell: ({ value }) => (
        <span className="font-mono text-sm font-semibold text-brand-700 dark:text-brand-400">
          {value}
        </span>
      ),
    },
    {
      header: 'Student',
      accessor: 'name',
      cell: ({ row }) => (
        <div className="min-w-0">
          <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
            {row.name}
          </div>
          <div className="text-xs sm:text-sm text-slate-500 font-mono truncate">
            {row.email}
          </div>
        </div>
      ),
    },
    {
      header: 'Department',
      accessor: 'dept',
      cell: ({ row }) => (
        <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">
          {row.dept}
        </span>
      ),
    },
    {
      header: 'Academic Year',
      accessor: 'yearTitle',
      cell: ({ row }) => (
        <span className="text-sm text-slate-600 dark:text-slate-400">
          {row.yearTitle} (Sem {row.sem})
        </span>
      ),
    },
    {
      header: 'Admission',
      accessor: 'category',
      cell: ({ value }) => (
        <Badge variant={value === 'LATERAL_ENTRY' ? 'warning' : 'blue'} size="xs">
          {value === 'LATERAL_ENTRY' ? 'Lateral Entry' : 'Regular'}
        </Badge>
      ),
    },
    {
      header: 'CGPA',
      accessor: 'cgpa',
      cell: ({ value }) => (
        <span className="font-mono text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
          {Number(value).toFixed(2)}
        </span>
      ),
    },
    {
      header: 'Attendance',
      accessor: 'attendance',
      cell: ({ value }) => (
        <span
          className={cn(
            'font-mono text-base font-bold tabular-nums',
            value >= 75 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
          )}
        >
          {value}%
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: 'standingLabel',
      cell: ({ row }) => {
        const isAtRisk = row.arrears > 0 || row.attendance < 75;
        const isDistinction = row.cgpa >= 8.5 && !isAtRisk;
        return (
          <Badge
            variant={isAtRisk ? 'danger' : isDistinction ? 'success' : 'neutral'}
            dot
            size="xs"
          >
            {isAtRisk ? 'At-Risk' : isDistinction ? "Dean's List" : 'Good Standing'}
          </Badge>
        );
      },
    },
    {
      header: 'Actions',
      accessor: 'id',
      sortable: false,
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="xs"
            icon={GitCompare}
            onClick={(e) => handleQuickCompare(e, row.id)}
            title="Compare Scholar"
          >
            Compare
          </Button>
          <Button
            variant="outline"
            size="xs"
            icon={Eye}
            onClick={() => handleOpenProfile(row)}
          >
            Profile
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Management"
        subtitle={`Academic Year 2026–2027 • Total: ${studentDemographics.total} (${studentDemographics.maleCount} Male, ${studentDemographics.femaleCount} Female)`}
        badge={<Badge variant="neutral">{departmentsList.length} Departments</Badge>}
      >
        <Button variant="outline" size="sm" icon={Download} onClick={handleExportCSV}>
          Export CSV
        </Button>
        {canScanRecords && (
          <Button variant="secondary" size="sm" icon={ScanLine} onClick={() => setIsScanModalOpen(true)}>
            Scan Paper Record
          </Button>
        )}
        <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsAddModalOpen(true)}>
          Add Student
        </Button>
      </PageHeader>

      {/* Color-Coded Demographic Count Widgets (Total, Male, Female, Standing) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Students"
          value={studentDemographics.total}
          subtitle={`${studentDemographics.regularCount} Regular • ${studentDemographics.lateralCount} Lateral`}
          icon={Users}
          color="brand"
        />
        <StatCard
          title="Male Students"
          value={studentDemographics.maleCount}
          subtitle={`${studentDemographics.malePct}% of total roster`}
          icon={UserCheck}
          color="navy"
        />
        <StatCard
          title="Female Students"
          value={studentDemographics.femaleCount}
          subtitle={`${studentDemographics.femalePct}% of total roster`}
          icon={UserCheck}
          color="pink"
        />
        <StatCard
          title="Statutory Good Standing"
          value={studentDemographics.eligibleCount}
          subtitle={`${filteredStudents.length} records in active view`}
          icon={CheckCircle2}
          color="emerald"
        />
      </div>

      <Tabs
        tabs={DIRECTORY_TABS}
        activeTab={activeTab}
        onChange={setActiveTab}
        variant="underline"
      />

      {/* TAB 1: PRACTICAL ENTERPRISE STUDENT DIRECTORY */}
      {activeTab === 'directory' && (
        <div className="space-y-4">
          {/* Search & Multi-Filter Bar */}
          <Card>
            <CardContent className="p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
                {/* Search */}
                <div className="lg:col-span-3 relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, USN, email..."
                    aria-label="Search students"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
                  />
                </div>

                {/* Department Filter */}
                <div className="lg:col-span-3">
                  <select
                    value={selectedDeptFilter}
                    onChange={(e) => setSelectedDeptFilter(e.target.value)}
                    aria-label="Filter by department"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
                  >
                    <option value="ALL">All Departments ({departmentsList.length})</option>
                    {departmentsList.map((d) => (
                      <option key={d.code} value={d.code}>
                        {d.code} — {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Academic-Year Filter */}
                <div className="lg:col-span-2">
                  <select
                    value={yearFilter}
                    onChange={(e) => setYearFilter(e.target.value)}
                    aria-label="Filter by academic year"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
                  >
                    <option value="ALL">All Years</option>
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                  </select>
                </div>

                {/* Gender Filter */}
                <div className="lg:col-span-2">
                  <select
                    value={genderFilter}
                    onChange={(e) => setGenderFilter(e.target.value)}
                    aria-label="Filter by gender"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
                  >
                    <option value="ALL">All Genders ({studentDemographics.total})</option>
                    <option value="M">Male ({studentDemographics.maleCount})</option>
                    <option value="F">Female ({studentDemographics.femaleCount})</option>
                  </select>
                </div>

                {/* Status & Admission Pathway Filter */}
                <div className="lg:col-span-2 flex items-center gap-2">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    aria-label="Filter by academic status"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
                  >
                    <option value="ALL">All Statuses & Pathways</option>
                    <option value="DISTINCTION">Dean's List (CGPA ≥ 8.5)</option>
                    <option value="GOOD">Good Standing</option>
                    <option value="AT_RISK">At-Risk / Watchlist</option>
                    <option value="REGULAR">Regular Entry Only</option>
                    <option value="LATERAL_ENTRY">Lateral Entry Only</option>
                  </select>

                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={RotateCcw}
                      onClick={handleResetFilters}
                      title="Reset filters"
                    >
                      Reset
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Structured Paginated Data Table */}
          <DataTable
            columns={columns}
            data={filteredStudents}
            searchable={false}
            pageSize={10}
            onRowClick={handleOpenProfile}
            emptyMessage="No student records match the active search or filter criteria."
          />
        </div>
      )}

      {/* TAB 2: SCHOLAR HEAD-TO-HEAD COMPARISON */}
      {activeTab === 'individual' && (
        <IndividualComparisonView
          students={allStudents}
          preselectedIds={selectedForCompare}
        />
      )}

      {/* TAB 3: REGULAR VS LATERAL ENTRY ANALYTICS */}
      {activeTab === 'lateral-vs-regular' && <LateralVsRegularView />}

      {/* TAB 4: DEPARTMENT BENCHMARKS */}
      {activeTab === 'departments' && <DepartmentComparisonView />}

      {/* ADD STUDENT MODAL */}
      <AddStudentModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onStudentAdded={handleStudentAdded}
      />

      {/* SCAN PAPER RECORD (OCR + HUMAN REVIEW) MODAL */}
      <ScanStudentRecordModal
        isOpen={isScanModalOpen}
        onClose={() => setIsScanModalOpen(false)}
        existingStudents={allStudents}
        onStudentAdded={handleStudentAdded}
      />
    </div>
  );
}

export default StudentsPage;
