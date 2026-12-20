import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Download,
  Printer,
  GraduationCap,
  RotateCcw,
  Eye,
  UserCheck
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardContent } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useNotification } from '../../context/NotificationContext';
import { masterFacultyList, getFacultyDemographics } from './facultyData';
import { FacultyProfileModal } from './FacultyProfileModal';

export function FacultyPage() {
  const { notify } = useNotification();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');
  const [selectedRankFilter, setSelectedRankFilter] = useState('ALL');
  const [genderFilter, setGenderFilter] = useState('ALL');
  const [phdOnlyFilter, setPhdOnlyFilter] = useState(false);

  const [viewingFaculty, setViewingFaculty] = useState(null);

  const masterDemographics = useMemo(() => getFacultyDemographics(masterFacultyList), []);

  const departmentOptions = useMemo(() => {
    const map = new Map();
    masterFacultyList.forEach((f) => {
      if (!map.has(f.dept)) {
        map.set(f.dept, { code: f.dept, name: f.deptName });
      }
    });
    return Array.from(map.values());
  }, []);

  const filteredFaculty = useMemo(() => {
    return masterFacultyList.filter((f) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          f.name.toLowerCase().includes(q) ||
          f.empId.toLowerCase().includes(q) ||
          f.dept.toLowerCase().includes(q) ||
          f.deptName.toLowerCase().includes(q) ||
          f.email.toLowerCase().includes(q);
        if (!matches) return false;
      }

      if (selectedDeptFilter !== 'ALL' && f.dept !== selectedDeptFilter) return false;
      if (selectedRankFilter !== 'ALL' && f.rankCategory !== selectedRankFilter) return false;
      if (genderFilter !== 'ALL' && f.gender !== genderFilter) return false;
      if (phdOnlyFilter && !f.isDoctorate) return false;

      return true;
    });
  }, [searchQuery, selectedDeptFilter, selectedRankFilter, genderFilter, phdOnlyFilter]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
    selectedDeptFilter !== 'ALL' ||
    selectedRankFilter !== 'ALL' ||
    genderFilter !== 'ALL' ||
    phdOnlyFilter
  );

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedDeptFilter('ALL');
    setSelectedRankFilter('ALL');
    setGenderFilter('ALL');
    setPhdOnlyFilter(false);
  };

  const handleExportCSV = () => {
    const headers = ['Emp ID', 'Name', 'Gender', 'Department', 'Designation', 'Qualification', 'Experience', 'Email', 'Publications'];
    const rows = filteredFaculty.map((f) => [
      `"${f.empId}"`,
      `"${f.name}"`,
      `"${f.gender}"`,
      `"${f.deptName}"`,
      `"${f.designation}"`,
      `"${f.highestDegree}"`,
      `"${f.experienceYears} Yrs"`,
      `"${f.email}"`,
      `"${f.researchStats?.totalPublications || 0}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', 'PSG_PTC_Faculty_Directory.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify.success(`Exported ${filteredFaculty.length} faculty records.`);
  };

  const columns = [
    {
      header: 'Emp ID',
      accessor: 'empId',
      cell: ({ value }) => (
        <span className="font-mono text-sm font-semibold text-brand-700 dark:text-brand-400">
          {value}
        </span>
      ),
    },
    {
      header: 'Faculty Member',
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
      cell: ({ value }) => <Badge variant="neutral" size="xs">{value}</Badge>,
    },
    {
      header: 'Designation',
      accessor: 'designation',
      cell: ({ value }) => <span className="text-sm text-slate-700 dark:text-slate-300">{value}</span>,
    },
    {
      header: 'Gender',
      accessor: 'gender',
      cell: ({ value }) => (
        <Badge variant={value === 'Male' ? 'blue' : 'pink'} size="xs">
          {value}
        </Badge>
      ),
    },
    {
      header: 'Qualification',
      accessor: 'highestDegree',
      cell: ({ row }) => (
        <div className="text-sm">
          <span className="font-medium text-slate-800 dark:text-slate-200 block">{row.highestDegree}</span>
          <span className="text-xs text-slate-500">{row.experienceYears} yrs exp.</span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'currentStatus',
      cell: ({ value }) => (
        <Badge variant={value === 'AVAILABLE' ? 'success' : 'neutral'} dot size="xs">
          {value?.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      header: 'Profile',
      accessor: 'id',
      sortable: false,
      cell: ({ row }) => (
        <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
          <Button variant="outline" size="xs" icon={Eye} onClick={() => setViewingFaculty(row)}>
            View
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty Directory"
        subtitle={`Academic Year 2026–2027 • ${masterDemographics.total} faculty members across 9 departments (Demonstration Dataset)`}
        badge={<Badge variant="neutral">9 Departments</Badge>}
      >
        <Button variant="outline" size="sm" icon={Printer} onClick={() => window.print()}>
          Print
        </Button>
        <Button variant="primary" size="sm" icon={Download} onClick={handleExportCSV}>
          Export CSV ({filteredFaculty.length})
        </Button>
      </PageHeader>

      {/* 4 Essential Demographic Metrics (Total, Male, Female, Doctorate) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Faculty"
          value={masterDemographics.total}
          subtitle={`Ratio ${masterDemographics.studentFacultyRatio}`}
          icon={Users}
          color="brand"
        />
        <StatCard
          title="Male Faculty"
          value={masterDemographics.maleCount}
          subtitle={`${masterDemographics.malePct}% of roster`}
          icon={UserCheck}
          color="navy"
        />
        <StatCard
          title="Female Faculty"
          value={masterDemographics.femaleCount}
          subtitle={`${masterDemographics.femalePct}% of roster`}
          icon={UserCheck}
          color="pink"
        />
        <StatCard
          title="Ph.D. Qualified"
          value={masterDemographics.phdCount}
          subtitle={`${masterDemographics.phdPct}% doctorates`}
          icon={GraduationCap}
          color="emerald"
        />
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
            <div className="lg:col-span-4 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, Emp ID, email..."
                aria-label="Search faculty"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
              />
            </div>

            <div className="lg:col-span-3">
              <select
                value={selectedDeptFilter}
                onChange={(e) => setSelectedDeptFilter(e.target.value)}
                aria-label="Filter by department"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
              >
                <option value="ALL">All Departments ({departmentOptions.length})</option>
                {departmentOptions.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.code} — {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={selectedRankFilter}
                onChange={(e) => setSelectedRankFilter(e.target.value)}
                aria-label="Filter by designation"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
              >
                <option value="ALL">All Designations</option>
                <option value="HOD">HOD &amp; Deans</option>
                <option value="PROFESSOR">Professors</option>
                <option value="ASSOCIATE_PROF">Associate Prof.</option>
                <option value="ASSISTANT_PROF">Assistant Prof.</option>
              </select>
            </div>

            <div className="lg:col-span-3 flex items-center gap-2">
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                aria-label="Filter by gender"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
              >
                <option value="ALL">All Genders</option>
                <option value="Male">Male ({masterDemographics.maleCount})</option>
                <option value="Female">Female ({masterDemographics.femaleCount})</option>
              </select>

              <Button
                variant={phdOnlyFilter ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setPhdOnlyFilter(!phdOnlyFilter)}
                className="shrink-0"
              >
                Ph.D.
              </Button>

              {hasActiveFilters && (
                <Button variant="ghost" size="sm" icon={RotateCcw} onClick={handleResetFilters} title="Reset filters" />
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Structured Paginated Table */}
      <DataTable
        columns={columns}
        data={filteredFaculty}
        searchable={false}
        pageSize={10}
        onRowClick={(row) => setViewingFaculty(row)}
        emptyMessage="No faculty members match the selected filter criteria."
      />

      {/* Faculty Profile Modal */}
      {viewingFaculty && (
        <FacultyProfileModal
          faculty={viewingFaculty}
          isOpen={!!viewingFaculty}
          onClose={() => setViewingFaculty(null)}
        />
      )}
    </div>
  );
}

export default FacultyPage;
