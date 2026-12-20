import React, { useState, useEffect } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Award,
  BookOpen,
  GraduationCap,
  CheckCircle2,
  Clock,
  Briefcase,
  FileText,
  Star,
  UserCheck,
  Printer,
  Send
} from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { Tabs } from '../../components/ui/Tabs';

const FACULTY_TABS = [
  { id: 'dossier', label: 'Academic Dossier', icon: FileText },
  { id: 'teaching', label: 'Teaching & Workload', icon: BookOpen },
  { id: 'research', label: 'Research & Publications', icon: Award },
  { id: 'mentorship', label: 'Mentorship & Hours', icon: UserCheck },
];

export function FacultyProfileModal({ faculty, isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('dossier');

  useEffect(() => {
    setActiveTab('dossier');
  }, [faculty?.empId]);

  if (!isOpen || !faculty) return null;

  const initials = faculty.name
    .replace('Dr. ', '')
    .replace('Prof. ', '')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('');

  const statusVariant =
    faculty.currentStatus === 'AVAILABLE'
      ? 'success'
      : faculty.currentStatus === 'IN_LECTURE'
      ? 'brand'
      : 'neutral';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={`Faculty Dossier — ${faculty.name}`}
      description={`${faculty.empId} • ${faculty.designation} • ${faculty.deptName}`}
      footer={
        <div className="w-full flex items-center justify-between">
          <Button variant="outline" size="sm" icon={Printer} onClick={() => window.print()}>
            Print Dossier
          </Button>
          <Button variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Identity Summary Card */}
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-slate-900 dark:bg-brand-600 text-white flex items-center justify-center font-semibold text-base shrink-0">
                  {initials}
                </div>
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      {faculty.name}
                    </h3>
                    <Badge variant={faculty.gender === 'Male' ? 'blue' : 'neutral'} size="xs">
                      {faculty.gender}
                    </Badge>
                    {faculty.isDoctorate && <Badge variant="teal" size="xs">Ph.D.</Badge>}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {faculty.designation} &bull; {faculty.deptName}
                  </p>
                </div>
              </div>

              <div className="sm:text-right shrink-0">
                <Badge variant={statusVariant} dot size="xs">
                  {faculty.currentStatus?.replace('_', ' ')}
                </Badge>
                <p className="text-[11px] text-slate-500 mt-1">{faculty.statusMessage}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              <a href={`mailto:${faculty.email}`} className="inline-flex items-center gap-1.5 text-brand-600 dark:text-brand-400 hover:underline font-mono">
                <Mail className="w-3.5 h-3.5" />
                {faculty.email}
              </a>
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                {faculty.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {faculty.officeRoom}
              </span>
            </div>
          </CardContent>
        </Card>

        <Tabs tabs={FACULTY_TABS} activeTab={activeTab} onChange={setActiveTab} variant="underline" />

        {/* TAB 1: ACADEMIC DOSSIER */}
        {activeTab === 'dossier' && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Biography & Experience</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {faculty.bio}
                </p>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">Highest Degree</dt>
                    <dd className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">{faculty.highestDegree}</dd>
                    <dd className="text-xs text-slate-500">{faculty.doctorateAlmaMater}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">Service Tenure</dt>
                    <dd className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">{faculty.experienceYears} Years</dd>
                    <dd className="text-xs text-slate-500 font-mono">
                      Joined {new Date(faculty.joiningDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })}
                    </dd>
                  </div>
                  {faculty.thesisTitle && (
                    <div className="sm:col-span-2">
                      <dt className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">Doctoral / Thesis Topic</dt>
                      <dd className="text-xs text-slate-700 dark:text-slate-300 italic mt-0.5">&ldquo;{faculty.thesisTitle}&rdquo;</dd>
                    </div>
                  )}
                </dl>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Specializations</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-1.5">
                  {faculty.specializations?.map((spec, idx) => (
                    <Badge key={idx} variant="neutral" size="xs">{spec}</Badge>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Institutional Responsibilities</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    {(faculty.institutionalRoles || ['Faculty Academic Advisor']).map((r, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* TAB 2: TEACHING & WORKLOAD */}
        {activeTab === 'teaching' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard title="Weekly Workload" value={`${faculty.weeklyWorkloadHours} hrs`} subtitle="AICTE Compliant" icon={Clock} color="brand" />
              <StatCard title="Student Feedback" value={`${faculty.studentRating} / 5.0`} subtitle="Evaluated Term Average" icon={Star} color="teal" />
              <StatCard title="Subject Pass Rate" value={`${faculty.passPercentage}%`} subtitle="End-Sem Results" icon={GraduationCap} color="emerald" />
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Active Teaching Allocations</CardTitle>
              </CardHeader>
              <CardContent className="divide-y divide-slate-100 dark:divide-slate-800 py-1">
                {faculty.activeSubjects?.map((subj, idx) => (
                  <div key={idx} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-brand-600 dark:text-brand-400">{subj.code}</span>
                        <Badge variant={subj.type === 'Laboratory' ? 'teal' : 'blue'} size="xs">{subj.type}</Badge>
                      </div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">{subj.name}</p>
                      <p className="text-xs text-slate-500">
                        {subj.sem} &bull; Section {subj.section} &bull; {subj.credits} Credits &bull; {subj.room}
                      </p>
                    </div>
                    <span className="text-xs font-mono text-slate-600 dark:text-slate-400 shrink-0">
                      {subj.studentsEnrolled} Scholars
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* TAB 3: RESEARCH & PUBLICATIONS */}
        {activeTab === 'research' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard title="Publications" value={faculty.researchStats?.totalPublications || 0} subtitle={`${faculty.researchStats?.scopusIndexed || 0} Scopus`} icon={FileText} color="brand" />
              <StatCard title="Patents Granted" value={faculty.researchStats?.patentsGranted || 0} subtitle={`${faculty.researchStats?.patentsFiled || 0} Filed`} icon={Award} color="amber" />
              <StatCard title="Citations" value={faculty.researchStats?.citations || 0} subtitle={`h-index: ${faculty.researchStats?.hIndex || 0}`} icon={BookOpen} color="emerald" />
              <StatCard title="Funded Grants" value={faculty.researchStats?.fundedProjects || 0} subtitle={faculty.researchStats?.grantValue || '—'} icon={Briefcase} color="teal" />
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Selected Peer-Reviewed Publications</CardTitle>
              </CardHeader>
              <CardContent className="divide-y divide-slate-100 dark:divide-slate-800 py-1">
                {(faculty.publications || []).map((pub, idx) => (
                  <div key={idx} className="py-3 space-y-1">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{pub.title}</p>
                    <p className="text-xs text-slate-500">
                      <span className="font-medium text-brand-600 dark:text-brand-400">{pub.journal}</span> &bull;{' '}
                      <span className="font-mono">{pub.year}</span> &bull;{' '}
                      <span className="font-mono">DOI: {pub.doi}</span>
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* TAB 4: MENTORSHIP & HOURS */}
        {activeTab === 'mentorship' && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Student Mentorship & Advisory Allocation</CardTitle>
                <Badge variant="brand">{faculty.menteeCount} Mentees</Badge>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Assigned Class Advisor for <strong>{faculty.classAdvisorFor}</strong>. Responsibilities cover semester academic counseling, attendance compliance reviews, and project mentorship.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Weekly Consultation Hours</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{faculty.officeHours}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{faculty.officeRoom}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  icon={Send}
                  onClick={() => window.open(`mailto:${faculty.email}?subject=Consultation%20Request`)}
                >
                  Email Faculty
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default FacultyProfileModal;
