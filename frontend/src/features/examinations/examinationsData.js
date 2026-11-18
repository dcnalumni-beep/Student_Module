/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Master Examinations, Schedules, Marks & 10-Point Grading Engine Dataset
 *
 * Supports CAT-1, CAT-2, CAT-3, and Autonomous End-Semester Examinations
 * for 1st Year, 2nd Year, and 3rd Year across all 9 departments.
 */

export const departmentsList = [
  {
    id: 'CSE',
    code: 'CSE',
    name: 'Computer Science & Engineering',
    themeColor: 'blue',
    iconName: 'Code2',
    hodName: 'Dr. Alan Turing',
    building: 'Turing Computer Science Complex (Block A)',
    examCenter: 'Center 01 — CSE Main Examination Hall',
  },
  {
    id: 'AIDS',
    code: 'AI&DS',
    name: 'Artificial Intelligence & Data Science',
    themeColor: 'teal',
    iconName: 'Sparkles',
    hodName: 'Dr. Geoffrey Hinton',
    building: 'Von Neumann Intelligence Hub (Block D)',
    examCenter: 'Center 04 — AI & Data Center Hall',
  },
  {
    id: 'ECE',
    code: 'ECE',
    name: 'Electronics & Communication Engineering',
    themeColor: 'purple',
    iconName: 'Cpu',
    hodName: 'Dr. Claude Shannon',
    building: 'Shannon Communications Pavilion (Block B)',
    examCenter: 'Center 02 — Electronics Testing Pavilion',
  },
  {
    id: 'EEE',
    code: 'EEE',
    name: 'Electrical & Electronics Engineering',
    themeColor: 'amber',
    iconName: 'Zap',
    hodName: 'Dr. Nikola Tesla',
    building: 'Tesla Energy Engineering Center (Block C)',
    examCenter: 'Center 03 — Power Systems Auditorium',
  },
  {
    id: 'IT',
    code: 'IT',
    name: 'Information Technology',
    themeColor: 'indigo',
    iconName: 'Server',
    hodName: 'Prof. Tim Berners-Lee',
    building: 'Software Engineering Tower (Block E)',
    examCenter: 'Center 05 — Software Concourse Hall',
  },
  {
    id: 'MECH',
    code: 'MECH',
    name: 'Mechanical Engineering',
    themeColor: 'orange',
    iconName: 'Wrench',
    hodName: 'Dr. Rudolf Diesel',
    building: 'Watt Mechanical Workshop & Robotics Complex',
    examCenter: 'Center 06 — Watt Robotics Drawing Hall',
  },
  {
    id: 'CIVIL',
    code: 'CIVIL',
    name: 'Civil Engineering',
    themeColor: 'rose',
    iconName: 'Building2',
    hodName: 'Dr. Arthur Casagrande',
    building: 'Smeaton Structural & Environmental Complex',
    examCenter: 'Center 07 — Structural Engineering Pavilion',
  },
  {
    id: 'BME',
    code: 'BME',
    name: 'Biomedical Engineering',
    themeColor: 'cyan',
    iconName: 'Network',
    hodName: 'Dr. Willem Kolff',
    building: 'Galen Bio-Instrumentation & Imaging Center',
    examCenter: 'Center 08 — Bio-Medical Concourse Hall',
  },
  {
    id: 'CHEM',
    code: 'CHEM',
    name: 'Chemical Engineering',
    themeColor: 'sky',
    iconName: 'Cloud',
    hodName: 'Dr. Fritz Haber',
    building: 'Curie Chemical Synthesis & Reaction Complex',
    examCenter: 'Center 09 — Chemical Synthesis Hall',
  },
];

// STRICT REQUIREMENT: 1st Year, 2nd Year, 3rd Year ONLY
export const academicYearsList = [
  {
    id: 'year-1',
    yearNumber: 1,
    title: '1st Year',
    cohortName: 'Freshmen Cohort',
    batch: '2026 – 2030 Batch',
    semesters: 'Semesters 1 & 2',
    description: 'Foundation courses, engineering mathematics, applied physics, programming fundamentals & hands-on basic science laboratories.',
    classroom: 'Main Academic Complex (MAC-101 / Section A & B)',
  },
  {
    id: 'year-2',
    yearNumber: 2,
    title: '2nd Year',
    cohortName: 'Sophomore Cohort',
    batch: '2025 – 2029 Batch',
    semesters: 'Semesters 3 & 4',
    lateralEntryHighlight: 'Direct Lateral Entry (Diploma to 2nd Year) Admitted Scholars Incorporated',
    description: 'Discipline core fundamentals, object-oriented paradigms, computer organization, and integrated lateral entry bridge coursework.',
    classroom: 'Departmental Lecture Complex (DLC-202 / Section A & B)',
  },
  {
    id: 'year-3',
    yearNumber: 3,
    title: '3rd Year',
    cohortName: 'Junior Cohort',
    batch: '2024 – 2028 Batch',
    semesters: 'Semesters 5 & 6',
    description: 'Advanced departmental specializations, distributed architectures, industrial internships, and minor capstone projects.',
    classroom: 'Advanced Specialized Lecture Hall (ASLH-303)',
  },
];

// Examination Series: CAT-1, CAT-2, CAT-3, and Semester End Examinations
export const examSeriesList = [
  {
    id: 'CAT-1',
    code: 'CAT-1',
    title: 'Continuous Assessment Test 1 (CAT-1)',
    shortName: 'CAT-1',
    type: 'INTERNAL',
    maxMarks: 50,
    weightage: '15% Internal Weightage',
    startDate: '16 Sep 2026',
    endDate: '22 Sep 2026',
    duration: '90 Minutes (09:30 AM - 11:00 AM)',
    status: 'RESULTS_RELEASED',
    badgeVariant: 'emerald',
    description: 'Initial continuous evaluation assessing Units 1 & 2 course outcomes.'
  },
  {
    id: 'CAT-2',
    code: 'CAT-2',
    title: 'Continuous Assessment Test 2 (CAT-2)',
    shortName: 'CAT-2',
    type: 'INTERNAL',
    maxMarks: 50,
    weightage: '15% Internal Weightage',
    startDate: '19 Oct 2026',
    endDate: '26 Oct 2026',
    duration: '90 Minutes (09:30 AM - 11:00 AM)',
    status: 'RESULTS_RELEASED',
    badgeVariant: 'emerald',
    description: 'Mid-term assessment covering Units 3 & 4 core applied principles.'
  },
  {
    id: 'CAT-3',
    code: 'CAT-3',
    title: 'Continuous Assessment Test 3 (CAT-3)',
    shortName: 'CAT-3',
    type: 'INTERNAL',
    maxMarks: 50,
    weightage: '20% Model Internal Weightage',
    startDate: '10 Nov 2026',
    endDate: '16 Nov 2026',
    duration: '90 Minutes (09:30 AM - 11:00 AM)',
    status: 'RESULTS_RELEASED',
    badgeVariant: 'brand',
    description: 'Comprehensive model exam covering all 5 units prior to semester end exams.'
  },
  {
    id: 'ESE',
    code: 'ESE-2026',
    title: 'Autonomous End Semester Examinations Nov/Dec 2026',
    shortName: 'Semester End (Nov/Dec 2026)',
    type: 'SEMESTER_END',
    maxMarks: 100,
    weightage: '50% Final Theory Weightage',
    startDate: '24 Nov 2026',
    endDate: '08 Dec 2026',
    duration: '180 Minutes (09:30 AM - 12:30 PM)',
    status: 'SCHEDULED',
    badgeVariant: 'blue',
    description: 'Comprehensive final written theory examination evaluated by external autonomous board.'
  }
];

// Department and Year Subject Database
export const departmentSubjects = {
  CSE: {
    1: [
      { code: 'CS1001', name: 'Problem Solving & Python Programming', credits: 4, faculty: 'Dr. Grace Hopper' },
      { code: 'MA1001', name: 'Engineering Mathematics I: Linear Algebra', credits: 4, faculty: 'Prof. Srinivasa Ramanujan' },
      { code: 'PH1001', name: 'Engineering Physics & Quantum Devices', credits: 3, faculty: 'Dr. C.V. Raman' },
      { code: 'CS1002L', name: 'Python Programming Laboratory', credits: 2, faculty: 'Dr. Grace Hopper' },
    ],
    2: [
      { code: 'CS3001', name: 'Data Structures & Algorithms', credits: 4, faculty: 'Dr. Donald Knuth' },
      { code: 'CS3002', name: 'Object-Oriented Programming with Java', credits: 4, faculty: 'Prof. James Gosling' },
      { code: 'CS3003', name: 'Computer Organization & Architecture', credits: 3, faculty: 'Dr. John Hennessy' },
      { code: 'CS3004L', name: 'Data Structures & Algorithms Lab', credits: 2, faculty: 'Dr. Donald Knuth' },
    ],
    3: [
      { code: 'CS5001', name: 'Advanced Distributed Systems & Cloud', credits: 4, faculty: 'Prof. Alan Turing' },
      { code: 'CS5002', name: 'Database Management Systems & NoSQL', credits: 4, faculty: 'Dr. Edgar Codd' },
      { code: 'CS5003', name: 'Design & Analysis of Algorithms', credits: 4, faculty: 'Dr. Robert Tarjan' },
      { code: 'CS5004L', name: 'Cloud Infrastructure & DevOps Lab', credits: 2, faculty: 'Dr. Sarah Connor' },
    ],
  },
  AIDS: {
    1: [
      { code: 'AI1001', name: 'Foundations of Artificial Intelligence', credits: 4, faculty: 'Dr. Geoffrey Hinton' },
      { code: 'MA1002', name: 'Calculus & Statistics for Data Science', credits: 4, faculty: 'Dr. Ronald Fisher' },
      { code: 'AI1002L', name: 'AI Programming & Python Tools Lab', credits: 2, faculty: 'Dr. Fei-Fei Li' },
    ],
    2: [
      { code: 'AI3001', name: 'Machine Learning Paradigms & Models', credits: 4, faculty: 'Dr. Andrew Ng' },
      { code: 'AI3002', name: 'Data Engineering & Big Data Systems', credits: 4, faculty: 'Prof. Matei Zaharia' },
      { code: 'AI3003L', name: 'Applied Machine Learning Lab', credits: 2, faculty: 'Dr. Arthur Pendelton' },
    ],
    3: [
      { code: 'AI5001', name: 'Deep Neural Networks & Transformers', credits: 4, faculty: 'Dr. Yann LeCun' },
      { code: 'AI5002', name: 'Natural Language Processing & LLMs', credits: 4, faculty: 'Dr. Christopher Manning' },
      { code: 'AI5003L', name: 'Generative AI & Transformer Lab', credits: 2, faculty: 'Dr. Geoffrey Hinton' },
    ],
  },
  ECE: {
    1: [
      { code: 'EC1001', name: 'Basics of Electrical & Electronics', credits: 4, faculty: 'Prof. Claude Shannon' },
      { code: 'MA1001', name: 'Engineering Mathematics I', credits: 4, faculty: 'Dr. Fourier' },
      { code: 'EC1002L', name: 'Basic Electronics Workbench Lab', credits: 2, faculty: 'Dr. William Shockley' },
    ],
    2: [
      { code: 'EC3001', name: 'Signals & Systems Analysis', credits: 4, faculty: 'Dr. Alan Oppenheim' },
      { code: 'EC3002', name: 'Digital Logic Circuits & Verilog HDL', credits: 4, faculty: 'Prof. Morris Mano' },
      { code: 'EC3003L', name: 'Integrated Circuits & Simulation Lab', credits: 2, faculty: 'Dr. Jack Kilby' },
    ],
    3: [
      { code: 'EC5001', name: 'Digital Signal Processing & Filter Design', credits: 4, faculty: 'Prof. John Backus' },
      { code: 'EC5002', name: 'VLSI Design & Embedded Systems', credits: 4, faculty: 'Dr. Carver Mead' },
      { code: 'EC5003L', name: 'VLSI Chip Design & FPGA Laboratory', credits: 2, faculty: 'Prof. Claude Shannon' },
    ],
  },
};

export function getSubjectsForDeptAndYear(deptCode, yearNumber) {
  if (departmentSubjects[deptCode] && departmentSubjects[deptCode][yearNumber]) {
    return departmentSubjects[deptCode][yearNumber];
  }
  const codePrefix = deptCode.slice(0, 2);
  const semBase = yearNumber === 1 ? '1' : yearNumber === 2 ? '3' : '5';
  return [
    { code: `${codePrefix}${semBase}001`, name: `${deptCode} Core Theoretical Foundations ${yearNumber}`, credits: 4, faculty: `Prof. H. ${deptCode} Senior` },
    { code: `${codePrefix}${semBase}002`, name: `${deptCode} Applied Analytics & Modelling ${yearNumber}`, credits: 4, faculty: `Dr. S. ${deptCode} Lead` },
    { code: `${codePrefix}${semBase}003`, name: `${deptCode} Systems & Experimental Methods`, credits: 3, faculty: `Prof. M. ${deptCode} Specialist` },
    { code: `${codePrefix}${semBase}004L`, name: `${deptCode} Advanced Research & Practice Lab`, credits: 2, faculty: `Dr. K. ${deptCode} Lab Head` },
  ];
}

/**
 * 10-Point Scale UGC / Autonomous University Grade Converter
 */
export function computeGrade(percentage) {
  if (percentage >= 90.0) return { letter: 'O', point: 10.0, description: 'Outstanding', isPass: true };
  if (percentage >= 80.0) return { letter: 'A+', point: 9.0, description: 'Excellent', isPass: true };
  if (percentage >= 70.0) return { letter: 'A', point: 8.0, description: 'Very Good', isPass: true };
  if (percentage >= 60.0) return { letter: 'B+', point: 7.0, description: 'Good', isPass: true };
  if (percentage >= 50.0) return { letter: 'B', point: 6.0, description: 'Above Average', isPass: true };
  if (percentage >= 40.0) return { letter: 'C', point: 5.0, description: 'Pass', isPass: true };
  return { letter: 'RA', point: 0.0, description: 'Reappear / Arrear', isPass: false };
}

/**
 * Generate Paper Schedules for a selected Department, Year, and Exam Series (CAT-1, CAT-2, CAT-3, or ESE)
 */
export function generateExamSchedules(deptCode, yearNumber, seriesId) {
  const subjects = getSubjectsForDeptAndYear(deptCode, yearNumber);
  const isESE = seriesId === 'ESE';
  const isCat3 = seriesId === 'CAT-3';
  const isCat2 = seriesId === 'CAT-2';
  const isCat1 = seriesId === 'CAT-1';

  const baseDates = {
    'CAT-1': ['16 Sep 2026', '18 Sep 2026', '20 Sep 2026', '22 Sep 2026'],
    'CAT-2': ['19 Oct 2026', '21 Oct 2026', '23 Oct 2026', '26 Oct 2026'],
    'CAT-3': ['10 Nov 2026', '12 Nov 2026', '14 Nov 2026', '16 Nov 2026'],
    'ESE': ['24 Nov 2026', '27 Nov 2026', '01 Dec 2026', '04 Dec 2026'],
  };

  const dates = baseDates[seriesId] || baseDates['CAT-3'];

  return subjects.map((sub, idx) => {
    const isLab = sub.code.endsWith('L');
    const examDate = dates[idx % dates.length];
    const session = idx % 2 === 0 ? 'Forenoon (09:30 AM - 12:30 PM)' : 'Afternoon (01:30 PM - 04:30 PM)';
    const maxMarks = isESE ? 100 : 50;

    let status = 'EVALUATED';
    if (isESE) status = 'SCHEDULED';
    else if (isCat3) status = 'RESULTS_RELEASED';

    return {
      id: `SCH-${seriesId}-${sub.code}`,
      paperCode: sub.code,
      paperTitle: sub.name,
      credits: sub.credits,
      date: examDate,
      session,
      duration: isESE ? '3 Hours' : '90 Minutes',
      maxMarks,
      venue: isLab ? 'Software Computing Terminal Lab 3' : `Hall ${301 + (idx * 2)} (Block A)`,
      invigilator: sub.faculty,
      status,
      type: isLab ? 'PRACTICAL_VIVA' : 'THEORY_WRITTEN',
    };
  });
}

// Student Name Pool for Realistic Cohort Marks Generation
const studentNamesPool = [
  { first: 'Aditya', last: 'Sharma', gender: 'M' },
  { first: 'Sneha', last: 'Patel', gender: 'F' },
  { first: 'Rohan', last: 'Iyer', gender: 'M' },
  { first: 'Ananya', last: 'Sundaram', gender: 'F' },
  { first: 'Karan', last: 'Mehra', gender: 'M' },
  { first: 'Pooja', last: 'Hegde', gender: 'F' },
  { first: 'Vikram', last: 'Reddy', gender: 'M' },
  { first: 'Divya', last: 'Nair', gender: 'F' },
  { first: 'Arjun', last: 'Kapoor', gender: 'M' },
  { first: 'Kavya', last: 'Menon', gender: 'F' },
  { first: 'Siddharth', last: 'Verma', gender: 'M' },
  { first: 'Meera', last: 'Krishnan', gender: 'F' },
  { first: 'Nikhil', last: 'Choudhury', gender: 'M' },
  { first: 'Shruti', last: 'Bhattacharya', gender: 'F' },
  { first: 'Gautam', last: 'Rao', gender: 'M' },
  { first: 'Rhea', last: 'Deshmukh', gender: 'F' },
  { first: 'Varun', last: 'Joshi', gender: 'M' },
  { first: 'Ishita', last: 'Saxena', gender: 'F' },
  { first: 'Pranav', last: 'Kulkarni', gender: 'M' },
  { first: 'Deepika', last: 'Pillai', gender: 'F' },
  { first: 'Tanmay', last: 'Mukherjee', gender: 'M' },
  { first: 'Swati', last: 'Aggarwal', gender: 'F' },
  { first: 'Harsh', last: 'Vardhan', gender: 'M' },
  { first: 'Bhavna', last: 'Gupta', gender: 'F' },
  { first: 'Manoj', last: 'Balaji', gender: 'M' },
  { first: 'Shreya', last: 'Ghoshal', gender: 'F' },
  { first: 'Akash', last: 'Sengupta', gender: 'M' },
  { first: 'Pavithra', last: 'Ramanathan', gender: 'F' },
  { first: 'Karthik', last: 'Swaminathan', gender: 'M' },
  { first: 'Archana', last: 'Nambiar', gender: 'F' },
];

/**
 * Generate Student Marks Roster for a Department, Year, and Exam Series
 */
export function generateStudentMarksRoster(deptCode, yearNumber, seriesId) {
  const subjects = getSubjectsForDeptAndYear(deptCode, yearNumber);
  const baseYearPrefix = yearNumber === 1 ? '26' : yearNumber === 2 ? '25' : '24';
  const isESE = seriesId === 'ESE';
  const maxMarks = isESE ? 100 : 50;
  const count = 30; // 30 students per cohort

  // Distinct series personality parameters so marks clearly change per exam
  const seriesProfiles = {
    'CAT-1': {
      label: 'CAT-1 (Units 1 & 2)',
      seed: 11,
      toppers: [0, 1, 7],
      arrears: [4, 18],
      baseShift: 0,
      modFactor: 17
    },
    'CAT-2': {
      label: 'CAT-2 (Units 3 & 4)',
      seed: 37,
      toppers: [1, 2, 8],
      arrears: [11, 23],
      baseShift: 2,
      modFactor: 19
    },
    'CAT-3': {
      label: 'CAT-3 (Model Exam Full Syllabus)',
      seed: 61,
      toppers: [0, 2, 5],
      arrears: [4, 19],
      baseShift: 4,
      modFactor: 23
    },
    'ESE': {
      label: 'Semester End Theory (Comprehensive)',
      seed: 89,
      toppers: [0, 1, 2, 7],
      arrears: [4, 11, 21],
      baseShift: 0,
      modFactor: 29
    }
  };

  const profile = seriesProfiles[seriesId] || seriesProfiles['CAT-3'];

  return Array.from({ length: count }, (_, idx) => {
    const person = studentNamesPool[idx % studentNamesPool.length];
    const isLateral = yearNumber === 2 && idx >= 24;
    const regNumber = isLateral
      ? `${baseYearPrefix}${deptCode}L${String(idx - 23).padStart(2, '0')}`
      : `${baseYearPrefix}${deptCode}${String(idx + 101).padStart(3, '0')}`;

    let totalObtained = 0;
    let totalMax = 0;
    let totalCredits = 0;
    let totalGradePointsMultiplied = 0;
    let hasArrear = false;

    const isTopper = profile.toppers.includes(idx);
    const isArrearCandidate = profile.arrears.includes(idx);

    const subjectMarks = subjects.map((sub, sIdx) => {
      let mark;

      if (isTopper) {
        // High scores:
        // For max 50: 44 to 49
        // For max 100: 89 to 98
        const topperOffset = ((idx * 5 + sIdx * 7 + profile.seed) % 6);
        mark = isESE
          ? 89 + topperOffset * 1.5
          : 44 + topperOffset;
      } else if (isArrearCandidate && (sIdx === (idx % subjects.length))) {
        // Failing score (Reappear) in this subject
        // For max 50: 12 to 18 (below 20)
        // For max 100: 26 to 36 (below 40)
        mark = isESE
          ? 26 + ((idx + profile.seed) % 9)
          : 13 + ((idx + profile.seed) % 5);
      } else {
        // Standard realistic variation that visibly changes per series
        // For max 50: 28 to 44
        // For max 100: 58 to 88
        const dynamicSpread = ((idx * profile.modFactor + sIdx * 13 + profile.seed * 3) % (isESE ? 31 : 16));
        mark = isESE
          ? 58 + dynamicSpread
          : 28 + profile.baseShift + dynamicSpread;
      }

      mark = Math.round(Math.min(maxMarks, Math.max(0, mark)));
      const percentage = (mark / maxMarks) * 100;
      const grade = computeGrade(percentage);

      if (!grade.isPass) hasArrear = true;

      totalObtained += mark;
      totalMax += maxMarks;
      totalCredits += sub.credits;
      totalGradePointsMultiplied += (grade.point * sub.credits);

      return {
        code: sub.code,
        name: sub.name,
        credits: sub.credits,
        faculty: sub.faculty,
        marksObtained: mark,
        maxMarks,
        percentage: percentage.toFixed(1),
        gradeLetter: grade.letter,
        gradePoint: grade.point,
        gradeDescription: grade.description,
        isPass: grade.isPass,
      };
    });

    const overallPercentage = ((totalObtained / totalMax) * 100).toFixed(1);
    const sgpa = (totalGradePointsMultiplied / totalCredits).toFixed(2);

    let classification = 'FIRST_CLASS';
    if (hasArrear) classification = 'REAPPEAR_ARREAR';
    else if (parseFloat(sgpa) >= 8.5) classification = 'FIRST_CLASS_DISTINCTION';
    else if (parseFloat(sgpa) < 6.5) classification = 'SECOND_CLASS';

    return {
      id: `${deptCode}-${yearNumber}-${seriesId}-${idx + 1}`,
      regNumber,
      name: `${person.first} ${person.last}`,
      email: `${person.first.toLowerCase()}.${person.last.toLowerCase()}@institution.edu`,
      gender: person.gender,
      section: idx < 15 ? 'A' : 'B',
      isLateral,
      category: isLateral ? 'Lateral Entry' : 'Regular',
      subjectMarks,
      totalObtained,
      totalMax,
      overallPercentage: parseFloat(overallPercentage),
      sgpa: parseFloat(sgpa),
      cgpa: (parseFloat(sgpa) * 0.98 + (profile.seed % 5) * 0.05).toFixed(2),
      hasArrear,
      classification,
      rank: isTopper ? profile.toppers.indexOf(idx) + 1 : idx + 4,
    };
  });
}

/**
 * Compute Cohort Analytics (Pass Percentage, Average SGPA, Grade Distribution)
 */
export function computeCohortAnalytics(roster) {
  const total = roster.length;
  if (!total) return { passRate: 0, avgSgpa: 0, distinctions: 0, arrears: 0, gradeCounts: {} };

  const passed = roster.filter((s) => !s.hasArrear).length;
  const passRate = ((passed / total) * 100).toFixed(1);
  const avgSgpa = (roster.reduce((acc, s) => acc + s.sgpa, 0) / total).toFixed(2);
  const distinctions = roster.filter((s) => s.classification === 'FIRST_CLASS_DISTINCTION').length;
  const arrears = roster.filter((s) => s.hasArrear).length;

  // Grade counts across all subjects
  const gradeCounts = { O: 0, 'A+': 0, A: 0, 'B+': 0, B: 0, C: 0, RA: 0 };
  roster.forEach((s) => {
    s.subjectMarks.forEach((sm) => {
      if (gradeCounts[sm.gradeLetter] !== undefined) {
        gradeCounts[sm.gradeLetter]++;
      }
    });
  });

  // Top 3 Rankers
  const topRankers = [...roster]
    .filter((s) => !s.hasArrear)
    .sort((a, b) => b.sgpa - a.sgpa)
    .slice(0, 3);

  return {
    total,
    passed,
    passRate,
    avgSgpa,
    distinctions,
    arrears,
    gradeCounts,
    topRankers,
  };
}
