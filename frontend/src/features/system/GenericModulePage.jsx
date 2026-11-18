import React from 'react';
import {
  BookOpen,
  Calendar,
  CheckSquare,
  Award,
  FileText,
  Users,
  BookMarked,
  Bell,
  ShieldAlert,
  User,
  Plus,
  Download
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';

const moduleConfigs = {
  attendance: {
    title: 'Attendance Recording & Concurrency Engine',
    subtitle: 'Manage section roll-calls, review daily attendance logs, and audit <75% statutory shortage alerts.',
    icon: CheckSquare,
    badge: 'Statutory 75% Enforced',
    columns: [
      { header: 'Session Code', accessor: 'code', cell: ({ value }) => <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{value}</span> },
      { header: 'Subject & Code', accessor: 'subject' },
      { header: 'Section / Cohort', accessor: 'section' },
      { header: 'Faculty In-Charge', accessor: 'faculty' },
      { header: 'Present / Total', accessor: 'ratio', cell: ({ value }) => <span className="font-mono">{value}</span> },
      { header: 'Rate', accessor: 'rate', cell: ({ value }) => <Badge variant={parseFloat(value) >= 75 ? 'emerald' : 'danger'}>{value}</Badge> },
    ],
    data: [
      { id: 1, code: 'SES-0912', subject: '[CS8001] Advanced Distributed Systems', section: 'CSE-A', faculty: 'Prof. Alan Turing', ratio: '58 / 62', rate: '93.5%' },
      { id: 2, code: 'SES-0913', subject: '[CS8002] Cloud Infrastructure & DevOps', section: 'CSE-B', faculty: 'Dr. Sarah Connor', ratio: '51 / 60', rate: '85.0%' },
      { id: 3, code: 'SES-0914', subject: '[CS8003] Machine Learning & Neural Nets', section: 'AI-A', faculty: 'Dr. Arthur Pendelton', ratio: '59 / 60', rate: '98.3%' },
      { id: 4, code: 'SES-0915', subject: '[EC5001] Digital Signal Processing', section: 'ECE-A', faculty: 'Prof. John Backus', ratio: '42 / 60', rate: '70.0%' },
    ]
  },
  examinations: {
    title: 'Autonomous Examinations & 10-Point Marks Engine',
    subtitle: 'Configure examination series, publish schedules, enter marks, and compute SGPA/CGPA transcripts.',
    icon: Award,
    badge: 'Autonomous Nov/Dec 2026',
    columns: [
      { header: 'Series Code', accessor: 'code', cell: ({ value }) => <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{value}</span> },
      { header: 'Examination Series Title', accessor: 'title' },
      { header: 'Series Type', accessor: 'type', cell: ({ value }) => <Badge variant="neutral">{value}</Badge> },
      { header: 'Start Date', accessor: 'startDate', cell: ({ value }) => <span className="font-mono text-xs">{value}</span> },
      { header: 'Status', accessor: 'status', cell: ({ value }) => <Badge variant="emerald" dot>{value}</Badge> },
    ],
    data: [
      { id: 1, code: 'EXAM-2026-F1', title: 'Continuous Assessment Test 1 (CAT-1)', type: 'INTERNAL', startDate: '15 Sep 2026', status: 'PUBLISHED' },
      { id: 2, code: 'EXAM-2026-F2', title: 'Continuous Assessment Test 2 (CAT-2)', type: 'INTERNAL', startDate: '22 Oct 2026', status: 'PUBLISHED' },
      { id: 3, code: 'EXAM-2026-END', title: 'Autonomous End Semester Examinations Nov/Dec 2026', type: 'SEMESTER_END', startDate: '24 Nov 2026', status: 'SCHEDULED' },
    ]
  },
  assignments: {
    title: 'Coursework & Digital Submissions',
    subtitle: 'Distribute assignments, track digital submission timestamps, and grade against rubrics.',
    icon: FileText,
    badge: '18 Active Tasks',
    columns: [
      { header: 'Task ID', accessor: 'id', cell: ({ value }) => <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{value}</span> },
      { header: 'Assignment Title', accessor: 'title' },
      { header: 'Subject', accessor: 'subject' },
      { header: 'Due Date', accessor: 'dueDate', cell: ({ value }) => <span className="font-mono text-xs">{value}</span> },
      { header: 'Max Marks', accessor: 'maxMarks', cell: ({ value }) => <span className="font-mono font-bold">{value} pts</span> },
      { header: 'Submissions', accessor: 'submissions', cell: ({ value }) => <Badge variant="teal">{value}</Badge> },
    ],
    data: [
      { id: 'ASN-01', title: 'Distributed Consensus: Raft vs Paxos Paper', subject: 'Advanced Distributed Systems', dueDate: '15 Nov 2026, 11:59 PM', maxMarks: 25, submissions: '56 / 62' },
      { id: 'ASN-02', title: 'Kubernetes Cluster Deployment with Helm', subject: 'Cloud Infrastructure & DevOps', dueDate: '18 Nov 2026, 11:59 PM', maxMarks: 50, submissions: '48 / 60' },
      { id: 'ASN-03', title: 'CNN Architecture Implementation in PyTorch', subject: 'Machine Learning', dueDate: '22 Nov 2026, 11:59 PM', maxMarks: 30, submissions: '32 / 60' },
    ]
  },
  subjects: {
    title: 'Curriculum & Teaching Allocations',
    subtitle: 'Manage master course subjects, theory/lab allocations, credit weightings, and faculty assignments.',
    icon: BookOpen,
    badge: 'CBCS Regulation',
    columns: [
      { header: 'Subject Code', accessor: 'code', cell: ({ value }) => <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{value}</span> },
      { header: 'Subject Title', accessor: 'name' },
      { header: 'Type', accessor: 'type', cell: ({ value }) => <Badge variant="neutral">{value}</Badge> },
      { header: 'Credits', accessor: 'credits', cell: ({ value }) => <span className="font-mono font-bold">{value} Credits</span> },
      { header: 'Allocated Faculty', accessor: 'faculty' },
    ],
    data: [
      { id: 1, code: 'CS8001', name: 'Advanced Distributed Systems & Cloud Infrastructure', type: 'THEORY', credits: 4, faculty: 'Prof. Alan Turing' },
      { id: 2, code: 'CS8002', name: 'Cloud Infrastructure & DevOps Automation', type: 'THEORY', credits: 3, faculty: 'Dr. Sarah Connor' },
      { id: 3, code: 'CS8003', name: 'Machine Learning & Deep Neural Architectures', type: 'THEORY', credits: 4, faculty: 'Dr. Arthur Pendelton' },
      { id: 4, code: 'CS8005L', name: 'Distributed Systems Architecture Laboratory', type: 'PRACTICAL', credits: 2, faculty: 'Prof. Alan Turing' },
    ]
  },
  timetable: {
    title: 'Timetable & Room Scheduling Engine',
    subtitle: 'Collision-free weekly period allocation, section clash guards, and lecture hall reservation engine.',
    icon: Calendar,
    badge: 'Tri-Factor Collision Guard',
    columns: [
      { header: 'Day & Period Slot', accessor: 'slot', cell: ({ value }) => <span className="font-mono font-semibold">{value}</span> },
      { header: 'Subject Name', accessor: 'subject' },
      { header: 'Section', accessor: 'section' },
      { header: 'Room / Hall', accessor: 'room', cell: ({ value }) => <Badge variant="brand">{value}</Badge> },
      { header: 'Assigned Faculty', accessor: 'faculty' },
    ],
    data: [
      { id: 1, slot: 'Mon | 09:00 AM - 10:00 AM', subject: '[CS8001] Advanced Distributed Systems', section: 'CSE-A', room: 'LH-204', faculty: 'Prof. Alan Turing' },
      { id: 2, slot: 'Mon | 10:00 AM - 11:00 AM', subject: '[CS8002] Cloud Infrastructure', section: 'CSE-A', room: 'LH-204', faculty: 'Dr. Sarah Connor' },
      { id: 3, slot: 'Mon | 11:30 AM - 12:30 PM', subject: '[CS8003] Machine Learning', section: 'CSE-B', room: 'LH-206', faculty: 'Dr. Arthur Pendelton' },
      { id: 4, slot: 'Mon | 02:00 PM - 04:00 PM', subject: '[CS8005L] Systems Architecture Lab', section: 'CSE-A', room: 'Lab 3', faculty: 'Prof. Alan Turing' },
    ]
  },
  faculty: {
    title: 'Faculty Master Directory',
    subtitle: 'Manage faculty profiles, employee IDs, primary & secondary departmental affiliations, and teaching workloads.',
    icon: Users,
    badge: '128 Faculty Members',
    columns: [
      { header: 'Employee ID', accessor: 'empId', cell: ({ value }) => <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{value}</span> },
      { header: 'Faculty Name', accessor: 'name' },
      { header: 'Designation', accessor: 'designation' },
      { header: 'Department', accessor: 'dept' },
      { header: 'Workload Credits', accessor: 'workload', cell: ({ value }) => <span className="font-mono font-bold">{value} Credits</span> },
      { header: 'Status', accessor: 'status', cell: ({ value }) => <Badge variant="success" dot>{value}</Badge> },
    ],
    data: [
      { id: 1, empId: 'EMP-CSE-001', name: 'Dr. Sarah Connor', designation: 'Professor & HOD', dept: 'Computer Science', workload: 14, status: 'ACTIVE' },
      { id: 2, empId: 'EMP-CSE-002', name: 'Prof. Alan Turing', designation: 'Associate Professor', dept: 'Computer Science', workload: 18, status: 'ACTIVE' },
      { id: 3, empId: 'EMP-AI-001', name: 'Dr. Arthur Pendelton', designation: 'Professor & Dean', dept: 'AI & Data Science', workload: 12, status: 'ACTIVE' },
      { id: 4, empId: 'EMP-ECE-001', name: 'Dr. John Backus', designation: 'Professor', dept: 'Electronics & Comm.', workload: 16, status: 'ACTIVE' },
    ]
  },
  library: {
    title: 'Library Circulation & Document Vault',
    subtitle: 'Search ISBN catalog, issue & return books, manage overdue fine tariffs, and verify student identity vaults.',
    icon: BookMarked,
    badge: 'Tariff: ₹5.00/Day',
    columns: [
      { header: 'ISBN Number', accessor: 'isbn', cell: ({ value }) => <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{value}</span> },
      { header: 'Book Title & Edition', accessor: 'title' },
      { header: 'Author(s)', accessor: 'author' },
      { header: 'Inventory Copies', accessor: 'copies', cell: ({ value }) => <span className="font-mono">{value}</span> },
      { header: 'Shelf Location', accessor: 'shelf', cell: ({ value }) => <Badge variant="neutral">{value}</Badge> },
    ],
    data: [
      { id: 1, isbn: '978-0134494166', title: 'Clean Architecture: A Craftsman Guide', author: 'Robert C. Martin', copies: '8 / 10 Avail', shelf: 'CS-Shelf-B4' },
      { id: 2, isbn: '978-1491950357', title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', copies: '4 / 6 Avail', shelf: 'CS-Shelf-A1' },
      { id: 3, isbn: '978-0262033848', title: 'Introduction to Algorithms (CLRS 3rd Ed)', author: 'Cormen, Leiserson, Rivest', copies: '12 / 15 Avail', shelf: 'CS-Shelf-C2' },
      { id: 4, isbn: '978-0132350884', title: 'Clean Code: A Handbook of Agile Software', author: 'Robert C. Martin', copies: '6 / 8 Avail', shelf: 'CS-Shelf-B2' },
    ]
  },
  notifications: {
    title: 'Notices, Circulars & SSE Live Broadcasts',
    subtitle: 'Targeted multi-tier communication across Global, Role, Department, and Section scopes.',
    icon: Bell,
    badge: 'SSE Stream Active',
    columns: [
      { header: 'Broadcast ID', accessor: 'id', cell: ({ value }) => <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{value}</span> },
      { header: 'Notice Title', accessor: 'title' },
      { header: 'Audience Scope', accessor: 'scope', cell: ({ value }) => <Badge variant="brand">{value}</Badge> },
      { header: 'Priority', accessor: 'priority', cell: ({ value }) => <Badge variant={value === 'HIGH' ? 'danger' : 'neutral'}>{value}</Badge> },
      { header: 'Timestamp', accessor: 'time', cell: ({ value }) => <span className="font-mono text-xs text-slate-400">{value}</span> },
    ],
    data: [
      { id: 'NOTIF-01', title: 'End Semester Autonomous Examination Schedule Nov 2026', scope: 'GLOBAL', priority: 'HIGH', time: '12 Nov 2026, 10:00 AM' },
      { id: 'NOTIF-02', title: 'Submission of Medical Condonation Certificates (Deadline)', scope: 'ROLE:STUDENT', priority: 'HIGH', time: '11 Nov 2026, 04:30 PM' },
      { id: 'NOTIF-03', title: 'Department Faculty Meeting for NBA Accreditation', scope: 'DEPT:CSE', priority: 'NORMAL', time: '10 Nov 2026, 02:00 PM' },
    ]
  },
  'audit-logs': {
    title: 'Forensic System Audit Trail',
    subtitle: 'Immutable forensic tracking across all 23 institutional modules with actor, verb, and IP address logging.',
    icon: ShieldAlert,
    badge: 'Immutable Ledger',
    columns: [
      { header: 'Event Log ID', accessor: 'id', cell: ({ value }) => <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{value}</span> },
      { header: 'Actor User', accessor: 'actor' },
      { header: 'Action Verb', accessor: 'action', cell: ({ value }) => <Badge variant="teal">{value}</Badge> },
      { header: 'Target Entity', accessor: 'entity' },
      { header: 'Client IP Address', accessor: 'ip', cell: ({ value }) => <span className="font-mono text-xs">{value}</span> },
      { header: 'Event Timestamp', accessor: 'timestamp', cell: ({ value }) => <span className="font-mono text-xs text-slate-400">{value}</span> },
    ],
    data: [
      { id: 'AUD-8821', actor: 'admin (Super Admin)', action: 'AI_STUDY_PLAN_GENERATE', entity: 'AI_STUDY_PLAN (ID: 1)', ip: '127.0.0.1', timestamp: '12 Nov 2026, 20:20:20' },
      { id: 'AUD-8820', actor: 'admin (Super Admin)', action: 'AI_RISK_ANALYSIS', entity: 'STUDENT (ID: 2)', ip: '127.0.0.1', timestamp: '12 Nov 2026, 20:20:20' },
      { id: 'AUD-8819', actor: 'admin (Super Admin)', action: 'FEE_PAYMENT_COLLECT', entity: 'FEE_PAYMENT (ID: 4)', ip: '127.0.0.1', timestamp: '12 Nov 2026, 19:35:10' },
      { id: 'AUD-8818', actor: 'prof_alan (Faculty)', action: 'ATTENDANCE_SESSION_RECORD', entity: 'ATTENDANCE_SESSION (ID: 1)', ip: '127.0.0.1', timestamp: '12 Nov 2026, 17:57:30' },
    ]
  },
  profile: {
    title: 'Institutional Profile & Security Sessions',
    subtitle: 'Manage user security credentials, view active permission capabilities, and inspect active sessions.',
    icon: User,
    badge: 'RBAC Enforced',
    columns: [
      { header: 'Session Token ID', accessor: 'id', cell: ({ value }) => <span className="font-mono font-bold text-brand-600 dark:text-brand-400">{value}</span> },
      { header: 'Client Device & Agent', accessor: 'agent' },
      { header: 'IP Address', accessor: 'ip', cell: ({ value }) => <span className="font-mono text-xs">{value}</span> },
      { header: 'Last Active', accessor: 'lastActive', cell: ({ value }) => <span className="font-mono text-xs">{value}</span> },
      { header: 'Status', accessor: 'status', cell: ({ value }) => <Badge variant="success" dot>{value}</Badge> },
    ],
    data: [
      { id: 'SESS-901', agent: 'Chrome 131.0 (Windows NT 10.0)', ip: '127.0.0.1 (Current Session)', lastActive: 'Just now', status: 'ACTIVE' },
      { id: 'SESS-844', agent: 'Safari 17.4 (macOS Sonoma)', ip: '192.168.1.45', lastActive: 'Yesterday', status: 'REVOKED' },
    ]
  }
};

export function GenericModulePage({ moduleKey }) {
  const { notify } = useNotification();
  const config = moduleConfigs[moduleKey] || moduleConfigs.subjects;
  const Icon = config.icon;

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        title={config.title}
        subtitle={config.subtitle}
        badge={config.badge ? <Badge variant="brand" dot>{config.badge}</Badge> : null}
      >
        <Button variant="outline" size="sm" icon={Download} onClick={() => notify.success(`Exported ${config.title} report.`)}>
          Export Data
        </Button>
        <Button variant="primary" size="sm" icon={Plus} onClick={() => notify.info(`Creating new item in ${config.title}.`)}>
          Add New Entry
        </Button>
      </PageHeader>

      <Card>
        <CardContent className="p-6">
          <DataTable
            columns={config.columns}
            data={config.data}
            searchPlaceholder={`Search ${config.title}...`}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default GenericModulePage;

