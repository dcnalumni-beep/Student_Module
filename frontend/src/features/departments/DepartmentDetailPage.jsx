import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  School,
  Users,
  GraduationCap,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Phone,
  Clock,
  MapPin,
  ArrowLeft,
  Search,
  Filter,
  Sparkles,
  Layers,
  Cpu,
  Code2,
  Network,
  Cloud,
  Zap,
  Building2,
  Wrench,
  Server,
  FileText,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  MessageSquare,
  User,
  UserCheck,
  TrendingUp,
  PieChart,
  Percent,
  Check,
  Briefcase,
  Compass,
  FileSpreadsheet,
  ArrowUpRight,
  BarChart3,
  Download,
  Copy,
  Printer,
  RotateCcw,
  Star,
  Info,
  Target,
  Landmark,
  X,
  Share2,
  LayoutGrid,
  List
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Tabs } from '../../components/ui/Tabs';
import { cn } from '../../utils/cn';
import { StudentProfileModal } from './StudentProfileModal';

// =============================================================================
// COMPREHENSIVE DATA FOR ALL 9 DEPARTMENTS WITH DEMOGRAPHIC CENSUS
// =============================================================================
const DEPARTMENTS_DATA = {
  CSE: {
    code: 'CSE',
    name: 'Computer Science & Engineering',
    degree: 'B.E. Computer Science | M.E. Software Engineering | Ph.D.',
    established: 1998,
    accreditation: 'NBA Tier-1 Accredited (2024–2030)',
    icon: Code2,
    accentColor: 'blue',
    iconBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    bannerGradient: 'from-blue-600 via-indigo-600 to-cyan-600',
    description: 'Pioneering foundational algorithms, distributed cloud systems, and cognitive intelligence with state-of-the-art computational infrastructure.',
    stats: { students: 480, faculty: 32, passRate: '94.2%', attendance: '92.4%', ratio: '1:15', atRisk: 8 },
    demographics: {
      students: {
        total: 480,
        male: 278,
        female: 202,
        malePct: 57.9,
        femalePct: 42.1,
        ratio: '1.38 : 1',
        byYear: {
          '4th Year': { male: 68, female: 52, total: 120 },
          '3rd Year': { male: 72, female: 48, total: 120 },
          '2nd Year': { male: 69, female: 51, total: 120 },
          '1st Year': { male: 69, female: 51, total: 120 },
        }
      },
      faculty: {
        total: 32,
        male: 18,
        female: 14,
        malePct: 56.3,
        femalePct: 43.8,
        ratio: '1.29 : 1',
        byRank: {
          professors: { male: 5, female: 4, total: 9 },
          associateProfessors: { male: 6, female: 5, total: 11 },
          assistantProfessors: { male: 7, female: 5, total: 12 },
        }
      },
      parityScore: '95 / 100',
      inclusivityTier: 'Tier-1 High Gender Diversity & STEM Inclusivity'
    },
    hod: {
      name: 'Dr. K. Ramanathan, Ph.D.',
      initials: 'KR',
      almaMater: 'Ph.D., IIT Madras | Postdoc, UC Berkeley',
      designation: 'Professor & Head of Department',
      specialization: 'Distributed Systems, Raft/Paxos Consensus, Cloud Infrastructure',
      office: 'Alan Turing Academic Complex, Room 302',
      email: 'hod.cse@institution.edu',
      phone: '+91 (044) 2257-4201',
      consultationHours: 'Monday – Thursday: 02:00 PM – 04:00 PM',
      quote: 'Fostering world-class software architects through hands-on systems hacking, open-source contribution, and rigorous engineering principles.',
    },
    faculty: [
      { id: 'FAC01', name: 'Dr. K. Ramanathan', gender: 'Male', rank: 'Professor & HOD', qualification: 'Ph.D. (IIT Madras)', experience: '18 Yrs', subject: 'Advanced Distributed Systems', workload: '16 Hrs/Wk', room: 'LH-204', email: 'ramanathan.k@institution.edu' },
      { id: 'FAC02', name: 'Dr. Priya Sundaram', gender: 'Female', rank: 'Professor', qualification: 'Ph.D. (IISc Bangalore)', experience: '15 Yrs', subject: 'Machine Learning & Neural Nets', workload: '15 Hrs/Wk', room: 'LH-205', email: 'priya.s@institution.edu' },
      { id: 'FAC03', name: 'Prof. Rajesh Khanna', gender: 'Male', rank: 'Associate Professor', qualification: 'M.Tech, Ph.D. Pursuing', experience: '11 Yrs', subject: 'Full-Stack Software Architecture', workload: '18 Hrs/Wk', room: 'Systems Lab 2', email: 'rajesh.k@institution.edu' },
      { id: 'FAC04', name: 'Dr. Anandhi Murugan', gender: 'Female', rank: 'Associate Professor', qualification: 'Ph.D. (Anna University)', experience: '12 Yrs', subject: 'Cloud Infrastructure & DevOps', workload: '16 Hrs/Wk', room: 'LH-206', email: 'anandhi.m@institution.edu' },
      { id: 'FAC05', name: 'Prof. Karthik S.', gender: 'Male', rank: 'Assistant Professor', qualification: 'M.E. (NIT Trichy)', experience: '6 Yrs', subject: 'Information & Network Security', workload: '20 Hrs/Wk', room: 'LH-201', email: 'karthik.s@institution.edu' },
      { id: 'FAC06', name: 'Prof. Sneha Deshmukh', gender: 'Female', rank: 'Assistant Professor', qualification: 'M.Tech (IIT Bombay)', experience: '5 Yrs', subject: 'Data Structures & Algorithms', workload: '20 Hrs/Wk', room: 'LH-202', email: 'sneha.d@institution.edu' },
    ],
    students: [
      {
        usn: '2024CSE001',
        rollNo: '24CS001',
        name: 'Aarav Sharma',
        gender: 'Male',
        dob: '15-Jul-2005',
        community: 'OC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: "St. John's Matriculation Higher Secondary School, Chennai",
          tenthBoard: 'State Board (SSLC)',
          tenthPercentage: '96.4%',
          tenthPassingYear: 2021
        },
        year: '3rd Year (2024-28)',
        section: 'Section A',
        cgpa: 9.42,
        attendance: 95.8,
        status: "Dean's List",
        atRisk: false
      },
      {
        usn: '2024CSE002',
        rollNo: '24CS002',
        name: 'Ananya Krishnan',
        gender: 'Female',
        dob: '22-Nov-2005',
        community: 'BC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: 'DAV Senior Secondary School, Gopalapuram, Chennai',
          tenthBoard: 'CBSE',
          tenthPercentage: '94.8%',
          tenthPassingYear: 2021
        },
        year: '3rd Year (2024-28)',
        section: 'Section A',
        cgpa: 8.94,
        attendance: 92.1,
        status: 'Good Standing',
        atRisk: false
      },
      {
        usn: '2024CSE015',
        rollNo: '24CS055LE',
        name: 'Devendra Patel',
        gender: 'Male',
        dob: '10-Mar-2004',
        community: 'MBC',
        admissionType: 'Lateral Entry',
        priorEducation: {
          tenthSchool: 'Govt Higher Secondary School, Erode',
          tenthBoard: 'State Board (SSLC)',
          tenthPercentage: '88.2%',
          tenthPassingYear: 2020,
          twelfthSchool: 'Sri Ramakrishna Model Higher Secondary School, Coimbatore',
          twelfthBoard: 'State Board (HSC Academic - PCM/CS)',
          twelfthPercentage: '89.5%',
          twelfthPassingYear: 2022,
          lateralEligibilityGroup: 'Physics, Chemistry, Maths & CS',
          exemptionStatus: '1st Year (Sem 1 & 2) Statutorily Waived under DOTE Regulations § 3.2'
        },
        year: '3rd Year (2024-28)',
        section: 'Section B',
        cgpa: 7.15,
        attendance: 72.4,
        status: 'Attendance Warning',
        atRisk: true
      },
      {
        usn: '2023CSE004',
        rollNo: '23CS004',
        name: 'Kavya Raman',
        gender: 'Female',
        dob: '18-Jan-2004',
        community: 'OC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: 'Vidya Mandir Senior Secondary School, Mylapore, Chennai',
          tenthBoard: 'CBSE',
          tenthPercentage: '97.2%',
          tenthPassingYear: 2020
        },
        year: '4th Year (2023-27)',
        section: 'Section A',
        cgpa: 9.68,
        attendance: 96.5,
        status: "Dean's List",
        atRisk: false
      },
      {
        usn: '2023CSE019',
        rollNo: '23CS019',
        name: 'Manoj Kumar',
        gender: 'Male',
        dob: '05-Aug-2004',
        community: 'BC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: 'Kendriya Vidyalaya CLRI, Adyar, Chennai',
          tenthBoard: 'CBSE',
          tenthPercentage: '89.6%',
          tenthPassingYear: 2020
        },
        year: '4th Year (2023-27)',
        section: 'Section B',
        cgpa: 8.24,
        attendance: 88.0,
        status: 'Good Standing',
        atRisk: false
      },
      {
        usn: '2025CSE008',
        rollNo: '25CS008',
        name: 'Nisha Pillai',
        gender: 'Female',
        dob: '12-Sep-2006',
        community: 'BC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: 'Chettinad Vidyashram, R.A. Puram, Chennai',
          tenthBoard: 'State Board (SSLC)',
          tenthPercentage: '93.4%',
          tenthPassingYear: 2022
        },
        year: '2nd Year (2025-29)',
        section: 'Section A',
        cgpa: 8.75,
        attendance: 91.2,
        status: 'Good Standing',
        atRisk: false
      },
      {
        usn: '2025CSE022',
        rollNo: '25CS062LE',
        name: 'Rahul Varma',
        gender: 'Male',
        dob: '29-May-2005',
        community: 'SC',
        admissionType: 'Lateral Entry',
        priorEducation: {
          tenthSchool: 'Town Higher Secondary School, Kumbakonam',
          tenthBoard: 'State Board (SSLC)',
          tenthPercentage: '85.6%',
          tenthPassingYear: 2021,
          twelfthSchool: 'Govt Model Higher Secondary School, Thanjavur',
          twelfthBoard: 'State Board (HSC Academic - PCM/CS)',
          twelfthPercentage: '86.4%',
          twelfthPassingYear: 2023,
          lateralEligibilityGroup: 'Physics, Chemistry, Maths & CS',
          exemptionStatus: '1st Year (Sem 1 & 2) Statutorily Waived under DOTE Regulations § 3.2'
        },
        year: '2nd Year (2025-29)',
        section: 'Section B',
        cgpa: 6.88,
        attendance: 68.5,
        status: 'Condonation Watch',
        atRisk: true
      },
      {
        usn: '2026CSE003',
        rollNo: '26CS003',
        name: 'Siddharth Iyer',
        gender: 'Male',
        dob: '03-Feb-2007',
        community: 'OC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: 'PSBB Millennium School, Gerugambakkam, Chennai',
          tenthBoard: 'CBSE',
          tenthPercentage: '95.0%',
          tenthPassingYear: 2023
        },
        year: '1st Year (2026-30)',
        section: 'Section A',
        cgpa: 9.10,
        attendance: 94.6,
        status: 'Good Standing',
        atRisk: false
      },
    ],
    labs: [
      { name: 'Advanced Systems & Cloud Computing Lab', capacity: '60 Workstations', equipment: 'NVIDIA RTX A5000 Cluster, 10GbE Fabric', inCharge: 'Dr. Anandhi Murugan' },
      { name: 'AI & Machine Learning Research Center', capacity: '45 Workstations', equipment: 'Dual A100 Tensor Core Servers, PyTorch Hub', inCharge: 'Dr. Priya Sundaram' },
      { name: 'Open-Source Software Development Studio', capacity: '50 Workstations', equipment: 'Fedora / Arch Workstations, Gigabit LAN', inCharge: 'Prof. Rajesh Khanna' },
    ]
  },

  ECE: {
    code: 'ECE',
    name: 'Electronics & Communication Engineering',
    degree: 'B.E. Electronics & Communication | M.E. VLSI Design | Ph.D.',
    established: 1999,
    accreditation: 'NBA Tier-1 Accredited',
    icon: Cpu,
    accentColor: 'purple',
    iconBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    bannerGradient: 'from-purple-600 via-violet-600 to-indigo-600',
    description: 'Spearheading innovation across silicon semiconductor design, embedded microcontrollers, and 5G/6G wireless communication standards.',
    stats: { students: 360, faculty: 26, passRate: '89.5%', attendance: '88.1%', ratio: '1:14', atRisk: 14 },
    demographics: {
      students: {
        total: 360,
        male: 216,
        female: 144,
        malePct: 60.0,
        femalePct: 40.0,
        ratio: '1.50 : 1',
        byYear: {
          '4th Year': { male: 54, female: 36, total: 90 },
          '3rd Year': { male: 56, female: 34, total: 90 },
          '2nd Year': { male: 52, female: 38, total: 90 },
          '1st Year': { male: 54, female: 36, total: 90 }
        }
      },
      faculty: {
        total: 26,
        male: 14,
        female: 12,
        malePct: 53.8,
        femalePct: 46.2,
        ratio: '1.17 : 1',
        byRank: {
          professors: { male: 4, female: 3, total: 7 },
          associateProfessors: { male: 5, female: 4, total: 9 },
          assistantProfessors: { male: 5, female: 5, total: 10 }
        }
      },
      parityScore: '92 / 100',
      inclusivityTier: 'Balanced Silicon & Hardware Engineering Diversity'
    },
    hod: {
      name: 'Dr. S. Meenakshi, Ph.D.',
      initials: 'SM',
      almaMater: 'Ph.D., IISc Bangalore | Senior IEEE Member',
      designation: 'Professor & Head of Department',
      specialization: 'VLSI Architectures, RF Telecommunication & Signal Processing',
      office: 'Tesla Electronics Block, Room 204',
      email: 'hod.ece@institution.edu',
      phone: '+91 (044) 2257-4202',
      consultationHours: 'Tuesday & Thursday: 10:00 AM – 12:30 PM',
      quote: 'Bridging the physical and digital domains through precision hardware design and next-generation signal transmission systems.',
    },
    faculty: [
      { id: 'FAC07', name: 'Dr. S. Meenakshi', gender: 'Female', rank: 'Professor & HOD', qualification: 'Ph.D. (IISc Bangalore)', experience: '20 Yrs', subject: 'Digital Signal Processing', workload: '14 Hrs/Wk', room: 'LH-101', email: 'meenakshi.s@institution.edu' },
      { id: 'FAC08', name: 'Dr. Varun Natarajan', gender: 'Male', rank: 'Professor', qualification: 'Ph.D. (IIT Delhi)', experience: '16 Yrs', subject: 'CMOS VLSI Design', workload: '16 Hrs/Wk', room: 'VLSI Lab', email: 'varun.n@institution.edu' },
      { id: 'FAC09', name: 'Prof. Deepa Balan', gender: 'Female', rank: 'Associate Professor', qualification: 'M.E. (Anna University)', experience: '10 Yrs', subject: 'Microprocessors & Embedded Systems', workload: '18 Hrs/Wk', room: 'Embedded Lab', email: 'deepa.b@institution.edu' },
    ],
    students: [
      {
        usn: '2024ECE001',
        rollNo: '24EC001',
        name: 'Aditya Swaminathan',
        gender: 'Male',
        dob: '14-Apr-2005',
        community: 'OC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: "Bhavan's Rajaji Vidyashram, Chennai",
          tenthBoard: 'CBSE',
          tenthPercentage: '95.2%',
          tenthPassingYear: 2021
        },
        year: '3rd Year (2024-28)',
        section: 'Section A',
        cgpa: 9.15,
        attendance: 91.5,
        status: "Dean's List",
        atRisk: false
      },
      {
        usn: '2024ECE012',
        rollNo: '24EC012',
        name: 'Divya Ramesh',
        gender: 'Female',
        dob: '08-Oct-2005',
        community: 'BC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: 'National Public School, Gopalapuram, Chennai',
          tenthBoard: 'CBSE',
          tenthPercentage: '91.4%',
          tenthPassingYear: 2021
        },
        year: '3rd Year (2024-28)',
        section: 'Section A',
        cgpa: 8.42,
        attendance: 87.2,
        status: 'Good Standing',
        atRisk: false
      },
      {
        usn: '2024ECE028',
        rollNo: '24EC058LE',
        name: 'Harish Babu',
        gender: 'Male',
        dob: '19-Dec-2004',
        community: 'MBC',
        admissionType: 'Lateral Entry',
        priorEducation: {
          tenthSchool: 'Govt Boys Higher Secondary School, Salem',
          tenthBoard: 'State Board (SSLC)',
          tenthPercentage: '84.5%',
          tenthPassingYear: 2020,
          twelfthSchool: "St. Mary's Higher Secondary School, Salem",
          twelfthBoard: 'State Board (HSC Academic - PCM/Vocational)',
          twelfthPercentage: '86.2%',
          twelfthPassingYear: 2022,
          lateralEligibilityGroup: 'Physics, Chemistry, Maths & Electronics',
          exemptionStatus: '1st Year (Sem 1 & 2) Statutorily Waived under DOTE Regulations § 3.2'
        },
        year: '3rd Year (2024-28)',
        section: 'Section B',
        cgpa: 6.92,
        attendance: 71.0,
        status: 'Attendance Warning',
        atRisk: true
      },
      {
        usn: '2025ECE014',
        rollNo: '25EC014',
        name: 'Pooja Sundaram',
        gender: 'Female',
        dob: '11-Jul-2006',
        community: 'BC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: 'Modern Senior Secondary School, Nanganallur, Chennai',
          tenthBoard: 'CBSE',
          tenthPercentage: '93.8%',
          tenthPassingYear: 2022
        },
        year: '2nd Year (2025-29)',
        section: 'Section A',
        cgpa: 8.92,
        attendance: 93.4,
        status: 'Good Standing',
        atRisk: false
      },
    ],
    labs: [
      { name: 'Cadence VLSI & Chip Design Suite', capacity: '40 Workstations', equipment: 'Cadence Virtuoso, Synopsys Design Compiler', inCharge: 'Dr. Varun Natarajan' },
      { name: 'Embedded Systems & Robotics Studio', capacity: '50 Workstations', equipment: 'ARM Cortex Kits, TI MSP430, FPGA Boards', inCharge: 'Prof. Deepa Balan' },
    ]
  },

  EEE: {
    code: 'EEE',
    name: 'Electrical & Electronics Engineering',
    degree: 'B.E. Electrical & Electronics | M.E. Power Systems',
    established: 2001,
    accreditation: 'NBA Accredited',
    icon: Zap,
    accentColor: 'yellow',
    iconBg: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20',
    bannerGradient: 'from-amber-600 via-yellow-600 to-orange-600',
    description: 'Empowering future electrical infrastructure through renewable grid systems, electric vehicle powertrain control, and high-voltage transmission.',
    stats: { students: 310, faculty: 22, passRate: '88.7%', attendance: '89.5%', ratio: '1:14', atRisk: 11 },
    demographics: {
      students: {
        total: 310,
        male: 195,
        female: 115,
        malePct: 62.9,
        femalePct: 37.1,
        ratio: '1.70 : 1',
        byYear: {
          '4th Year': { male: 48, female: 28, total: 76 },
          '3rd Year': { male: 50, female: 30, total: 80 },
          '2nd Year': { male: 49, female: 28, total: 77 },
          '1st Year': { male: 48, female: 29, total: 77 }
        }
      },
      faculty: {
        total: 22,
        male: 13,
        female: 9,
        malePct: 59.1,
        femalePct: 40.9,
        ratio: '1.44 : 1',
        byRank: {
          professors: { male: 3, female: 2, total: 5 },
          associateProfessors: { male: 5, female: 3, total: 8 },
          assistantProfessors: { male: 5, female: 4, total: 9 }
        }
      },
      parityScore: '88 / 100',
      inclusivityTier: 'Progressive Power Systems Cohort'
    },
    hod: {
      name: 'Dr. R. Govindaraj, Ph.D.',
      initials: 'RG',
      almaMater: 'Ph.D., NIT Trichy',
      designation: 'Professor & Head of Department',
      specialization: 'Smart Grid Systems, Power Electronics & Renewable Storage',
      office: 'Faraday Energy Center, Room 108',
      email: 'hod.eee@institution.edu',
      phone: '+91 (044) 2257-4203',
      consultationHours: 'Monday & Wednesday: 11:00 AM – 01:00 PM',
      quote: 'Pioneering clean energy transmission, high-density batteries, and resilient smart grid infrastructure for sustainable industrial transformation.',
    },
    faculty: [
      { id: 'FAC10', name: 'Dr. R. Govindaraj', gender: 'Male', rank: 'Professor & HOD', qualification: 'Ph.D. (NIT Trichy)', experience: '17 Yrs', subject: 'Power System Operation & Control', workload: '15 Hrs/Wk', room: 'Power Lab', email: 'govindaraj.r@institution.edu' },
      { id: 'FAC11', name: 'Dr. Malathi Chen', gender: 'Female', rank: 'Associate Professor', qualification: 'Ph.D. (IIT Roorkee)', experience: '12 Yrs', subject: 'Power Electronics & Drives', workload: '17 Hrs/Wk', room: 'Machines Lab', email: 'malathi.c@institution.edu' },
      { id: 'FAC11B', name: 'Prof. Balaji Narayanan', gender: 'Male', rank: 'Assistant Professor', qualification: 'M.E. (NIT Surathkal)', experience: '7 Yrs', subject: 'Control Systems & Instrumentation', workload: '19 Hrs/Wk', room: 'LH-109', email: 'balaji.n@institution.edu' },
    ],
    students: [
      {
        usn: '2024EEE003',
        rollNo: '24EE003',
        name: 'Gautam Nambiar',
        gender: 'Male',
        dob: '25-Aug-2005',
        community: 'OC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: 'Chinmaya Vidyalaya, Anna Nagar, Chennai',
          tenthBoard: 'CBSE',
          tenthPercentage: '92.8%',
          tenthPassingYear: 2021
        },
        year: '3rd Year (2024-28)',
        section: 'Section A',
        cgpa: 8.88,
        attendance: 92.0,
        status: 'Good Standing',
        atRisk: false
      },
      {
        usn: '2024EEE019',
        rollNo: '24EE052LE',
        name: 'Karthika Menon',
        gender: 'Female',
        dob: '17-Jun-2004',
        community: 'BC',
        admissionType: 'Lateral Entry',
        priorEducation: {
          tenthSchool: 'Govt Girls Higher Secondary School, Coimbatore',
          tenthBoard: 'State Board (SSLC)',
          tenthPercentage: '86.0%',
          tenthPassingYear: 2020,
          twelfthSchool: 'Suburban Higher Secondary School, Coimbatore',
          twelfthBoard: 'State Board (HSC Academic - PCM)',
          twelfthPercentage: '88.4%',
          twelfthPassingYear: 2022,
          lateralEligibilityGroup: 'Physics, Chemistry, Maths & Electrical Circuits',
          exemptionStatus: '1st Year (Sem 1 & 2) Statutorily Waived under DOTE Regulations § 3.2'
        },
        year: '3rd Year (2024-28)',
        section: 'Section B',
        cgpa: 7.20,
        attendance: 73.5,
        status: 'Attendance Warning',
        atRisk: true
      },
      {
        usn: '2023EEE008',
        rollNo: '23EE008',
        name: 'Arun Prakash',
        gender: 'Male',
        dob: '09-Jan-2004',
        community: 'MBC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: 'Hindu Higher Secondary School, Triplicane, Chennai',
          tenthBoard: 'State Board (SSLC)',
          tenthPercentage: '88.5%',
          tenthPassingYear: 2020
        },
        year: '4th Year (2023-27)',
        section: 'Section A',
        cgpa: 8.45,
        attendance: 88.0,
        status: 'Good Standing',
        atRisk: false
      },
      {
        usn: '2025EEE012',
        rollNo: '25EE012',
        name: 'Meera Krishnan',
        gender: 'Female',
        dob: '03-Sep-2006',
        community: 'BC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: 'Rosary Matriculation Higher Secondary School, Santhome, Chennai',
          tenthBoard: 'State Board (SSLC)',
          tenthPercentage: '94.2%',
          tenthPassingYear: 2022
        },
        year: '2nd Year (2025-29)',
        section: 'Section B',
        cgpa: 9.02,
        attendance: 94.1,
        status: "Dean's List",
        atRisk: false
      },
    ],
    labs: [
      { name: 'Smart Grid & Renewable Energy Center', capacity: '35 Workstations', equipment: 'dSPACE Real-Time Simulators, Solar PV Test Bench', inCharge: 'Dr. R. Govindaraj' },
      { name: 'Electrical Machines & High Voltage Lab', capacity: '40 Workstations', equipment: 'AC/DC Dynamometers, 100kV Impulse Generator', inCharge: 'Dr. Malathi Chen' },
    ]
  },

  'AI&DS': {
    code: 'AI&DS',
    name: 'Artificial Intelligence & Data Science',
    degree: 'B.Tech AI & Data Science | Center of Cognitive AI',
    established: 2021,
    accreditation: 'UGC Emerging Tech Autonomous Seal',
    icon: Sparkles,
    accentColor: 'teal',
    iconBg: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
    bannerGradient: 'from-teal-600 via-emerald-600 to-cyan-600',
    description: 'Pushing boundaries in foundation models, LLMs, automated reasoning, computer vision, and high-dimensional statistical inference.',
    stats: { students: 240, faculty: 18, passRate: '96.1%', attendance: '94.8%', ratio: '1:13', atRisk: 3 },
    demographics: {
      students: {
        total: 240,
        male: 132,
        female: 108,
        malePct: 55.0,
        femalePct: 45.0,
        ratio: '1.22 : 1',
        byYear: {
          '4th Year': { male: 33, female: 27, total: 60 },
          '3rd Year': { male: 34, female: 26, total: 60 },
          '2nd Year': { male: 32, female: 28, total: 60 },
          '1st Year': { male: 33, female: 27, total: 60 }
        }
      },
      faculty: {
        total: 18,
        male: 9,
        female: 9,
        malePct: 50.0,
        femalePct: 50.0,
        ratio: '1.00 : 1',
        byRank: {
          professors: { male: 2, female: 2, total: 4 },
          associateProfessors: { male: 3, female: 3, total: 6 },
          assistantProfessors: { male: 4, female: 4, total: 8 }
        }
      },
      parityScore: '98 / 100',
      inclusivityTier: 'Exemplary Gender Parity & Equal Representation (1:1 Ratio)'
    },
    hod: {
      name: 'Dr. A. Venkatesh, Ph.D.',
      initials: 'AV',
      almaMater: 'Ph.D., IIT Bombay | Ex-Google Research Scholar',
      designation: 'Professor & Head of Department',
      specialization: 'Large Language Models, Deep Generative Models & Explainable AI',
      office: 'Grace Hopper Center, Room 401',
      email: 'hod.aids@institution.edu',
      phone: '+91 (044) 2257-4204',
      consultationHours: 'Wednesday & Friday: 02:00 PM – 04:30 PM',
      quote: 'Training ethical AI engineers to synthesize cognitive intelligence that solves high-impact scientific and social challenges.',
    },
    faculty: [
      { id: 'FAC12', name: 'Dr. A. Venkatesh', gender: 'Male', rank: 'Professor & HOD', qualification: 'Ph.D. (IIT Bombay)', experience: '14 Yrs', subject: 'Natural Language Processing & LLMs', workload: '14 Hrs/Wk', room: 'Cognitive Lab', email: 'venkatesh.a@institution.edu' },
      { id: 'FAC13', name: 'Dr. Swetha Rao', gender: 'Female', rank: 'Associate Professor', qualification: 'Ph.D. (NUS Singapore)', experience: '9 Yrs', subject: 'Computer Vision & Deep Learning', workload: '16 Hrs/Wk', room: 'Vision Lab', email: 'swetha.r@institution.edu' },
      { id: 'FAC13B', name: 'Prof. Karthik V.', gender: 'Male', rank: 'Assistant Professor', qualification: 'M.Tech (IIT Madras)', experience: '6 Yrs', subject: 'Reinforcement Learning & Robotics', workload: '18 Hrs/Wk', room: 'Vision Studio', email: 'karthik.v@institution.edu' },
    ],
    students: [
      { usn: '2024ADS001', name: 'Rohan Chandran', gender: 'Male', year: '3rd Year (2024-28)', section: 'Section A', cgpa: 9.85, attendance: 97.4, status: 'Dean\'s List', atRisk: false },
      { usn: '2024ADS014', name: 'Tanvi Agarwal', gender: 'Female', year: '3rd Year (2024-28)', section: 'Section A', cgpa: 9.12, attendance: 93.0, status: 'Dean\'s List', atRisk: false },
      { usn: '2025ADS009', name: 'Kiran Varma', gender: 'Male', year: '2nd Year (2025-29)', section: 'Section A', cgpa: 8.64, attendance: 91.5, status: 'Good Standing', atRisk: false },
      { usn: '2023ADS003', name: 'Sanjana Nair', gender: 'Female', year: '4th Year (2023-27)', section: 'Section B', cgpa: 9.35, attendance: 96.0, status: 'Dean\'s List', atRisk: false },
    ],
    labs: [
      { name: 'Cognitive Computing & GPU Supercomputing Lab', capacity: '50 Workstations', equipment: '4x NVIDIA HGX H100 GPU SuperServer', inCharge: 'Dr. A. Venkatesh' },
      { name: 'Computer Vision & Autonomous Robotics Studio', capacity: '40 Workstations', equipment: 'LiDAR Sensors, Stereo Cameras, Jetson Orin', inCharge: 'Dr. Swetha Rao' },
    ]
  },

  IT: {
    code: 'IT',
    name: 'Information Technology',
    degree: 'B.Tech Information Technology | M.Tech IT',
    established: 2000,
    accreditation: 'NBA Tier-1 Accredited',
    icon: Server,
    accentColor: 'indigo',
    iconBg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    bannerGradient: 'from-indigo-600 via-blue-600 to-purple-600',
    description: 'Focusing on enterprise software lifecycle, web architectures, information security governance, and scalable database ecosystems.',
    stats: { students: 280, faculty: 20, passRate: '91.0%', attendance: '90.2%', ratio: '1:14', atRisk: 9 },
    demographics: {
      students: {
        total: 280,
        male: 156,
        female: 124,
        malePct: 55.7,
        femalePct: 44.3,
        ratio: '1.26 : 1',
        byYear: {
          '4th Year': { male: 39, female: 31, total: 70 },
          '3rd Year': { male: 40, female: 30, total: 70 },
          '2nd Year': { male: 38, female: 32, total: 70 },
          '1st Year': { male: 39, female: 31, total: 70 }
        }
      },
      faculty: {
        total: 20,
        male: 10,
        female: 10,
        malePct: 50.0,
        femalePct: 50.0,
        ratio: '1.00 : 1',
        byRank: {
          professors: { male: 2, female: 3, total: 5 },
          associateProfessors: { male: 4, female: 3, total: 7 },
          assistantProfessors: { male: 4, female: 4, total: 8 }
        }
      },
      parityScore: '96 / 100',
      inclusivityTier: 'Top Tier Equitable Enterprise Cohort'
    },
    hod: {
      name: 'Dr. R. Shalini, Ph.D.',
      initials: 'RS',
      almaMater: 'Ph.D., Anna University',
      designation: 'Professor & Head of Department',
      specialization: 'Enterprise Databases, Web Engineering, Information Security',
      office: 'Shannon IT Block, Room 210',
      email: 'hod.it@institution.edu',
      phone: '+91 (044) 2257-4205',
      consultationHours: 'Monday – Thursday: 11:30 AM – 01:00 PM',
      quote: 'Delivering resilient, production-ready enterprise technology practitioners through industry software practices.',
    },
    faculty: [
      { id: 'FAC14', name: 'Dr. R. Shalini', gender: 'Female', rank: 'Professor & HOD', qualification: 'Ph.D. (Anna University)', experience: '16 Yrs', subject: 'Database Management Systems', workload: '15 Hrs/Wk', room: 'IT Lab 1', email: 'shalini.r@institution.edu' },
      { id: 'FAC15', name: 'Prof. Vigneshwaran K.', gender: 'Male', rank: 'Associate Professor', qualification: 'M.Tech (IIT Kharagpur)', experience: '11 Yrs', subject: 'Web Services & Microservices', workload: '17 Hrs/Wk', room: 'Web Studio', email: 'vignesh.k@institution.edu' },
      { id: 'FAC15B', name: 'Dr. Revathi Menon', gender: 'Female', rank: 'Assistant Professor', qualification: 'Ph.D. (NIT Trichy)', experience: '8 Yrs', subject: 'Software Quality & Testing', workload: '18 Hrs/Wk', room: 'IT Lab 2', email: 'revathi.m@institution.edu' },
    ],
    students: [
      { usn: '2024IT005', name: 'Sanjay Reddy', gender: 'Male', year: '3rd Year (2024-28)', section: 'Section A', cgpa: 8.76, attendance: 91.0, status: 'Good Standing', atRisk: false },
      { usn: '2024IT021', name: 'Sneha Mohan', gender: 'Female', year: '3rd Year (2024-28)', section: 'Section B', cgpa: 7.30, attendance: 74.0, status: 'Attendance Warning', atRisk: true },
      { usn: '2023IT011', name: 'Dinesh Kumar', gender: 'Male', year: '4th Year (2023-27)', section: 'Section A', cgpa: 8.15, attendance: 87.5, status: 'Good Standing', atRisk: false },
      { usn: '2025IT004', name: 'Aishwarya Rao', gender: 'Female', year: '2nd Year (2025-29)', section: 'Section B', cgpa: 9.20, attendance: 93.8, status: 'Dean\'s List', atRisk: false },
    ],
    labs: [
      { name: 'Enterprise Cloud & Web Engineering Lab', capacity: '50 Workstations', equipment: 'Kubernetes Cluster, PostgreSQL Enterprise DB', inCharge: 'Dr. R. Shalini' },
    ]
  },

  CN: {
    code: 'CN',
    name: 'Computer Networking',
    degree: 'B.Tech Computer Networking & Cyber Security',
    established: 2022,
    accreditation: 'Industry CISCO & Juniper Certified Center',
    icon: Network,
    accentColor: 'cyan',
    iconBg: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    bannerGradient: 'from-cyan-600 via-teal-600 to-blue-600',
    description: 'Advancing software-defined networking (SDN), packet telemetry, 5G core slicing, and cryptographic security defense.',
    stats: { students: 180, faculty: 14, passRate: '93.5%', attendance: '91.8%', ratio: '1:13', atRisk: 5 },
    demographics: {
      students: {
        total: 180,
        male: 112,
        female: 68,
        malePct: 62.2,
        femalePct: 37.8,
        ratio: '1.65 : 1',
        byYear: {
          '4th Year': { male: 27, female: 17, total: 44 },
          '3rd Year': { male: 29, female: 17, total: 46 },
          '2nd Year': { male: 28, female: 17, total: 45 },
          '1st Year': { male: 28, female: 17, total: 45 }
        }
      },
      faculty: {
        total: 14,
        male: 8,
        female: 6,
        malePct: 57.1,
        femalePct: 42.9,
        ratio: '1.33 : 1',
        byRank: {
          professors: { male: 2, female: 1, total: 3 },
          associateProfessors: { male: 3, female: 2, total: 5 },
          assistantProfessors: { male: 3, female: 3, total: 6 }
        }
      },
      parityScore: '89 / 100',
      inclusivityTier: 'Advancing Network Engineering Diversity'
    },
    hod: {
      name: 'Dr. T. Balasubramanian, Ph.D.',
      initials: 'TB',
      almaMater: 'Ph.D., IIT Madras | CCIE Certified',
      designation: 'Professor & Head of Department',
      specialization: 'Software Defined Networks (SDN), Zero-Trust Cyber Defense',
      office: 'Cerf Networking Pavilion, Room 102',
      email: 'hod.cn@institution.edu',
      phone: '+91 (044) 2257-4206',
      consultationHours: 'Tuesday & Friday: 02:00 PM – 04:00 PM',
      quote: 'Securing the world\'s digital infrastructure with packet-level intelligence and zero-trust autonomous protocols.',
    },
    faculty: [
      { id: 'FAC16', name: 'Dr. T. Balasubramanian', gender: 'Male', rank: 'Professor & HOD', qualification: 'Ph.D. (IIT Madras)', experience: '19 Yrs', subject: 'Software-Defined Networking & OpenFlow', workload: '14 Hrs/Wk', room: 'Cisco Lab', email: 'balasubramanian.t@institution.edu' },
      { id: 'FAC17', name: 'Prof. Arvind Raghavan', gender: 'Male', rank: 'Associate Professor', qualification: 'M.E. (NIT Trichy)', experience: '10 Yrs', subject: 'Network Protocol Design & Security', workload: '18 Hrs/Wk', room: 'Security Lab', email: 'arvind.r@institution.edu' },
      { id: 'FAC17B', name: 'Dr. Shobhana R.', gender: 'Female', rank: 'Assistant Professor', qualification: 'Ph.D. (Anna University)', experience: '8 Yrs', subject: 'Cloud & Network Virtualization', workload: '16 Hrs/Wk', room: 'Net Lab 2', email: 'shobhana.r@institution.edu' },
    ],
    students: [
      { usn: '2024CN002', name: 'Vikram Seth', gender: 'Male', year: '3rd Year (2024-28)', section: 'Section A', cgpa: 9.32, attendance: 94.5, status: 'Dean\'s List', atRisk: false },
      { usn: '2024CN015', name: 'Priyanka Bose', gender: 'Female', year: '3rd Year (2024-28)', section: 'Section A', cgpa: 8.90, attendance: 92.5, status: 'Good Standing', atRisk: false },
      { usn: '2025CN008', name: 'Naveen Balaji', gender: 'Male', year: '2nd Year (2025-29)', section: 'Section B', cgpa: 7.45, attendance: 78.0, status: 'Good Standing', atRisk: false },
    ],
    labs: [
      { name: 'Cisco Certified Network Routing & Switching Lab', capacity: '40 Pods', equipment: 'Cisco Catalyst 9300 Switches, ISR 4451 Routers', inCharge: 'Dr. T. Balasubramanian' },
    ]
  },

  CC: {
    code: 'CC',
    name: 'Cloud Computing',
    degree: 'B.Tech Cloud Computing & DevOps Architecture',
    established: 2022,
    accreditation: 'AWS Academy & Google Cloud Accredited Partner',
    icon: Cloud,
    accentColor: 'sky',
    iconBg: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
    bannerGradient: 'from-sky-600 via-blue-600 to-indigo-600',
    description: 'Mastering hyperscale cloud architectures, container orchestration, GitOps automation pipelines, and multi-cloud resilience.',
    stats: { students: 210, faculty: 16, passRate: '95.0%', attendance: '93.2%', ratio: '1:13', atRisk: 4 },
    demographics: {
      students: {
        total: 210,
        male: 126,
        female: 84,
        malePct: 60.0,
        femalePct: 40.0,
        ratio: '1.50 : 1',
        byYear: {
          '4th Year': { male: 31, female: 21, total: 52 },
          '3rd Year': { male: 32, female: 21, total: 53 },
          '2nd Year': { male: 31, female: 21, total: 52 },
          '1st Year': { male: 32, female: 21, total: 53 }
        }
      },
      faculty: {
        total: 16,
        male: 9,
        female: 7,
        malePct: 56.3,
        femalePct: 43.8,
        ratio: '1.29 : 1',
        byRank: {
          professors: { male: 2, female: 2, total: 4 },
          associateProfessors: { male: 3, female: 2, total: 5 },
          assistantProfessors: { male: 4, female: 3, total: 7 }
        }
      },
      parityScore: '91 / 100',
      inclusivityTier: 'Inclusive Hyperscale Cloud Cohort'
    },
    hod: {
      name: 'Dr. M. Deepakkumar, Ph.D.',
      initials: 'MD',
      almaMater: 'Ph.D., IIT Kharagpur | AWS Certified Solutions Architect Pro',
      designation: 'Professor & Head of Department',
      specialization: 'Hyperscale Cloud Infrastructure, Serverless Architectures & SRE',
      office: 'Cloud Innovation Center, Room 305',
      email: 'hod.cc@institution.edu',
      phone: '+91 (044) 2257-4207',
      consultationHours: 'Monday & Wednesday: 03:00 PM – 05:00 PM',
      quote: 'Building resilient, self-healing cloud ecosystems engineered for high availability and zero operational downtime.',
    },
    faculty: [
      { id: 'FAC18', name: 'Dr. M. Deepakkumar', gender: 'Male', rank: 'Professor & HOD', qualification: 'Ph.D. (IIT Kharagpur)', experience: '15 Yrs', subject: 'Cloud Native & Kubernetes Engineering', workload: '14 Hrs/Wk', room: 'Cloud Hub', email: 'deepak.m@institution.edu' },
      { id: 'FAC19', name: 'Prof. Harini N.', gender: 'Female', rank: 'Associate Professor', qualification: 'M.Tech (BITS Pilani)', experience: '8 Yrs', subject: 'DevOps & CI/CD Pipeline Automation', workload: '18 Hrs/Wk', room: 'DevOps Lab', email: 'harini.n@institution.edu' },
      { id: 'FAC19B', name: 'Prof. Sanjay Joshi', gender: 'Male', rank: 'Assistant Professor', qualification: 'M.E. (Anna University)', experience: '6 Yrs', subject: 'Multi-Cloud Infrastructure & SRE', workload: '18 Hrs/Wk', room: 'Cloud Hub 2', email: 'sanjay.j@institution.edu' },
    ],
    students: [
      { usn: '2024CC004', name: 'Akash Nair', gender: 'Male', year: '3rd Year (2024-28)', section: 'Section A', cgpa: 9.45, attendance: 95.0, status: 'Dean\'s List', atRisk: false },
      { usn: '2024CC018', name: 'Meera Nambeesan', gender: 'Female', year: '3rd Year (2024-28)', section: 'Section A', cgpa: 9.18, attendance: 94.2, status: 'Dean\'s List', atRisk: false },
      { usn: '2025CC010', name: 'Karthik Venkat', gender: 'Male', year: '2nd Year (2025-29)', section: 'Section B', cgpa: 8.05, attendance: 86.4, status: 'Good Standing', atRisk: false },
    ],
    labs: [
      { name: 'Hyperscale Cloud & DevOps Sandbox', capacity: '45 Workstations', equipment: 'Dedicated Private OpenStack & K8s Bare-Metal Cluster', inCharge: 'Dr. M. Deepakkumar' },
    ]
  },

  MECH: {
    code: 'MECH',
    name: 'Mechanical Engineering',
    degree: 'B.E. Mechanical Engineering | M.E. CAD/CAM',
    established: 1998,
    accreditation: 'NBA Tier-1 Accredited',
    icon: Wrench,
    accentColor: 'amber',
    iconBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    bannerGradient: 'from-amber-600 via-orange-600 to-red-600',
    description: 'Pioneering computational fluid dynamics (CFD), additive 3D manufacturing, smart robotics, and thermodynamics.',
    stats: { students: 260, faculty: 18, passRate: '84.6%', attendance: '86.5%', ratio: '1:14', atRisk: 19 },
    demographics: {
      students: {
        total: 260,
        male: 224,
        female: 36,
        malePct: 86.2,
        femalePct: 13.8,
        ratio: '6.22 : 1',
        byYear: {
          '4th Year': { male: 56, female: 9, total: 65 },
          '3rd Year': { male: 56, female: 9, total: 65 },
          '2nd Year': { male: 56, female: 9, total: 65 },
          '1st Year': { male: 56, female: 9, total: 65 }
        }
      },
      faculty: {
        total: 18,
        male: 14,
        female: 4,
        malePct: 77.8,
        femalePct: 22.2,
        ratio: '3.50 : 1',
        byRank: {
          professors: { male: 4, female: 1, total: 5 },
          associateProfessors: { male: 5, female: 1, total: 6 },
          assistantProfessors: { male: 5, female: 2, total: 7 }
        }
      },
      parityScore: '72 / 100',
      inclusivityTier: 'Targeted Women-in-Engineering (WiE) Special Outreach Active'
    },
    hod: {
      name: 'Dr. P. Natarajan, Ph.D.',
      initials: 'PN',
      almaMater: 'Ph.D., IIT Madras | Fellow of ASME',
      designation: 'Professor & Head of Department',
      specialization: 'Advanced Thermodynamics, Computational Fluid Dynamics (CFD)',
      office: 'James Watt Engineering Hall, Room 101',
      email: 'hod.mech@institution.edu',
      phone: '+91 (044) 2257-4208',
      consultationHours: 'Monday & Thursday: 10:00 AM – 12:00 PM',
      quote: 'Transforming theoretical physics and thermodynamics into high-performance industrial machinery and clean propulsion.',
    },
    faculty: [
      { id: 'FAC20', name: 'Dr. P. Natarajan', gender: 'Male', rank: 'Professor & HOD', qualification: 'Ph.D. (IIT Madras)', experience: '22 Yrs', subject: 'Advanced Fluid Mechanics', workload: '14 Hrs/Wk', room: 'Fluids Lab', email: 'natarajan.p@institution.edu' },
      { id: 'FAC21', name: 'Dr. Rajeshwari B.', gender: 'Female', rank: 'Associate Professor', qualification: 'Ph.D. (NIT Warangal)', experience: '13 Yrs', subject: 'CAD/CAM & Finite Element Analysis', workload: '16 Hrs/Wk', room: 'CAD Studio', email: 'rajeshwari.b@institution.edu' },
      { id: 'FAC21B', name: 'Prof. Vignesh Sundar', gender: 'Male', rank: 'Assistant Professor', qualification: 'M.Tech (IIT Roorkee)', experience: '8 Yrs', subject: 'Additive 3D Manufacturing', workload: '18 Hrs/Wk', room: 'Workshop 1', email: 'vignesh.s@institution.edu' },
    ],
    students: [
      {
        usn: '2024MEC007',
        rollNo: '24ME007',
        name: 'Kiran Prabhu',
        gender: 'Male',
        dob: '14-Feb-2005',
        community: 'OC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: 'Don Bosco Matriculation Higher Secondary School, Egmore, Chennai',
          tenthBoard: 'State Board (SSLC)',
          tenthPercentage: '89.2%',
          tenthPassingYear: 2021
        },
        year: '3rd Year (2024-28)',
        section: 'Section A',
        cgpa: 8.40,
        attendance: 88.0,
        status: 'Good Standing',
        atRisk: false
      },
      {
        usn: '2024MEC025',
        rollNo: '24ME054LE',
        name: 'Surya Narayanan',
        gender: 'Male',
        dob: '22-Nov-2004',
        community: 'MBC',
        admissionType: 'Lateral Entry',
        priorEducation: {
          tenthSchool: 'Govt Higher Secondary School, Tiruchirappalli',
          tenthBoard: 'State Board (SSLC)',
          tenthPercentage: '82.4%',
          tenthPassingYear: 2020,
          twelfthSchool: 'Bishop Heber Higher Secondary School, Trichy',
          twelfthBoard: 'State Board (HSC Academic - PCM/Vocational)',
          twelfthPercentage: '85.0%',
          twelfthPassingYear: 2022,
          lateralEligibilityGroup: 'Physics, Chemistry, Maths & Mechanical Fitting',
          exemptionStatus: '1st Year (Sem 1 & 2) Statutorily Waived under DOTE Regulations § 3.2'
        },
        year: '3rd Year (2024-28)',
        section: 'Section B',
        cgpa: 6.75,
        attendance: 70.5,
        status: 'Condonation Watch',
        atRisk: true
      },
      {
        usn: '2024MEC014',
        rollNo: '24ME014',
        name: 'Deepthi Sundar',
        gender: 'Female',
        dob: '30-Aug-2005',
        community: 'BC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: 'Sir Sivaswami Kalalaya Senior Secondary School, Mylapore',
          tenthBoard: 'CBSE',
          tenthPercentage: '91.5%',
          tenthPassingYear: 2021
        },
        year: '3rd Year (2024-28)',
        section: 'Section A',
        cgpa: 8.85,
        attendance: 91.0,
        status: 'Good Standing',
        atRisk: false
      },
      {
        usn: '2025MEC019',
        rollNo: '25ME019',
        name: 'Arjun Menon',
        gender: 'Male',
        dob: '16-May-2006',
        community: 'OC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: 'SBOA School and Junior College, Anna Nagar, Chennai',
          tenthBoard: 'CBSE',
          tenthPercentage: '85.0%',
          tenthPassingYear: 2022
        },
        year: '2nd Year (2025-29)',
        section: 'Section B',
        cgpa: 7.80,
        attendance: 84.5,
        status: 'Good Standing',
        atRisk: false
      },
    ],
    labs: [
      { name: 'Thermal Engineering & Fluid Mechanics Lab', capacity: '40 Stations', equipment: 'Wind Tunnel, Multi-Cylinder Engine Test Bed', inCharge: 'Dr. P. Natarajan' },
    ]
  },

  CIVIL: {
    code: 'CIVIL',
    name: 'Civil Engineering',
    degree: 'B.E. Civil Engineering | M.E. Structural Engineering',
    established: 1998,
    accreditation: 'NBA Accredited',
    icon: Building2,
    accentColor: 'rose',
    iconBg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    bannerGradient: 'from-rose-600 via-pink-600 to-red-600',
    description: 'Leading innovations in earthquake-resistant structural analysis, geotechnical soil mechanics, and smart urban infrastructure planning.',
    stats: { students: 222, faculty: 14, passRate: '82.0%', attendance: '85.0%', ratio: '1:16', atRisk: 15 },
    demographics: {
      students: {
        total: 222,
        male: 164,
        female: 58,
        malePct: 73.9,
        femalePct: 26.1,
        ratio: '2.83 : 1',
        byYear: {
          '4th Year': { male: 41, female: 14, total: 55 },
          '3rd Year': { male: 41, female: 15, total: 56 },
          '2nd Year': { male: 41, female: 14, total: 55 },
          '1st Year': { male: 41, female: 15, total: 56 }
        }
      },
      faculty: {
        total: 14,
        male: 9,
        female: 5,
        malePct: 64.3,
        femalePct: 35.7,
        ratio: '1.80 : 1',
        byRank: {
          professors: { male: 3, female: 1, total: 4 },
          associateProfessors: { male: 3, female: 2, total: 5 },
          assistantProfessors: { male: 3, female: 2, total: 5 }
        }
      },
      parityScore: '80 / 100',
      inclusivityTier: 'Growing Diversity in Structural Infrastructure'
    },
    hod: {
      name: 'Dr. M. Ganesan, Ph.D.',
      initials: 'MG',
      almaMater: 'Ph.D., Anna University | Structural Consultant',
      designation: 'Professor & Head of Department',
      specialization: 'Earthquake Engineering, Prestressed Concrete & Smart Materials',
      office: 'Visvesvaraya Civil Center, Room 105',
      email: 'hod.civil@institution.edu',
      phone: '+91 (044) 2257-4209',
      consultationHours: 'Tuesday & Friday: 11:00 AM – 01:00 PM',
      quote: 'Constructing resilient civil landmarks that withstand environmental extremes through smart material engineering.',
    },
    faculty: [
      { id: 'FAC22', name: 'Dr. M. Ganesan', gender: 'Male', rank: 'Professor & HOD', qualification: 'Ph.D. (Anna University)', experience: '24 Yrs', subject: 'Advanced Structural Analysis', workload: '14 Hrs/Wk', room: 'Structures Lab', email: 'ganesan.m@institution.edu' },
      { id: 'FAC23', name: 'Prof. Anitha Selvan', gender: 'Female', rank: 'Associate Professor', qualification: 'M.E. (IIT Roorkee)', experience: '12 Yrs', subject: 'Soil Mechanics & Foundation Engineering', workload: '18 Hrs/Wk', room: 'Geotech Lab', email: 'anitha.s@institution.edu' },
      { id: 'FAC23B', name: 'Dr. Ramesh Chandran', gender: 'Male', rank: 'Assistant Professor', qualification: 'Ph.D. (NIT Trichy)', experience: '9 Yrs', subject: 'Hydrology & Water Resource Management', workload: '16 Hrs/Wk', room: 'Fluids Studio', email: 'ramesh.c@institution.edu' },
    ],
    students: [
      {
        usn: '2024CIV003',
        rollNo: '24CE003',
        name: 'Pooja Hegde',
        gender: 'Female',
        dob: '19-Sep-2005',
        community: 'BC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: "St. Ursula's Anglo Indian Higher Secondary School, Chennai",
          tenthBoard: 'State Board (SSLC)',
          tenthPercentage: '92.0%',
          tenthPassingYear: 2021
        },
        year: '3rd Year (2024-28)',
        section: 'Section A',
        cgpa: 8.80,
        attendance: 89.2,
        status: 'Good Standing',
        atRisk: false
      },
      {
        usn: '2024CIV018',
        rollNo: '24CE056LE',
        name: 'Vimal Raj',
        gender: 'Male',
        dob: '04-Oct-2004',
        community: 'SC',
        admissionType: 'Lateral Entry',
        priorEducation: {
          tenthSchool: 'Govt Model Higher Secondary School, Madurai',
          tenthBoard: 'State Board (SSLC)',
          tenthPercentage: '81.5%',
          tenthPassingYear: 2020,
          twelfthSchool: 'Sethupathi Higher Secondary School, Madurai',
          twelfthBoard: 'State Board (HSC Academic - PCM/Civil Vocational)',
          twelfthPercentage: '84.2%',
          twelfthPassingYear: 2022,
          lateralEligibilityGroup: 'Physics, Chemistry, Maths & Civil Draftsman',
          exemptionStatus: '1st Year (Sem 1 & 2) Statutorily Waived under DOTE Regulations § 3.2'
        },
        year: '3rd Year (2024-28)',
        section: 'Section B',
        cgpa: 6.60,
        attendance: 69.0,
        status: 'Attendance Warning',
        atRisk: true
      },
      {
        usn: '2025CIV007',
        rollNo: '25CE007',
        name: 'Harini Suresh',
        gender: 'Female',
        dob: '07-Mar-2006',
        community: 'OC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: 'Maharishi Vidya Mandir Senior Secondary School, Chetpet, Chennai',
          tenthBoard: 'CBSE',
          tenthPercentage: '94.5%',
          tenthPassingYear: 2022
        },
        year: '2nd Year (2025-29)',
        section: 'Section A',
        cgpa: 9.05,
        attendance: 93.0,
        status: "Dean's List",
        atRisk: false
      },
      {
        usn: '2023CIV022',
        rollNo: '23CE022',
        name: 'Ganesh Moorthy',
        gender: 'Male',
        dob: '12-Jun-2004',
        community: 'MBC',
        admissionType: 'Regular',
        priorEducation: {
          tenthSchool: 'P.S. High School, Mylapore, Chennai',
          tenthBoard: 'State Board (SSLC)',
          tenthPercentage: '83.0%',
          tenthPassingYear: 2020
        },
        year: '4th Year (2023-27)',
        section: 'Section B',
        cgpa: 7.50,
        attendance: 81.2,
        status: 'Good Standing',
        atRisk: false
      },
    ],
    labs: [
      { name: 'Strength of Materials & Concrete Testing Lab', capacity: '40 Stations', equipment: '1000kN Universal Testing Machine (UTM), Compression Tester', inCharge: 'Dr. M. Ganesan' },
    ]
  }
};

// =============================================================================
// COMPREHENSIVE ADVANCED METRICS FOR ALL 9 DEPARTMENTS
// (Placements, Sponsored R&D, Intellectual Property, and Academic Rigor)
// =============================================================================
const DEPARTMENT_ADVANCED_METRICS = {
  CSE: {
    placement: {
      rate: '97.4%',
      medianCtc: '₹9.4 LPA',
      highestCtc: '₹44.0 LPA',
      offersCount: 512,
      ppoCount: 48,
      topRecruiters: ['Google', 'Microsoft', 'Amazon AWS', 'Cisco', 'Adobe'],
      domainFocus: 'Distributed Systems & Cloud Scale Architecture'
    },
    research: {
      papers: 58,
      fundedGrants: '₹2.40 Cr',
      patents: 8,
      citations: 1240,
      grantAgency: 'DST, AICTE & Industry Consortia',
      activeResearchLabs: 4,
      thrustAreas: ['Raft/Paxos Consensus', 'Microservices Mesh', 'Deep Learning Runtime']
    },
    accreditations: {
      nba: 'NBA Tier-1 Accredited (Valid till 2030)',
      naac: 'NAAC A++ Grade (CGPA 3.82)',
      nirf: 'NIRF Ranked #18 STEM Band',
      autonomousRegulation: 'UGC Autonomous CBCS 2024-2028',
      statutoryCode: 'DOTE-AICTE-1124-CSE'
    },
    academicExcellence: {
      deansListCount: 38,
      ciaAssessmentRate: '98.6%',
      remedialClinics: 2,
      statutorySafePct: '92.4%',
      condonationQueue: 8
    }
  },
  ECE: {
    placement: {
      rate: '94.8%',
      medianCtc: '₹8.6 LPA',
      highestCtc: '₹36.0 LPA',
      offersCount: 420,
      ppoCount: 34,
      topRecruiters: ['Qualcomm', 'Texas Instruments', 'Intel', 'Broadcom', 'Synopsys'],
      domainFocus: 'Sub-7nm VLSI Silicon & 5G/6G RF Communications'
    },
    research: {
      papers: 44,
      fundedGrants: '₹1.95 Cr',
      patents: 6,
      citations: 890,
      grantAgency: 'DRDO & MeitY Chip-to-Startup Program',
      activeResearchLabs: 3,
      thrustAreas: ['RISC-V Silicon Cores', 'mmWave Radar', 'Low-Power CMOS']
    },
    accreditations: {
      nba: 'NBA Tier-1 Accredited (Valid till 2029)',
      naac: 'NAAC A++ Grade (CGPA 3.82)',
      nirf: 'NIRF Ranked #22 STEM Band',
      autonomousRegulation: 'UGC Autonomous CBCS 2024-2028',
      statutoryCode: 'DOTE-AICTE-1124-ECE'
    },
    academicExcellence: {
      deansListCount: 29,
      ciaAssessmentRate: '97.8%',
      remedialClinics: 2,
      statutorySafePct: '91.2%',
      condonationQueue: 11
    }
  },
  EEE: {
    placement: {
      rate: '92.1%',
      medianCtc: '₹7.8 LPA',
      highestCtc: '₹28.0 LPA',
      offersCount: 380,
      ppoCount: 26,
      topRecruiters: ['Schneider Electric', 'L&T Power', 'ABB', 'Tesla Energy', 'Siemens'],
      domainFocus: 'EV Battery Management Systems & Smart Micro-Grids'
    },
    research: {
      papers: 36,
      fundedGrants: '₹1.65 Cr',
      patents: 5,
      citations: 740,
      grantAgency: 'MNRE & Power Grid Corporation of India',
      activeResearchLabs: 3,
      thrustAreas: ['Solid-State Battery BMS', 'Wide Bandgap GaN Inverters', 'Smart Grids']
    },
    accreditations: {
      nba: 'NBA Tier-1 Accredited (Valid till 2029)',
      naac: 'NAAC A++ Grade (CGPA 3.82)',
      nirf: 'NIRF Ranked #28 STEM Band',
      autonomousRegulation: 'UGC Autonomous CBCS 2024-2028',
      statutoryCode: 'DOTE-AICTE-1124-EEE'
    },
    academicExcellence: {
      deansListCount: 24,
      ciaAssessmentRate: '96.4%',
      remedialClinics: 3,
      statutorySafePct: '89.6%',
      condonationQueue: 14
    }
  },
  'AI&DS': {
    placement: {
      rate: '98.2%',
      medianCtc: '₹11.2 LPA',
      highestCtc: '₹48.0 LPA',
      offersCount: 310,
      ppoCount: 42,
      topRecruiters: ['NVIDIA', 'OpenAI Research', 'Google DeepMind', 'Meta AI', 'Databricks'],
      domainFocus: 'Foundation Models, Generative Agents & GPU Cluster Acceleration'
    },
    research: {
      papers: 64,
      fundedGrants: '₹3.10 Cr',
      patents: 11,
      citations: 1620,
      grantAgency: 'DST SERB & NVIDIA Academic GPU Grant',
      activeResearchLabs: 4,
      thrustAreas: ['Multimodal RAG Architectures', 'Diffusion Guidance', 'Autonomous Agent Swarms']
    },
    accreditations: {
      nba: 'NBA Provisional Tier-1 (Eligible Cohort 2026)',
      naac: 'NAAC A++ Grade (CGPA 3.82)',
      nirf: 'NIRF Top 15 Frontier AI Band',
      autonomousRegulation: 'UGC Autonomous CBCS 2024-2028',
      statutoryCode: 'DOTE-AICTE-1124-AIDS'
    },
    academicExcellence: {
      deansListCount: 46,
      ciaAssessmentRate: '99.1%',
      remedialClinics: 1,
      statutorySafePct: '94.2%',
      condonationQueue: 5
    }
  },
  IT: {
    placement: {
      rate: '95.6%',
      medianCtc: '₹8.8 LPA',
      highestCtc: '₹38.0 LPA',
      offersCount: 450,
      ppoCount: 38,
      topRecruiters: ['Salesforce', 'Atlassian', 'ServiceNow', 'Oracle Cloud', 'PayPal'],
      domainFocus: 'Enterprise Cloud SaaS, Observability & Web Platform Engineering'
    },
    research: {
      papers: 39,
      fundedGrants: '₹1.45 Cr',
      patents: 4,
      citations: 680,
      grantAgency: 'AICTE RPS & Enterprise Software Sponsors',
      activeResearchLabs: 3,
      thrustAreas: ['Zero-Trust Identity', 'GraphQL Federation', 'Resilient Micro-frontends']
    },
    accreditations: {
      nba: 'NBA Tier-1 Accredited (Valid till 2029)',
      naac: 'NAAC A++ Grade (CGPA 3.82)',
      nirf: 'NIRF Ranked #24 STEM Band',
      autonomousRegulation: 'UGC Autonomous CBCS 2024-2028',
      statutoryCode: 'DOTE-AICTE-1124-IT'
    },
    academicExcellence: {
      deansListCount: 31,
      ciaAssessmentRate: '97.2%',
      remedialClinics: 2,
      statutorySafePct: '91.8%',
      condonationQueue: 9
    }
  },
  CN: {
    placement: {
      rate: '93.4%',
      medianCtc: '₹8.4 LPA',
      highestCtc: '₹32.0 LPA',
      offersCount: 290,
      ppoCount: 22,
      topRecruiters: ['Arista Networks', 'Cisco Systems', 'Juniper', 'Akamai', 'Palo Alto Networks'],
      domainFocus: 'Software-Defined Networking (SDN), BGP Peering & Terabit Switching'
    },
    research: {
      papers: 34,
      fundedGrants: '₹1.35 Cr',
      patents: 5,
      citations: 590,
      grantAgency: 'DoT & Telecom R&D Consortia',
      activeResearchLabs: 2,
      thrustAreas: ['OpenFlow SDN Controllers', 'BGP Route Reflection', 'Packet Inspection ASIC']
    },
    accreditations: {
      nba: 'NBA Tier-1 Accredited (Valid till 2028)',
      naac: 'NAAC A++ Grade (CGPA 3.82)',
      nirf: 'NIRF Ranked #31 STEM Band',
      autonomousRegulation: 'UGC Autonomous CBCS 2024-2028',
      statutoryCode: 'DOTE-AICTE-1124-CN'
    },
    academicExcellence: {
      deansListCount: 21,
      ciaAssessmentRate: '96.8%',
      remedialClinics: 2,
      statutorySafePct: '90.5%',
      condonationQueue: 10
    }
  },
  CC: {
    placement: {
      rate: '96.0%',
      medianCtc: '₹9.2 LPA',
      highestCtc: '₹40.0 LPA',
      offersCount: 340,
      ppoCount: 31,
      topRecruiters: ['AWS Cloud', 'Google Cloud Platform', 'Microsoft Azure', 'Snowflake', 'VMware'],
      domainFocus: 'Multi-Tenant Kubernetes, Edge Computing & Serverless Orchestration'
    },
    research: {
      papers: 41,
      fundedGrants: '₹1.80 Cr',
      patents: 6,
      citations: 820,
      grantAgency: 'Cloud Native Computing Foundation & Industry Grants',
      activeResearchLabs: 3,
      thrustAreas: ['Kube-native Scheduling', 'Wasm Cloud Edge Runtimes', 'Multi-cloud Storage Mesh']
    },
    accreditations: {
      nba: 'NBA Tier-1 Accredited (Valid till 2029)',
      naac: 'NAAC A++ Grade (CGPA 3.82)',
      nirf: 'NIRF Ranked #20 STEM Band',
      autonomousRegulation: 'UGC Autonomous CBCS 2024-2028',
      statutoryCode: 'DOTE-AICTE-1124-CC'
    },
    academicExcellence: {
      deansListCount: 35,
      ciaAssessmentRate: '98.0%',
      remedialClinics: 1,
      statutorySafePct: '93.1%',
      condonationQueue: 7
    }
  },
  MECH: {
    placement: {
      rate: '91.5%',
      medianCtc: '₹7.2 LPA',
      highestCtc: '₹24.0 LPA',
      offersCount: 410,
      ppoCount: 28,
      topRecruiters: ['Tata Motors', 'Mahindra R&D', 'Boeing India', 'L&T Heavy Engg', 'Bosch'],
      domainFocus: 'Computational Fluid Dynamics, EV Powertrains & Industrial Robotics'
    },
    research: {
      papers: 38,
      fundedGrants: '₹2.05 Cr',
      patents: 7,
      citations: 780,
      grantAgency: 'DST, ISRO RESPOND & Automotive R&D Board',
      activeResearchLabs: 4,
      thrustAreas: ['EV Thermal Runaway Mitigations', 'Additive Titanium 3D Sintering', 'CFD Turbomachinery']
    },
    accreditations: {
      nba: 'NBA Tier-1 Accredited (Valid till 2029)',
      naac: 'NAAC A++ Grade (CGPA 3.82)',
      nirf: 'NIRF Ranked #26 STEM Band',
      autonomousRegulation: 'UGC Autonomous CBCS 2024-2028',
      statutoryCode: 'DOTE-AICTE-1124-MECH'
    },
    academicExcellence: {
      deansListCount: 26,
      ciaAssessmentRate: '95.9%',
      remedialClinics: 3,
      statutorySafePct: '88.9%',
      condonationQueue: 16
    }
  },
  CIVIL: {
    placement: {
      rate: '89.8%',
      medianCtc: '₹6.8 LPA',
      highestCtc: '₹20.0 LPA',
      offersCount: 360,
      ppoCount: 19,
      topRecruiters: ['L&T Construction', 'Shapoorji Pallonji', 'Afcons', 'Tata Projects', 'Doka'],
      domainFocus: 'Seismic-Resistant Structural Systems, BIM Twins & Geopolymer Concrete'
    },
    research: {
      papers: 29,
      fundedGrants: '₹1.50 Cr',
      patents: 4,
      citations: 520,
      grantAgency: 'Ministry of Road Transport & Highways and SERB',
      activeResearchLabs: 3,
      thrustAreas: ['Base-Isolated High-Rise Damping', 'Fly-Ash Geopolymer Curing', 'Drone Photogrammetry BIM']
    },
    accreditations: {
      nba: 'NBA Tier-1 Accredited (Valid till 2028)',
      naac: 'NAAC A++ Grade (CGPA 3.82)',
      nirf: 'NIRF Ranked #34 STEM Band',
      autonomousRegulation: 'UGC Autonomous CBCS 2024-2028',
      statutoryCode: 'DOTE-AICTE-1124-CIVIL'
    },
    academicExcellence: {
      deansListCount: 20,
      ciaAssessmentRate: '95.2%',
      remedialClinics: 3,
      statutorySafePct: '88.1%',
      condonationQueue: 18
    }
  }
};

export function DepartmentDetailPage() {
  const { code } = useParams();
  const navigate = useNavigate();

  // Normalize code and fallback to CSE, support AIDS alias
  const rawCode = decodeURIComponent(code || 'CSE').trim();
  const normalizedKey = rawCode.replace(/[-_]/g, '').toUpperCase() === 'AIDS' ? 'AI&DS' : rawCode.toUpperCase();
  const currentCode = DEPARTMENTS_DATA[normalizedKey] ? normalizedKey : 'CSE';
  const dept = DEPARTMENTS_DATA[currentCode] || DEPARTMENTS_DATA.CSE;
  const advancedMetrics = DEPARTMENT_ADVANCED_METRICS[currentCode] || DEPARTMENT_ADVANCED_METRICS.CSE;
  const DeptIcon = dept.icon || Code2;

  // Notification Toast State
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 3800);
  };

  // Active Tab state
  const [activeTab, setActiveTab] = useState('students');

  // Selected Student Profile Modal state
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Student filtering states
  const [studentSearch, setStudentSearch] = useState('');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [selectedSection, setSelectedSection] = useState('ALL');
  const [selectedGender, setSelectedGender] = useState('ALL');
  const [selectedAdmissionType, setSelectedAdmissionType] = useState('ALL');
  const [atRiskOnly, setAtRiskOnly] = useState(false);
  const [studentViewMode, setStudentViewMode] = useState('table');

  // Faculty filtering states
  const [facultySearch, setFacultySearch] = useState('');
  const [selectedFacultyGender, setSelectedFacultyGender] = useState('ALL');

  // Copied coordinate feedback map
  const [copiedKey, setCopiedKey] = useState(null);

  const handleCopy = (text, label, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast(`${label} copied to clipboard!`, 'success');
    setTimeout(() => {
      setCopiedKey(null);
    }, 2000);
  };

  // Check if any student filter is active
  const isAnyStudentFilterActive =
    !!studentSearch ||
    selectedYear !== 'ALL' ||
    selectedSection !== 'ALL' ||
    selectedGender !== 'ALL' ||
    selectedAdmissionType !== 'ALL' ||
    atRiskOnly;

  const resetStudentFilters = () => {
    setStudentSearch('');
    setSelectedYear('ALL');
    setSelectedSection('ALL');
    setSelectedGender('ALL');
    setSelectedAdmissionType('ALL');
    setAtRiskOnly(false);
  };

  // Filtered Students list
  const filteredStudents = useMemo(() => {
    return dept.students.filter((st) => {
      const q = studentSearch.toLowerCase().trim();
      const matchSearch =
        !q ||
        st.name.toLowerCase().includes(q) ||
        st.usn.toLowerCase().includes(q) ||
        (st.rollNo && st.rollNo.toLowerCase().includes(q)) ||
        (st.community && st.community.toLowerCase().includes(q));
      const matchYear = selectedYear === 'ALL' || st.year.includes(selectedYear);
      const matchSection = selectedSection === 'ALL' || st.section === selectedSection;
      const matchGender = selectedGender === 'ALL' || st.gender === selectedGender;
      const matchAdmission =
        selectedAdmissionType === 'ALL' ||
        st.admissionType === selectedAdmissionType ||
        (selectedAdmissionType === 'Lateral Entry' && (st.admissionType === 'Lateral Entry' || st.rollNo?.endsWith('LE')));
      const matchAtRisk = !atRiskOnly || st.atRisk || st.attendance < 75 || st.cgpa < 6.5;

      return matchSearch && matchYear && matchSection && matchGender && matchAdmission && matchAtRisk;
    });
  }, [dept.students, studentSearch, selectedYear, selectedSection, selectedGender, selectedAdmissionType, atRiskOnly]);

  // Live Cohort KPIs recalculated dynamically
  const cohortKPIs = useMemo(() => {
    const count = filteredStudents.length;
    if (count === 0) {
      return { count: 0, avgCgpa: '—', avgAttendance: '—', lateralCount: 0, atRiskCount: 0, deansListCount: 0 };
    }
    const totalCgpa = filteredStudents.reduce((acc, s) => acc + (s.cgpa || 0), 0);
    const totalAtt = filteredStudents.reduce((acc, s) => acc + (s.attendance || 0), 0);
    const lateral = filteredStudents.filter((s) => s.admissionType === 'Lateral Entry' || s.rollNo?.endsWith('LE')).length;
    const atRisk = filteredStudents.filter((s) => s.atRisk || s.attendance < 75 || s.cgpa < 6.5).length;
    const deans = filteredStudents.filter((s) => s.status === "Dean's List" || s.cgpa >= 8.5).length;

    return {
      count,
      avgCgpa: (totalCgpa / count).toFixed(2),
      avgAttendance: (totalAtt / count).toFixed(1) + '%',
      lateralCount: lateral,
      atRiskCount: atRisk,
      deansListCount: deans,
    };
  }, [filteredStudents]);

  // Filtered Faculty list
  const filteredFaculty = useMemo(() => {
    return dept.faculty.filter((f) => {
      const matchSearch =
        f.name.toLowerCase().includes(facultySearch.toLowerCase()) ||
        f.subject.toLowerCase().includes(facultySearch.toLowerCase()) ||
        f.rank.toLowerCase().includes(facultySearch.toLowerCase());
      const matchGender = selectedFacultyGender === 'ALL' || f.gender === selectedFacultyGender;
      return matchSearch && matchGender;
    });
  }, [dept.faculty, facultySearch, selectedFacultyGender]);

  // Launch Sara AI Academic Audit with Department Context
  const handleLaunchSaraAudit = () => {
    const auditPrompt = `Hello Sara, please generate an executive academic and operational audit for the Department of ${dept.name} (${dept.code}). Analyze student enrollment (${dept.stats.students} scholars across 4 cohort years), gender demographic balance (${dept.demographics.students.male} male, ${dept.demographics.students.female} female scholars; Parity Score: ${dept.demographics.parityScore}), faculty cadre (${dept.stats.faculty} professors, Teacher-Student ratio ${dept.stats.ratio}), term pass rate (${dept.stats.passRate}), statutory attendance compliance (${dept.stats.attendance}%), career placements (${advancedMetrics.placement.medianCtc} median CTC, ${advancedMetrics.placement.rate} placement rate, top recruiters: ${advancedMetrics.placement.topRecruiters.join(', ')}), and sponsored research output (${advancedMetrics.research.fundedGrants} grants, ${advancedMetrics.research.papers} papers). Detail strategic recommendations for faculty workload balancing, at-risk scholar retention, and DOTE lateral entry transition support under UGC / Autonomous regulations.`;

    showToast(`Initiating Sara AI Academic Audit for ${dept.code}...`, 'info');
    setTimeout(() => {
      navigate('/ai-assistant', {
        state: {
          studentPrompt: auditPrompt,
        }
      });
    }, 450);
  };

  // Export Executive Census Dossier
  const handleExportCensus = () => {
    const text = `================================================================================
INSTITUTIONAL EXECUTIVE CENSUS DOSSIER
DEPARTMENT OF ${dept.name.toUpperCase()} (${dept.code})
Accreditation: ${dept.accreditation} | Autonomous CBCS | Est. ${dept.established}
================================================================================

1. DEMOGRAPHIC HEADCOUNT:
   - Total Students: ${dept.demographics.students.total} (Male: ${dept.demographics.students.male} [${dept.demographics.students.malePct}%], Female: ${dept.demographics.students.female} [${dept.demographics.students.femalePct}%])
   - Total Teaching Faculty: ${dept.demographics.faculty.total} (Male: ${dept.demographics.faculty.male} [${dept.demographics.faculty.malePct}%], Female: ${dept.demographics.faculty.female} [${dept.demographics.faculty.femalePct}%])
   - Teacher-Student Ratio: ${dept.stats.ratio} (UGC Guideline Compliant)
   - Gender Diversity Parity Score: ${dept.demographics.parityScore}

2. ACADEMIC & PLACEMENT VITAL SIGNS:
   - Term Pass Rate: ${dept.stats.passRate}
   - Statutory Attendance Average: ${dept.stats.attendance}%
   - Placement Rate: ${advancedMetrics.placement.rate}
   - Median CTC: ${advancedMetrics.placement.medianCtc} | Peak CTC: ${advancedMetrics.placement.highestCtc}
   - Total Institutional Offers: ${advancedMetrics.placement.offersCount}
   - Key Corporate Recruiters: ${advancedMetrics.placement.topRecruiters.join(', ')}

3. SPONSORED R&D & INTELLECTUAL PROPERTY:
   - Scopus / IEEE Publications: ${advancedMetrics.research.papers}
   - Sponsored Grants: ${advancedMetrics.research.fundedGrants} (${advancedMetrics.research.grantAgency})
   - Published & Granted Patents: ${advancedMetrics.research.patents}
   - Scopus Citations: ${advancedMetrics.research.citations}+

4. EXECUTIVE LEADERSHIP:
   - Head of Department: ${dept.hod.name}
   - Designation: ${dept.hod.designation}
   - Alma Mater: ${dept.hod.almaMater}
   - Office: ${dept.hod.office}
   - Email: ${dept.hod.email} | Phone: ${dept.hod.phone}
   - Specialization: ${dept.hod.specialization}

Generated via Sara AI Academic Intelligence Suite — Autonomous ERP Architecture
================================================================================`;

    navigator.clipboard.writeText(text);
    showToast(`Executive Census Dossier for ${dept.code} copied to clipboard!`, 'success');
  };

  const tabsConfig = [
    { id: 'students', label: 'Students & Cohort Roster', icon: GraduationCap, badge: dept.students.length },
    { id: 'faculty', label: 'Faculty Directory & Workload', icon: Users, badge: dept.faculty.length },
    { id: 'curriculum', label: 'Laboratories & Facilities', icon: BookOpen, badge: dept.labs.length },
  ];

  return (
    <div className="relative space-y-8 animate-fade-in pb-16">
      {/* Dynamic Ambient Color Glow Aura */}
      <div
        className={cn(
          "absolute -top-16 left-1/2 -translate-x-1/2 w-4/5 h-80 rounded-full blur-3xl opacity-20 dark:opacity-25 pointer-events-none transition-all duration-700 bg-gradient-to-r",
          dept.bannerGradient
        )}
      />

      {/* Floating Notification Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-slide-up flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-2xl border border-slate-700/50 dark:border-slate-200">
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 dark:text-emerald-600 shrink-0" />
          ) : toast.type === 'info' ? (
            <Sparkles className="w-5 h-5 text-sky-400 dark:text-sky-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-amber-400 dark:text-amber-600 shrink-0" />
          )}
          <span className="text-xs font-semibold">{toast.message}</span>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 1. TOP BREADCRUMB & EXECUTIVE DEPARTMENT SWITCHER                      */}
      {/* ===================================================================== */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            icon={ArrowLeft}
            onClick={() => navigate('/')}
            className="shadow-xs hover:border-brand-500"
          >
            Dashboard
          </Button>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Academic Departments</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-mono font-bold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
              {dept.code}
            </span>
          </div>
        </div>

        {/* Quick Department Switcher + Quick Pill Hoppers */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="hidden lg:flex items-center gap-1 text-[11px] font-semibold text-slate-400">
            <span>Quick:</span>
            {['CSE', 'AI&DS', 'ECE', 'MECH'].map((shortcut) => (
              <button
                key={shortcut}
                onClick={() => navigate(`/departments/${shortcut}`)}
                className={cn(
                  "px-2 py-0.5 rounded-md transition-all font-mono",
                  currentCode === shortcut
                    ? "bg-brand-600 text-white font-bold shadow-xs"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                )}
              >
                {shortcut}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium hidden sm:inline">Switch Department:</span>
            <select
              value={currentCode}
              onChange={(e) => navigate(`/departments/${e.target.value}`)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              {Object.keys(DEPARTMENTS_DATA).map((c) => (
                <option key={c} value={c}>
                  {c} — {DEPARTMENTS_DATA[c].name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 2. SPECTACULAR HERO FLIGHT DECK (Ambient Aura + 6-Metric HUD Pods)    */}
      {/* ===================================================================== */}
      <div className={cn(
        "relative rounded-3xl overflow-hidden p-6 sm:p-8 lg:p-10 text-white shadow-2xl bg-gradient-to-r border border-white/10",
        dept.bannerGradient
      )}>
        {/* Subtle patterned overlay */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="relative z-10 flex flex-col gap-8">
          {/* Top Row: Department Branding, Accreditations & Action Deck */}
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              {/* Accreditations & Identifiers */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3.5 py-1 rounded-full text-xs font-mono font-black bg-white/20 backdrop-blur-md text-white border border-white/30 shadow-xs">
                  {dept.code}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/25 backdrop-blur-md text-emerald-100 border border-emerald-300/35 shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {dept.accreditation}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-white/15 backdrop-blur-md text-white/90 border border-white/20">
                  <Landmark className="w-3.5 h-3.5 text-white/80" />
                  {advancedMetrics.accreditations.autonomousRegulation}
                </span>
                <span className="text-xs text-white/80 font-medium">
                  Est. {dept.established}
                </span>
              </div>

              {/* Title & Degrees */}
              <div>
                <h1 className="text-3xl sm:text-4xl font-black tracking-tight drop-shadow-sm flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shrink-0 shadow-lg">
                    <DeptIcon className="w-7 h-7 text-white" />
                  </div>
                  <span>{dept.name}</span>
                </h1>
                <p className="text-sm sm:text-base text-white/95 font-medium mt-1.5 drop-shadow-xs">
                  {dept.degree}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-normal pt-1">
                {dept.description}
              </p>
            </div>

            {/* Quick Action Flight Deck */}
            <div className="flex flex-wrap lg:flex-col items-stretch gap-2.5 shrink-0">
              {/* Sara AI Academic Audit Button */}
              <button
                onClick={handleLaunchSaraAudit}
                className="px-4 py-2.5 rounded-2xl text-xs font-bold bg-white/15 hover:bg-white/25 active:scale-95 transition-all backdrop-blur-md border border-white/30 text-white flex items-center gap-2.5 shadow-lg hover:shadow-white/10 group cursor-pointer"
                title="Launch full AI audit with Sara"
              >
                <div className="w-6 h-6 rounded-lg bg-amber-400/20 flex items-center justify-center border border-amber-300/40">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 group-hover:rotate-12 transition-transform" />
                </div>
                <span>Department AI Audit</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-70 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>

              {/* Export Executive Census */}
              <button
                onClick={handleExportCensus}
                className="px-4 py-2.5 rounded-2xl text-xs font-semibold bg-white/10 hover:bg-white/20 active:scale-95 transition-all backdrop-blur-md border border-white/20 text-white flex items-center gap-2.5 shadow-sm cursor-pointer"
                title="Export formatted executive census dossier"
              >
                <Download className="w-4 h-4 text-white/80" />
                <span>Export Census Dossier</span>
              </button>

              {/* Print Overview */}
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-2xl text-xs font-medium bg-white/5 hover:bg-white/15 active:scale-95 transition-all backdrop-blur-md border border-white/15 text-white/90 flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-white/70" />
                <span>Print Overview</span>
              </button>
            </div>
          </div>

          {/* Bottom Row: 6-Metric Executive HUD Pods */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
            {/* HUD Pod 1: Scholars */}
            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-center flex flex-col justify-between hover:bg-white/15 transition-colors">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-white/70 font-bold block">Scholars</span>
                <span className="text-2xl font-black font-mono mt-0.5 block">{dept.stats.students}</span>
              </div>
              <div className="mt-2 flex items-center justify-center gap-1 text-[10px] text-white/95 font-semibold">
                <span
                  onClick={() => { setActiveTab('students'); setSelectedGender('Male'); }}
                  className="bg-blue-500/40 hover:bg-blue-500/60 px-1.5 py-0.5 rounded-md border border-blue-400/30 cursor-pointer transition-colors"
                  title="Filter male scholars"
                >
                  ♂ {dept.demographics.students.male}
                </span>
                <span
                  onClick={() => { setActiveTab('students'); setSelectedGender('Female'); }}
                  className="bg-rose-500/40 hover:bg-rose-500/60 px-1.5 py-0.5 rounded-md border border-rose-400/30 cursor-pointer transition-colors"
                  title="Filter female scholars"
                >
                  ♀ {dept.demographics.students.female}
                </span>
              </div>
            </div>

            {/* HUD Pod 2: Faculty */}
            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-center flex flex-col justify-between hover:bg-white/15 transition-colors">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-white/70 font-bold block">Teaching Cadre</span>
                <span className="text-2xl font-black font-mono mt-0.5 block">{dept.stats.faculty}</span>
              </div>
              <div className="mt-2 flex items-center justify-center gap-1 text-[10px] text-white/95 font-semibold">
                <span className="bg-white/20 px-1.5 py-0.5 rounded-md border border-white/20">
                  {dept.stats.ratio} Ratio
                </span>
              </div>
            </div>

            {/* HUD Pod 3: Term Pass Rate */}
            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-center flex flex-col justify-between hover:bg-white/15 transition-colors">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-white/70 font-bold block">Term Pass Rate</span>
                <span className="text-2xl font-black font-mono text-emerald-300 mt-0.5 block">{dept.stats.passRate}</span>
              </div>
              <div className="mt-2 text-[10px] text-emerald-200 font-semibold">
                Tier-1 Benchmark
              </div>
            </div>

            {/* HUD Pod 4: Statutory Attendance */}
            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-center flex flex-col justify-between hover:bg-white/15 transition-colors">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-white/70 font-bold block">Attendance Avg</span>
                <span className="text-2xl font-black font-mono mt-0.5 block">{dept.stats.attendance}</span>
              </div>
              <div className="mt-2 text-[10px] text-emerald-300 font-semibold flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-300" />
                <span>Safe (&gt;75%)</span>
              </div>
            </div>

            {/* HUD Pod 5: Placements */}
            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-center flex flex-col justify-between hover:bg-white/15 transition-colors">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-white/70 font-bold block">Median Placement</span>
                <span className="text-2xl font-black font-mono text-amber-200 mt-0.5 block">{advancedMetrics.placement.medianCtc}</span>
              </div>
              <div className="mt-2 text-[10px] text-white/90 font-semibold">
                {advancedMetrics.placement.rate} Placed
              </div>
            </div>

            {/* HUD Pod 6: Research Grants */}
            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-center flex flex-col justify-between hover:bg-white/15 transition-colors">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-white/70 font-bold block">Sponsored R&D</span>
                <span className="text-2xl font-black font-mono text-sky-200 mt-0.5 block">{advancedMetrics.research.fundedGrants}</span>
              </div>
              <div className="mt-2 text-[10px] text-white/90 font-semibold">
                {advancedMetrics.research.patents} Patents Granted
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 3. 4-PILLAR ACADEMIC HEALTH & DEPARTMENT PERFORMANCE RADAR             */}
      {/* ===================================================================== */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-teal-500 text-white flex items-center justify-center text-sm font-bold shadow-sm">
                <BarChart3 className="w-4 h-4" />
              </span>
              Academic Health & Department Performance Radar
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Autonomous continuous evaluation covering career placements, sponsored R&D, continuous internal assessments (CIA), and statutory compliance
            </p>
          </div>
          <Badge variant="brand" dot size="sm">
            Autonomous Cycle 2026-27
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Pillar 1: Placements & Corporate Outreach */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between space-y-3">
            <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 to-teal-500 absolute top-0 left-0" />
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                  <Briefcase className="w-4 h-4" />
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono">
                  {advancedMetrics.placement.rate} Rate
                </span>
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Career Placements</h3>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-2xl font-black font-mono text-slate-900 dark:text-slate-100">
                    {advancedMetrics.placement.medianCtc}
                  </span>
                  <span className="text-[11px] text-slate-500">Median</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Peak Package: <strong className="text-emerald-600 dark:text-emerald-400 font-mono">{advancedMetrics.placement.highestCtc}</strong> &bull; {advancedMetrics.placement.offersCount} Offers
                </p>
              </div>

              {/* Recruiter Chips */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Top Recruiters</span>
                <div className="flex flex-wrap gap-1">
                  {advancedMetrics.placement.topRecruiters.slice(0, 4).map((r) => (
                    <span key={r} className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="text-[10px] text-slate-400 italic">
              {advancedMetrics.placement.ppoCount} Pre-Placement Offers (PPO)
            </div>
          </div>

          {/* Pillar 2: Research & Intellectual Property */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between space-y-3">
            <div className="h-1.5 w-full bg-gradient-to-r from-violet-500 to-purple-500 absolute top-0 left-0" />
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
                  <Award className="w-4 h-4" />
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 font-mono">
                  {advancedMetrics.research.patents} Patents
                </span>
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Research & Innovation</h3>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-2xl font-black font-mono text-slate-900 dark:text-slate-100">
                    {advancedMetrics.research.fundedGrants}
                  </span>
                  <span className="text-[11px] text-slate-500">Funded</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  <strong className="text-purple-600 dark:text-purple-400 font-mono">{advancedMetrics.research.papers}</strong> Scopus/IEEE Papers &bull; {advancedMetrics.research.citations}+ Citations
                </p>
              </div>

              {/* Research Thrust Areas */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Thrust Areas</span>
                <div className="flex flex-wrap gap-1">
                  {advancedMetrics.research.thrustAreas.slice(0, 2).map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 border border-purple-200/50 dark:border-purple-800/40 truncate max-w-full">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="text-[10px] text-slate-400 italic">
              {advancedMetrics.research.grantAgency}
            </div>
          </div>

          {/* Pillar 3: Academic Excellence & Assessment Rigor */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between space-y-3">
            <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 to-orange-500 absolute top-0 left-0" />
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-mono">
                  {advancedMetrics.academicExcellence.ciaAssessmentRate} CIA
                </span>
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Academic Rigor & Honors</h3>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-2xl font-black font-mono text-slate-900 dark:text-slate-100">
                    {advancedMetrics.academicExcellence.deansListCount}
                  </span>
                  <span className="text-[11px] text-slate-500">Dean's List (GPA &gt; 8.5)</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Remedial Clinics: <strong className="text-amber-600 dark:text-amber-400 font-mono">{advancedMetrics.academicExcellence.remedialClinics}</strong> Active Tutorial Cohorts
                </p>
              </div>

              {/* Assessment Progress */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                <div className="flex justify-between text-[10px] font-semibold">
                  <span className="text-slate-400">Continuous Assessment Rate:</span>
                  <span className="text-amber-600 dark:text-amber-400 font-mono">{advancedMetrics.academicExcellence.ciaAssessmentRate}</span>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
                  <div
                    style={{ width: advancedMetrics.academicExcellence.ciaAssessmentRate }}
                    className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                  />
                </div>
              </div>
            </div>
            <div className="text-[10px] text-slate-400 italic">
              Autonomous Continuous Evaluation (CBCS)
            </div>
          </div>

          {/* Pillar 4: Statutory Compliance & UGC Condonation */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between space-y-3">
            <div className="h-1.5 w-full bg-gradient-to-r from-sky-500 to-cyan-500 absolute top-0 left-0" />
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 font-mono">
                  {dept.stats.atRisk} At-Risk
                </span>
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Statutory Compliance</h3>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-2xl font-black font-mono text-slate-900 dark:text-slate-100">
                    {advancedMetrics.academicExcellence.statutorySafePct}
                  </span>
                  <span className="text-[11px] text-slate-500">Compliant</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Condonation Window: <strong className="text-sky-600 dark:text-sky-400 font-mono">{advancedMetrics.academicExcellence.condonationQueue}</strong> (§ 4.2 UGC Norms)
                </p>
              </div>

              {/* 1-Click At-Risk Filter Button */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => {
                    setActiveTab('students');
                    setAtRiskOnly(!atRiskOnly);
                  }}
                  className={cn(
                    "w-full py-1.5 px-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors",
                    atRiskOnly
                      ? "bg-rose-500 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-750"
                  )}
                >
                  <span>{atRiskOnly ? 'Showing At-Risk Scholars' : 'Filter At-Risk Scholars'}</span>
                  <span className="font-mono font-bold text-[10px] bg-black/10 dark:bg-white/10 px-1.5 py-0.2 rounded">
                    {dept.stats.atRisk}
                  </span>
                </button>
              </div>
            </div>
            <div className="text-[10px] text-slate-400 italic">
              {advancedMetrics.accreditations.nba}
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 4. DEMOGRAPHICS & GENDER REPRESENTATION COMMAND CENTER                 */}
      {/* ===================================================================== */}
      <div className="space-y-4">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-rose-500 text-white flex items-center justify-center text-sm font-bold shadow-sm">
                <Users className="w-4 h-4" />
              </span>
              Department Demographics & Gender Representation
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live demographic census tracking male & female representation across enrolled scholars and teaching faculty
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Inclusivity Score: {dept.demographics.parityScore}
            </span>
            <Badge variant="brand" size="sm">
              {dept.demographics.students.total + dept.demographics.faculty.total} Total Members
            </Badge>
          </div>
        </div>

        {/* 2-Column Demographics Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Card 1: Student Demographics */}
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden bg-white dark:bg-slate-900">
            <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-rose-500 absolute top-0 left-0" />
            <CardHeader className="pb-3 pt-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold border border-blue-500/20">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <CardTitle className="text-base flex items-center gap-2">
                      <span>Students Gender Distribution</span>
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Enrolled undergraduate & postgraduate scholars
                    </CardDescription>
                  </div>
                </div>
                <Badge variant="blue" size="sm">
                  {dept.demographics.students.total} Scholars
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 pt-1">
              {/* Dual Metric Counters (Click to filter roster) */}
              <div className="grid grid-cols-2 gap-3.5">
                {/* Male Students */}
                <div
                  onClick={() => {
                    setActiveTab('students');
                    setSelectedGender(selectedGender === 'Male' ? 'ALL' : 'Male');
                  }}
                  className={cn(
                    "p-4 rounded-2xl border transition-all cursor-pointer group",
                    selectedGender === 'Male'
                      ? "bg-blue-500/15 border-blue-500 ring-2 ring-blue-500/30 shadow-sm"
                      : "bg-blue-50/60 dark:bg-blue-950/20 border-blue-100 dark:border-blue-900/40 hover:border-blue-300 dark:hover:border-blue-700"
                  )}
                  title="Click to filter student roster to Male only"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                        ♂
                      </span>
                      Male Scholars
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-200/70 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200 font-mono">
                      {dept.demographics.students.malePct}%
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between">
                    <span className="text-3xl font-black font-mono text-blue-900 dark:text-blue-100 tracking-tight">
                      {dept.demographics.students.male}
                    </span>
                    <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 group-hover:underline">
                      Filter Roster →
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    Active in degree program
                  </div>
                </div>

                {/* Female Students */}
                <div
                  onClick={() => {
                    setActiveTab('students');
                    setSelectedGender(selectedGender === 'Female' ? 'ALL' : 'Female');
                  }}
                  className={cn(
                    "p-4 rounded-2xl border transition-all cursor-pointer group",
                    selectedGender === 'Female'
                      ? "bg-rose-500/15 border-rose-500 ring-2 ring-rose-500/30 shadow-sm"
                      : "bg-rose-50/60 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/40 hover:border-rose-300 dark:hover:border-rose-700"
                  )}
                  title="Click to filter student roster to Female only"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                        ♀
                      </span>
                      Female Scholars
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-200/70 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200 font-mono">
                      {dept.demographics.students.femalePct}%
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between">
                    <span className="text-3xl font-black font-mono text-rose-900 dark:text-rose-100 tracking-tight">
                      {dept.demographics.students.female}
                    </span>
                    <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 group-hover:underline">
                      Filter Roster →
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    Active in degree program
                  </div>
                </div>
              </div>

              {/* Segmented Distribution Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-blue-600 dark:text-blue-400 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    <strong>Male:</strong> {dept.demographics.students.male} ({dept.demographics.students.malePct}%)
                  </span>
                  <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1">
                    <strong>Female:</strong> {dept.demographics.students.female} ({dept.demographics.students.femalePct}%)
                    <span className="w-2 h-2 rounded-full bg-rose-600" />
                  </span>
                </div>

                <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex p-0.5 shadow-inner">
                  <div
                    style={{ width: `${dept.demographics.students.malePct}%` }}
                    className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-l-full transition-all duration-500"
                  />
                  <div
                    style={{ width: `${dept.demographics.students.femalePct}%` }}
                    className="h-full bg-gradient-to-r from-pink-500 to-rose-600 rounded-r-full transition-all duration-500"
                  />
                </div>
              </div>

              {/* Year Progression Mini Bars */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Cohort Progression by Year</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  {Object.entries(dept.demographics.students.byYear).map(([yr, ydata]) => (
                    <div key={yr} className="p-2 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
                      <span className="font-semibold text-slate-700 dark:text-slate-300 block">{yr}</span>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1 font-mono">
                        <span className="text-blue-600 dark:text-blue-400">♂ {ydata.male}</span>
                        <span className="text-rose-600 dark:text-rose-400">♀ {ydata.female}</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden flex mt-1">
                        <div style={{ width: `${(ydata.male / ydata.total) * 100}%` }} className="bg-blue-500" />
                        <div style={{ width: `${(ydata.female / ydata.total) * 100}%` }} className="bg-rose-500" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Student Ratio Footer */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500">Gender Ratio:</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                    {dept.demographics.students.ratio} (M : F)
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Statutory Balanced</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Faculty Demographics */}
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden bg-white dark:bg-slate-900">
            <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 absolute top-0 left-0" />
            <CardHeader className="pb-3 pt-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold border border-purple-500/20">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <CardTitle className="text-base flex items-center gap-2">
                      <span>Faculty Gender Distribution</span>
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Teaching professors, associate & assistant cadre
                    </CardDescription>
                  </div>
                </div>
                <Badge variant="purple" size="sm">
                  {dept.demographics.faculty.total} Faculty
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 pt-1">
              {/* Dual Metric Counters */}
              <div className="grid grid-cols-2 gap-3.5">
                {/* Male Faculty */}
                <div
                  onClick={() => {
                    setActiveTab('faculty');
                    setSelectedFacultyGender(selectedFacultyGender === 'Male' ? 'ALL' : 'Male');
                  }}
                  className={cn(
                    "p-4 rounded-2xl border transition-all cursor-pointer group",
                    selectedFacultyGender === 'Male'
                      ? "bg-indigo-500/15 border-indigo-500 ring-2 ring-indigo-500/30 shadow-sm"
                      : "bg-indigo-50/60 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/40 hover:border-indigo-300 dark:hover:border-indigo-700"
                  )}
                  title="Click to view Male faculty in directory"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                        ♂
                      </span>
                      Male Faculty
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-200/70 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200 font-mono">
                      {dept.demographics.faculty.malePct}%
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between">
                    <span className="text-3xl font-black font-mono text-indigo-900 dark:text-indigo-100 tracking-tight">
                      {dept.demographics.faculty.male}
                    </span>
                    <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 group-hover:underline">
                      Directory →
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    Ph.D. / M.Tech qualified
                  </div>
                </div>

                {/* Female Faculty */}
                <div
                  onClick={() => {
                    setActiveTab('faculty');
                    setSelectedFacultyGender(selectedFacultyGender === 'Female' ? 'ALL' : 'Female');
                  }}
                  className={cn(
                    "p-4 rounded-2xl border transition-all cursor-pointer group",
                    selectedFacultyGender === 'Female'
                      ? "bg-fuchsia-500/15 border-fuchsia-500 ring-2 ring-fuchsia-500/30 shadow-sm"
                      : "bg-fuchsia-50/60 dark:bg-fuchsia-950/20 border-fuchsia-100 dark:border-fuchsia-900/40 hover:border-fuchsia-300 dark:hover:border-fuchsia-700"
                  )}
                  title="Click to view Female faculty in directory"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-fuchsia-700 dark:text-fuchsia-300 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-fuchsia-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                        ♀
                      </span>
                      Female Faculty
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-fuchsia-200/70 dark:bg-fuchsia-900/60 text-fuchsia-800 dark:text-fuchsia-200 font-mono">
                      {dept.demographics.faculty.femalePct}%
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between">
                    <span className="text-3xl font-black font-mono text-fuchsia-900 dark:text-fuchsia-100 tracking-tight">
                      {dept.demographics.faculty.female}
                    </span>
                    <span className="text-[11px] font-semibold text-fuchsia-600 dark:text-fuchsia-400 group-hover:underline">
                      Directory →
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    Ph.D. / M.Tech qualified
                  </div>
                </div>
              </div>

              {/* Segmented Distribution Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-indigo-600" />
                    <strong>Male:</strong> {dept.demographics.faculty.male} ({dept.demographics.faculty.malePct}%)
                  </span>
                  <span className="text-fuchsia-600 dark:text-fuchsia-400 flex items-center gap-1">
                    <strong>Female:</strong> {dept.demographics.faculty.female} ({dept.demographics.faculty.femalePct}%)
                    <span className="w-2 h-2 rounded-full bg-fuchsia-600" />
                  </span>
                </div>

                <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex p-0.5 shadow-inner">
                  <div
                    style={{ width: `${dept.demographics.faculty.malePct}%` }}
                    className="h-full bg-gradient-to-r from-indigo-600 to-purple-500 rounded-l-full transition-all duration-500"
                  />
                  <div
                    style={{ width: `${dept.demographics.faculty.femalePct}%` }}
                    className="h-full bg-gradient-to-r from-fuchsia-500 to-pink-600 rounded-r-full transition-all duration-500"
                  />
                </div>
              </div>

              {/* Rank Progression Breakdown */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Faculty Cadre by Rank</span>
                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
                    <span className="font-semibold text-slate-700 dark:text-slate-300 block truncate">Professors</span>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1 font-mono">
                      <span className="text-indigo-600 dark:text-indigo-400">♂ {dept.demographics.faculty.byRank.professors.male}</span>
                      <span className="text-fuchsia-600 dark:text-fuchsia-400">♀ {dept.demographics.faculty.byRank.professors.female}</span>
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
                    <span className="font-semibold text-slate-700 dark:text-slate-300 block truncate">Assoc. Prof</span>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1 font-mono">
                      <span className="text-indigo-600 dark:text-indigo-400">♂ {dept.demographics.faculty.byRank.associateProfessors.male}</span>
                      <span className="text-fuchsia-600 dark:text-fuchsia-400">♀ {dept.demographics.faculty.byRank.associateProfessors.female}</span>
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
                    <span className="font-semibold text-slate-700 dark:text-slate-300 block truncate">Asst. Prof</span>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1 font-mono">
                      <span className="text-indigo-600 dark:text-indigo-400">♂ {dept.demographics.faculty.byRank.assistantProfessors.male}</span>
                      <span className="text-fuchsia-600 dark:text-fuchsia-400">♀ {dept.demographics.faculty.byRank.assistantProfessors.female}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Faculty Ratio Footer */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500">Gender Ratio:</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                    {dept.demographics.faculty.ratio} (M : F)
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-brand-600 dark:text-brand-400 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Equal Opportunity Cadre</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Combined Institutional Inclusivity Strip */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0 border border-brand-500/20">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-slate-100 block">
                Institutional Diversity & Parity Classification
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                {dept.demographics.inclusivityTier}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="bg-white dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Total Community</span>
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                {dept.demographics.students.total + dept.demographics.faculty.total} Members
              </span>
            </div>
            <div className="bg-blue-50/60 dark:bg-blue-950/30 px-3 py-1.5 rounded-xl border border-blue-200/50 dark:border-blue-800/40">
              <span className="text-blue-500 dark:text-blue-400 block text-[10px] uppercase font-bold tracking-wider">Total Male</span>
              <span className="font-mono font-bold text-blue-700 dark:text-blue-300">
                {dept.demographics.students.male + dept.demographics.faculty.male} (
                {(
                  ((dept.demographics.students.male + dept.demographics.faculty.male) /
                    (dept.demographics.students.total + dept.demographics.faculty.total)) *
                  100
                ).toFixed(1)}
                %)
              </span>
            </div>
            <div className="bg-rose-50/60 dark:bg-rose-950/30 px-3 py-1.5 rounded-xl border border-rose-200/50 dark:border-rose-800/40">
              <span className="text-rose-500 dark:text-rose-400 block text-[10px] uppercase font-bold tracking-wider">Total Female</span>
              <span className="font-mono font-bold text-rose-700 dark:text-rose-300">
                {dept.demographics.students.female + dept.demographics.faculty.female} (
                {(
                  ((dept.demographics.students.female + dept.demographics.faculty.female) /
                    (dept.demographics.students.total + dept.demographics.faculty.total)) *
                  100
                ).toFixed(1)}
                %)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 5. EXECUTIVE HOD LEADERSHIP SPOTLIGHT ("The Executive Anchor")        */}
      {/* ===================================================================== */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-md relative overflow-hidden bg-white dark:bg-slate-900">
        <div className="h-1.5 w-full bg-gradient-to-r from-brand-500 via-indigo-500 to-purple-500 absolute top-0 left-0" />
        <CardHeader className="bg-slate-50/70 dark:bg-slate-850/70 border-b border-slate-100 dark:border-slate-800 pt-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <CardTitle>Head of Department (HOD) Leadership Spotlight</CardTitle>
                <CardDescription>Academic chair and institutional administrative authority</CardDescription>
              </div>
            </div>
            <Badge variant="brand" dot>Executive Leadership</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            {/* HOD Avatar with Metallic Ring & Status Beacon */}
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-600 to-indigo-700 text-white flex items-center justify-center text-2xl font-black shadow-lg border-2 border-white dark:border-slate-800 ring-4 ring-brand-500/20">
                {dept.hod.initials}
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 flex items-center justify-center" title="Academic Chair Available">
                <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
              </div>
            </div>

            {/* HOD Details */}
            <div className="space-y-4 flex-1">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    {dept.hod.name}
                  </h3>
                  <Badge variant="teal" size="sm">Doctorate</Badge>
                  <Badge variant="outline" size="sm" className="font-mono">{advancedMetrics.accreditations.statutoryCode}</Badge>
                </div>
                <p className="text-xs font-semibold text-brand-600 dark:text-brand-400 mt-0.5">
                  {dept.hod.designation} &bull; <span className="text-slate-500 dark:text-slate-400 font-normal">{dept.hod.almaMater}</span>
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  <strong>Specialization:</strong> {dept.hod.specialization}
                </p>
              </div>

              {/* HOD Quote / Vision Statement with Left Accent Bar */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850/80 border-l-4 border-brand-500 border border-slate-200/60 dark:border-slate-800 text-xs italic text-slate-700 dark:text-slate-300 leading-relaxed">
                "{dept.hod.quote}"
              </div>

              {/* Contact Coordinates Strip with Copy Support */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-850 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                  <MapPin className="w-4 h-4 text-brand-500 shrink-0" />
                  <span className="truncate">{dept.hod.office}</span>
                </div>

                <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-850 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 min-w-0">
                    <Mail className="w-4 h-4 text-brand-500 shrink-0" />
                    <a href={`mailto:${dept.hod.email}`} className="text-brand-600 dark:text-brand-400 hover:underline truncate">
                      {dept.hod.email}
                    </a>
                  </div>
                  <button
                    onClick={() => handleCopy(dept.hod.email, 'HOD Email', 'hod-email')}
                    className="p-1 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors shrink-0"
                    title="Copy email address"
                  >
                    {copiedKey === 'hod-email' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-850 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                  <Clock className="w-4 h-4 text-brand-500 shrink-0" />
                  <span className="truncate">{dept.hod.consultationHours}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ===================================================================== */}
      {/* 6. 3-TAB DEEP-DIVE WORKSPACE: Students | Faculty | Laboratories        */}
      {/* ===================================================================== */}
      <div className="space-y-6">
        <Tabs
          tabs={tabsConfig}
          activeTab={activeTab}
          onChange={setActiveTab}
          variant="underline"
        />

        {/* ------------------------------------------------------------------- */}
        {/* TAB 1: STUDENTS & COHORT ROSTER                                     */}
        {/* ------------------------------------------------------------------- */}
        {activeTab === 'students' && (
          <div className="space-y-4">
            {/* Dynamic Cohort KPI Ribbon (Recalculates Live) */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  Active Cohort Roster:
                </span>
                <span className="font-mono font-bold bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 px-2 py-0.5 rounded-md border border-brand-200/50 dark:border-brand-800/40">
                  {cohortKPIs.count} Scholars
                </span>
                {isAnyStudentFilterActive && (
                  <span className="text-[11px] text-slate-400">
                    (Filtered from {dept.students.length} Total Cohort)
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-400 text-[11px]">Avg CGPA:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                    {cohortKPIs.avgCgpa}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-400 text-[11px]">Avg Attendance:</span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {cohortKPIs.avgAttendance}
                  </span>
                </div>
                {cohortKPIs.lateralCount > 0 && (
                  <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 px-2.5 py-1 rounded-lg border border-amber-200/50 dark:border-amber-800/40 font-semibold text-[11px]">
                    <Zap className="w-3 h-3 text-amber-500" />
                    <span>{cohortKPIs.lateralCount} Lateral Entry (Direct 2nd Yr)</span>
                  </div>
                )}
                {cohortKPIs.atRiskCount > 0 && (
                  <div className="flex items-center gap-1 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 px-2.5 py-1 rounded-lg border border-rose-200/50 dark:border-rose-800/40 font-semibold text-[11px]">
                    <AlertTriangle className="w-3 h-3" />
                    <span>{cohortKPIs.atRiskCount} At-Risk Scholars</span>
                  </div>
                )}
              </div>
            </div>

            {/* Filter & View Toolbar */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              {/* Row 1: Search Bar & View Mode Switcher */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search scholar by name, USN, roll number, or community..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  {studentSearch && (
                    <button
                      onClick={() => setStudentSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* View Mode Toggle (Table View vs Cards Grid View) */}
                <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                  <button
                    onClick={() => setStudentViewMode('table')}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer",
                      studentViewMode === 'table'
                        ? "bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-xs"
                        : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                    )}
                    title="Streamlined High-Efficiency Table"
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>Table View</span>
                  </button>
                  <button
                    onClick={() => setStudentViewMode('grid')}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer",
                      studentViewMode === 'grid'
                        ? "bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-xs"
                        : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                    )}
                    title="Executive Cards Grid View"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Cards Grid</span>
                  </button>
                </div>
              </div>

              {/* Row 2: Secondary Filter Selectors */}
              <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                {/* Gender Filter */}
                <select
                  value={selectedGender}
                  onChange={(e) => setSelectedGender(e.target.value)}
                  className="px-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer font-medium"
                >
                  <option value="ALL">All Genders ({dept.demographics.students.total})</option>
                  <option value="Male">♂ Male ({dept.demographics.students.male})</option>
                  <option value="Female">♀ Female ({dept.demographics.students.female})</option>
                </select>

                {/* Admission Route Filter */}
                <select
                  value={selectedAdmissionType}
                  onChange={(e) => setSelectedAdmissionType(e.target.value)}
                  className="px-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer font-medium"
                >
                  <option value="ALL">All Admission Routes</option>
                  <option value="Regular">Regular Entry (10th Route • 3 Yrs)</option>
                  <option value="Lateral Entry">⚡ Lateral Entry (Direct 2nd Yr • 2 Yrs)</option>
                </select>

                {/* Cohort Year Filter */}
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="px-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
                >
                  <option value="ALL">All Cohort Years</option>
                  <option value="4th Year">4th Year (2023-27)</option>
                  <option value="3rd Year">3rd Year (2024-28)</option>
                  <option value="2nd Year">2nd Year (2025-29)</option>
                  <option value="1st Year">1st Year (2026-30)</option>
                </select>

                {/* Section Filter */}
                <select
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value)}
                  className="px-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
                >
                  <option value="ALL">All Sections</option>
                  <option value="Section A">Section A</option>
                  <option value="Section B">Section B</option>
                </select>

                {/* At-Risk Toggle */}
                <button
                  onClick={() => setAtRiskOnly(!atRiskOnly)}
                  className={cn(
                    "px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border cursor-pointer",
                    atRiskOnly
                      ? "bg-rose-500 text-white border-rose-600 shadow-xs"
                      : "bg-slate-50 dark:bg-slate-850 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300"
                  )}
                  title="Toggle at-risk scholars only"
                >
                  <AlertTriangle className={cn("w-3.5 h-3.5", atRiskOnly ? "text-white" : "text-amber-500")} />
                  <span>At-Risk Only</span>
                </button>

                {/* Reset Filters Pill */}
                {isAnyStudentFilterActive && (
                  <button
                    onClick={resetStudentFilters}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/40 transition-colors flex items-center gap-1 cursor-pointer"
                    title="Reset all filters"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            {/* Content Display: Streamlined Table View */}
            {studentViewMode === 'table' ? (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                        <th className="py-4 px-5 w-[30%]">Scholar Identity & Registration</th>
                        <th className="py-4 px-5 w-[25%]">Admission Pathway & Schooling</th>
                        <th className="py-4 px-4 w-[14%]">Cohort & Section</th>
                        <th className="py-4 px-4 w-[15%] text-center">Vital Scores</th>
                        <th className="py-4 px-4 w-[10%] text-center">Standing</th>
                        <th className="py-4 px-5 w-[6%] text-right">Dossier</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredStudents.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="py-14 text-center text-slate-500 dark:text-slate-400">
                            <div className="flex flex-col items-center justify-center gap-2.5">
                              <Users className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                              <span className="font-semibold text-slate-700 dark:text-slate-300">
                                No scholars found matching your filters.
                              </span>
                              <button
                                onClick={resetStudentFilters}
                                className="text-xs text-brand-600 dark:text-brand-400 font-semibold hover:underline"
                              >
                                Clear all active filters
                              </button>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredStudents.map((st) => (
                          <tr
                            key={st.usn}
                            className="hover:bg-slate-50/80 dark:hover:bg-slate-850/70 transition-colors group"
                          >
                            {/* Column 1: Scholar Identity & Registration */}
                            <td className="py-4 px-5 align-top">
                              <div className="flex items-start gap-3">
                                {/* Monogram Avatar */}
                                <div className={cn(
                                  "w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 shadow-xs border mt-0.5",
                                  st.gender === 'Female'
                                    ? "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-800/40"
                                    : "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200 dark:border-blue-800/40"
                                )}>
                                  {st.name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase()}
                                </div>

                                <div className="min-w-0 space-y-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-bold text-slate-900 dark:text-slate-100 text-sm leading-tight">
                                      {st.name}
                                    </span>
                                    <span className={cn(
                                      "text-[10px] font-bold px-1.5 py-0.2 rounded-full border",
                                      st.gender === 'Female'
                                        ? "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200 dark:border-rose-800"
                                        : "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 border-blue-200 dark:border-blue-800"
                                    )}>
                                      {st.gender === 'Female' ? '♀' : '♂'}
                                    </span>
                                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-semibold">
                                      {st.community || 'OC'}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                                    <div className="flex items-center gap-1 font-semibold text-brand-600 dark:text-brand-400">
                                      <span>{st.usn}</span>
                                      <button
                                        onClick={() => handleCopy(st.usn, 'USN', st.usn)}
                                        className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 cursor-pointer"
                                        title="Copy USN"
                                      >
                                        {copiedKey === st.usn ? (
                                          <Check className="w-3 h-3 text-emerald-500" />
                                        ) : (
                                          <Copy className="w-3 h-3" />
                                        )}
                                      </button>
                                    </div>
                                    <span>&bull;</span>
                                    <span className="text-slate-400 dark:text-slate-500">
                                      Roll: {st.rollNo || (st.usn.replace('20', '') + (st.admissionType === 'Lateral Entry' ? 'LE' : ''))}
                                    </span>
                                    <span>&bull;</span>
                                    <span className="text-slate-400 dark:text-slate-500 text-[10px]">
                                      DOB: {st.dob || '15-Jul-2005'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Column 2: Admission Pathway & Prior Schooling */}
                            <td className="py-4 px-5 align-top">
                              <div className="space-y-1.5">
                                <div>
                                  {st.admissionType === 'Lateral Entry' || st.rollNo?.endsWith('LE') ? (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 whitespace-nowrap shadow-xs">
                                      <Zap className="w-3 h-3 text-amber-500" />
                                      Lateral Entry (Direct 2nd Yr • 2 Yrs)
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 whitespace-nowrap">
                                      Regular Entry (10th Route • 3 Yrs)
                                    </span>
                                  )}
                                </div>

                                <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                                  <div className="flex items-center gap-1">
                                    <span className="text-slate-400 text-[10px]">10th:</span>
                                    <strong className="text-slate-800 dark:text-slate-200">{st.priorEducation?.tenthPercentage || '92.4%'}</strong>
                                    <span className="text-slate-400 text-[10px]">({st.priorEducation?.tenthBoard || 'State Board'})</span>
                                  </div>
                                  {st.admissionType === 'Lateral Entry' && st.priorEducation?.twelfthPercentage && (
                                    <div className="flex items-center gap-1 text-amber-700 dark:text-amber-300 font-semibold text-[10px] mt-0.5">
                                      <span>12th:</span>
                                      <strong>{st.priorEducation.twelfthPercentage}</strong>
                                      <span>({st.priorEducation.twelfthBoard})</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>

                            {/* Column 3: Cohort & Section */}
                            <td className="py-4 px-4 align-top">
                              <div className="space-y-1">
                                <span className="font-semibold text-slate-900 dark:text-slate-100 block">
                                  {st.year.split(' ')[0]} {st.year.split(' ')[1]}
                                </span>
                                <span className="inline-block text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                  {st.section}
                                </span>
                              </div>
                            </td>

                            {/* Column 4: Vital Scores (CGPA & Attendance) */}
                            <td className="py-4 px-4 align-top">
                              <div className="flex items-center justify-center gap-2.5">
                                {/* CGPA */}
                                <div className="text-center">
                                  <span className={cn(
                                    "px-2.5 py-1 rounded-lg text-xs font-mono font-bold block",
                                    st.cgpa >= 9.0 ? "bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800" :
                                    st.cgpa >= 8.0 ? "bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800" :
                                    st.cgpa >= 7.0 ? "bg-teal-100 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800" :
                                    "bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                                  )}>
                                    {st.cgpa.toFixed(2)}
                                  </span>
                                  <span className="text-[10px] text-slate-400 block mt-0.5">CGPA</span>
                                </div>

                                {/* Attendance */}
                                <div className="text-center">
                                  <span className={cn(
                                    "px-2.5 py-1 rounded-lg text-xs font-mono font-bold block",
                                    st.attendance >= 85 ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20" :
                                    st.attendance >= 75 ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20" :
                                    "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20"
                                  )}>
                                    {st.attendance}%
                                  </span>
                                  <span className="text-[10px] text-slate-400 block mt-0.5">Attendance</span>
                                </div>
                              </div>
                            </td>

                            {/* Column 5: Academic Standing */}
                            <td className="py-4 px-4 text-center align-top">
                              <Badge
                                variant={
                                  st.status === "Dean's List" ? "purple" :
                                  st.status === "Good Standing" ? "success" : "danger"
                                }
                                size="sm"
                              >
                                {st.status}
                              </Badge>
                            </td>

                            {/* Column 6: Action */}
                            <td className="py-4 px-5 text-right align-top">
                              <Button
                                variant="outline"
                                size="xs"
                                icon={User}
                                onClick={() => setSelectedStudent(st)}
                                className="text-xs font-semibold hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400 shadow-xs cursor-pointer"
                              >
                                Profile
                              </Button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* Content Display: Executive Cards Grid View */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredStudents.length === 0 ? (
                  <div className="col-span-full py-14 text-center text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <Users className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                    <span className="font-semibold text-slate-700 dark:text-slate-300 block">
                      No scholars found matching your filters.
                    </span>
                    <button
                      onClick={resetStudentFilters}
                      className="text-xs text-brand-600 dark:text-brand-400 font-semibold hover:underline mt-1 cursor-pointer"
                    >
                      Clear all active filters
                    </button>
                  </div>
                ) : (
                  filteredStudents.map((st) => (
                    <div
                      key={st.usn}
                      className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                    >
                      {/* Top: Avatar, Name, USN, Status */}
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 shadow-xs border",
                              st.gender === 'Female'
                                ? "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-800/40"
                                : "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200 dark:border-blue-800/40"
                            )}>
                              {st.name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                                  {st.name}
                                </h4>
                                <span className="text-[10px] text-slate-400">{st.gender === 'Female' ? '♀' : '♂'}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                                <span className="font-mono font-semibold text-brand-600 dark:text-brand-400">{st.usn}</span>
                                <span>&bull;</span>
                                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-1 py-0.2 rounded font-semibold text-slate-600 dark:text-slate-300">
                                  {st.community || 'OC'}
                                </span>
                              </div>
                            </div>
                          </div>
                          <Badge
                            variant={
                              st.status === "Dean's List" ? "purple" :
                              st.status === "Good Standing" ? "success" : "danger"
                            }
                            size="xs"
                          >
                            {st.status}
                          </Badge>
                        </div>

                        {/* Admission Badge */}
                        <div>
                          {st.admissionType === 'Lateral Entry' || st.rollNo?.endsWith('LE') ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                              <Zap className="w-3 h-3 text-amber-500" />
                              Lateral Entry (Direct 2nd Yr • 2 Yrs)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                              Regular Entry (10th Route • 3 Yrs)
                            </span>
                          )}
                        </div>

                        {/* Dual Score Cards */}
                        <div className="grid grid-cols-2 gap-2 text-center pt-1">
                          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800">
                            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">CGPA Score</span>
                            <span className="text-base font-black font-mono text-slate-900 dark:text-slate-100 mt-0.5 block">
                              {st.cgpa.toFixed(2)}
                            </span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800">
                            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Attendance</span>
                            <span className={cn(
                              "text-base font-black font-mono mt-0.5 block",
                              st.attendance >= 75 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                            )}>
                              {st.attendance}%
                            </span>
                          </div>
                        </div>

                        {/* Schooling preview */}
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5 pt-1 border-t border-slate-100 dark:border-slate-800">
                          <div className="truncate">
                            <strong className="text-slate-700 dark:text-slate-300">10th:</strong> {st.priorEducation?.tenthPercentage} ({st.priorEducation?.tenthBoard})
                          </div>
                          {st.admissionType === 'Lateral Entry' && st.priorEducation?.twelfthPercentage && (
                            <div className="truncate text-amber-600 dark:text-amber-400 font-semibold text-[10px]">
                              <strong>12th:</strong> {st.priorEducation.twelfthPercentage} ({st.priorEducation.twelfthBoard})
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Bottom Action */}
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span className="text-xs text-slate-500">
                          {st.year.split(' ')[0]} {st.year.split(' ')[1]} &bull; {st.section}
                        </span>
                        <Button
                          variant="outline"
                          size="xs"
                          icon={User}
                          onClick={() => setSelectedStudent(st)}
                          className="text-xs font-semibold hover:border-brand-500 hover:text-brand-600 cursor-pointer"
                        >
                          View Profile
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------------- */}
        {/* TAB 2: FACULTY DIRECTORY & WORKLOAD                                 */}
        {/* ------------------------------------------------------------------- */}
        {activeTab === 'faculty' && (
          <div className="space-y-4">
            {/* Search & Filter Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search faculty by name, qualification, or allocated paper..."
                  value={facultySearch}
                  onChange={(e) => setFacultySearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              {/* Faculty Gender Filter */}
              <select
                value={selectedFacultyGender}
                onChange={(e) => setSelectedFacultyGender(e.target.value)}
                className="px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer font-medium"
              >
                <option value="ALL">All Genders ({dept.demographics.faculty.total})</option>
                <option value="Male">♂ Male Faculty ({dept.demographics.faculty.male})</option>
                <option value="Female">♀ Female Faculty ({dept.demographics.faculty.female})</option>
              </select>
            </div>

            {/* Faculty Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredFaculty.map((fac) => (
                <div
                  key={fac.id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {fac.name}
                        </h4>
                        <p className="text-xs font-semibold text-brand-600 dark:text-brand-400 mt-0.5">
                          {fac.rank}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <Badge variant="teal" size="sm">
                          {fac.qualification}
                        </Badge>
                        <span className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border",
                          fac.gender === 'Female'
                            ? "bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400 border-fuchsia-500/20"
                            : "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20"
                        )}>
                          {fac.gender === 'Female' ? '♀ Female' : '♂ Male'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                      <div>
                        <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Assigned Subject:</span>
                        <strong className="text-slate-800 dark:text-slate-200 mt-0.5 block">{fac.subject}</strong>
                      </div>

                      {/* Workload Progress Meter */}
                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 space-y-1.5">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-500">Weekly Teaching Load:</span>
                          <strong className="font-mono text-slate-800 dark:text-slate-200">{fac.workload}</strong>
                        </div>
                        <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${Math.min(100, (parseInt(fac.workload) / 24) * 100)}%` }}
                            className="h-full bg-brand-500 rounded-full"
                          />
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-xs pt-1">
                        <span className="text-slate-400">Chamber: <strong className="font-mono text-slate-700 dark:text-slate-300">{fac.room}</strong></span>
                        <span className="text-slate-400">{fac.experience} Experience</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-mono text-[11px]">{fac.id}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopy(fac.email, `${fac.name}'s Email`, fac.id)}
                        className="p-1 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                        title="Copy email"
                      >
                        {copiedKey === fac.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <a
                        href={`mailto:${fac.email}`}
                        className="text-brand-600 dark:text-brand-400 font-semibold hover:underline flex items-center gap-1"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        Email
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------- */}
        {/* TAB 3: LABORATORIES & FACILITIES                                   */}
        {/* ------------------------------------------------------------------- */}
        {activeTab === 'curriculum' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {dept.labs.map((lab, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold">
                        <Layers className="w-4 h-4" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200/50 dark:border-emerald-800/40">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          Operational
                        </span>
                        <Badge variant="emerald" size="sm">{lab.capacity}</Badge>
                      </div>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {lab.name}
                    </h4>

                    <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-850 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Configured Hardware & Workstations</span>
                      <p className="mt-0.5 text-slate-700 dark:text-slate-300 font-medium">
                        {lab.equipment}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Faculty In-Charge:</span>
                    <strong className="text-slate-800 dark:text-slate-200">{lab.inCharge}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* 7. STUDENT PROFILE DOSSIER MODAL                                      */}
      {/* ===================================================================== */}
      <StudentProfileModal
        student={selectedStudent}
        department={dept}
        isOpen={!!selectedStudent}
        onClose={() => setSelectedStudent(null)}
      />
    </div>
  );
}

export default DepartmentDetailPage;
