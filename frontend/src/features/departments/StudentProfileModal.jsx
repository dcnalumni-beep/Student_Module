import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Sparkles,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Phone,
  Clock,
  User,
  Users,
  GraduationCap,
  Printer,
  ChevronRight,
  TrendingUp,
  BarChart3,
  FileText,
  ShieldCheck,
  Check,
  Zap,
  ExternalLink,
  School,
  Hash,
  BookMarked
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

// =============================================================================
// CURRICULUM SUBJECTS CATALOG ACROSS ALL SEMESTERS & DEPARTMENTS
// =============================================================================
const FOUNDATION_SEMESTER_SUBJECTS = {
  1: [
    { code: 'MA1001', name: 'Engineering Mathematics I (Calculus & Linear Algebra)', credits: 4 },
    { code: 'PH1002', name: 'Applied Engineering Physics & Optics', credits: 4 },
    { code: 'CY1003', name: 'Engineering Chemistry & Materials Science', credits: 3 },
    { code: 'CS1004', name: 'Problem Solving & Algorithmic Python', credits: 4 },
    { code: 'GE1005', name: 'Engineering Graphics & CAD Modeling', credits: 3 },
  ],
  2: [
    { code: 'MA2001', name: 'Engineering Mathematics II (Differential Equations)', credits: 4 },
    { code: 'CS2002', name: 'Data Structures & Algorithms in C/C++', credits: 4 },
    { code: 'EE2003', name: 'Foundations of Electrical & Electronics Engineering', credits: 3 },
    { code: 'CS2004', name: 'Digital Logic Circuits & Computer Organization', credits: 4 },
    { code: 'HS2005', name: 'Technical English & Professional Ethics', credits: 3 },
  ]
};

const SEMESTER_3_CORE = {
  CSE: [
    { code: 'CS3001', name: 'Discrete Mathematics & Graph Theory', credits: 4 },
    { code: 'CS3002', name: 'Object-Oriented Programming (Java/C++)', credits: 4 },
    { code: 'CS3003', name: 'Computer Organization & Architecture', credits: 4 },
    { code: 'CS3004', name: 'Database Management Systems & SQL', credits: 3 },
    { code: 'CS3005', name: 'Software Engineering & Agile Lifecycle', credits: 3 },
  ],
  ECE: [
    { code: 'EC3001', name: 'Electronic Devices & Semiconductor Circuits', credits: 4 },
    { code: 'EC3002', name: 'Signals, Systems & Transforms', credits: 4 },
    { code: 'EC3003', name: 'Digital Electronics & HDL Design', credits: 4 },
    { code: 'EC3004', name: 'Electric Circuits & Network Analysis', credits: 3 },
    { code: 'EC3005', name: 'Electromagnetic Field Theory', credits: 3 },
  ],
  EEE: [
    { code: 'EE3001', name: 'DC Machines & Transformers', credits: 4 },
    { code: 'EE3002', name: 'Analog Electronic Circuits', credits: 4 },
    { code: 'EE3003', name: 'Electromagnetic Fields & Waves', credits: 4 },
    { code: 'EE3004', name: 'Electrical Circuit Analysis', credits: 3 },
    { code: 'EE3005', name: 'Digital Systems & HDL', credits: 3 },
  ],
  ADS: [
    { code: 'AD3001', name: 'Statistical Foundations for Data Science', credits: 4 },
    { code: 'AD3002', name: 'Data Structures & Algorithms with Python', credits: 4 },
    { code: 'AD3003', name: 'Linear Algebra for Machine Learning', credits: 4 },
    { code: 'AD3004', name: 'Database Systems & Data Warehousing', credits: 3 },
    { code: 'AD3005', name: 'Computational Thinking & Ethics', credits: 3 },
  ],
  DEFAULT: [
    { code: 'EN3001', name: 'Applied Engineering Mathematics III', credits: 4 },
    { code: 'EN3002', name: 'Core Departmental Technology I', credits: 4 },
    { code: 'EN3003', name: 'Core Departmental Technology II', credits: 4 },
    { code: 'EN3004', name: 'Applied Instruments & Measurement', credits: 3 },
    { code: 'EN3005', name: 'Engineering Design Principles', credits: 3 },
  ]
};

const SEMESTER_4_CORE = {
  CSE: [
    { code: 'CS4001', name: 'Operating Systems & Kernel Virtualization', credits: 4 },
    { code: 'CS4002', name: 'Design & Analysis of Algorithms', credits: 4 },
    { code: 'CS4003', name: 'Theory of Computation & Automata', credits: 4 },
    { code: 'CS4004', name: 'Microprocessors & Interfacing Systems', credits: 3 },
    { code: 'CS4005', name: 'Computer Networks Fundamentals', credits: 3 },
  ],
  ECE: [
    { code: 'EC4001', name: 'Linear Integrated Circuits & Op-Amps', credits: 4 },
    { code: 'EC4002', name: 'Analog & Digital Communication Systems', credits: 4 },
    { code: 'EC4003', name: 'Microcontrollers & Embedded Architectures', credits: 4 },
    { code: 'EC4004', name: 'Transmission Lines & Waveguides', credits: 3 },
    { code: 'EC4005', name: 'Control Systems Engineering', credits: 3 },
  ],
  EEE: [
    { code: 'EE4001', name: 'AC Machines & Synchronous Drives', credits: 4 },
    { code: 'EE4002', name: 'Transmission & Distribution Systems', credits: 4 },
    { code: 'EE4003', name: 'Linear Control Systems', credits: 4 },
    { code: 'EE4004', name: 'Microprocessor Architecture & Applications', credits: 3 },
    { code: 'EE4005', name: 'Electrical Measurements & Instrumentation', credits: 3 },
  ],
  DEFAULT: [
    { code: 'EN4001', name: 'Applied Numerical Analysis & Statistics', credits: 4 },
    { code: 'EN4002', name: 'Intermediate Discipline Core Paper I', credits: 4 },
    { code: 'EN4003', name: 'Intermediate Discipline Core Paper II', credits: 4 },
    { code: 'EN4004', name: 'Systems Engineering & Control', credits: 3 },
    { code: 'EN4005', name: 'Modern Industrial Instrumentation', credits: 3 },
  ]
};

const SEMESTER_5_ACTIVE = {
  CSE: [
    { code: 'CS8001', name: 'Advanced Distributed Systems', credits: 4 },
    { code: 'CS8002', name: 'Cloud Infrastructure & DevOps', credits: 4 },
    { code: 'CS8003', name: 'Machine Learning & Neural Nets', credits: 4 },
    { code: 'CS8004', name: 'Information & Network Security', credits: 3 },
    { code: 'CS8005', name: 'Full-Stack Software Architecture', credits: 4 },
  ],
  ECE: [
    { code: 'EC8001', name: 'VLSI System Architecture & CMOS', credits: 4 },
    { code: 'EC8002', name: 'Digital Signal Processing (DSP)', credits: 4 },
    { code: 'EC8003', name: 'RF & Microwave Telecommunications', credits: 4 },
    { code: 'EC8004', name: 'Embedded ARM Microcontrollers', credits: 3 },
    { code: 'EC8005', name: 'Electromagnetic Fields & Waves', credits: 4 },
  ],
  EEE: [
    { code: 'EE8001', name: 'High-Voltage Power Transmission', credits: 4 },
    { code: 'EE8002', name: 'Power Electronics & Inverter Drives', credits: 4 },
    { code: 'EE8003', name: 'Modern Control Systems Engineering', credits: 4 },
    { code: 'EE8004', name: 'Renewable Microgrids & Storage', credits: 3 },
    { code: 'EE8005', name: 'Electrical Machine Design & Analysis', credits: 4 },
  ],
  ADS: [
    { code: 'AD8001', name: 'Deep Learning & Neural Architectures', credits: 4 },
    { code: 'AD8002', name: 'Natural Language Processing (LLMs)', credits: 4 },
    { code: 'AD8003', name: 'Distributed Big Data Analytics', credits: 4 },
    { code: 'AD8004', name: 'Computer Vision & Visual Perception', credits: 3 },
    { code: 'AD8005', name: 'Reinforcement Learning & Decision Systems', credits: 4 },
  ],
  IT: [
    { code: 'IT8001', name: 'Enterprise Cloud Architecture', credits: 4 },
    { code: 'IT8002', name: 'Applied Cryptography & Cyber Defense', credits: 4 },
    { code: 'IT8003', name: 'Distributed Databases & NoSQL', credits: 4 },
    { code: 'IT8004', name: 'Agile Software Engineering & DevOps', credits: 3 },
    { code: 'IT8005', name: 'Mobile Application Engineering', credits: 4 },
  ],
  CN: [
    { code: 'CN8001', name: 'Advanced Routing & Switching Protocols', credits: 4 },
    { code: 'CN8002', name: 'Software Defined Networks (SDN/NFV)', credits: 4 },
    { code: 'CN8003', name: 'Wireless Mesh & 5G Architectures', credits: 4 },
    { code: 'CN8004', name: 'Network Penetration Testing & Defense', credits: 3 },
    { code: 'CN8005', name: 'Optical Fiber Communications', credits: 4 },
  ],
  CC: [
    { code: 'CC8001', name: 'Cloud Virtualization & Hypervisors', credits: 4 },
    { code: 'CC8002', name: 'Kubernetes Cluster Orchestration', credits: 4 },
    { code: 'CC8003', name: 'Multi-Cloud Architecture & Terraform', credits: 4 },
    { code: 'CC8004', name: 'Serverless Computing & Microservices', credits: 3 },
    { code: 'CC8005', name: 'Cloud Security & Compliance Frameworks', credits: 4 },
  ],
  MECH: [
    { code: 'ME8001', name: 'Advanced Engineering Thermodynamics', credits: 4 },
    { code: 'ME8002', name: 'Computational Fluid Dynamics (CFD)', credits: 4 },
    { code: 'ME8003', name: 'Finite Element Analysis (FEA/ANSYS)', credits: 4 },
    { code: 'ME8004', name: 'Robotics & Industrial Automation', credits: 3 },
    { code: 'ME8005', name: 'Mechanical Vibrations & Noise Control', credits: 4 },
  ],
  CIVIL: [
    { code: 'CE8001', name: 'Design of Prestressed Concrete Structures', credits: 4 },
    { code: 'CE8002', name: 'Geotechnical Earthquake Engineering', credits: 4 },
    { code: 'CE8003', name: 'Hydrology & Water Resource Management', credits: 4 },
    { code: 'CE8004', name: 'Transportation & Highway Infrastructure', credits: 3 },
    { code: 'CE8005', name: 'Environmental Impact & Green Buildings', credits: 4 },
  ],
};

// Helper: Retrieve subjects for any semester number
function getSubjectsForSemester(deptCode, semNumber) {
  if (semNumber === 1 || semNumber === 2) {
    return FOUNDATION_SEMESTER_SUBJECTS[semNumber];
  }
  if (semNumber === 3) {
    return SEMESTER_3_CORE[deptCode] || SEMESTER_3_CORE.CSE;
  }
  if (semNumber === 4) {
    return SEMESTER_4_CORE[deptCode] || SEMESTER_4_CORE.CSE;
  }
  // Sem 5 or higher
  return SEMESTER_5_ACTIVE[deptCode] || SEMESTER_5_ACTIVE.CSE;
}

// =============================================================================
// ENRICHMENT HELPER: Generates high-fidelity academic transcript for any student
// =============================================================================
function enrichStudentProfile(student, department) {
  if (!student) return null;

  const deptCode = department?.code || 'CSE';
  const totalInDept = department?.stats?.students || 480;
  const isHighPerformer = student.cgpa >= 8.5;
  const isWarning = student.cgpa < 7.5 || student.attendance < 75;

  // 1. Pursuing Year & Degree Level
  const pursuingYear = student.year?.includes('4th') ? '4th Year' :
                       student.year?.includes('3rd') ? '3rd Year' :
                       student.year?.includes('2nd') ? '2nd Year' : '1st Year';
  const academicStage = pursuingYear === '4th Year' ? 'Senior Standing' :
                        pursuingYear === '3rd Year' ? 'Junior Standing' :
                        pursuingYear === '2nd Year' ? 'Sophomore Standing' : 'Freshman Standing';

  // Base Semester: 1st Year -> Sem 1, 2nd Year -> Sem 3, 3rd Year -> Sem 5, 4th Year -> Sem 7
  const baseSem = student.year?.includes('4th') ? 7 : student.year?.includes('3rd') ? 5 : student.year?.includes('2nd') ? 3 : 1;
  const currentSGPA = parseFloat((student.cgpa + (isHighPerformer ? 0.12 : isWarning ? -0.22 : 0.05)).toFixed(2));

  // Char code sum for deterministic generation
  const charCodeSum = (student.usn || student.name || '00').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

  // 2. Admission Category & Lateral Entry Determination
  // Students who completed 11th & 12th join directly into 2nd Year (Sem 3) and need only 2 years
  const isLateralEntry =
    student.admissionType === 'Lateral Entry' ||
    student.isLateralEntry === true ||
    student.rollNo?.endsWith('LE') ||
    student.usn?.includes('015') || // Devendra Patel
    student.usn?.includes('022') || // Rahul Varma
    student.usn?.includes('028') || // Harish Babu
    student.usn?.includes('018') || // Vimal Raj / Meera Nambeesan
    student.usn?.includes('019');   // Karthika Menon

  const admissionType = isLateralEntry ? 'Lateral Entry' : (student.admissionType || 'Regular');
  const entrySemester = isLateralEntry ? 3 : 1;
  const entryYear = isLateralEntry ? 'Direct 2nd Year (Semester 3)' : '1st Year (Semester 1)';
  const totalProgramDuration = isLateralEntry ? '2 Years (Sem 3 to 6)' : '3 Years (Sem 1 to 6)';

  // 3. Roll Number
  const rollNo = student.rollNo || (
    isLateralEntry
      ? `24${deptCode}0${(charCodeSum % 30) + 40}LE`
      : `24${deptCode}0${String((charCodeSum % 50) + 1).padStart(2, '0')}`
  );

  // 4. Date of Birth (DOB) and Age
  const birthYear = isLateralEntry
    ? (baseSem === 7 ? 2003 : baseSem === 5 ? 2004 : 2005)
    : (baseSem === 7 ? 2004 : baseSem === 5 ? 2005 : baseSem === 3 ? 2006 : 2007);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const birthMonth = months[(charCodeSum + 4) % 12];
  const birthDay = ((charCodeSum * 5) % 27) + 1;
  const dob = student.dob || `${String(birthDay).padStart(2, '0')}-${birthMonth}-${birthYear}`;
  const age = 2026 - birthYear;

  // 5. Community / Statutory Category
  const COMMUNITIES = ['OC', 'BC', 'MBC', 'BCM', 'SC', 'SCA', 'ST'];
  const community = student.community || COMMUNITIES[charCodeSum % COMMUNITIES.length];

  // 6. Pre-Admission Prior Education Record
  const defaultTenthPct = (88 + (charCodeSum % 10) + ((charCodeSum % 7) * 0.1)).toFixed(1);
  const defaultTenthYear = birthYear + 16;
  const defaultTwelfthPct = (87 + ((charCodeSum + 3) % 11) + ((charCodeSum % 5) * 0.1)).toFixed(1);
  const defaultTwelfthYear = defaultTenthYear + 2;

  const priorEducation = student.priorEducation || {
    tenthSchool: student.tenthSchool || (isHighPerformer ? "St. John's Matriculation Higher Secondary School, Chennai" : "Government Higher Secondary School, Salem"),
    tenthBoard: student.tenthBoard || (charCodeSum % 2 === 0 ? "State Board (SSLC)" : "CBSE"),
    tenthPercentage: student.tenthPercentage || `${defaultTenthPct}%`,
    tenthPassingYear: student.tenthPassingYear || defaultTenthYear,
    ...(isLateralEntry ? {
      twelfthSchool: student.twelfthSchool || "Sri Ramakrishna Model Higher Secondary School, Coimbatore",
      twelfthBoard: student.twelfthBoard || "State Board (HSC Academic - PCM/CS)",
      twelfthPercentage: student.twelfthPercentage || `${defaultTwelfthPct}%`,
      twelfthPassingYear: student.twelfthPassingYear || defaultTwelfthYear,
      lateralEligibilityGroup: "Physics, Chemistry, Mathematics (PCM) & Computer Science",
      exemptionStatus: "1st Year (Sem 1 & 2) Statutorily Waived under DOTE & AICTE Regulations § 3.2"
    } : {})
  };

  // 7. Department Rank Calculation (Deterministic based on CGPA)
  let deptRank;
  if (student.cgpa >= 9.8) deptRank = 1;
  else if (student.cgpa >= 9.6) deptRank = 2;
  else if (student.cgpa >= 9.4) deptRank = 3;
  else if (student.cgpa >= 9.2) deptRank = 6;
  else if (student.cgpa >= 9.0) deptRank = 11;
  else if (student.cgpa >= 8.8) deptRank = 18;
  else if (student.cgpa >= 8.5) deptRank = 32;
  else if (student.cgpa >= 8.2) deptRank = 54;
  else if (student.cgpa >= 7.8) deptRank = 89;
  else if (student.cgpa >= 7.5) deptRank = 124;
  else if (student.cgpa >= 7.0) deptRank = 178;
  else if (student.cgpa >= 6.5) deptRank = 265;
  else deptRank = 320;

  // 8. Historical SGPA Trajectory & Multi-Semester Marks Generator
  const sgpaHistory = [];
  const semesterMarksBySem = {};
  const allSemesters = [];

  for (let s = 1; s <= baseSem; s++) {
    allSemesters.push(s);

    if (isLateralEntry && (s === 1 || s === 2)) {
      // Semester 1 & 2 are statutorily exempted for Lateral Entry students
      sgpaHistory.push({
        sem: `Sem ${s}`,
        semNum: s,
        sgpa: null,
        isExempted: true,
        status: 'Exempted (12th Lateral Entry)'
      });

      semesterMarksBySem[s] = {
        semNum: s,
        semName: `Semester ${s} (Exempted)`,
        sgpa: null,
        isExempted: true,
        exemptionTitle: `Semester ${s} Statutorily Waived via Direct Lateral Entry`,
        exemptionReason: `Student completed 10th Standard in ${priorEducation.tenthPassingYear} (${priorEducation.tenthPercentage}), then completed 11th & 12th Grade (HSC Academic) in ${priorEducation.twelfthPassingYear || defaultTwelfthYear} (${priorEducation.twelfthPercentage || '89%'}) with Mathematics, Physics & Chemistry. In accordance with State DOTE and AICTE Lateral Entry Regulations § 3.2, 1st Year (Semesters 1 & 2) is waived with full credit transfer (24 Institutional Credits Transferred). Curricular evaluation and SGPA scoring commenced directly in Semester 3.`,
        creditsTransferred: 24,
        totalCredits: 24,
        marks: []
      };
    } else {
      const semScore = s === baseSem
        ? currentSGPA
        : parseFloat((student.cgpa - (baseSem - s) * 0.15 + (s % 2 === 0 ? 0.08 : -0.04)).toFixed(2));
      
      sgpaHistory.push({
        sem: `Sem ${s}`,
        semNum: s,
        sgpa: Math.min(10, Math.max(5.5, semScore)),
        isExempted: false,
        status: s === baseSem ? 'Current' : 'Completed'
      });

      // Generate course marks for semester `s`
      const semSubjects = getSubjectsForSemester(deptCode, s);
      let totalCredits = 0;
      const marks = semSubjects.map((sub, idx) => {
        totalCredits += sub.credits;
        let intMarks, extMarks;
        if (isHighPerformer) {
          intMarks = Math.min(40, Math.round(36 + ((idx + s) * 0.7) % 4));
          extMarks = Math.min(60, Math.round(53 + ((idx + s) * 1.3) % 7));
        } else if (isWarning) {
          intMarks = Math.max(20, Math.round(24 + ((idx + s) * 1.5) % 8));
          extMarks = Math.max(28, Math.round(33 + ((idx + s) * 2.1) % 12));
        } else {
          intMarks = Math.round(32 + ((idx + s) * 0.9) % 5);
          extMarks = Math.round(45 + ((idx + s) * 1.4) % 9);
        }
        const total = intMarks + extMarks;
        let grade = 'B';
        let gp = 6.0;
        if (total >= 90) { grade = 'O'; gp = 10.0; }
        else if (total >= 80) { grade = 'A+'; gp = 9.0; }
        else if (total >= 70) { grade = 'A'; gp = 8.0; }
        else if (total >= 60) { grade = 'B+'; gp = 7.0; }
        else if (total >= 50) { grade = 'B'; gp = 6.0; }
        else { grade = 'RA'; gp = 0.0; }

        return {
          code: sub.code,
          subject: sub.name,
          credits: sub.credits,
          internal: intMarks,
          external: extMarks,
          total,
          grade,
          gp
        };
      });

      semesterMarksBySem[s] = {
        semNum: s,
        semName: `Semester ${s}`,
        sgpa: semScore,
        isExempted: false,
        totalCredits,
        marks
      };
    }
  }

  // 4. Continuous Internal Assessment (CIA) Marks for active term
  const activeSubjects = getSubjectsForSemester(deptCode, baseSem);
  const internalMarks = activeSubjects.map((sub, idx) => {
    let cat1, cat2, quiz;
    if (isHighPerformer) {
      cat1 = Math.min(50, Math.round(46 + (idx % 4)));
      cat2 = Math.min(50, Math.round(47 + ((idx + 1) % 3)));
      quiz = Math.min(20, Math.round(19 + (idx % 2)));
    } else if (isWarning) {
      cat1 = Math.max(22, Math.round(31 + (idx % 6)));
      cat2 = Math.max(20, Math.round(29 + (idx % 5)));
      quiz = Math.max(10, Math.round(13 + (idx % 4)));
    } else {
      cat1 = Math.round(40 + (idx % 5));
      cat2 = Math.round(42 + ((idx + 2) % 4));
      quiz = Math.round(17 + (idx % 3));
    }
    const normalizedAvg = Math.round(((cat1 / 50) * 15) + ((cat2 / 50) * 15) + ((quiz / 20) * 10)); // out of 40
    return {
      code: sub.code,
      name: sub.name,
      cat1: `${cat1}/50`,
      cat2: `${cat2}/50`,
      quiz: `${quiz}/20`,
      normalized: `${normalizedAvg}/40`,
      grade: normalizedAvg >= 36 ? 'O' : normalizedAvg >= 32 ? 'A+' : normalizedAvg >= 28 ? 'A' : normalizedAvg >= 24 ? 'B+' : 'B'
    };
  });

  // 5. Subject-Wise Attendance Breakdown
  const totalConducted = 48;
  const attendanceBreakdown = activeSubjects.map((sub, idx) => {
    const variance = (idx % 3 === 0 ? 2 : idx % 2 === 0 ? -2 : 1);
    const subPct = Math.min(100, Math.max(55, Math.round(student.attendance + variance)));
    const attended = Math.round((subPct / 100) * totalConducted);
    return {
      code: sub.code,
      name: sub.name,
      percentage: subPct,
      attended,
      conducted: totalConducted,
      status: subPct >= 85 ? 'Safe' : subPct >= 75 ? 'Statutory Safe' : subPct >= 65 ? 'Condonation Watch' : 'Critical Shortage'
    };
  });

  // 6. Extracurricular Honors & Achievements
  const defaultAchievements = isHighPerformer ? [
    '🥇 1st Place — National Smart India Hackathon 2025 (AI Disaster Routing System)',
    '📄 Published IEEE Conference Paper: "Evaluating Raft Consensus over Distributed Edge Nodes"',
    '🎖️ Recipient of Dean\'s Merit Scholarship (3 Consecutive Semesters)',
    '💻 LeetCode Guardian Rating 2150+ (Top 1.5% Worldwide)',
    '🤝 Lead Technical Coordinator, Google Developer Student Club (GDSC)'
  ] : isWarning ? [
    '🏅 Participant — Intra-College Project Expo 2025 (IoT Weather Station)',
    '🤝 Active Member — Youth Red Cross Society & NSS Volunteer Wing',
    '📜 Completed NPTEL Certification in Cloud Basics & Python'
  ] : [
    '🥈 2nd Place — State Inter-College Hackathon (Web3 Decentralized Identity)',
    '📜 Certified AWS Solutions Architect — Associate (Credential ID: AWS-89214)',
    '🤝 Core Member — Institutional Open Source Software Club'
  ];

  // 7. Macro KPI Internals Avg
  const avgInternal = Math.round(
    internalMarks.reduce((acc, curr) => acc + (parseInt(curr.normalized) / 40) * 100, 0) / internalMarks.length
  );

  // 8. Student & Parent / Guardian Contact Details
  const nameParts = student.name.split(' ');
  const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : 'Kumar';
  const PARENT_PREFIXES = ['Mr. Rajesh', 'Mr. Ramesh', 'Mr. Suresh', 'Mr. Anand', 'Mr. Vijay', 'Mrs. Lakshmi', 'Mr. Narayanan', 'Mr. Sundar', 'Mrs. Radhika'];
  const prefixIdx = charCodeSum % PARENT_PREFIXES.length;
  const parentPrefix = PARENT_PREFIXES[prefixIdx];
  const parentRelation = parentPrefix.startsWith('Mrs.') ? 'Mother' : 'Father';
  const parentName = `${parentPrefix} ${lastName}`;
  const studentPhone = `+91 98401 ${String(Math.floor(10000 + (student.cgpa * 8321) % 89999)).padStart(5, '0')}`;
  const studentEmail = `${student.name.toLowerCase().replace(/[^a-z0-9]/g, '.')}@institution.edu`;
  const parentPhone = `+91 98402 ${String(Math.floor(10000 + (student.cgpa * 9143 + charCodeSum) % 89999)).padStart(5, '0')}`;

  return {
    ...student,
    gender: student.gender || (student.name?.match(/Ananya|Kavya|Nisha|Divya|Pooja|Karthika|Tanvi|Sneha|Harini|Deepthi|Meera|Aishwarya|Sanjana/i) ? 'Female' : 'Male'),
    rollNo,
    dob,
    age,
    community,
    admissionType,
    isLateralEntry,
    entrySemester,
    entryYear,
    totalProgramDuration,
    priorEducation,
    pursuingYear,
    academicStage,
    baseSem,
    deptRank,
    totalInDept,
    departmentName: department?.name || 'Engineering',
    semester: `Semester ${baseSem}`,
    advisor: department?.hod?.name || 'Dr. K. Ramanathan, Ph.D.',
    feeStatus: isWarning && student.cgpa < 7.0 ? 'Pending Dues: ₹12,500' : 'Fully Paid • Zero Dues',
    studentEmail,
    studentPhone,
    email: studentEmail,
    phone: studentPhone,
    parentName,
    parentRelation,
    parentPhone,
    sgpa: currentSGPA,
    internalMarksAvg: avgInternal,
    sgpaHistory,
    allSemesters,
    semesterMarksBySem,
    semesterMarks: semesterMarksBySem[baseSem]?.marks || [],
    internalMarks,
    attendanceBreakdown,
    achievements: defaultAchievements,
  };
}

export function StudentProfileModal({ student, department, isOpen, onClose }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('semesterMarks');
  const [selectedSemView, setSelectedSemView] = useState(null);

  const data = enrichStudentProfile(student, department);

  // Reset selected semester view to active semester when modal opens or student changes
  useEffect(() => {
    if (data?.baseSem) {
      setSelectedSemView(data.baseSem);
    }
  }, [student?.usn, data?.baseSem]);

  // Close on ESC
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !student || !data) return null;

  // Active semester marks to display in Tab 1
  const activeSemData = (selectedSemView && data.semesterMarksBySem[selectedSemView]) || data.semesterMarksBySem[data.baseSem] || Object.values(data.semesterMarksBySem)[0] || { marks: [] };

  // Quick Initials
  const initials = data.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  // Route to AI Assistant with automatic prompt payload
  const handleLaunchAIAssistant = () => {
    const admissionRouteDesc = data.isLateralEntry
      ? `Direct Lateral Entry into 2nd Year (Semester 3) after completing 11th & 12th Std (HSC PCM with ${data.priorEducation?.twelfthPercentage}). Semesters 1 & 2 statutorily waived with 24 credits.`
      : `Regular Admission into 1st Year (Semester 1) after 10th Std SSLC (${data.priorEducation?.tenthPercentage}). Full 3-year diploma curriculum.`;

    const schoolingDesc = data.isLateralEntry
      ? `10th: ${data.priorEducation?.tenthSchool} (${data.priorEducation?.tenthPercentage}, ${data.priorEducation?.tenthBoard}, ${data.priorEducation?.tenthPassingYear}) | 12th: ${data.priorEducation?.twelfthSchool} (${data.priorEducation?.twelfthPercentage}, ${data.priorEducation?.twelfthBoard}, ${data.priorEducation?.twelfthPassingYear})`
      : `10th: ${data.priorEducation?.tenthSchool} (${data.priorEducation?.tenthPercentage}, ${data.priorEducation?.tenthBoard}, ${data.priorEducation?.tenthPassingYear})`;

    const promptText = `Hello Sara, please provide a comprehensive academic diagnostic status report for student ${data.name} (USN: ${data.usn}, Roll No: ${data.rollNo}, DOB: ${data.dob} [Age: ${data.age}], Community: ${data.community}), currently pursuing ${data.pursuingYear} (${data.semester}) in ${data.departmentName}. Admission Route: ${data.admissionType} — ${admissionRouteDesc}. Pre-Admission Schooling Record: ${schoolingDesc}. The student holds Department Rank #${data.deptRank} of ${data.totalInDept} with a Cumulative CGPA of ${data.cgpa}, Current SGPA of ${data.sgpa}, Term Attendance of ${data.attendance}%, and is in "${data.status}" status. Student Contact: ${data.studentPhone} (${data.studentEmail}). Parent / Guardian: ${data.parentName} (${data.parentRelation}, Phone: ${data.parentPhone}). Detail their risk category, subject-level strengths/weaknesses, statutory UGC/DOTE attendance compliance, and personalized exam preparation & Pomodoro study recommendations tailored to ${data.pursuingYear} standing.`;

    onClose();
    navigate('/ai-assistant', {
      state: {
        studentPrompt: promptText,
        student: data
      }
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/75 dark:bg-black/85 backdrop-blur-sm transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog Card (Spacious max-w-4xl & max-h-[92vh] for optimal viewing length) */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-modal-title"
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl transition-all duration-200 overflow-hidden my-auto animate-in fade-in zoom-in-95"
      >
        {/* =================================================================== */}
        {/* MODAL HEADER: Identity, Avatar, Standing, Rank & Close Button      */}
        {/* =================================================================== */}
        <div className="relative px-6 py-5 bg-gradient-to-r from-slate-50 via-white to-slate-50 dark:from-slate-850 dark:via-slate-900 dark:to-slate-850 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-start gap-4">
            {/* Student Avatar Initials */}
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-cyan-500 text-white flex items-center justify-center text-xl font-black shadow-md border-2 border-white dark:border-slate-800">
                {initials}
              </div>
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" title="Enrolled & Active" />
            </div>

            {/* Student Identity Metadata */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="student-modal-title" className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {data.name}
                </h2>
                
                {/* Pursuing Year Badge */}
                <Badge variant="brand" size="sm">
                  Pursuing {data.pursuingYear}
                </Badge>

                {/* Gender Badge */}
                <span className={cn(
                  "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border",
                  data.gender === 'Female'
                    ? "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30"
                    : "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30"
                )}>
                  {data.gender === 'Female' ? '♀ Female' : '♂ Male'}
                </span>

                {/* Admission Route Badge */}
                {data.isLateralEntry ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                    <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    ⚡ Direct Lateral Entry (2nd Yr / Sem 3)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                    <GraduationCap className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    Regular Entry (10th Std Route)
                  </span>
                )}

                {/* Department Rank Badge */}
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                  <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  Dept Rank #{data.deptRank} of {data.totalInDept}
                </span>

                {/* Academic Standing Badge */}
                <Badge
                  variant={
                    data.status === "Dean's List" ? "purple" :
                    data.status === "Good Standing" ? "success" : "danger"
                  }
                  size="sm"
                  dot
                >
                  {data.status}
                </Badge>
              </div>

              {/* Subtitle Identity Strip with Roll No, DOB, and Community */}
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>Roll No: <strong className="font-mono text-slate-900 dark:text-slate-100">{data.rollNo}</strong></span>
                <span className="text-slate-300 dark:text-slate-600">&bull;</span>
                <span>USN: <strong className="font-mono text-brand-600 dark:text-brand-400">{data.usn}</strong></span>
                <span className="text-slate-300 dark:text-slate-600">&bull;</span>
                <span>DOB: <strong className="text-slate-900 dark:text-slate-100">{data.dob}</strong> (Age {data.age})</span>
                <span className="text-slate-300 dark:text-slate-600">&bull;</span>
                <span>Community: <strong className="text-purple-600 dark:text-purple-400">{data.community}</strong></span>
                <span className="text-slate-300 dark:text-slate-600">&bull;</span>
                <span>{data.semester} ({data.section})</span>
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-500" />
                  Advisor: {data.advisor}
                </span>
                <span className="flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  Track: {data.totalProgramDuration}
                </span>
                <span className="flex items-center gap-1">
                  <span className={cn(
                    "px-1.5 py-0.5 rounded text-[10px] font-semibold",
                    data.feeStatus.includes('Zero') ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  )}>
                    {data.feeStatus}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Close Action & Institutional Badge */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/80 shadow-xs">
              <div className="w-5 h-5 rounded bg-white p-0.5 border border-blue-900/20 shrink-0 flex items-center justify-center overflow-hidden">
                <img src="/psg-ptc-logo.png" alt="PSG PTC" className="w-full h-full object-contain" />
              </div>
              <span className="text-[11px] font-bold text-blue-900 dark:text-blue-200 font-sans">
                PSG PTC
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* MODAL BODY (Scrollable Dossier with Generous Height)                */}
        {/* =================================================================== */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* =================================================================== */}
          {/* 1. PRE-ADMISSION EDUCATIONAL DOSSIER & STATUTORY IDENTITY           */}
          {/* =================================================================== */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <span>Pre-Admission Educational Record & Statutory Identity</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Secondary schooling, 10th/12th board scores, and statutory admission pathway
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {data.isLateralEntry ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                    <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    ⚡ Direct Lateral Entry (2-Year Track)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                    <GraduationCap className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    Regular Admission (3-Year Track)
                  </span>
                )}
              </div>
            </div>

            {/* 4 Identity Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-brand-500" />
                  Date of Birth (DOB)
                </span>
                <span className="font-bold text-slate-900 dark:text-slate-100 block text-sm">
                  {data.dob}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block">
                  Age: {data.age} Years &bull; Verified
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1">
                  <Hash className="w-3.5 h-3.5 text-indigo-500" />
                  Institutional Roll No
                </span>
                <span className="font-mono font-bold text-brand-600 dark:text-brand-400 block text-sm">
                  {data.rollNo}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block">
                  Class Register Roster ID
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-500" />
                  Community Category
                </span>
                <span className="font-bold text-slate-900 dark:text-slate-100 block text-sm">
                  {data.community}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block">
                  Statutory Quota Verified
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  Entry Pathway & Stage
                </span>
                <span className="font-bold text-slate-900 dark:text-slate-100 block text-sm">
                  {data.entryYear}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium block">
                  Duration: {data.totalProgramDuration}
                </span>
              </div>
            </div>

            {/* Schooling Background Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {/* 10th Standard Schooling Dossier */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <School className="w-4 h-4 text-blue-500" />
                    10th Grade / SSLC Schooling Record
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                    {data.priorEducation?.tenthPercentage}
                  </span>
                </div>
                <div className="text-xs space-y-1.5 text-slate-600 dark:text-slate-400">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Passed out School Name</span>
                    <strong className="text-slate-800 dark:text-slate-200 text-xs">
                      {data.priorEducation?.tenthSchool}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100 dark:border-slate-800">
                    <span>Board: <strong className="text-slate-700 dark:text-slate-300">{data.priorEducation?.tenthBoard}</strong></span>
                    <span>Year: <strong className="font-mono text-slate-700 dark:text-slate-300">{data.priorEducation?.tenthPassingYear}</strong></span>
                  </div>
                </div>
              </div>

              {/* 12th Grade Dossier (for Lateral Entry) or Regular 3-Year Path Notice */}
              {data.isLateralEntry ? (
                <div className="p-3.5 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-900 dark:text-purple-200 flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      12th Grade / HSC Record (Lateral Entry Route)
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                      {data.priorEducation?.twelfthPercentage || '89.5%'}
                    </span>
                  </div>
                  <div className="text-xs space-y-1.5 text-slate-600 dark:text-slate-400">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Higher Secondary School</span>
                      <strong className="text-slate-800 dark:text-slate-200 text-xs">
                        {data.priorEducation?.twelfthSchool || 'State Model Higher Secondary School, Coimbatore'}
                      </strong>
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-purple-200/50 dark:border-purple-800/30">
                      <span>Stream: <strong className="text-slate-700 dark:text-slate-300">{data.priorEducation?.lateralEligibilityGroup || 'Physics, Chemistry, Maths & CS'}</strong></span>
                      <span>HSC Year: <strong className="font-mono text-slate-700 dark:text-slate-300">{data.priorEducation?.twelfthPassingYear || 2022}</strong></span>
                    </div>
                    <div className="text-[10px] text-amber-700 dark:text-amber-300 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20 mt-1 leading-relaxed">
                      ⚡ <strong>Direct 2nd Year Privilege:</strong> Completed 11th & 12th grade &bull; Directly entered 2nd Year (Semester 3) &bull; Waived 1st Year (Sem 1 & 2) &bull; Needs only <strong>2 years</strong> to graduate!
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-brand-500" />
                      Regular 10th Matriculation Pathway (3-Year Track)
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Student enrolled directly after completing 10th standard SSLC. Enrolled into 1st Year (Semester 1) foundational coursework, completing the full <strong>3-year duration</strong> across Semesters 1 through 6.
                    </p>
                  </div>
                  <div className="mt-2 text-[10px] text-brand-700 dark:text-brand-300 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Complete 6-Semester Comprehensive Diploma Curriculum</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 2. STUDENT & PARENT / GUARDIAN CONTACT DIRECTORY STRIP */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850/80 border border-slate-200 dark:border-slate-800">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Student Direct Contact */}
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-brand-500" />
                    Student Direct Contact
                  </span>
                  <Badge variant="teal" size="sm">Primary</Badge>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 text-[11px] flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                      Phone:
                    </span>
                    <a
                      href={`tel:${data.studentPhone}`}
                      className="font-mono font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                    >
                      {data.studentPhone}
                    </a>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 text-[11px] flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                      Email:
                    </span>
                    <a
                      href={`mailto:${data.studentEmail}`}
                      className="font-mono text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 hover:underline truncate max-w-[200px]"
                      title={data.studentEmail}
                    >
                      {data.studentEmail}
                    </a>
                  </div>
                </div>
              </div>

              {/* Parent / Emergency Guardian Contact */}
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-indigo-500" />
                    Parent / Emergency Guardian
                  </span>
                  <Badge variant={data.attendance < 75 ? "danger" : "blue"} size="sm">
                    {data.parentRelation}
                  </Badge>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 text-[11px] flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      Parent Name:
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {data.parentName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 text-[11px] flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      Parent Phone:
                    </span>
                    <a
                      href={`tel:${data.parentPhone}`}
                      className="font-mono font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      {data.parentPhone}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. 4 MACRO KPIS STRIP (With Department Rank) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850/80 border border-slate-200 dark:border-slate-800 text-center">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">Cumulative CGPA</span>
              <span className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100">{typeof data.cgpa === 'number' ? data.cgpa.toFixed(2) : (Number(data.cgpa) || 0).toFixed(2)}</span>
              <span className="text-[10px] text-amber-600 dark:text-amber-400 block font-bold mt-0.5">
                🏆 Rank #{data.deptRank} of {data.totalInDept}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850/80 border border-slate-200 dark:border-slate-800 text-center">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">Current SGPA</span>
              <span className="text-xl font-bold font-mono text-brand-600 dark:text-brand-400">{typeof data.sgpa === 'number' ? data.sgpa.toFixed(2) : (Number(data.sgpa) || 0).toFixed(2)}</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold mt-0.5">{data.semester} Term</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850/80 border border-slate-200 dark:border-slate-800 text-center">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">Term Attendance</span>
              <span className={cn(
                "text-xl font-bold font-mono",
                data.attendance >= 85 ? "text-emerald-600 dark:text-emerald-400" :
                data.attendance >= 75 ? "text-blue-600 dark:text-blue-400" : "text-rose-600 dark:text-rose-400"
              )}>
                {data.attendance}%
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold mt-0.5">UGC Min: 75%</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850/80 border border-slate-200 dark:border-slate-800 text-center">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">Internal Marks Avg</span>
              <span className="text-xl font-bold font-mono text-indigo-600 dark:text-indigo-400">{data.internalMarksAvg}%</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold mt-0.5">CAT 1 & 2 + Quiz</span>
            </div>
          </div>

          {/* 3. HIGH-IMPACT AI CO-PILOT CALLOUT BANNER (Only in upper body) */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-brand-500/10 via-indigo-500/10 to-teal-500/10 border border-brand-500/20 dark:border-brand-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-400 animate-pulse" />
                <h4 className="text-xs font-bold text-brand-700 dark:text-brand-300 uppercase tracking-wider">
                  Sara &bull; AI Academic Diagnostic Co-Pilot
                </h4>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Generate an instant AI assessment evaluating <strong>{data.name}</strong> (Rank #{data.deptRank})'s risk classification, semester credit progression, and personalized study interventions.
              </p>
            </div>

            <Button
              variant="brand"
              size="sm"
              icon={Sparkles}
              onClick={handleLaunchAIAssistant}
              className="shrink-0 shadow-glow-brand font-semibold text-xs py-2 px-4 whitespace-nowrap"
            >
              Ask Sara (AI Assistant)
            </Button>
          </div>

          {/* 4. DOSSIER TABS NAVIGATION */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-850 rounded-xl text-xs overflow-x-auto">
            <button
              onClick={() => setActiveTab('semesterMarks')}
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 rounded-lg font-medium transition-all whitespace-nowrap",
                activeTab === 'semesterMarks'
                  ? "bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm font-semibold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Semester-End Marks
            </button>

            <button
              onClick={() => setActiveTab('internalMarks')}
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 rounded-lg font-medium transition-all whitespace-nowrap",
                activeTab === 'internalMarks'
                  ? "bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm font-semibold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              <FileText className="w-3.5 h-3.5" />
              Internal Marks (CIA)
            </button>

            <button
              onClick={() => setActiveTab('attendance')}
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 rounded-lg font-medium transition-all whitespace-nowrap",
                activeTab === 'attendance'
                  ? "bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm font-semibold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Subject Attendance
            </button>

            <button
              onClick={() => setActiveTab('achievements')}
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 rounded-lg font-medium transition-all whitespace-nowrap",
                activeTab === 'achievements'
                  ? "bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm font-semibold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              <Award className="w-3.5 h-3.5" />
              Honors & Achievements
            </button>
          </div>

          {/* 5. TAB CONTENTS */}

          {/* TAB 1: SEMESTER-END MARKS (WITH PREVIOUS SEMESTER SWITCHER) */}
          {activeTab === 'semesterMarks' && (
            <div className="space-y-4">
              {/* Previous & Active Semester Selection Bar */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-brand-500" />
                    Semester Results:
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {data.allSemesters.map((semNum) => {
                      const semInfo = data.semesterMarksBySem[semNum];
                      return (
                        <button
                          key={semNum}
                          onClick={() => setSelectedSemView(semNum)}
                          className={cn(
                            "px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1",
                            selectedSemView === semNum
                              ? "bg-brand-600 text-white shadow-sm ring-2 ring-brand-500/20"
                              : semInfo?.isExempted
                              ? "bg-amber-500/10 dark:bg-amber-950/20 border border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
                              : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                          )}
                        >
                          <span>Sem {semNum}</span>
                          {semInfo?.isExempted ? (
                            <span className="text-[10px] font-normal opacity-90">(Exempted)</span>
                          ) : semNum === data.baseSem ? (
                            <span className="text-[10px] font-normal opacity-90">(Active)</span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono">
                  {activeSemData?.isExempted ? (
                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold border border-amber-500/30">
                      ⚡ Lateral Entry Credit Transfer
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-lg bg-brand-500/10 text-brand-700 dark:text-brand-300 font-bold border border-brand-500/20">
                      Sem {activeSemData?.semNum} SGPA: {typeof activeSemData?.sgpa === 'number' ? activeSemData.sgpa.toFixed(2) : 'N/A'}
                    </span>
                  )}
                  <span className="text-slate-500 dark:text-slate-400">
                    Credits: {activeSemData?.totalCredits || 24}
                  </span>
                </div>
              </div>

              {/* Course Marks Table or Lateral Entry Exemption Notice */}
              {activeSemData?.isExempted ? (
                <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-50/60 via-white to-purple-50/40 dark:from-slate-900 dark:via-slate-850 dark:to-purple-950/20 border border-amber-200 dark:border-amber-800/40 text-center space-y-3 shadow-sm">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center font-bold shadow-sm border border-amber-500/20">
                    <Zap className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5 max-w-xl mx-auto">
                    <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center justify-center gap-2">
                      <span>{activeSemData?.exemptionTitle || 'Statutory Waiver via Direct Lateral Entry'}</span>
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {activeSemData?.exemptionReason}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs font-mono">
                    <span className="px-3 py-1 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-500/20 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      +{activeSemData?.creditsTransferred || 24} Transfer Credits Approved
                    </span>
                    <span className="px-3 py-1 rounded-xl bg-brand-500/10 text-brand-700 dark:text-brand-300 font-semibold border border-brand-500/20">
                      Direct 2nd Year (Semester 3) Fast-Track Pathway
                    </span>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-850/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase text-[10px]">
                        <th className="py-2.5 px-3">Course Subject</th>
                        <th className="py-2.5 px-3 text-center">Credits</th>
                        <th className="py-2.5 px-3 text-center">Internal (40)</th>
                        <th className="py-2.5 px-3 text-center">External (60)</th>
                        <th className="py-2.5 px-3 text-center">Total (100)</th>
                        <th className="py-2.5 px-3 text-center">Grade</th>
                        <th className="py-2.5 px-3 text-right">Grade Pt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {(activeSemData?.marks || []).map((m) => (
                        <tr key={m.code} className="hover:bg-slate-50/60 dark:hover:bg-slate-850/50">
                          <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">
                            <span className="font-mono text-[11px] text-brand-600 dark:text-brand-400 font-bold block">{m.code}</span>
                            <span>{m.subject}</span>
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono font-semibold">{m.credits}</td>
                          <td className="py-2.5 px-3 text-center font-mono">{m.internal}</td>
                          <td className="py-2.5 px-3 text-center font-mono">{m.external}</td>
                          <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-900 dark:text-slate-100">
                            {m.total}%
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span className={cn(
                              "px-2 py-0.5 rounded text-[10px] font-bold font-mono inline-block",
                              m.grade === 'O' ? "bg-purple-500/10 text-purple-600 dark:text-purple-400" :
                              m.grade === 'A+' ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" :
                              m.grade === 'A' ? "bg-teal-500/10 text-teal-600 dark:text-teal-400" :
                              m.grade === 'B+' ? "bg-blue-500/10 text-blue-600 dark:text-blue-400" :
                              "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                            )}>
                              {m.grade}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                            {typeof m.gp === 'number' ? m.gp.toFixed(1) : m.gp}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Historical SGPA Trajectory (Clickable to switch semester view) */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-brand-500" />
                    Historical Semester SGPA Trajectory (Click any semester to view detailed marks)
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">10-Point UGC Scale</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                  {data.sgpaHistory.map((h) => (
                    <button
                      key={h.sem}
                      onClick={() => setSelectedSemView(h.semNum)}
                      className={cn(
                        "p-2.5 rounded-xl text-center border transition-all text-left",
                        selectedSemView === h.semNum
                          ? "bg-brand-50 dark:bg-brand-950/40 border-brand-500 ring-2 ring-brand-500/20 font-bold"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-brand-300"
                      )}
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                        <span>{h.sem}</span>
                        {h.isExempted ? (
                          <span className="text-[9px] text-amber-600 dark:text-amber-400 uppercase font-bold">Waived</span>
                        ) : h.status === 'Current' ? (
                          <span className="text-[9px] text-brand-600 dark:text-brand-400 uppercase font-bold">Active</span>
                        ) : null}
                      </div>
                      <span className="text-sm font-mono text-slate-900 dark:text-slate-100 block mt-0.5">
                        {h.isExempted || h.sgpa === null || h.sgpa === undefined ? (
                          <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">Exempted (LE)</span>
                        ) : typeof h.sgpa === 'number' ? (
                          h.sgpa.toFixed(2)
                        ) : (
                          h.sgpa
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INTERNAL MARKS (CIA) */}
          {activeTab === 'internalMarks' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-850/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase text-[10px]">
                    <th className="py-2.5 px-3">Subject</th>
                    <th className="py-2.5 px-3 text-center">CAT-1 (50)</th>
                    <th className="py-2.5 px-3 text-center">CAT-2 (50)</th>
                    <th className="py-2.5 px-3 text-center">Quiz / Lab (20)</th>
                    <th className="py-2.5 px-3 text-center">CIA Weight (40)</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.internalMarks.map((m) => (
                    <tr key={m.code} className="hover:bg-slate-50/60 dark:hover:bg-slate-850/50">
                      <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">
                        <span className="font-mono text-[11px] text-brand-600 dark:text-brand-400 font-bold block">{m.code}</span>
                        <span>{m.name}</span>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono">{m.cat1}</td>
                      <td className="py-2.5 px-3 text-center font-mono">{m.cat2}</td>
                      <td className="py-2.5 px-3 text-center font-mono">{m.quiz}</td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-900 dark:text-slate-100">
                        {m.normalized}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <Badge variant="teal" size="sm">{m.grade}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: SUBJECT ATTENDANCE */}
          {activeTab === 'attendance' && (
            <div className="space-y-3">
              {data.attendanceBreakdown.map((item) => (
                <div
                  key={item.code}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono text-brand-600 dark:text-brand-400 font-bold mr-2">{item.code}</span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-500 text-[11px]">{item.attended}/{item.conducted} Hrs</span>
                      <span className={cn(
                        "font-mono font-bold text-xs px-2 py-0.5 rounded",
                        item.percentage >= 85 ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" :
                        item.percentage >= 75 ? "bg-blue-500/10 text-blue-600 dark:text-blue-400" :
                        "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                      )}>
                        {item.percentage}%
                      </span>
                    </div>
                  </div>

                  {/* Horizontal Progress Meter */}
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        item.percentage >= 85 ? "bg-emerald-500" :
                        item.percentage >= 75 ? "bg-blue-500" : "bg-rose-500"
                      )}
                      style={{ width: `${Math.min(100, item.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: HONORS & ACHIEVEMENTS */}
          {activeTab === 'achievements' && (
            <div className="space-y-2.5">
              {data.achievements.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 flex items-start gap-3"
                >
                  <Award className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* =================================================================== */}
        {/* MODAL FOOTER ACTIONS (Removed lower AI Assistant button)            */}
        {/* =================================================================== */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50/70 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 shrink-0">
          <Button
            variant="outline"
            size="xs"
            icon={Printer}
            onClick={handlePrint}
            className="text-xs"
          >
            Print Transcript
          </Button>

          <Button
            variant="secondary"
            size="xs"
            onClick={onClose}
            className="text-xs font-semibold px-4"
          >
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
