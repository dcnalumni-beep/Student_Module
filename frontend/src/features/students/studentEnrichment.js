/**
 * Student Profile Enrichment Utility
 * Builds structured academic transcripts, attendance breakdowns,
 * statutory identity records, and document vault items from student records.
 */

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
  ],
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
  'AI&DS': [
    { code: 'AD3001', name: 'Statistical Foundations for Data Science', credits: 4 },
    { code: 'AD3002', name: 'Data Structures & Algorithms with Python', credits: 4 },
    { code: 'AD3003', name: 'Linear Algebra for Machine Learning', credits: 4 },
    { code: 'AD3004', name: 'Database Systems & Data Warehousing', credits: 3 },
    { code: 'AD3005', name: 'Computational Thinking & Ethics', credits: 3 },
  ],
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
  'AI&DS': [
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
  return SEMESTER_5_ACTIVE[deptCode] || SEMESTER_5_ACTIVE.CSE;
}

function resolveYearLabel(student) {
  if (student.yearTitle) return student.yearTitle;
  if (typeof student.year === 'number') {
    if (student.year === 4) return '4th Year';
    if (student.year === 3) return '3rd Year';
    if (student.year === 2) return '2nd Year';
    return '1st Year';
  }
  const str = String(student.year || '3rd Year');
  if (str.includes('4')) return '4th Year';
  if (str.includes('3')) return '3rd Year';
  if (str.includes('2')) return '2nd Year';
  return '1st Year';
}

function resolveGender(student) {
  if (student.gender === 'F' || student.gender === 'Female') return 'Female';
  if (student.gender === 'M' || student.gender === 'Male') return 'Male';
  return student.name?.match(/Ananya|Kavya|Nisha|Divya|Pooja|Karthika|Tanvi|Sneha|Harini|Deepthi|Meera|Aishwarya|Sanjana/i)
    ? 'Female'
    : 'Male';
}

export function enrichStudentProfile(student, department = null) {
  if (!student) return null;

  const deptCode = department?.code || student.dept || 'CSE';
  const deptName = department?.name || student.deptName || 'Computer Science & Engineering';
  const totalInDept = department?.stats?.students || department?.totalStudents || 180;
  const cgpaVal = Number(student.cgpa) || 8.0;
  const attendanceVal = Number(student.attendance) || 85.0;

  const isHighPerformer = cgpaVal >= 8.5;
  const isWarning = cgpaVal < 7.5 || attendanceVal < 75 || (student.arrears && student.arrears > 0);

  const pursuingYear = resolveYearLabel(student);
  const baseSem =
    student.sem ||
    (pursuingYear.includes('4') ? 7 : pursuingYear.includes('3') ? 5 : pursuingYear.includes('2') ? 3 : 1);

  const currentSGPA =
    typeof student.sgpa === 'number'
      ? student.sgpa
      : parseFloat((cgpaVal + (isHighPerformer ? 0.12 : isWarning ? -0.22 : 0.05)).toFixed(2));

  const charCodeSum = (student.usn || student.name || '00')
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

  const isLateralEntry =
    student.category === 'LATERAL_ENTRY' ||
    student.admissionType === 'Lateral Entry' ||
    student.isLateralEntry === true ||
    student.rollNo?.endsWith('LE') ||
    student.usn?.includes('L') ||
    student.usn?.includes('015') ||
    student.usn?.includes('022') ||
    student.usn?.includes('028');

  const admissionType = isLateralEntry ? 'Lateral Entry' : 'Regular';
  const entrySemester = isLateralEntry ? 3 : 1;
  const entryYear = isLateralEntry ? 'Direct 2nd Year (Semester 3)' : '1st Year (Semester 1)';
  const totalProgramDuration = isLateralEntry ? '2 Years (Sem 3 to 6)' : '3 Years (Sem 1 to 6)';

  const rollNo =
    student.rollNo ||
    (isLateralEntry
      ? `24${deptCode.replace('&', '')}0${(charCodeSum % 30) + 40}LE`
      : `24${deptCode.replace('&', '')}0${String((charCodeSum % 50) + 1).padStart(2, '0')}`);

  const birthYear = isLateralEntry
    ? baseSem >= 7
      ? 2003
      : baseSem >= 5
      ? 2004
      : 2005
    : baseSem >= 7
    ? 2004
    : baseSem >= 5
    ? 2005
    : baseSem >= 3
    ? 2006
    : 2007;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const birthMonth = months[(charCodeSum + 4) % 12];
  const birthDay = ((charCodeSum * 5) % 27) + 1;
  const dob = student.dob || `${String(birthDay).padStart(2, '0')}-${birthMonth}-${birthYear}`;
  const age = 2026 - birthYear;

  const COMMUNITIES = ['OC', 'BC', 'MBC', 'BCM', 'SC', 'SCA', 'ST'];
  const community = student.community || COMMUNITIES[charCodeSum % COMMUNITIES.length];

  const defaultTenthPct = (88 + (charCodeSum % 10) + (charCodeSum % 7) * 0.1).toFixed(1);
  const defaultTenthYear = birthYear + 16;
  const defaultTwelfthPct = (87 + ((charCodeSum + 3) % 11) + (charCodeSum % 5) * 0.1).toFixed(1);
  const defaultTwelfthYear = defaultTenthYear + 2;

  const priorEducation = student.priorEducation || {
    tenthSchool:
      student.tenthSchool ||
      (isHighPerformer
        ? "St. John's Matriculation Higher Secondary School, Chennai"
        : 'Government Higher Secondary School, Salem'),
    tenthBoard: student.tenthBoard || (charCodeSum % 2 === 0 ? 'State Board (SSLC)' : 'CBSE'),
    tenthPercentage: student.tenthPercentage || `${defaultTenthPct}%`,
    tenthPassingYear: student.tenthPassingYear || defaultTenthYear,
    ...(isLateralEntry
      ? {
          twelfthSchool: student.twelfthSchool || 'Sri Ramakrishna Model Higher Secondary School, Coimbatore',
          twelfthBoard: student.twelfthBoard || 'State Board (HSC Academic - PCM/CS)',
          twelfthPercentage: student.twelfthPercentage || `${defaultTwelfthPct}%`,
          twelfthPassingYear: student.twelfthPassingYear || defaultTwelfthYear,
          lateralEligibilityGroup: 'Physics, Chemistry, Mathematics (PCM) & Computer Science',
          exemptionStatus: '1st Year (Sem 1 & 2) Statutorily Waived under DOTE & AICTE Regulations § 3.2',
        }
      : {}),
  };

  let deptRank = 85;
  if (cgpaVal >= 9.6) deptRank = 2;
  else if (cgpaVal >= 9.2) deptRank = 6;
  else if (cgpaVal >= 8.9) deptRank = 12;
  else if (cgpaVal >= 8.5) deptRank = 24;
  else if (cgpaVal >= 8.0) deptRank = 48;
  else if (cgpaVal >= 7.5) deptRank = 88;
  else deptRank = 132;

  const sgpaHistory = [];
  const semesterMarksBySem = {};
  const allSemesters = [];

  let cumulativeCreditsRegistered = 0;
  let cumulativeCreditsEarned = 0;
  let cumulativeCreditPoints = 0;
  let cumulativeArrears = 0;
  let exemptedCreditsTransferred = 0;
  let gradedSemesterCount = 0;

  for (let s = 1; s <= baseSem; s++) {
    allSemesters.push(s);

    if (isLateralEntry && (s === 1 || s === 2)) {
      exemptedCreditsTransferred += 24;
      sgpaHistory.push({
        sem: `Sem ${s}`,
        semNum: s,
        sgpa: null,
        totalCredits: 24,
        earnedCredits: 24,
        totalCreditPoints: null,
        arrearCount: 0,
        isExempted: true,
        status: 'Exempted (Lateral Entry)',
      });

      semesterMarksBySem[s] = {
        semNum: s,
        semName: `Semester ${s} (Exempted)`,
        sgpa: null,
        isExempted: true,
        status: 'Exempted',
        exemptionTitle: `Semester ${s} Statutorily Waived via Direct Lateral Entry`,
        exemptionReason: `Completed 10th SSLC (${priorEducation.tenthPassingYear}, ${priorEducation.tenthPercentage}) and 11th & 12th HSC (${priorEducation.twelfthPassingYear || defaultTwelfthYear}, ${priorEducation.twelfthPercentage || '89%'}). Under DOTE & AICTE Regulations § 3.2, Semesters 1 & 2 are waived with 24 credit transfers.`,
        creditsTransferred: 24,
        totalCredits: 24,
        earnedCredits: 24,
        totalCreditPoints: 0,
        arrearCount: 0,
        marks: [],
      };
    } else {
      const semSubjects = getSubjectsForSemester(deptCode, s);
      let totalCredits = 0;
      let earnedCredits = 0;
      let totalCreditPoints = 0;
      let arrearCount = 0;

      const marks = semSubjects.map((sub, idx) => {
        totalCredits += sub.credits;
        // Map target student CGPA (0-10) onto realistic subject total marks centered around student's actual standing
        const targetTotal = Math.min(96, Math.max(46, cgpaVal * 10 - 5));
        const semTrend = (s - baseSem) * 1.4; // slight upward progression across semesters
        const deterministicSeed = ((charCodeSum + s * 17 + idx * 31) % 19) - 9; // -9 .. +9 spread per subject
        const hasArrearQuota = (student.arrears || 0) > 0 && s === baseSem && idx < student.arrears;
        const desiredTotal = hasArrearQuota
          ? 38 + ((charCodeSum + idx * 7) % 10) // realistic fail (< 50)
          : Math.min(98, Math.max(52, Math.round(targetTotal + semTrend + deterministicSeed)));

        const intMarks = Math.min(40, Math.max(14, Math.round(desiredTotal * 0.41)));
        const extMarks = Math.min(60, Math.max(16, desiredTotal - intMarks));
        const total = intMarks + extMarks;
        let grade = 'B';
        let gp = 6.0;
        if (total >= 90) { grade = 'O'; gp = 10.0; }
        else if (total >= 80) { grade = 'A+'; gp = 9.0; }
        else if (total >= 70) { grade = 'A'; gp = 8.0; }
        else if (total >= 60) { grade = 'B+'; gp = 7.0; }
        else if (total >= 50) { grade = 'B'; gp = 6.0; }
        else { grade = 'RA'; gp = 0.0; }

        const creditPoints = sub.credits * gp;
        if (gp > 0) earnedCredits += sub.credits;
        else arrearCount += 1;
        totalCreditPoints += creditPoints;

        return {
          code: sub.code,
          subject: sub.name,
          credits: sub.credits,
          internal: intMarks,
          external: extMarks,
          total,
          grade,
          gp,
          creditPoints,
          result: gp > 0 ? 'PASS' : 'RA',
        };
      });

      const computedSgpa = totalCredits > 0 ? Number((totalCreditPoints / totalCredits).toFixed(2)) : 0;
      const semStatus = s === baseSem ? 'Current' : 'Completed';

      cumulativeCreditsRegistered += totalCredits;
      cumulativeCreditsEarned += earnedCredits;
      cumulativeCreditPoints += totalCreditPoints;
      cumulativeArrears += arrearCount;
      gradedSemesterCount += 1;

      sgpaHistory.push({
        sem: `Sem ${s}`,
        semNum: s,
        sgpa: computedSgpa,
        totalCredits,
        earnedCredits,
        totalCreditPoints,
        arrearCount,
        isExempted: false,
        status: semStatus,
      });

      semesterMarksBySem[s] = {
        semNum: s,
        semName: `Semester ${s}`,
        sgpa: computedSgpa,
        isExempted: false,
        status: semStatus,
        totalCredits,
        earnedCredits,
        totalCreditPoints,
        arrearCount,
        marks,
      };
    }
  }

  const academicTotals = {
    totalCreditsRegistered: cumulativeCreditsRegistered,
    totalCreditsEarned: cumulativeCreditsEarned,
    exemptedCreditsTransferred,
    totalCreditPoints: cumulativeCreditPoints,
    calculatedCgpa:
      cumulativeCreditsRegistered > 0
        ? Number((cumulativeCreditPoints / cumulativeCreditsRegistered).toFixed(2))
        : 0,
    totalArrears: cumulativeArrears,
    gradedSemesterCount,
    overallStatus: cumulativeArrears > 0 ? 'Arrears Pending' : 'Passed All',
  };

  const resolvedCurrentSgpa = semesterMarksBySem[baseSem]?.sgpa ?? currentSGPA;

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
    const normalizedAvg = Math.round((cat1 / 50) * 15 + (cat2 / 50) * 15 + (quiz / 20) * 10);
    return {
      code: sub.code,
      name: sub.name,
      cat1: `${cat1}/50`,
      cat2: `${cat2}/50`,
      quiz: `${quiz}/20`,
      normalized: `${normalizedAvg}/40`,
      grade: normalizedAvg >= 36 ? 'O' : normalizedAvg >= 32 ? 'A+' : normalizedAvg >= 28 ? 'A' : normalizedAvg >= 24 ? 'B+' : 'B',
    };
  });

  const totalConducted = 48;
  const attendanceBreakdown = activeSubjects.map((sub, idx) => {
    const variance = idx % 3 === 0 ? 2 : idx % 2 === 0 ? -2 : 1;
    const subPct = Math.min(100, Math.max(55, Math.round(attendanceVal + variance)));
    const attended = Math.round((subPct / 100) * totalConducted);
    return {
      code: sub.code,
      name: sub.name,
      percentage: subPct,
      attended,
      conducted: totalConducted,
      status: subPct >= 85 ? 'Safe' : subPct >= 75 ? 'Statutory Safe' : subPct >= 65 ? 'Condonation Watch' : 'Critical Shortage',
    };
  });

  const defaultAchievements = isHighPerformer
    ? [
        '1st Place — National Smart India Hackathon 2025 (AI Disaster Routing System)',
        'Published IEEE Conference Paper: "Evaluating Raft Consensus over Distributed Edge Nodes"',
        "Recipient of Dean's Merit Scholarship (3 Consecutive Semesters)",
      ]
    : isWarning
    ? [
        'Participant — Intra-College Project Expo 2025 (IoT Weather Station)',
        'Active Member — NSS Volunteer Wing',
      ]
    : [
        '2nd Place — State Inter-College Hackathon (Web3 Decentralized Identity)',
        'AWS Certified Cloud Practitioner',
      ];

  const avgInternal = Math.round(
    internalMarks.reduce((acc, curr) => acc + (parseInt(curr.normalized, 10) / 40) * 100, 0) /
      internalMarks.length
  );

  const nameParts = (student.name || 'Student').split(' ');
  const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : 'Kumar';
  const PARENT_PREFIXES = ['Mr. Rajesh', 'Mr. Ramesh', 'Mr. Suresh', 'Mr. Anand', 'Mr. Vijay', 'Mrs. Lakshmi', 'Mr. Narayanan'];
  const parentPrefix = PARENT_PREFIXES[charCodeSum % PARENT_PREFIXES.length];
  const parentRelation = student.parentName ? 'Parent / Guardian' : parentPrefix.startsWith('Mrs.') ? 'Mother' : 'Father';
  const parentName = student.parentName || `${parentPrefix} ${lastName}`;

  const studentPhone = student.phone || `+91 98401 ${String(Math.floor(10000 + (cgpaVal * 8321) % 89999)).padStart(5, '0')}`;
  const studentEmail = student.email || `${(student.name || 'student').toLowerCase().replace(/[^a-z0-9]/g, '.')}@institution.edu`;
  const parentPhone =
    student.parentPhone ||
    `+91 98402 ${String(Math.floor(10000 + (cgpaVal * 9143 + charCodeSum) % 89999)).padStart(5, '0')}`;

  const standingText =
    student.standingLabel ||
    (student.status && student.status !== 'ACTIVE' ? student.status : null) ||
    (cgpaVal >= 8.5 ? "Dean's List" : isWarning ? 'Academic Watchlist' : 'Good Standing');

  const documents = [
    ...(student.scannedRecord
      ? [
          {
            id: 'DOC-SCAN-01',
            name: `Scanned Physical Admission Record (${student.scannedRecord.fileName || 'Verified Copy'})`,
            category: 'Scanned Paper Form (OCR Verified)',
            uploadedOn: student.scannedRecord.uploadedOn || 'Today',
            fileSize: student.scannedRecord.ocrConfidence
              ? `Image • ${student.scannedRecord.ocrConfidence}% OCR`
              : 'Image (Verified)',
            status: 'VERIFIED',
            imageDataUrl: student.scannedRecord.imageDataUrl,
            engine: student.scannedRecord.engine,
          },
        ]
      : []),
    {
      id: 'DOC-01',
      name: '10th Standard (SSLC) Marksheet',
      category: 'Academic Qualification',
      uploadedOn: `12 Jul ${defaultTenthYear + 1}`,
      fileSize: '1.2 MB (PDF)',
      status: 'VERIFIED',
    },
    ...(isLateralEntry
      ? [
          {
            id: 'DOC-02',
            name: '12th HSC / Diploma Certificate (Lateral Entry)',
            category: 'Lateral Eligibility',
            uploadedOn: `18 Jul ${defaultTwelfthYear}`,
            fileSize: '1.6 MB (PDF)',
            status: 'VERIFIED',
          },
        ]
      : []),
    {
      id: 'DOC-03',
      name: 'Transfer & Conduct Certificate (TC)',
      category: 'Admission Statutory',
      uploadedOn: '20 Jul 2024',
      fileSize: '840 KB (PDF)',
      status: 'VERIFIED',
    },
    {
      id: 'DOC-04',
      name: `Community Certificate (${community})`,
      category: 'Statutory Quota',
      uploadedOn: '20 Jul 2024',
      fileSize: '620 KB (PDF)',
      status: 'VERIFIED',
    },
    {
      id: 'DOC-05',
      name: 'Government Photo ID / Aadhaar Card',
      category: 'Identity Proof',
      uploadedOn: '21 Jul 2024',
      fileSize: '510 KB (PDF)',
      status: 'VERIFIED',
    },
    {
      id: 'DOC-06',
      name: 'Medical Condonation & Fitness Declaration',
      category: 'Attendance Compliance',
      uploadedOn: attendanceVal < 75 ? 'Pending Submission' : 'Not Required',
      fileSize: attendanceVal < 75 ? '—' : 'N/A',
      status: attendanceVal < 75 ? 'PENDING' : 'VERIFIED',
    },
  ];

  return {
    ...student,
    gender: resolveGender(student),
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
    baseSem,
    deptCode,
    departmentName: deptName,
    semester: `Semester ${baseSem}`,
    section: student.section || 'A',
    status: standingText,
    deptRank,
    totalInDept,
    advisor: department?.hod?.name || 'Dr. K. Ramanathan, Ph.D.',
    feeStatus: isWarning && cgpaVal < 7.0 ? 'Pending Dues: ₹12,500' : 'Cleared • Zero Dues',
    studentEmail,
    studentPhone,
    email: studentEmail,
    phone: studentPhone,
    parentName,
    parentRelation,
    parentPhone,
    recordCgpa: cgpaVal,
    cgpa: academicTotals.calculatedCgpa || cgpaVal,
    sgpa: resolvedCurrentSgpa,
    attendance: attendanceVal,
    internalMarksAvg: avgInternal,
    academicTotals,
    sgpaHistory,
    allSemesters,
    semesterMarksBySem,
    semesterMarks: semesterMarksBySem[baseSem]?.marks || [],
    internalMarks,
    attendanceBreakdown,
    achievements: defaultAchievements,
    documents,
  };
}
