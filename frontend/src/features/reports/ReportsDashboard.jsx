import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import {
  BarChart3,
  Download,
  Calendar,
  Filter,
  TrendingUp,
  Award,
  Users,
  CreditCard,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Zap,
  BookOpen,
  Layers,
  Check,
  Copy,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Printer,
  RotateCcw,
  ChevronRight,
  School,
  ArrowLeft,
  RefreshCw,
  X,
  Target
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useNotification } from '../../context/NotificationContext';
import { cn } from '../../utils/cn';

// =============================================================================
// COLOR PALETTE & INSTITUTIONAL THEME CONSTANTS
// =============================================================================
const COLORS = {
  brand: '#3b82f6',
  teal: '#14b8a6',
  emerald: '#10b981',
  amber: '#f59e0b',
  rose: '#f43f5e',
  purple: '#8b5cf6',
  indigo: '#6366f1',
  cyan: '#06b6d4',
  slate: '#64748b'
};

// =============================================================================
// MASTER DATA CATALOGS FOR DEPARTMENTS, TERMS, SEMESTERS & SUBJECTS
// =============================================================================
const DEPARTMENTS = [
  { code: 'ALL', name: 'All Departments (Institutional Rollup)', short: 'All Depts', students: 1842, faculty: 128, basePass: 91.4, baseAtt: 88.7, baseFee: 38900000, risk: 184, leCount: 240 },
  { code: 'CSE', name: 'Computer Science & Engineering', short: 'CSE', students: 480, faculty: 32, basePass: 94.2, baseAtt: 92.4, baseFee: 9850000, risk: 18, leCount: 42 },
  { code: 'AI&DS', name: 'Artificial Intelligence & Data Science', short: 'AI&DS', students: 310, faculty: 22, basePass: 96.8, baseAtt: 94.1, baseFee: 6820000, risk: 9, leCount: 26 },
  { code: 'ECE', name: 'Electronics & Communication Engineering', short: 'ECE', students: 420, faculty: 28, basePass: 91.5, baseAtt: 89.6, baseFee: 8900000, risk: 22, leCount: 36 },
  { code: 'EEE', name: 'Electrical & Electronics Engineering', short: 'EEE', students: 380, faculty: 26, basePass: 89.2, baseAtt: 87.8, baseFee: 7940000, risk: 28, leCount: 32 },
  { code: 'IT', name: 'Information Technology', short: 'IT', students: 450, faculty: 30, basePass: 93.1, baseAtt: 90.8, baseFee: 9260000, risk: 19, leCount: 38 },
  { code: 'CN', name: 'Computer Networks', short: 'CN', students: 290, faculty: 20, basePass: 90.8, baseAtt: 88.5, baseFee: 6120000, risk: 17, leCount: 22 },
  { code: 'CC', name: 'Cloud Computing & Virtualization', short: 'CC', students: 340, faculty: 24, basePass: 93.8, baseAtt: 91.2, baseFee: 7250000, risk: 15, leCount: 28 },
  { code: 'MECH', name: 'Mechanical Engineering', short: 'MECH', students: 410, faculty: 28, basePass: 85.4, baseAtt: 84.1, baseFee: 8480000, risk: 42, leCount: 44 },
  { code: 'CIVIL', name: 'Civil & Structural Engineering', short: 'CIVIL', students: 360, faculty: 25, basePass: 83.2, baseAtt: 82.6, baseFee: 7460000, risk: 46, leCount: 40 },
];

const TERMS = [
  { code: '2026-FALL', name: 'Fall 2026 (Active CBCS Term)', factor: 1.0, label: 'Fall 2026' },
  { code: '2026-SPRING', name: 'Spring 2026 (Previous Term)', factor: 0.99, label: 'Spring 2026' },
  { code: '2025-FALL', name: 'Fall 2025 (Annual Cycle)', factor: 0.97, label: 'Fall 2025' },
  { code: '2025-SPRING', name: 'Spring 2025', factor: 0.96, label: 'Spring 2025' },
  { code: '2025-ANNUAL', name: 'Academic Year 2024–25 (Annual Census)', factor: 0.965, label: 'AY 2024-25' },
];

const SEMESTERS = [
  { id: 'ALL', name: 'All Semesters (Aggregate Progression)', short: 'All Semesters', year: 'All 4 Cohort Years' },
  { id: '1', name: 'Semester 1 (Autumn - Foundation STEM & Computing)', short: 'Sem 1', year: '1st Year' },
  { id: '2', name: 'Semester 2 (Spring - Core Science & Basic Engineering)', short: 'Sem 2', year: '1st Year' },
  { id: '3', name: 'Semester 3 (Autumn - Core Discipline & ⚡ Lateral Entry Ingestion)', short: 'Sem 3 (LE Entry)', year: '2nd Year', isLEEntry: true },
  { id: '4', name: 'Semester 4 (Spring - Intermediate Systems & Theory)', short: 'Sem 4', year: '2nd Year' },
  { id: '5', name: 'Semester 5 (Autumn - Advanced Core & Electives)', short: 'Sem 5', year: '3rd Year' },
  { id: '6', name: 'Semester 6 (Spring - Specialization Focus & Mini Capstone)', short: 'Sem 6', year: '3rd Year' },
  { id: '7', name: 'Semester 7 (Autumn - Industry Electives & Internship Practicum)', short: 'Sem 7', year: '4th Year' },
  { id: '8', name: 'Semester 8 (Spring - Final Major Project & Viva-Voce)', short: 'Sem 8', year: '4th Year' },
];

// Rich Course Catalog by Department and Semester
const DEPARTMENT_COURSES = {
  CSE: {
    '1': [
      { code: 'CS101', name: 'Engineering Mathematics I: Calculus & Matrices', credits: 4, passRate: 88.4, avgMarks: 76.2, avgGpa: 7.8, distinction: 36, remedial: 14 },
      { code: 'CS102', name: 'Engineering Physics & Semiconductor Basics', credits: 3, passRate: 91.2, avgMarks: 78.4, avgGpa: 8.0, distinction: 42, remedial: 10 },
      { code: 'CS103', name: 'Problem Solving & Python Programming', credits: 4, passRate: 95.8, avgMarks: 84.5, avgGpa: 8.7, distinction: 58, remedial: 5 },
      { code: 'CS104', name: 'Basic Electrical & Electronics Systems', credits: 3, passRate: 87.9, avgMarks: 74.8, avgGpa: 7.6, distinction: 32, remedial: 15 },
      { code: 'CS105', name: 'Python Programming Laboratory', credits: 2, passRate: 99.2, avgMarks: 91.2, avgGpa: 9.3, distinction: 78, remedial: 1 },
    ],
    '2': [
      { code: 'CS201', name: 'Engineering Mathematics II: Differential Equations', credits: 4, passRate: 89.6, avgMarks: 77.8, avgGpa: 8.0, distinction: 38, remedial: 12 },
      { code: 'CS202', name: 'Data Structures Fundamentals & Memory Layouts', credits: 4, passRate: 92.4, avgMarks: 81.2, avgGpa: 8.3, distinction: 46, remedial: 9 },
      { code: 'CS203', name: 'Object-Oriented Programming with C++', credits: 3, passRate: 94.6, avgMarks: 83.4, avgGpa: 8.5, distinction: 52, remedial: 6 },
      { code: 'CS204', name: 'Digital Logic & Computer Organization', credits: 3, passRate: 90.1, avgMarks: 79.1, avgGpa: 8.1, distinction: 40, remedial: 11 },
      { code: 'CS205', name: 'Data Structures & C++ Laboratory', credits: 2, passRate: 98.8, avgMarks: 89.5, avgGpa: 9.1, distinction: 72, remedial: 2 },
    ],
    '3': [
      { code: 'CS301', name: 'Advanced Data Structures & Algorithm Design', credits: 4, passRate: 91.5, avgMarks: 80.4, avgGpa: 8.2, distinction: 44, remedial: 11, lePassRate: 88.5 },
      { code: 'CS302', name: 'Database Management Systems & SQL Engines', credits: 4, passRate: 95.2, avgMarks: 84.8, avgGpa: 8.7, distinction: 56, remedial: 6, lePassRate: 92.0 },
      { code: 'CS303', name: 'Operating Systems Architecture & Kernel Design', credits: 3, passRate: 90.8, avgMarks: 79.6, avgGpa: 8.1, distinction: 42, remedial: 12, lePassRate: 87.2 },
      { code: 'CS304', name: 'Discrete Mathematics & Graph Theory', credits: 4, passRate: 84.2, avgMarks: 73.5, avgGpa: 7.5, distinction: 30, remedial: 18, lePassRate: 79.4 },
      { code: 'CS305', name: 'DBMS & Full-Stack Web Architecture Lab', credits: 2, passRate: 98.5, avgMarks: 90.2, avgGpa: 9.2, distinction: 74, remedial: 2, lePassRate: 97.5 },
      { code: 'CS306', name: '⚡ Lateral Entry Computing Bridge Course', credits: 2, passRate: 94.1, avgMarks: 82.6, avgGpa: 8.4, distinction: 14, remedial: 2, leOnly: true },
    ],
    '4': [
      { code: 'CS401', name: 'Design & Analysis of Algorithms (Divide/DP/Greedy)', credits: 4, passRate: 92.1, avgMarks: 81.6, avgGpa: 8.3, distinction: 48, remedial: 10 },
      { code: 'CS402', name: 'Computer Networks & Internet Protocols (TCP/IP)', credits: 4, passRate: 93.8, avgMarks: 83.2, avgGpa: 8.5, distinction: 52, remedial: 8 },
      { code: 'CS403', name: 'Theory of Computation & Formal Automata', credits: 3, passRate: 86.4, avgMarks: 75.2, avgGpa: 7.7, distinction: 34, remedial: 16 },
      { code: 'CS404', name: 'Software Engineering & Microservice Patterns', credits: 3, passRate: 96.2, avgMarks: 85.9, avgGpa: 8.8, distinction: 62, remedial: 4 },
      { code: 'CS405', name: 'Networks & Systems Programming Lab', credits: 2, passRate: 98.9, avgMarks: 91.0, avgGpa: 9.3, distinction: 76, remedial: 1 },
    ],
    '5': [
      { code: 'CS501', name: 'Artificial Intelligence & Cognitive Systems', credits: 4, passRate: 95.1, avgMarks: 84.2, avgGpa: 8.6, distinction: 54, remedial: 6 },
      { code: 'CS502', name: 'Distributed Cloud Systems & Raft Consensus', credits: 4, passRate: 93.4, avgMarks: 82.8, avgGpa: 8.4, distinction: 49, remedial: 8 },
      { code: 'CS503', name: 'Cryptography & Zero-Trust Network Security', credits: 3, passRate: 91.0, avgMarks: 80.1, avgGpa: 8.2, distinction: 42, remedial: 11 },
      { code: 'CS504', name: 'Compiler Engineering & Code Generation', credits: 3, passRate: 88.5, avgMarks: 77.4, avgGpa: 7.9, distinction: 36, remedial: 14 },
      { code: 'CS505', name: 'Cloud Infrastructure & DevOps Lab', credits: 2, passRate: 99.1, avgMarks: 92.4, avgGpa: 9.4, distinction: 80, remedial: 1 },
    ],
    '6': [
      { code: 'CS601', name: 'Machine Learning & Deep Neural Architectures', credits: 4, passRate: 96.4, avgMarks: 86.2, avgGpa: 8.8, distinction: 64, remedial: 4 },
      { code: 'CS602', name: 'Kubernetes Container Orchestration & Mesh', credits: 3, passRate: 95.0, avgMarks: 84.7, avgGpa: 8.6, distinction: 56, remedial: 5 },
      { code: 'CS603', name: 'Enterprise Capstone Project Phase I', credits: 3, passRate: 98.2, avgMarks: 89.8, avgGpa: 9.1, distinction: 70, remedial: 2 },
      { code: 'CS604', name: 'High-Performance Computing with CUDA', credits: 3, passRate: 92.5, avgMarks: 81.9, avgGpa: 8.3, distinction: 45, remedial: 8 },
      { code: 'CS605', name: 'AI & Data Engineering Pipeline Lab', credits: 2, passRate: 99.4, avgMarks: 93.1, avgGpa: 9.5, distinction: 84, remedial: 1 },
    ],
    '7': [
      { code: 'CS701', name: 'Distributed Consensus & Fault-Tolerant State', credits: 3, passRate: 97.2, avgMarks: 87.5, avgGpa: 8.9, distinction: 66, remedial: 3 },
      { code: 'CS702', name: 'Full-Term Industry Co-Op / Internship Practicum', credits: 6, passRate: 99.5, avgMarks: 94.0, avgGpa: 9.6, distinction: 92, remedial: 0 },
      { code: 'CS703', name: 'Cloud-Native Security & DevSecOps', credits: 3, passRate: 95.8, avgMarks: 85.6, avgGpa: 8.7, distinction: 58, remedial: 4 },
    ],
    '8': [
      { code: 'CS801', name: 'Final Major Capstone Degree Project & Defense', credits: 10, passRate: 99.8, avgMarks: 95.2, avgGpa: 9.7, distinction: 96, remedial: 0 },
      { code: 'CS802', name: 'Autonomous Systems & Research Colloquium', credits: 2, passRate: 98.9, avgMarks: 92.0, avgGpa: 9.4, distinction: 88, remedial: 1 },
    ],
  },
  'AI&DS': {
    '3': [
      { code: 'DS301', name: 'Statistical Foundations & Probability for AI', credits: 4, passRate: 94.2, avgMarks: 83.5, avgGpa: 8.5, distinction: 48, remedial: 7 },
      { code: 'DS302', name: 'Advanced Python & Vectorized Computing', credits: 4, passRate: 97.8, avgMarks: 88.2, avgGpa: 9.0, distinction: 68, remedial: 3 },
      { code: 'DS303', name: 'Vector Databases & Neural Information Retrieval', credits: 3, passRate: 95.4, avgMarks: 85.1, avgGpa: 8.7, distinction: 54, remedial: 5 },
      { code: 'DS304', name: 'Discrete Optimization & Matrix Calculus', credits: 3, passRate: 91.0, avgMarks: 80.2, avgGpa: 8.2, distinction: 42, remedial: 10 },
      { code: 'DS305', name: 'PyTorch & Data Engineering Lab', credits: 2, passRate: 99.2, avgMarks: 92.5, avgGpa: 9.4, distinction: 76, remedial: 1 },
    ],
    '4': [
      { code: 'DS401', name: 'Machine Learning Algorithms & Gradient Descent', credits: 4, passRate: 96.2, avgMarks: 86.4, avgGpa: 8.8, distinction: 62, remedial: 4 },
      { code: 'DS402', name: 'Deep Learning & Backpropagation Calculus', credits: 4, passRate: 95.1, avgMarks: 85.0, avgGpa: 8.7, distinction: 58, remedial: 5 },
      { code: 'DS403', name: 'Big Data Processing with Apache Spark & Ray', credits: 3, passRate: 94.0, avgMarks: 83.8, avgGpa: 8.5, distinction: 52, remedial: 6 },
      { code: 'DS404', name: 'MLOps Pipeline Deployment & Monitoring', credits: 3, passRate: 97.1, avgMarks: 87.6, avgGpa: 8.9, distinction: 65, remedial: 3 },
      { code: 'DS405', name: 'Deep Learning PyTorch GPU Lab', credits: 2, passRate: 99.5, avgMarks: 94.2, avgGpa: 9.6, distinction: 82, remedial: 0 },
    ],
  },
  ECE: {
    '3': [
      { code: 'EC301', name: 'Continuous-Time Signals & Systems', credits: 4, passRate: 88.2, avgMarks: 76.4, avgGpa: 7.8, distinction: 36, remedial: 14 },
      { code: 'EC302', name: 'Electronic Devices & Semiconductor Physics', credits: 4, passRate: 90.5, avgMarks: 79.1, avgGpa: 8.1, distinction: 42, remedial: 11 },
      { code: 'EC303', name: 'Digital Logic & Verilog HDL Synthesis', credits: 3, passRate: 93.4, avgMarks: 82.5, avgGpa: 8.4, distinction: 50, remedial: 8 },
      { code: 'EC304', name: 'Circuit Theory & Complex Network Analysis', credits: 3, passRate: 86.1, avgMarks: 74.5, avgGpa: 7.6, distinction: 32, remedial: 16 },
      { code: 'EC305', name: 'Analog & Digital Electronics Lab', credits: 2, passRate: 98.4, avgMarks: 89.2, avgGpa: 9.1, distinction: 70, remedial: 2 },
    ],
    '4': [
      { code: 'EC401', name: 'Sub-7nm VLSI Design Principles & CMOS Logic', credits: 4, passRate: 91.8, avgMarks: 81.2, avgGpa: 8.3, distinction: 46, remedial: 10 },
      { code: 'EC402', name: 'Electromagnetic Fields & Wave Propagation', credits: 4, passRate: 85.5, avgMarks: 73.8, avgGpa: 7.5, distinction: 30, remedial: 17 },
      { code: 'EC403', name: 'Microprocessors & ARM Cortex-M Systems', credits: 3, passRate: 94.1, avgMarks: 83.6, avgGpa: 8.5, distinction: 54, remedial: 7 },
      { code: 'EC404', name: 'Linear Integrated Circuits & Op-Amps', credits: 3, passRate: 92.0, avgMarks: 81.0, avgGpa: 8.2, distinction: 45, remedial: 9 },
      { code: 'EC405', name: 'VLSI CAD & FPGA Implementation Lab', credits: 2, passRate: 98.8, avgMarks: 90.8, avgGpa: 9.2, distinction: 74, remedial: 1 },
    ],
  }
};

// Generic fallback courses for any department/semester combination
function getGenericCourses(deptCode, semId) {
  const dName = DEPARTMENTS.find(d => d.code === deptCode)?.short || deptCode;
  const sNum = semId === 'ALL' ? '3' : semId;
  return [
    { code: `${deptCode}${sNum}01`, name: `${dName} Core Engineering Foundations ${sNum}`, credits: 4, passRate: 91.4, avgMarks: 80.5, avgGpa: 8.2, distinction: 42, remedial: 10 },
    { code: `${deptCode}${sNum}02`, name: `Applied ${dName} Systems & Numerical Methods`, credits: 4, passRate: 89.8, avgMarks: 78.4, avgGpa: 8.0, distinction: 38, remedial: 12 },
    { code: `${deptCode}${sNum}03`, name: `Design & Synthesis of ${dName} Infrastructure`, credits: 3, passRate: 93.2, avgMarks: 82.6, avgGpa: 8.4, distinction: 48, remedial: 8 },
    { code: `${deptCode}${sNum}04`, name: `Statutory Safety, Ethics & Quality Protocols`, credits: 3, passRate: 96.5, avgMarks: 86.0, avgGpa: 8.8, distinction: 58, remedial: 4 },
    { code: `${deptCode}${sNum}05`, name: `${dName} Experimental Simulation Laboratory`, credits: 2, passRate: 98.9, avgMarks: 91.2, avgGpa: 9.3, distinction: 72, remedial: 1 },
  ];
}

// =============================================================================
// HIGH-CONTRAST CUSTOM CHART TOOLTIP COMPONENT
// Resolves dark-on-dark contrast bugs and formats values cleanly
// =============================================================================
function CustomChartTooltip({ active, payload, label, unit = '', isCurrency = false, isGpa = false, customLabel = null }) {
  if (!active || !payload || !payload.length) return null;

  const itemPayload = payload[0]?.payload || {};
  const headerTitle =
    customLabel ||
    label ||
    itemPayload.tier ||
    itemPayload.department ||
    itemPayload.semester ||
    itemPayload.name ||
    'Details';

  return (
    <div className="rounded-2xl border border-slate-700/80 bg-slate-900/95 p-3.5 shadow-2xl backdrop-blur-md text-xs text-white min-w-[180px] pointer-events-none z-50">
      {headerTitle && (
        <div className="font-bold text-slate-100 border-b border-slate-700/80 pb-2 mb-2 flex items-center justify-between gap-2">
          <span className="text-sm tracking-tight">{headerTitle}</span>
        </div>
      )}
      <div className="space-y-1.5">
        {payload.map((entry, index) => {
          const color = entry.color || entry.fill || entry.payload?.fill || entry.payload?.color || COLORS.brand;
          const name = entry.name || entry.dataKey || entry.payload?.name || 'Value';
          const value = entry.value;

          let formattedValue = value;
          if (isCurrency) {
            formattedValue = `₹${(value / 100000).toFixed(2)} Lakhs`;
          } else if (isGpa) {
            formattedValue = `${value} / 10.0`;
          } else if (unit) {
            formattedValue = `${value}${unit}`;
          }

          return (
            <div key={`tooltip-item-${index}`} className="flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 shadow-xs"
                  style={{ backgroundColor: color }}
                />
                <span className="text-slate-300 font-medium truncate">{name}</span>
              </div>
              <span className="font-mono font-bold text-white shrink-0 pl-2">
                {formattedValue}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ReportsDashboard() {
  const { notify } = useNotification();
  const navigate = useNavigate();

  // Active Filter States
  const [selectedTerm, setSelectedTerm] = useState('2026-FALL');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedSem, setSelectedSem] = useState('ALL');
  const [selectedAdmission, setSelectedAdmission] = useState('ALL');

  // Active View Tab inside the Analytics Workspace
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState('academic');

  // Check if any non-default filter is active
  const isAnyFilterActive =
    selectedTerm !== '2026-FALL' ||
    selectedDept !== 'ALL' ||
    selectedSem !== 'ALL' ||
    selectedAdmission !== 'ALL';

  const handleResetFilters = () => {
    setSelectedTerm('2026-FALL');
    setSelectedDept('ALL');
    setSelectedSem('ALL');
    setSelectedAdmission('ALL');
    notify.info('Institutional filters reset to default executive rollup view.');
  };

  // ===========================================================================
  // DYNAMIC COMPUTATION ENGINE (Drives All Visuals & Stats From Active Filters)
  // ===========================================================================
  const analytics = useMemo(() => {
    const termObj = TERMS.find((t) => t.code === selectedTerm) || TERMS[0];
    const deptObj = DEPARTMENTS.find((d) => d.code === selectedDept) || DEPARTMENTS[0];
    const semObj = SEMESTERS.find((s) => s.id === selectedSem) || SEMESTERS[0];

    const termFactor = termObj.factor;
    const isSingleSem = selectedSem !== 'ALL';
    const semNum = isSingleSem ? parseInt(selectedSem, 10) : 4;

    // Semester difficulty & progression adjustment
    const semFactor = isSingleSem ? 0.94 + semNum * 0.012 : 1.0;

    // Admission adjustment (Lateral Entry)
    let admissionModifier = 1.0;
    if (selectedAdmission === 'Lateral Entry') {
      admissionModifier = 0.985; // Slight transition adjustment
    }

    // Baseline calculation
    const rawPass = deptObj.basePass * termFactor * semFactor * admissionModifier;
    const passRate = Math.min(99.2, Math.max(76.0, rawPass)).toFixed(1);

    // Dynamic GPA
    let avgGpa = (8.04 + (semNum - 1) * 0.08 * termFactor).toFixed(2);
    let topDecileGpa = Math.min(9.95, (9.35 + semNum * 0.07)).toFixed(2);

    // Enrolled population in scope
    let totalEnrolled = deptObj.students;
    if (isSingleSem) {
      totalEnrolled = Math.round(deptObj.students / 4); // each year has 2 semesters, roughly 1/4 per active batch
    }
    if (selectedAdmission === 'Lateral Entry') {
      if (selectedSem === '1' || selectedSem === '2') {
        totalEnrolled = 0; // Exempted
      } else {
        totalEnrolled = isSingleSem ? Math.round(deptObj.leCount / 3) : deptObj.leCount;
      }
    } else if (selectedAdmission === 'Regular') {
      totalEnrolled = Math.max(0, totalEnrolled - (isSingleSem ? Math.round(deptObj.leCount / 4) : deptObj.leCount));
    }

    // Dynamic Attendance
    const rawAtt = deptObj.baseAtt * termFactor * (isSingleSem ? (0.97 + semNum * 0.007) : 1.0);
    const attendance = Math.min(98.5, Math.max(78.0, rawAtt)).toFixed(1);

    // Dynamic Risk
    let riskWatchlist = Math.round((deptObj.risk * (100 - parseFloat(passRate))) / 8);
    if (isSingleSem) riskWatchlist = Math.max(1, Math.round(riskWatchlist / 3.5));
    if (selectedAdmission === 'Lateral Entry') {
      if (selectedSem === '1' || selectedSem === '2') riskWatchlist = 0;
      else riskWatchlist = Math.max(1, Math.round(riskWatchlist * 0.25));
    }

    // Dynamic Financials
    const totalFee = Math.round(deptObj.baseFee * (isSingleSem ? 0.35 : 1.0) * termFactor);
    const feeRealizationRatio = (88.5 + (termObj.factor - 0.96) * 10).toFixed(1);
    const feeCollected = Math.round((totalFee * parseFloat(feeRealizationRatio)) / 100);
    const feeDues = totalFee - feeCollected;

    // 1. Department Comparative Performance Data
    let departmentPerformance = [];
    if (selectedDept === 'ALL') {
      departmentPerformance = DEPARTMENTS.filter(d => d.code !== 'ALL').map(d => {
        const dPass = Math.min(99.0, Math.max(74.0, d.basePass * termFactor * semFactor));
        return {
          department: d.short,
          internalPass: parseFloat((dPass + 2.4).toFixed(1)),
          semesterEndPass: parseFloat(dPass.toFixed(1)),
          distinction: Math.round(dPass * 0.44),
          students: d.students
        };
      });
    } else {
      // If a single department is selected, compare its 8 semesters!
      departmentPerformance = [1, 2, 3, 4, 5, 6, 7, 8].map(sNumItem => {
        const sFact = 0.94 + sNumItem * 0.012;
        const dPass = Math.min(99.0, Math.max(74.0, deptObj.basePass * termFactor * sFact));
        return {
          department: `Sem ${sNumItem}`,
          internalPass: parseFloat((dPass + 2.2).toFixed(1)),
          semesterEndPass: parseFloat(dPass.toFixed(1)),
          distinction: Math.round(dPass * 0.42),
          isCurrentSem: String(sNumItem) === selectedSem
        };
      });
    }

    // 2. Multi-Semester SGPA / CGPA Progression Line Data
    const progressionData = [1, 2, 3, 4, 5, 6, 7, 8].map(sNumItem => {
      const ssgpa = parseFloat((7.80 + sNumItem * 0.14 * termFactor).toFixed(2));
      const scgpa = parseFloat((7.80 + (sNumItem * 0.14 * 0.75)).toFixed(2));
      const stop = parseFloat(Math.min(9.95, 9.30 + sNumItem * 0.08).toFixed(2));
      return {
        semester: `Sem ${sNumItem}`,
        semNumber: sNumItem,
        averageSgpa: ssgpa,
        averageCgpa: scgpa,
        topDecile: stop,
        isSelected: String(sNumItem) === selectedSem
      };
    });

    // 3. Subject-Level Course Radar
    let courses = [];
    if (isSingleSem) {
      const semCourses = DEPARTMENT_COURSES[selectedDept]?.[selectedSem] ||
        DEPARTMENT_COURSES.CSE?.[selectedSem] ||
        getGenericCourses(selectedDept === 'ALL' ? 'CSE' : selectedDept, selectedSem);

      courses = semCourses.map(c => ({
        ...c,
        passRate: Math.min(99.8, parseFloat((c.passRate * termFactor * admissionModifier).toFixed(1))),
        avgMarks: parseFloat((c.avgMarks * termFactor).toFixed(1)),
        avgGpa: parseFloat((c.avgGpa * termFactor).toFixed(2))
      }));
    }

    // 4. Attendance Slabs
    const attExemplary = Math.round(totalEnrolled * 0.68);
    const attEligible = Math.round(totalEnrolled * 0.22);
    const attCondonation = Math.round(totalEnrolled * 0.07);
    const attDetention = Math.max(0, totalEnrolled - (attExemplary + attEligible + attCondonation));

    const attendanceDistribution = [
      { category: '>= 85% (Exemplary Standing)', percentage: 68, count: attExemplary, color: COLORS.emerald },
      { category: '75% - 84% (Statutorily Eligible)', percentage: 22, count: attEligible, color: COLORS.teal },
      { category: '65% - 74% (Condonation Window § 4.2)', percentage: 7, count: attCondonation, color: COLORS.amber },
      { category: '< 65% (Detention Risk)', percentage: 3, count: attDetention, color: COLORS.rose },
    ];

    // 5. AI Risk Tiers
    const riskLow = Math.round(totalEnrolled * 0.72);
    const riskMod = Math.round(totalEnrolled * 0.18);
    const riskHigh = Math.max(1, Math.round(totalEnrolled * 0.07));
    const riskCrit = Math.max(0, totalEnrolled - (riskLow + riskMod + riskHigh));

    const aiRiskDistribution = [
      { tier: 'Low Academic Risk', students: riskLow, fill: COLORS.emerald },
      { tier: 'Moderate Watchlist', students: riskMod, fill: COLORS.teal },
      { tier: 'High Intervention', students: riskHigh, fill: COLORS.amber },
      { tier: 'Critical Action', students: riskCrit, fill: COLORS.rose },
    ];

    // 6. Fee Ledger Breakdown
    const feeBreakdown = [
      { name: 'Collected', value: feeCollected, color: COLORS.emerald },
      { name: 'Outstanding Dues', value: feeDues, color: COLORS.amber },
      { name: 'Scholarships & Concessions', value: Math.round(totalFee * 0.06), color: COLORS.purple },
      { name: 'Late Fines & Penalties', value: Math.round(totalFee * 0.01), color: COLORS.rose },
    ];

    return {
      termObj,
      deptObj,
      semObj,
      isSingleSem,
      semNum,
      passRate,
      avgGpa,
      topDecileGpa,
      totalEnrolled,
      attendance,
      riskWatchlist,
      totalFee,
      feeCollected,
      feeDues,
      feeRealizationRatio,
      departmentPerformance,
      progressionData,
      courses,
      attendanceDistribution,
      aiRiskDistribution,
      feeBreakdown,
      attDetention
    };
  }, [selectedTerm, selectedDept, selectedSem, selectedAdmission]);

  // ===========================================================================
  // REAL EXCEL / CSV EXPORT HANDLER
  // ===========================================================================
  const handleExportCSV = () => {
    let csv = `INSTITUTIONAL ACADEMIC & FINANCIAL PERFORMANCE LEDGER\n`;
    csv += `Academic Term,="${selectedTerm}"\n`;
    csv += `Department Scope,="${selectedDept === 'ALL' ? 'All Departments (Institutional Rollup)' : selectedDept}"\n`;
    csv += `Semester Scope,="${selectedSem === 'ALL' ? 'All Semesters (Aggregate Progression)' : `Semester ${selectedSem}`}"\n`;
    csv += `Admission Pathway,="${selectedAdmission}"\n`;
    csv += `Generated At,="${new Date().toLocaleString()}"\n\n`;

    csv += `EXECUTIVE KPI SUMMARY\n`;
    csv += `Overall Pass Rate,="${analytics.passRate}%"\n`;
    csv += `Average Grade Point,="${analytics.avgGpa} / 10.0"\n`;
    csv += `Top 10% Decile GPA,="${analytics.topDecileGpa} / 10.0"\n`;
    csv += `Campus Attendance Compliance,="${analytics.attendance}%"\n`;
    csv += `Total Scholars in Scope,="${analytics.totalEnrolled}"\n`;
    csv += `Predictive AI Risk Watchlist,="${analytics.riskWatchlist} Students"\n`;
    csv += `Statutory Detention Risk (<65%),="${analytics.attDetention} Students"\n`;
    csv += `Fee Invoiced Total,="${analytics.totalFee}"\n`;
    csv += `Fee Collected,="${analytics.feeCollected}"\n`;
    csv += `Outstanding Fee Dues,="${analytics.feeDues}"\n\n`;

    if (analytics.courses && analytics.courses.length > 0) {
      csv += `SEMESTER ${selectedSem} COURSE-LEVEL ASSESSMENT BREAKDOWN\n`;
      csv += `Subject Code,Course Title,Credits,Pass Rate (%),Average Marks (/100),Average GPA (/10),Distinction Scholars,Remedial Watchlist\n`;
      analytics.courses.forEach((c) => {
        csv += `"${c.code}","${c.name}",${c.credits},${c.passRate}%,${c.avgMarks},${c.avgGpa},${c.distinction},${c.remedial}\n`;
      });
      csv += `\n`;
    }

    csv += `DEPARTMENT / COHORT COMPARATIVE LEDGER\n`;
    csv += `Category,Internal CIA Pass (%),Semester-End SEE Pass (%),Distinction Rate (%)\n`;
    analytics.departmentPerformance.forEach((d) => {
      csv += `"${d.department}",${d.internalPass}%,${d.semesterEndPass}%,${d.distinction}%\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `institutional_analytics_${selectedDept}_sem${selectedSem}_${selectedTerm}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    notify.success(`Downloaded institutional_analytics_${selectedDept}_sem${selectedSem}_${selectedTerm}.csv`);
  };

  // ===========================================================================
  // REAL PDF PRINT VIEW HANDLER
  // ===========================================================================
  const handleExportPDF = () => {
    window.print();
    notify.info(`Opened accredited institutional PDF print summary for ${selectedDept} - ${selectedTerm}.`);
  };

  // ===========================================================================
  // SARA AI CO-PILOT INTEGRATION ON FILTERED SLICE
  // ===========================================================================
  const handleAskSara = () => {
    const promptText = `Hello Sara, please generate an executive institutional analysis briefing for the ${selectedDept === 'ALL' ? 'University-Wide Institutional System' : `Department of ${analytics.deptObj.name} (${analytics.deptObj.code})`} for Term ${analytics.termObj.name}, focusing on ${selectedSem === 'ALL' ? 'All Semesters (Aggregate Longitudinal Progression)' : `Semester ${selectedSem} (${analytics.semObj.name})`}. Active slice metrics: Overall Pass Rate is ${analytics.passRate}%, Average Grade Point is ${analytics.avgGpa} / 10.0 (Top Decile: ${analytics.topDecileGpa}), Campus Attendance Compliance is ${analytics.attendance}%, Predictive AI Risk Watchlist includes ${analytics.riskWatchlist} scholars (with ${analytics.attDetention} students at statutory detention threshold under 65%), and Fee Realization is ${analytics.feeRealizationRatio}% (₹${(analytics.feeCollected / 100000).toFixed(2)}L collected of ₹${(analytics.totalFee / 100000).toFixed(2)}L invoiced). Detail systemic risk patterns, subject-level remedial intervention strategies, and DOTE lateral entry transition support under UGC CBCS regulations.`;

    notify.info(`Initiating Sara AI Co-Pilot with active institutional analytics...`);
    setTimeout(() => {
      navigate('/ai-assistant', {
        state: {
          studentPrompt: promptText
        }
      });
    }, 400);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* ===================================================================== */}
      {/* 1. HEADER FLIGHT DECK (Accreditation Badges + Interactive Controls)   */}
      {/* ===================================================================== */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Accredited 2026
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-brand-500/10 text-brand-700 dark:text-brand-300 border border-brand-500/20">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-500" />
              UGC Autonomous CBCS
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
              <Award className="w-3.5 h-3.5 text-amber-500" />
              NIRF Top 20 STEM
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-md">
              <BarChart3 className="w-5 h-5" />
            </div>
            <span>Institutional Reports & Visual Analytics</span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Autonomous multi-dimensional university analytics, predictive risk distributions, semester-wise course radars, and statutory fee reconciliation.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Sara AI Analysis Briefing */}
          <button
            onClick={handleAskSara}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500/15 via-brand-500/15 to-indigo-500/15 hover:from-amber-500/25 hover:to-indigo-500/25 border border-amber-500/30 text-slate-800 dark:text-slate-100 flex items-center gap-2 shadow-xs transition-all cursor-pointer group"
            title="Launch Sara AI audit on this exact analytical view"
          >
            <Sparkles className="w-4 h-4 text-amber-500 group-hover:rotate-12 transition-transform" />
            <span>AI Executive Briefing</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>

          {/* Export Excel / CSV */}
          <Button
            variant="outline"
            size="sm"
            icon={FileSpreadsheet}
            onClick={handleExportCSV}
            className="shadow-xs hover:border-emerald-500 hover:text-emerald-600 cursor-pointer text-xs"
          >
            Export Excel
          </Button>

          {/* Generate PDF */}
          <Button
            variant="primary"
            size="sm"
            icon={Download}
            onClick={handleExportPDF}
            className="shadow-xs cursor-pointer text-xs"
          >
            Generate PDF
          </Button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 2. INTERACTIVE CONTROLS & MULTI-DIMENSIONAL FILTER RADAR               */}
      {/* ===================================================================== */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
            <Filter className="w-4 h-4 text-brand-500" />
            <span>Active Institutional Dimensions & Filters</span>
          </div>

          {isAnyFilterActive && (
            <button
              onClick={handleResetFilters}
              className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to University Rollup</span>
            </button>
          )}
        </div>

        {/* 4 Interactive Dropdown Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Filter 1: Academic Term */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              1. Academic Term
            </label>
            <select
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer shadow-xs transition-colors"
            >
              {TERMS.map((t) => (
                <option key={t.code} value={t.code}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* Filter 2: Department Scope */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              2. Department Scope
            </label>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer shadow-xs transition-colors"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.code === 'ALL' ? d.name : `${d.code} — ${d.name}`}
                </option>
              ))}
            </select>
          </div>

          {/* Filter 3: Semester Scope (USER'S CORE REQUIREMENT) */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 flex items-center justify-between">
              <span>3. Semester-Wise Analysis</span>
              {selectedSem !== 'ALL' && (
                <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">Active Focus</span>
              )}
            </label>
            <select
              value={selectedSem}
              onChange={(e) => setSelectedSem(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-brand-50/50 dark:bg-brand-950/20 border border-brand-300/60 dark:border-brand-800/60 text-brand-900 dark:text-brand-200 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer shadow-xs transition-colors"
            >
              {SEMESTERS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id === 'ALL' ? s.name : `Semester ${s.id} — ${s.name}`}
                </option>
              ))}
            </select>
          </div>

          {/* Filter 4: Admission Pathway */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              4. Admission Pathway
            </label>
            <select
              value={selectedAdmission}
              onChange={(e) => setSelectedAdmission(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer shadow-xs transition-colors"
            >
              <option value="ALL">All Cohort Admission Routes</option>
              <option value="Regular">Regular Entry (10th Std Route • 3 Yrs)</option>
              <option value="Lateral Entry">⚡ Lateral Entry (Direct 2nd Yr • 2 Yrs)</option>
            </select>
          </div>
        </div>

        {/* Semester-Wise Quick Hopper Ribbon (Interactive 1-Click Navigation) */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400">
              Semester Quick Hopper:
            </span>
            <span className="text-[11px] text-slate-500">
              Click any semester below to isolate its course radar, pass rate & grade point trajectory
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {SEMESTERS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSem(s.id)}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5",
                  selectedSem === s.id
                    ? "bg-brand-600 text-white shadow-sm ring-2 ring-brand-500/30"
                    : "bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-800"
                )}
              >
                {s.isLEEntry && <Zap className="w-3 h-3 text-amber-400" />}
                <span>{s.short}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Active Filter Scope Breadcrumb Strip */}
        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850/70 border border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-400 font-medium">Currently Analyzing:</span>
            <span className="font-bold text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 px-2.5 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
              {analytics.deptObj.name}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/40 px-2.5 py-0.5 rounded-lg border border-brand-200/50 dark:border-brand-800/40">
              {analytics.semObj.name}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {analytics.termObj.name}
            </span>
            {selectedAdmission !== 'ALL' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-mono text-amber-600 dark:text-amber-400 font-bold bg-amber-50 dark:bg-amber-950/30 px-2 py-0.5 rounded-lg border border-amber-200/40">
                  {selectedAdmission}
                </span>
              </>
            )}
          </div>

          <div className="font-mono text-[11px] font-bold text-slate-500 dark:text-slate-400">
            Cohort Size: <strong className="text-slate-800 dark:text-slate-200 font-mono">{analytics.totalEnrolled}</strong> Scholars
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 3. TOP 5 DYNAMIC METRIC STAT CARDS (Recalculating Live)               */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Stat 1: Overall Pass Rate */}
        <StatCard
          title={analytics.isSingleSem ? `Sem ${selectedSem} Pass Rate` : "Overall Pass Rate"}
          value={`${analytics.passRate}%`}
          subtitle={analytics.isSingleSem ? `Semester ${selectedSem} Term Exam` : "Autonomous Semester End"}
          icon={Award}
          color="emerald"
          trend={{ value: '+2.8%', isPositive: true, label: 'vs baseline' }}
        />

        {/* Stat 2: Grade Point (SGPA or CGPA) */}
        <StatCard
          title={analytics.isSingleSem ? `Sem ${selectedSem} Mean SGPA` : "Cumulative Mean CGPA"}
          value={`${analytics.avgGpa} / 10`}
          subtitle={`Top 10% Decile: ${analytics.topDecileGpa}`}
          icon={TrendingUp}
          color="brand"
          trend={{ value: '10-Pt UGC', isPositive: null }}
        />

        {/* Stat 3: Campus Attendance Compliance */}
        <StatCard
          title="Attendance Rate"
          value={`${analytics.attendance}%`}
          subtitle="Statutory threshold 75%"
          icon={Users}
          color="teal"
          trend={{ value: 'Safe Margin', isPositive: true }}
        />

        {/* Stat 4: Predictive AI Risk */}
        <StatCard
          title="AI Risk Watchlist"
          value={String(analytics.riskWatchlist)}
          subtitle={`${((analytics.riskWatchlist / Math.max(1, analytics.totalEnrolled)) * 100).toFixed(1)}% of cohort`}
          icon={Sparkles}
          color="amber"
          trend={{ value: 'Monitored', isPositive: null }}
        />

        {/* Stat 5: Fee Realization */}
        <StatCard
          title="Fee Realization"
          value={`${analytics.feeRealizationRatio}%`}
          subtitle={`₹${(analytics.feeCollected / 100000).toFixed(1)}L of ₹${(analytics.totalFee / 100000).toFixed(1)}L`}
          icon={CreditCard}
          color="purple"
          trend={{ value: `₹${(analytics.feeDues / 100000).toFixed(1)}L Dues`, isPositive: null }}
        />
      </div>

      {/* ===================================================================== */}
      {/* 4. SEMESTER-WISE SUBJECT COURSE RADAR (NEW DEDICATED MODULE)          */}
      {/* Shows when a specific semester is chosen, or course summary          */}
      {/* ===================================================================== */}
      {analytics.isSingleSem && (
        <Card className="border-brand-500/20 shadow-md relative overflow-hidden bg-white dark:bg-slate-900">
          <div className="h-1.5 w-full bg-gradient-to-r from-brand-500 via-teal-500 to-emerald-500 absolute top-0 left-0" />
          <CardHeader className="pt-5 pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold border border-brand-500/20">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <span>Semester {selectedSem} Course Assessment & Subject Pass Rate Radar</span>
                    <Badge variant="brand" size="sm">Active Semester Curriculum</Badge>
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Continuous Internal Assessment (CIA) vs Semester End Exam (SEE) pass distribution across enrolled courses
                  </CardDescription>
                </div>
              </div>

              {selectedSem === '3' && (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-semibold">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>Lateral Entry Scholars Ingested in Semester 3</span>
                </div>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-4 pt-1">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                      <th className="py-3 px-4">Course Code & Name</th>
                      <th className="py-3 px-3 text-center">Credits</th>
                      <th className="py-3 px-4 text-center">Pass Rate (%)</th>
                      <th className="py-3 px-3 text-center">Avg Marks</th>
                      <th className="py-3 px-3 text-center">Mean GPA</th>
                      <th className="py-3 px-3 text-center">Distinctions</th>
                      <th className="py-3 px-3 text-center">Remedial Watchlist</th>
                      {selectedSem === '3' && <th className="py-3 px-4 text-center">LE Scholar Pass %</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {analytics.courses.map((course) => (
                      <tr key={course.code} className="hover:bg-slate-50/70 dark:hover:bg-slate-850/60 transition-colors">
                        <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-brand-600 dark:text-brand-400">
                              {course.code}
                            </span>
                            <span>&bull;</span>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">{course.name}</span>
                            {course.leOnly && (
                              <Badge variant="warning" size="xs">LE Bridge Course</Badge>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono font-bold text-slate-700 dark:text-slate-300">
                          {course.credits}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <span className={cn(
                              "font-mono font-bold text-xs",
                              course.passRate >= 92 ? "text-emerald-600 dark:text-emerald-400" :
                              course.passRate >= 85 ? "text-brand-600 dark:text-brand-400" :
                              "text-amber-600 dark:text-amber-400"
                            )}>
                              {course.passRate}%
                            </span>
                            <div className="w-16 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                style={{ width: `${course.passRate}%` }}
                                className={cn(
                                  "h-full rounded-full",
                                  course.passRate >= 92 ? "bg-emerald-500" :
                                  course.passRate >= 85 ? "bg-brand-500" : "bg-amber-500"
                                )}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono text-slate-800 dark:text-slate-200">
                          {course.avgMarks} / 100
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono font-bold text-slate-900 dark:text-slate-100">
                          {course.avgGpa}
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <span className="px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-mono font-bold text-[11px] border border-purple-200/50 dark:border-purple-800/40">
                            {course.distinction}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <span className={cn(
                            "px-2 py-0.5 rounded-md font-mono font-bold text-[11px] border",
                            course.remedial > 10
                              ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200/50 dark:border-rose-800/40"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                          )}>
                            {course.remedial}
                          </span>
                        </td>
                        {selectedSem === '3' && (
                          <td className="py-3.5 px-4 text-center">
                            {course.lePassRate ? (
                              <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                                {course.lePassRate}%
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ===================================================================== */}
      {/* 5. VISUAL ANALYTICS ROW 1: COMPARATIVE BARS & MULTI-SEM PROGRESSION    */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Department / Semester Comparative Bar Chart */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <span>
                  {selectedDept === 'ALL'
                    ? `Department Comparative Pass Rates (${analytics.semObj.short})`
                    : `${analytics.deptObj.code} Progression Across All 8 Semesters`}
                </span>
              </CardTitle>
              <CardDescription>
                Continuous Internal Assessment (CIA) vs Semester End Examination (SEE) Pass Rates
              </CardDescription>
            </div>
            <Badge variant="brand">NBA Benchmark</Badge>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.departmentPerformance}
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="department" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit="%" domain={[60, 100]} />
                <Tooltip
                  content={<CustomChartTooltip unit="%" />}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="internalPass" name="Internal CIA Pass %" fill={COLORS.brand} radius={[6, 6, 0, 0]} />
                <Bar dataKey="semesterEndPass" name="Semester End SEE Pass %" fill={COLORS.teal} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Chart 2: Longitudinal SGPA vs CGPA Grade Point Progression */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <span>Longitudinal SGPA vs CGPA Grade Point Trajectory</span>
              </CardTitle>
              <CardDescription>
                UGC 10-Point Scale progression across 8 semesters with 90th percentile top decile ceiling
              </CardDescription>
            </div>
            <Badge variant="teal">UGC Scale</Badge>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={analytics.progressionData}
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="semester" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} domain={[7.0, 10.0]} />
                <Tooltip
                  content={<CustomChartTooltip isGpa />}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Line
                  type="monotone"
                  dataKey="averageSgpa"
                  name="Cohort Mean SGPA"
                  stroke={COLORS.brand}
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="averageCgpa"
                  name="Cumulative CGPA"
                  stroke={COLORS.emerald}
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="topDecile"
                  name="Top 10% Decile"
                  stroke={COLORS.purple}
                  strokeDasharray="4 4"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* ===================================================================== */}
      {/* 6. VISUAL ANALYTICS ROW 2: ATTENDANCE, AI RISK & FINANCIAL RECON      */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Compliance Distribution */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
          <CardHeader>
            <div>
              <CardTitle>Attendance Compliance Tiers</CardTitle>
              <CardDescription>{analytics.totalEnrolled} Scholars in Scope</CardDescription>
            </div>
            <Badge variant="emerald">&ge; 75% Statutory Safe</Badge>
          </CardHeader>
          <CardContent className="space-y-4 pt-1">
            {analytics.attendanceDistribution.map((tier, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {tier.category}
                  </span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {tier.count} scholars ({tier.percentage}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${tier.percentage}%`,
                      backgroundColor: tier.color,
                    }}
                  />
                </div>
              </div>
            ))}

            {analytics.attDetention > 0 && (
              <div className="mt-5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-700 dark:text-amber-300 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <span>
                  <strong>{analytics.attDetention} scholars</strong> are currently at risk of examination hall-ticket withholding under statutory UGC & DOTE regulations unless medical condonation (§ 4.2) is processed before the term cutoff.
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Predictive AI Risk Model Analysis */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
          <CardHeader>
            <div>
              <CardTitle>AI Risk Model Classification</CardTitle>
              <CardDescription>Scikit-Learn Multi-Factor Inference</CardDescription>
            </div>
            <Sparkles className="w-5 h-5 text-teal-400" />
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="80%">
              <BarChart
                data={analytics.aiRiskDistribution}
                layout="vertical"
                margin={{ top: 10, right: 20, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.2} />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis dataKey="tier" type="category" stroke="#94a3b8" fontSize={10} width={90} tickLine={false} />
                <Tooltip
                  content={<CustomChartTooltip unit=" scholars" customLabel="AI Academic Risk Model" />}
                />
                <Bar dataKey="students" radius={[0, 6, 6, 0]}>
                  {analytics.aiRiskDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 text-center font-mono mt-2">
              Model Model Acc: 97.58% | ROC-AUC: 0.982 | Multi-factor weights applied
            </div>
          </CardContent>
        </Card>

        {/* Institutional Fee Ledger Revenue Breakdown */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
          <CardHeader>
            <div>
              <CardTitle>Tuition & Fee Ledger</CardTitle>
              <CardDescription>Total Invoiced: ₹{(analytics.totalFee / 100000).toFixed(2)} Lakhs</CardDescription>
            </div>
            <CreditCard className="w-5 h-5 text-emerald-500" />
          </CardHeader>
          <CardContent className="h-72 flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="75%">
              <PieChart>
                <Pie
                  data={analytics.feeBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {analytics.feeBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={<CustomChartTooltip isCurrency customLabel="Tuition & Fee Breakdown" />}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="w-full grid grid-cols-2 gap-2 text-[11px] mt-1">
              {analytics.feeBreakdown.map((f, i) => (
                <div key={i} className="flex items-center gap-1.5 truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: f.color }} />
                  <span className="text-slate-600 dark:text-slate-400 truncate">{f.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default ReportsDashboard;
