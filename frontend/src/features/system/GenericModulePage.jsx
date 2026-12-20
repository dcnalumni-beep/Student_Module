import React from 'react';
import {
  CalendarDays,
  Award,
  BookMarked,
  Bell,
  ShieldAlert,
  UserCog,
  Settings,
  User,
  Plus,
  Download
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardContent } from '../../components/ui/Card';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useNotification } from '../../context/NotificationContext';

const moduleConfigs = {
  'academic-calendar': {
    title: 'Academic Calendar',
    subtitle: 'Official semester schedule, instructional working days, examination windows, and statutory holidays (AY 2026–2027).',
    icon: CalendarDays,
    badge: 'AY 2026–2027 Odd Term',
    columns: [
      { header: 'Event Code', accessor: 'code', cell: ({ value }) => <span className="font-mono font-semibold text-brand-600 dark:text-brand-400">{value}</span> },
      { header: 'Event / Milestone', accessor: 'title' },
      { header: 'Category', accessor: 'category', cell: ({ value }) => <Badge variant="neutral">{value}</Badge> },
      { header: 'Date Window', accessor: 'dates', cell: ({ value }) => <span className="font-mono text-xs">{value}</span> },
      { header: 'Status', accessor: 'status', cell: ({ value }) => <Badge variant={value === 'ACTIVE' ? 'success' : 'brand'} dot>{value}</Badge> },
    ],
    data: [
      { id: 1, code: 'CAL-01', title: 'Odd Semester Commencement (Regular & Lateral Entry)', category: 'ACADEMIC', dates: '15 Jul 2026', status: 'COMPLETED' },
      { id: 2, code: 'CAL-02', title: 'Continuous Assessment Test 1 (CAT-1)', category: 'EXAMINATION', dates: '15 Sep – 19 Sep 2026', status: 'COMPLETED' },
      { id: 3, code: 'CAL-03', title: 'Continuous Assessment Test 2 (CAT-2)', category: 'EXAMINATION', dates: '22 Oct – 26 Oct 2026', status: 'COMPLETED' },
      { id: 4, code: 'CAL-04', title: 'Medical Condonation & Attendance Lock Cutoff', category: 'STATUTORY', dates: '18 Nov 2026', status: 'ACTIVE' },
      { id: 5, code: 'CAL-05', title: 'Autonomous End-Semester Theory Examinations', category: 'EXAMINATION', dates: '24 Nov – 12 Dec 2026', status: 'SCHEDULED' },
      { id: 6, code: 'CAL-06', title: 'Even Semester Re-Opening', category: 'ACADEMIC', dates: '04 Jan 2027', status: 'SCHEDULED' },
    ],
  },
  results: {
    title: 'Examination Results & GPA Ledger',
    subtitle: 'Published semester results, credit-weighted SGPA/CGPA computation, and institutional pass summaries (Demonstration Data).',
    icon: Award,
    badge: '10-Point CBCS Scale',
    columns: [
      { header: 'USN', accessor: 'usn', cell: ({ value }) => <span className="font-mono font-semibold text-brand-600 dark:text-brand-400">{value}</span> },
      { header: 'Student Name', accessor: 'name' },
      { header: 'Department', accessor: 'dept', cell: ({ value }) => <Badge variant="neutral">{value}</Badge> },
      { header: 'Semester', accessor: 'semester', cell: ({ value }) => <span className="font-mono text-xs">{value}</span> },
      { header: 'SGPA', accessor: 'sgpa', cell: ({ value }) => <span className="font-mono font-semibold">{value}</span> },
      { header: 'CGPA', accessor: 'cgpa', cell: ({ value }) => <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">{value}</span> },
      { header: 'Outcome', accessor: 'outcome', cell: ({ value }) => <Badge variant={value === 'PASS' ? 'success' : 'danger'} dot>{value}</Badge> },
    ],
    data: [
      { id: 1, usn: '24CSE101', name: 'Aditya Sharma', dept: 'CSE', semester: 'Sem 5', sgpa: '8.92', cgpa: '8.84', outcome: 'PASS' },
      { id: 2, usn: '24CSE142', name: 'Sneha Patel (Lateral)', dept: 'CSE', semester: 'Sem 5', sgpa: '8.75', cgpa: '8.62', outcome: 'PASS' },
      { id: 3, usn: '24AI101', name: 'Rohan Iyer', dept: 'AI&DS', semester: 'Sem 5', sgpa: '9.40', cgpa: '9.31', outcome: 'PASS' },
      { id: 4, usn: '24ECE118', name: 'Vikram Menon', dept: 'ECE', semester: 'Sem 3', sgpa: '7.10', cgpa: '7.24', outcome: 'ARREAR (1)' },
      { id: 5, usn: '24IT105', name: 'Ananya Krishnan', dept: 'IT', semester: 'Sem 5', sgpa: '9.05', cgpa: '8.95', outcome: 'PASS' },
    ],
  },
  library: {
    title: 'Library Circulation & Catalog',
    subtitle: 'Search ISBN catalog, issue & return books, and monitor overdue fine tariffs (Demonstration Data).',
    icon: BookMarked,
    badge: 'Tariff: ₹5.00/Day',
    columns: [
      { header: 'ISBN Number', accessor: 'isbn', cell: ({ value }) => <span className="font-mono font-semibold text-brand-600 dark:text-brand-400">{value}</span> },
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
    ],
  },
  notifications: {
    title: 'Notices & Circulars',
    subtitle: 'Targeted multi-tier communication across Global, Role, Department, and Section scopes.',
    icon: Bell,
    badge: 'SSE Broadcasts',
    columns: [
      { header: 'Broadcast ID', accessor: 'id', cell: ({ value }) => <span className="font-mono font-semibold text-brand-600 dark:text-brand-400">{value}</span> },
      { header: 'Notice Title', accessor: 'title' },
      { header: 'Audience Scope', accessor: 'scope', cell: ({ value }) => <Badge variant="brand">{value}</Badge> },
      { header: 'Priority', accessor: 'priority', cell: ({ value }) => <Badge variant={value === 'HIGH' ? 'danger' : 'neutral'}>{value}</Badge> },
      { header: 'Timestamp', accessor: 'time', cell: ({ value }) => <span className="font-mono text-xs text-slate-500">{value}</span> },
    ],
    data: [
      { id: 'NOTIF-01', title: 'End Semester Autonomous Examination Schedule Nov 2026', scope: 'GLOBAL', priority: 'HIGH', time: '12 Nov 2026, 10:00 AM' },
      { id: 'NOTIF-02', title: 'Submission of Medical Condonation Certificates (Deadline)', scope: 'ROLE:STUDENT', priority: 'HIGH', time: '11 Nov 2026, 04:30 PM' },
      { id: 'NOTIF-03', title: 'Department Faculty Meeting for NBA Accreditation', scope: 'DEPT:CSE', priority: 'NORMAL', time: '10 Nov 2026, 02:00 PM' },
    ],
  },
  users: {
    title: 'User Management & RBAC Access',
    subtitle: 'Administer institutional accounts, assigned roles, department scopes, and account states.',
    icon: UserCog,
    badge: 'RBAC Enforced',
    columns: [
      { header: 'Username', accessor: 'username', cell: ({ value }) => <span className="font-mono font-semibold text-brand-600 dark:text-brand-400">{value}</span> },
      { header: 'Full Name', accessor: 'fullName' },
      { header: 'Institutional Email', accessor: 'email', cell: ({ value }) => <span className="font-mono text-xs">{value}</span> },
      { header: 'Role', accessor: 'role', cell: ({ value }) => <Badge variant="brand">{value}</Badge> },
      { header: 'Status', accessor: 'status', cell: ({ value }) => <Badge variant="success" dot>{value}</Badge> },
    ],
    data: [
      { id: 1, username: 'admin', fullName: 'System Administrator', email: 'admin@institution.edu', role: 'SUPER_ADMIN', status: 'ACTIVE' },
      { id: 2, username: 'principal', fullName: 'Dr. Arthur Pendelton', email: 'principal@institution.edu', role: 'PRINCIPAL', status: 'ACTIVE' },
      { id: 3, username: 'hod_cse', fullName: 'Dr. Sarah Connor', email: 'hod.cse@institution.edu', role: 'HOD', status: 'ACTIVE' },
      { id: 4, username: 'prof_alan', fullName: 'Prof. Alan Turing', email: 'alan.turing@institution.edu', role: 'FACULTY', status: 'ACTIVE' },
      { id: 5, username: 'bursar_smith', fullName: 'Robert Smith', email: 'accounts@institution.edu', role: 'ACCOUNTANT', status: 'ACTIVE' },
      { id: 6, username: 'librarian_elena', fullName: 'Elena Rostova', email: 'library@institution.edu', role: 'LIBRARIAN', status: 'ACTIVE' },
    ],
  },
  settings: {
    title: 'Institutional ERP Settings',
    subtitle: 'Academic year parameters, attendance compliance thresholds, and microservice integration preferences.',
    icon: Settings,
    badge: 'Configuration',
    columns: [
      { header: 'Setting Key', accessor: 'key', cell: ({ value }) => <span className="font-mono font-semibold text-brand-600 dark:text-brand-400">{value}</span> },
      { header: 'Parameter', accessor: 'name' },
      { header: 'Configured Value', accessor: 'value', cell: ({ value }) => <span className="font-mono text-xs font-medium">{value}</span> },
      { header: 'Scope', accessor: 'scope', cell: ({ value }) => <Badge variant="neutral">{value}</Badge> },
    ],
    data: [
      { id: 1, key: 'INSTITUTION_NAME', name: 'Institution Legal Title', value: 'PSG Polytechnic College (Autonomous)', scope: 'GLOBAL' },
      { id: 2, key: 'ACTIVE_ACADEMIC_YEAR', name: 'Active Academic Term', value: '2026–2027 (Odd Semester)', scope: 'ACADEMIC' },
      { id: 3, key: 'ATTENDANCE_MIN_PCT', name: 'Statutory Exam Eligibility Cutoff', value: '75.0%', scope: 'STATUTORY' },
      { id: 4, key: 'CONDONATION_RANGE', name: 'Medical Condonation Band', value: '65.0% – 74.9%', scope: 'STATUTORY' },
      { id: 5, key: 'AI_LLM_PROVIDER', name: 'Advisory Inference Provider', value: 'Ollama (Cloud & Local Fallback)', scope: 'INTELLIGENCE' },
    ],
  },
  'audit-logs': {
    title: 'Audit Logs',
    subtitle: 'Immutable tracking across institutional modules with actor, action, target entity, and IP address.',
    icon: ShieldAlert,
    badge: 'Immutable Ledger',
    columns: [
      { header: 'Event Log ID', accessor: 'id', cell: ({ value }) => <span className="font-mono font-semibold text-brand-600 dark:text-brand-400">{value}</span> },
      { header: 'Actor User', accessor: 'actor' },
      { header: 'Action Verb', accessor: 'action', cell: ({ value }) => <Badge variant="teal">{value}</Badge> },
      { header: 'Target Entity', accessor: 'entity' },
      { header: 'Client IP Address', accessor: 'ip', cell: ({ value }) => <span className="font-mono text-xs">{value}</span> },
      { header: 'Event Timestamp', accessor: 'timestamp', cell: ({ value }) => <span className="font-mono text-xs text-slate-500">{value}</span> },
    ],
    data: [
      { id: 'AUD-8821', actor: 'admin (Super Admin)', action: 'AI_STUDY_PLAN_GENERATE', entity: 'AI_STUDY_PLAN (ID: 1)', ip: '127.0.0.1', timestamp: '12 Nov 2026, 20:20:20' },
      { id: 'AUD-8820', actor: 'admin (Super Admin)', action: 'AI_RISK_ANALYSIS', entity: 'STUDENT (ID: 2)', ip: '127.0.0.1', timestamp: '12 Nov 2026, 20:20:20' },
      { id: 'AUD-8819', actor: 'admin (Super Admin)', action: 'FEE_PAYMENT_COLLECT', entity: 'FEE_PAYMENT (ID: 4)', ip: '127.0.0.1', timestamp: '12 Nov 2026, 19:35:10' },
      { id: 'AUD-8818', actor: 'prof_alan (Faculty)', action: 'ATTENDANCE_SESSION_RECORD', entity: 'ATTENDANCE_SESSION (ID: 1)', ip: '127.0.0.1', timestamp: '12 Nov 2026, 17:57:30' },
    ],
  },
  profile: {
    title: 'Account & Active Sessions',
    subtitle: 'Inspect active authentication sessions and role permissions.',
    icon: User,
    badge: 'RBAC Active',
    columns: [
      { header: 'Session Token ID', accessor: 'id', cell: ({ value }) => <span className="font-mono font-semibold text-brand-600 dark:text-brand-400">{value}</span> },
      { header: 'Client Device & Agent', accessor: 'agent' },
      { header: 'IP Address', accessor: 'ip', cell: ({ value }) => <span className="font-mono text-xs">{value}</span> },
      { header: 'Last Active', accessor: 'lastActive', cell: ({ value }) => <span className="font-mono text-xs">{value}</span> },
      { header: 'Status', accessor: 'status', cell: ({ value }) => <Badge variant="success" dot>{value}</Badge> },
    ],
    data: [
      { id: 'SESS-901', agent: 'Chrome Desktop (Windows)', ip: '127.0.0.1 (Current Session)', lastActive: 'Just now', status: 'ACTIVE' },
      { id: 'SESS-844', agent: 'Safari Desktop (macOS)', ip: '192.168.1.45', lastActive: 'Yesterday', status: 'REVOKED' },
    ],
  },
};

export function GenericModulePage({ moduleKey }) {
  const { notify } = useNotification();
  const config = moduleConfigs[moduleKey] || moduleConfigs.settings;

  return (
    <div className="space-y-6">
      <PageHeader
        title={config.title}
        subtitle={config.subtitle}
        badge={config.badge ? <Badge variant="neutral">{config.badge}</Badge> : null}
      >
        <Button
          variant="outline"
          size="sm"
          icon={Download}
          onClick={() => notify.success(`Exported ${config.title} report.`)}
        >
          Export CSV
        </Button>
        <Button
          variant="primary"
          size="sm"
          icon={Plus}
          onClick={() => notify.info(`Opening ${config.title} entry form.`)}
        >
          Add Entry
        </Button>
      </PageHeader>

      <Card>
        <CardContent className="p-5">
          <DataTable
            columns={config.columns}
            data={config.data}
            searchPlaceholder={`Search ${config.title.toLowerCase()}...`}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default GenericModulePage;
