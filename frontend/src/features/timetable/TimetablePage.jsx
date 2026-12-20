/**
 * STUDENT MODULE — COLLEGE ERP
 * Master Class Timetable & Faculty Teaching Schedule
 */

import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  BookOpen,
  Download,
  Printer,
  MapPin,
  Users,
  Search,
  Coffee,
  Utensils,
  LayoutGrid,
  List,
  Mail,
  SlidersHorizontal,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Select';
import { Input } from '../../components/ui/Input';
import { Tabs } from '../../components/ui/Tabs';
import { useNotification } from '../../context/NotificationContext';
import { departmentsList, academicYearsList, timeSlots, weekDays, generateTimetable } from './timetableData';
import { SlotDetailModal } from './SlotDetailModal';
import { cn } from '../../utils/cn';

export function TimetablePage() {
  const { notify } = useNotification();
  const [selectedDeptId, setSelectedDeptId] = useState(departmentsList[0]?.id || 'CSE');
  const [selectedYearNumber, setSelectedYearNumber] = useState(3);
  const [activeTab, setActiveTab] = useState('grid');

  const [selectedDayFilter, setSelectedDayFilter] = useState('ALL');
  const [isComfortableDensity, setIsComfortableDensity] = useState(false);

  const [facultyViewMode, setFacultyViewMode] = useState('table');
  const [facultySearchQuery, setFacultySearchQuery] = useState('');
  const [activeModalSlot, setActiveModalSlot] = useState(null);

  const activeDepartment = useMemo(
    () => departmentsList.find((d) => d.id === selectedDeptId) || departmentsList[0],
    [selectedDeptId]
  );

  const activeYear = useMemo(
    () => academicYearsList.find((y) => y.yearNumber === Number(selectedYearNumber)) || academicYearsList[1],
    [selectedYearNumber]
  );

  const timetableData = useMemo(
    () => (activeDepartment && activeYear ? generateTimetable(activeDepartment.code, activeYear.yearNumber) : null),
    [activeDepartment, activeYear]
  );

  const filteredFacultyRoster = useMemo(() => {
    if (!timetableData?.facultyRoster) return [];
    const q = facultySearchQuery.trim().toLowerCase();
    if (!q) return timetableData.facultyRoster;
    return timetableData.facultyRoster.filter(
      (f) =>
        f.faculty.toLowerCase().includes(q) ||
        f.name.toLowerCase().includes(q) ||
        f.code.toLowerCase().includes(q) ||
        (f.designation && f.designation.toLowerCase().includes(q))
    );
  }, [timetableData, facultySearchQuery]);

  const weeklyHoursTotal = useMemo(() => {
    if (!timetableData?.facultyRoster) return 0;
    return timetableData.facultyRoster.reduce((acc, item) => acc + (Number(item.hours) || 0), 0);
  }, [timetableData]);

  const handleExportCSV = () => {
    if (!timetableData || !activeDepartment || !activeYear) return;
    const headers = [
      'Day',
      'Period 1 (08:45)',
      'Period 2 (09:40)',
      'Period 3 (10:50)',
      'Period 4 (11:45)',
      'Period 5 (01:30)',
      'Period 6 (02:25)',
      'Period 7 (03:20)',
    ];
    const rows = weekDays.map((day) => {
      const schedule = timetableData.days[day] || {};
      return [
        `"${day}"`,
        `"${schedule.p1 ? `${schedule.p1.code} (${schedule.p1.room})` : '-'}"`,
        `"${schedule.p2 ? `${schedule.p2.code} (${schedule.p2.room})` : '-'}"`,
        `"${schedule.p3 ? `${schedule.p3.code} (${schedule.p3.room})` : '-'}"`,
        `"${schedule.p4 ? `${schedule.p4.code} (${schedule.p4.room})` : '-'}"`,
        `"${schedule.p5 ? `${schedule.p5.code} (${schedule.p5.room})` : '-'}"`,
        `"${schedule.p6 ? `${schedule.p6.code} (${schedule.p6.room})` : '-'}"`,
        `"${schedule.p7 ? `${schedule.p7.code} (${schedule.p7.room})` : '-'}"`,
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `${activeDepartment.code}_${activeYear.title}_Timetable.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify.success(`Exported ${activeDepartment.code} ${activeYear.title} timetable.`);
  };

  const deptOptions = departmentsList.map((d) => ({
    value: d.id,
    label: `${d.code} — ${d.name}`,
  }));

  const yearOptions = academicYearsList.map((y) => ({
    value: String(y.yearNumber),
    label: `${y.title} (${y.semesterRange})`,
  }));

  const tabItems = [
    { id: 'grid', label: 'Weekly Timetable' },
    { id: 'faculties', label: 'Faculty Allocations', count: timetableData?.facultyRoster?.length || 0 },
    { id: 'courses', label: 'Course Venues', count: timetableData?.facultyRoster?.length || 0 },
  ];

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Timetable Scheduling"
        subtitle="Master weekly schedule, room allocations, and faculty teaching hours by department and year."
        badge={<Badge variant="navy" dot>Academic Term 2026</Badge>}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" icon={Printer} onClick={() => window.print()}>
              Print Schedule
            </Button>
            <Button variant="primary" icon={Download} onClick={handleExportCSV}>
              Export CSV
            </Button>
          </div>
        }
      />

      {/* Department & Year Filters */}
      <Card padding="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Department"
            value={selectedDeptId}
            onChange={(e) => setSelectedDeptId(e.target.value)}
            options={deptOptions}
          />
          <Select
            label="Academic Year"
            value={String(selectedYearNumber)}
            onChange={(e) => setSelectedYearNumber(Number(e.target.value))}
            options={yearOptions}
          />
        </div>
      </Card>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active Working Days"
          value={weekDays.length}
          subtext="Monday through Friday/Saturday"
          icon={Calendar}
          tone="navy"
        />
        <StatCard
          label="Daily Class Periods"
          value={7}
          subtext="08:45 AM – 04:15 PM"
          icon={Clock}
          tone="blue"
        />
        <StatCard
          label="Faculty Allocated"
          value={timetableData?.facultyRoster?.length || 0}
          subtext="Teaching instructors assigned"
          icon={Users}
          tone="teal"
        />
        <StatCard
          label="Weekly Instructional Hours"
          value={`${weeklyHoursTotal} hrs`}
          subtext="Theory, labs & tutorials"
          icon={BookOpen}
          tone="emerald"
        />
      </div>

      <Tabs tabs={tabItems} activeTab={activeTab} onChange={setActiveTab} />

      {/* TAB 1: WEEKLY TIMETABLE */}
      {activeTab === 'grid' && timetableData && (
        <div className="space-y-4">
          <Card padding="p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 w-full sm:w-auto scrollbar-thin">
                <button
                  type="button"
                  onClick={() => setSelectedDayFilter('ALL')}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors shrink-0',
                    selectedDayFilter === 'ALL'
                      ? 'bg-navy-900 text-white border-navy-900 dark:bg-blue-600 dark:border-blue-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700'
                  )}
                >
                  All Days (Matrix)
                </button>
                {weekDays.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDayFilter(day)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors shrink-0',
                      selectedDayFilter === day
                        ? 'bg-navy-900 text-white border-navy-900 dark:bg-blue-600 dark:border-blue-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700'
                    )}
                  >
                    {day}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4 text-xs shrink-0">
                <div className="hidden lg:flex items-center gap-3 text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                    Theory
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                    Lab
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    Tutorial
                  </span>
                </div>

                <Button
                  size="xs"
                  variant="secondary"
                  icon={SlidersHorizontal}
                  onClick={() => setIsComfortableDensity(!isComfortableDensity)}
                >
                  {isComfortableDensity ? 'Compact View' : 'Spacious View'}
                </Button>
              </div>
            </div>
          </Card>

          {selectedDayFilter === 'ALL' && (
            <Card padding="p-0" className="overflow-hidden">
              <div className="overflow-x-auto scrollbar-thin">
                <table className={cn('w-full text-left border-collapse', isComfortableDensity ? 'min-w-[1440px]' : 'min-w-[1280px]')}>
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-xs sm:text-sm font-semibold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                      <th className="py-3.5 px-4 w-28 text-center sticky left-0 bg-slate-100 dark:bg-slate-800 z-20">
                        Day
                      </th>
                      <PeriodHeader label="Period 1" time="08:45 - 09:40" />
                      <PeriodHeader label="Period 2" time="09:40 - 10:35" />
                      <th className="py-3 px-2 w-12 text-center bg-slate-100/70 dark:bg-slate-800/50 border-l border-slate-200/70 dark:border-slate-800">
                        <Coffee className="w-3.5 h-3.5 text-slate-400 mx-auto" />
                      </th>
                      <PeriodHeader label="Period 3" time="10:50 - 11:45" />
                      <PeriodHeader label="Period 4" time="11:45 - 12:40" />
                      <th className="py-3 px-2 w-12 text-center bg-amber-50/70 dark:bg-amber-950/30 border-l border-r border-amber-200/60 dark:border-amber-800/40">
                        <Utensils className="w-3.5 h-3.5 text-amber-600 mx-auto" />
                      </th>
                      <PeriodHeader label="Period 5" time="01:30 - 02:25" />
                      <PeriodHeader label="Period 6" time="02:25 - 03:20" />
                      <PeriodHeader label="Period 7" time="03:20 - 04:15" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {weekDays.map((day, idx) => {
                      const daySchedule = timetableData.days[day] || {};
                      return (
                        <tr key={day} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/30 transition-colors">
                          <td className="py-4 px-4 font-semibold text-slate-900 dark:text-white text-center sticky left-0 bg-white dark:bg-slate-900 z-10 border-r border-slate-200 dark:border-slate-800">
                            <span className="block">{day}</span>
                            <span className="text-[10px] font-mono text-slate-400">Day {idx + 1}</span>
                          </td>

                          <SlotCell slot={daySchedule.p1} day={day} timeLabel="08:45 - 09:40 AM" onSlotClick={setActiveModalSlot} isComfortable={isComfortableDensity} />
                          <SlotCell slot={daySchedule.p2} day={day} timeLabel="09:40 - 10:35 AM" onSlotClick={setActiveModalSlot} isComfortable={isComfortableDensity} />

                          <td className="py-3 px-1 text-center bg-slate-50/70 dark:bg-slate-800/30 border-l border-slate-200/70 dark:border-slate-800">
                            <span className="[writing-mode:vertical-lr] text-[9px] font-mono uppercase tracking-wider text-slate-400 rotate-180">
                              Tea
                            </span>
                          </td>

                          <SlotCell slot={daySchedule.p3} day={day} timeLabel="10:50 - 11:45 AM" onSlotClick={setActiveModalSlot} isComfortable={isComfortableDensity} />
                          <SlotCell slot={daySchedule.p4} day={day} timeLabel="11:45 - 12:40 PM" onSlotClick={setActiveModalSlot} isComfortable={isComfortableDensity} />

                          <td className="py-3 px-1 text-center bg-amber-50/40 dark:bg-amber-950/20 border-l border-r border-amber-200/60 dark:border-amber-800/40 text-amber-700 dark:text-amber-300">
                            <span className="[writing-mode:vertical-lr] text-[9px] font-mono uppercase tracking-wider rotate-180">
                              Lunch
                            </span>
                          </td>

                          <SlotCell slot={daySchedule.p5} day={day} timeLabel="01:30 - 02:25 PM" onSlotClick={setActiveModalSlot} isComfortable={isComfortableDensity} />
                          <SlotCell slot={daySchedule.p6} day={day} timeLabel="02:25 - 03:20 PM" onSlotClick={setActiveModalSlot} isComfortable={isComfortableDensity} />
                          <SlotCell slot={daySchedule.p7} day={day} timeLabel="03:20 - 04:15 PM" onSlotClick={setActiveModalSlot} isComfortable={isComfortableDensity} />
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {selectedDayFilter !== 'ALL' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {timeSlots.map((ts) => {
                if (ts.isBreak) {
                  return (
                    <Card key={ts.id} padding="p-4" className="border-dashed bg-slate-50/70 dark:bg-slate-800/40 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                        {ts.isLunch ? <Utensils className="w-4 h-4 text-amber-600" /> : <Coffee className="w-4 h-4 text-slate-400" />}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{ts.label}</p>
                        <p className="text-[11px] font-mono text-slate-500">{ts.time}</p>
                      </div>
                    </Card>
                  );
                }

                const currentSchedule = timetableData.days[selectedDayFilter] || {};
                const slotData = currentSchedule[ts.id];

                if (!slotData) {
                  return (
                    <Card key={ts.id} padding="p-4" className="opacity-70 flex items-center justify-between">
                      <div>
                        <p className="text-[11px] font-mono text-slate-400">{ts.label} · {ts.time}</p>
                        <p className="text-xs font-medium text-slate-500">Unscheduled / Study Hour</p>
                      </div>
                      <span className="text-xs font-mono text-slate-400">—</span>
                    </Card>
                  );
                }

                const isLab = slotData.type === 'LAB';
                const isTutorial = slotData.type === 'TUTORIAL';

                return (
                  <Card
                    key={ts.id}
                    padding="p-4"
                    onClick={() => setActiveModalSlot({ slot: slotData, day: selectedDayFilter, timeLabel: ts.time })}
                    className={cn(
                      'cursor-pointer transition-colors flex flex-col justify-between space-y-3 border-l-4',
                      isLab
                        ? 'border-l-emerald-600 bg-emerald-50/35 dark:bg-emerald-950/20 hover:border-emerald-500'
                        : isTutorial
                        ? 'border-l-amber-500 bg-amber-50/35 dark:bg-amber-950/20 hover:border-amber-500'
                        : 'border-l-blue-600 bg-blue-50/25 dark:bg-blue-950/15 hover:border-blue-500'
                    )}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="navy" className="font-mono">{slotData.code}</Badge>
                        <span className="text-[11px] font-mono text-slate-500">{ts.label} ({ts.time})</span>
                      </div>
                      <h5 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">{slotData.name}</h5>
                    </div>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {slotData.room}
                      </span>
                      <Badge variant={isLab ? 'success' : isTutorial ? 'warning' : 'info'}>{slotData.type}</Badge>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FACULTY ALLOCATIONS */}
      {activeTab === 'faculties' && timetableData && (
        <div className="space-y-4">
          <Card padding="p-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="w-full sm:w-80">
                <Input
                  value={facultySearchQuery}
                  onChange={(e) => setFacultySearchQuery(e.target.value)}
                  placeholder="Search faculty name, subject, or code..."
                  icon={Search}
                />
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-between">
                <span className="text-xs text-slate-500">
                  {filteredFacultyRoster.length} faculty members
                </span>

                <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setFacultyViewMode('table')}
                    className={cn(
                      'p-1.5 rounded-md text-xs transition-colors',
                      facultyViewMode === 'table' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-400'
                    )}
                    title="Table View"
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFacultyViewMode('cards')}
                    className={cn(
                      'p-1.5 rounded-md text-xs transition-colors',
                      facultyViewMode === 'cards' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-400'
                    )}
                    title="Grid View"
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </Card>

          {facultyViewMode === 'cards' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFacultyRoster.map((fac, idx) => (
                <Card key={idx} padding="p-5" className="flex flex-col justify-between space-y-4 border-l-4 border-l-[#0F172A] dark:border-l-blue-500">
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-navy-900 text-white dark:bg-blue-600 flex items-center justify-center font-semibold text-xs shrink-0">
                        {fac.faculty.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">{fac.faculty}</h4>
                        <p className="text-xs text-slate-500 truncate">{fac.designation}</p>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-xs text-slate-800 dark:text-slate-200">{fac.code}</span>
                        <Badge variant="neutral">{fac.type || 'THEORY'}</Badge>
                      </div>
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">{fac.name}</p>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-500">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          Venue
                        </span>
                        <span className="font-mono font-medium text-slate-800 dark:text-slate-200">{fac.room}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          Weekly Load
                        </span>
                        <span className="font-mono font-medium text-slate-800 dark:text-slate-200">{fac.hours} hrs/wk</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                    <span className="truncate">{fac.cabin || 'Faculty Cabin'}</span>
                    <a
                      href={`mailto:${fac.email || 'faculty@psgptc.ac.in'}`}
                      className="text-navy-700 dark:text-blue-400 font-medium hover:underline flex items-center gap-1"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      Email
                    </a>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {facultyViewMode === 'table' && (
            <Card padding="p-0" className="overflow-hidden">
              <div className="overflow-x-auto scrollbar-thin">
                <table className="w-full text-left border-collapse text-xs min-w-[820px]">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-xs sm:text-sm font-semibold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                      <th className="py-3.5 px-4">Instructor</th>
                      <th className="py-3.5 px-4">Designation</th>
                      <th className="py-3.5 px-4">Subject</th>
                      <th className="py-3.5 px-4 w-24">Type</th>
                      <th className="py-3.5 px-4 w-28">Load</th>
                      <th className="py-3.5 px-4">Venue</th>
                      <th className="py-3.5 px-4">Cabin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                    {filteredFacultyRoster.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900 dark:text-white">{item.faculty}</div>
                          <div className="text-[11px] text-slate-500 font-mono">{item.email || 'faculty@psgptc.ac.in'}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{item.designation}</td>
                        <td className="py-3.5 px-4">
                          <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">{item.code}</span>
                          <span className="text-slate-600 dark:text-slate-300 block">{item.name}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge variant="neutral">{item.type || 'THEORY'}</Badge>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-medium text-slate-800 dark:text-slate-200">
                          {item.hours} hrs/wk
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 dark:text-slate-200 font-medium">{item.room}</td>
                        <td className="py-3.5 px-4 text-slate-500">{item.cabin || 'Main Block'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* TAB 3: COURSE VENUES */}
      {activeTab === 'courses' && timetableData && (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto scrollbar-thin">
                <table className="w-full text-left border-collapse text-sm sm:text-base">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-xs sm:text-sm font-semibold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <th className="py-3.5 px-4 w-32">Course Code</th>
                  <th className="py-3.5 px-4">Course Title</th>
                  <th className="py-3.5 px-4 w-32">Weekly Hours</th>
                  <th className="py-3.5 px-4">Assigned Venue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {timetableData.facultyRoster.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-800 dark:text-slate-200">{item.code}</td>
                    <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-white">{item.name}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-slate-200">{item.hours} hrs/wk</td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-200">{item.room}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeModalSlot && (
        <SlotDetailModal
          slot={activeModalSlot.slot}
          day={activeModalSlot.day}
          timeLabel={activeModalSlot.timeLabel}
          departmentName={activeDepartment?.name}
          yearTitle={activeYear?.title}
          onClose={() => setActiveModalSlot(null)}
        />
      )}
    </div>
  );
}

function PeriodHeader({ label, time }) {
  return (
    <th className="py-3.5 px-3 text-center border-l border-slate-200/70 dark:border-slate-800 min-w-[140px]">
      <span className="block text-slate-900 dark:text-white font-semibold">{label}</span>
      <span className="block text-xs text-slate-500 font-normal font-mono">{time}</span>
    </th>
  );
}

function SlotCell({ slot, day, timeLabel, onSlotClick, isComfortable }) {
  if (!slot) {
    return (
      <td className="py-3 px-2 text-center border-l border-slate-200/70 dark:border-slate-800">
        <span className="text-slate-300 dark:text-slate-700 font-mono">—</span>
      </td>
    );
  }

  const isLab = slot.type === 'LAB';
  const isTutorial = slot.type === 'TUTORIAL';

  return (
    <td
      className="p-1.5 border-l border-slate-200/70 dark:border-slate-800"
      onClick={() => onSlotClick({ slot, day, timeLabel })}
    >
      <div
        className={cn(
          'rounded-lg border cursor-pointer transition-colors flex flex-col justify-between text-left',
          isComfortable ? 'p-3 min-h-[105px]' : 'p-2.5 min-h-[88px]',
          isLab
            ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800/50 hover:border-emerald-400'
            : isTutorial
            ? 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-200 dark:border-amber-800/50 hover:border-amber-400'
            : 'bg-slate-50/80 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/70 hover:border-navy-400'
        )}
      >
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-1">
            <span className="font-mono font-semibold text-xs sm:text-sm text-slate-900 dark:text-white">{slot.code}</span>
            <span className="text-[11px] font-mono uppercase text-slate-500">{slot.type}</span>
          </div>
          <div className="font-medium text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-snug line-clamp-2">
            {slot.name}
          </div>
        </div>
        <div className="pt-1.5 mt-1 border-t border-slate-200/60 dark:border-slate-700/50 flex items-center gap-1 text-xs text-slate-500">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{slot.room}</span>
        </div>
      </div>
    </td>
  );
}

export default TimetablePage;
