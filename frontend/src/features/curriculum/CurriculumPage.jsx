import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Download,
  FileText,
  Clock,
  GraduationCap,
  Layers,
  RotateCcw
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardContent } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Tabs } from '../../components/ui/Tabs';
import { useNotification } from '../../context/NotificationContext';
import { departmentsList, subjectsByDepartment } from './curriculumData';
import { SyllabusModal } from './SyllabusModal';
import { PsgCurriculumExplorer } from './PsgCurriculumExplorer';

export function CurriculumPage() {
  const { notify } = useNotification();

  // Direct default view: Official PSG Polytechnic staging curriculum alongside existing demo catalog
  const [viewMode, setViewMode] = useState('psg-official');
  const [selectedDeptId, setSelectedDeptId] = useState(departmentsList[0]?.id || 'CSE');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [activeSyllabusSubject, setActiveSyllabusSubject] = useState(null);

  const activeDepartment = useMemo(
    () => departmentsList.find((d) => d.id === selectedDeptId) || departmentsList[0],
    [selectedDeptId]
  );

  const currentDepartmentSubjects = useMemo(
    () => subjectsByDepartment[activeDepartment?.id] || [],
    [activeDepartment]
  );

  const filteredSubjects = useMemo(() => {
    return currentDepartmentSubjects.filter((subj) => {
      if (selectedSemester !== 'ALL' && subj.semester !== parseInt(selectedSemester, 10)) {
        return false;
      }
      if (selectedType !== 'ALL' && subj.type !== selectedType) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          subj.code.toLowerCase().includes(q) ||
          subj.name.toLowerCase().includes(q) ||
          subj.faculty.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [currentDepartmentSubjects, selectedSemester, selectedType, searchQuery]);

  const deptStats = useMemo(() => {
    const list = currentDepartmentSubjects;
    return {
      total: list.length,
      credits: list.reduce((acc, s) => acc + (s.credits || 0), 0),
      theory: list.filter((s) => s.type === 'THEORY').length,
      lab: list.filter((s) => s.type === 'PRACTICAL').length,
    };
  }, [currentDepartmentSubjects]);

  const hasActiveFilters = Boolean(searchQuery.trim() || selectedSemester !== 'ALL' || selectedType !== 'ALL');

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedSemester('ALL');
    setSelectedType('ALL');
  };

  const handleExportCSV = () => {
    if (!activeDepartment || filteredSubjects.length === 0) return;
    const headers = ['Course Code', 'Subject Name', 'Semester', 'Type', 'Credits', 'L-T-P', 'Contact Hours', 'Faculty'];
    const rows = filteredSubjects.map((s) => [
      `"${s.code}"`,
      `"${s.name}"`,
      `"Semester ${s.semester}"`,
      `"${s.type}"`,
      s.credits,
      `"${s.ltp}"`,
      s.contactHours || 45,
      `"${s.faculty}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `${activeDepartment.code}_Curriculum_Syllabus.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify.success(`Exported ${activeDepartment.code} curriculum (${filteredSubjects.length} subjects).`);
  };

  const columns = [
    {
      header: 'Code',
      accessor: 'code',
      cell: ({ value }) => (
        <span className="font-mono text-sm font-semibold text-brand-700 dark:text-brand-400">
          {value}
        </span>
      ),
    },
    {
      header: 'Subject Title',
      accessor: 'name',
      cell: ({ row }) => (
        <div>
          <div className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">{row.name}</div>
          <div className="text-xs sm:text-sm text-slate-500">L-T-P: {row.ltp} &bull; {row.contactHours || 45} hrs</div>
        </div>
      ),
    },
    {
      header: 'Semester',
      accessor: 'semester',
      cell: ({ value }) => <span className="font-mono text-sm font-medium">Sem {value}</span>,
    },
    {
      header: 'Category',
      accessor: 'type',
      cell: ({ value }) => (
        <Badge variant={value === 'PRACTICAL' ? 'teal' : value === 'ELECTIVE' ? 'purple' : 'blue'} size="xs">
          {value}
        </Badge>
      ),
    },
    {
      header: 'Credits',
      accessor: 'credits',
      cell: ({ value }) => <span className="font-mono text-base font-bold tabular-nums">{value}</span>,
    },
    {
      header: 'Allocated Faculty',
      accessor: 'faculty',
      cell: ({ row }) => (
        <div className="text-sm">
          <div className="font-medium text-slate-800 dark:text-slate-200">{row.faculty}</div>
          <div className="text-xs sm:text-sm text-slate-500">{row.facultyDesignation}</div>
        </div>
      ),
    },
    {
      header: 'Syllabus',
      accessor: 'id',
      sortable: false,
      cell: ({ row }) => (
        <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
          <Button variant="outline" size="xs" icon={FileText} onClick={() => setActiveSyllabusSubject(row)}>
            View Syllabus
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Courses & Subjects"
        subtitle={
          viewMode === 'psg-official'
            ? 'Official PSG Polytechnic College curriculum staging explorer (psgpolytech.ac.in)'
            : `${activeDepartment?.name} (${activeDepartment?.code}) • ${activeDepartment?.regulation || 'CBCS Regulation 2026'}`
        }
        badge={
          <Badge variant={viewMode === 'psg-official' ? 'warning' : 'neutral'}>
            {viewMode === 'psg-official' ? '2018 • 2021 • 2024 Schemes' : activeDepartment?.degree}
          </Badge>
        }
      >
        {viewMode === 'demo-catalog' && (
          <Button variant="outline" size="sm" icon={Download} onClick={handleExportCSV}>
            Export CSV ({filteredSubjects.length})
          </Button>
        )}
      </PageHeader>

      <Tabs
        tabs={[
          { id: 'psg-official', label: 'Official PSG Polytechnic Curriculum', icon: GraduationCap },
          { id: 'demo-catalog', label: 'Demo Course Catalog (Existing)', icon: BookOpen },
        ]}
        activeTab={viewMode}
        onChange={setViewMode}
        variant="underline"
      />

      {viewMode === 'psg-official' && <PsgCurriculumExplorer />}

      {viewMode === 'demo-catalog' && (
        <>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Courses" value={deptStats.total} subtitle={activeDepartment?.code} icon={BookOpen} color="brand" />
        <StatCard title="Total Credits" value={deptStats.credits} subtitle="Curriculum weight" icon={GraduationCap} color="navy" />
        <StatCard title="Theory Papers" value={deptStats.theory} subtitle="Core & foundation" icon={Layers} color="teal" />
        <StatCard title="Practical Labs" value={deptStats.lab} subtitle="Hands-on modules" icon={Clock} color="emerald" />
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
            <div className="lg:col-span-3">
              <select
                value={selectedDeptId}
                onChange={(e) => {
                  setSelectedDeptId(e.target.value);
                  setSelectedSemester('ALL');
                }}
                aria-label="Select department"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm sm:text-base font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
              >
                {departmentsList.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} — {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-4 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by code, subject, or faculty..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
              />
            </div>

            <div className="lg:col-span-2">
              <select
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(e.target.value)}
                aria-label="Filter by semester"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
              >
                <option value="ALL">All Semesters</option>
                {[1, 2, 3, 4, 5, 6].map((sem) => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3 flex items-center gap-2">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                aria-label="Filter by course type"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
              >
                <option value="ALL">All Course Types</option>
                <option value="THEORY">Theory</option>
                <option value="PRACTICAL">Practical / Lab</option>
                <option value="ELECTIVE">Elective</option>
              </select>

              {hasActiveFilters && (
                <Button variant="ghost" size="sm" icon={RotateCcw} onClick={handleResetFilters} title="Reset filters" />
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <DataTable
        columns={columns}
        data={filteredSubjects}
        searchable={false}
        pageSize={10}
        onRowClick={(row) => setActiveSyllabusSubject(row)}
        emptyMessage="No subjects match your selected criteria."
      />
        </>
      )}

      {activeSyllabusSubject && (
        <SyllabusModal
          subject={activeSyllabusSubject}
          departmentName={activeDepartment?.name || 'Department'}
          onClose={() => setActiveSyllabusSubject(null)}
        />
      )}
    </div>
  );
}

export default CurriculumPage;
