/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Master Attendance & Concurrency Engine Dataset
 *
 * Provides department configurations, 1st/2nd/3rd year cohorts,
 * dynamic student roster generation, subject-wise attendance analytics,
 * and optimistic concurrency transaction metadata.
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
    totalEnrolled: 180,
  },
  {
    id: 'AIDS',
    code: 'AI&DS',
    name: 'Artificial Intelligence & Data Science',
    themeColor: 'teal',
    iconName: 'Sparkles',
    hodName: 'Dr. Geoffrey Hinton',
    building: 'Von Neumann Intelligence Hub (Block D)',
    totalEnrolled: 165,
  },
  {
    id: 'ECE',
    code: 'ECE',
    name: 'Electronics & Communication Engineering',
    themeColor: 'purple',
    iconName: 'Cpu',
    hodName: 'Dr. Claude Shannon',
    building: 'Shannon Communications Pavilion (Block B)',
    totalEnrolled: 175,
  },
  {
    id: 'EEE',
    code: 'EEE',
    name: 'Electrical & Electronics Engineering',
    themeColor: 'amber',
    iconName: 'Zap',
    hodName: 'Dr. Nikola Tesla',
    building: 'Tesla Energy Engineering Center (Block C)',
    totalEnrolled: 150,
  },
  {
    id: 'IT',
    code: 'IT',
    name: 'Information Technology',
    themeColor: 'indigo',
    iconName: 'Server',
    hodName: 'Prof. Tim Berners-Lee',
    building: 'Software Engineering Tower (Block E)',
    totalEnrolled: 170,
  },
  {
    id: 'MECH',
    code: 'MECH',
    name: 'Mechanical Engineering',
    themeColor: 'orange',
    iconName: 'Wrench',
    hodName: 'Dr. Rudolf Diesel',
    building: 'Watt Mechanical Workshop & Robotics Complex',
    totalEnrolled: 160,
  },
  {
    id: 'CIVIL',
    code: 'CIVIL',
    name: 'Civil Engineering',
    themeColor: 'rose',
    iconName: 'Building2',
    hodName: 'Dr. Arthur Casagrande',
    building: 'Smeaton Structural & Environmental Complex',
    totalEnrolled: 140,
  },
  {
    id: 'BME',
    code: 'BME',
    name: 'Biomedical Engineering',
    themeColor: 'cyan',
    iconName: 'Network',
    hodName: 'Dr. Willem Kolff',
    building: 'Galen Bio-Instrumentation & Imaging Center',
    totalEnrolled: 135,
  },
  {
    id: 'CHEM',
    code: 'CHEM',
    name: 'Chemical Engineering',
    themeColor: 'sky',
    iconName: 'Cloud',
    hodName: 'Dr. Fritz Haber',
    building: 'Curie Chemical Synthesis & Reaction Complex',
    totalEnrolled: 130,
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
    statutoryPolicy: 'Minimum 75% attendance mandatory for Semester End Examinations.',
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
    statutoryPolicy: 'Minimum 75% attendance mandatory. Lateral entry credits audited separately.',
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
    statutoryPolicy: 'Minimum 75% attendance mandatory for autonomous institutional placement drive clearance.',
  },
];

// Department and Year Specific Subjects for Session Pickers
export const departmentSubjects = {
  CSE: {
    1: [
      { code: 'CS1001', name: 'Problem Solving & Python Programming', faculty: 'Dr. Grace Hopper' },
      { code: 'MA1001', name: 'Engineering Mathematics I: Linear Algebra', faculty: 'Prof. Srinivasa Ramanujan' },
      { code: 'PH1001', name: 'Engineering Physics & Quantum Devices', faculty: 'Dr. C.V. Raman' },
      { code: 'CS1002L', name: 'Python Programming Laboratory', faculty: 'Dr. Grace Hopper' },
    ],
    2: [
      { code: 'CS3001', name: 'Data Structures & Algorithms', faculty: 'Dr. Donald Knuth' },
      { code: 'CS3002', name: 'Object-Oriented Programming with Java', faculty: 'Prof. James Gosling' },
      { code: 'CS3003', name: 'Computer Organization & Architecture', faculty: 'Dr. John Hennessy' },
      { code: 'CS3004L', name: 'Data Structures Laboratory', faculty: 'Dr. Donald Knuth' },
    ],
    3: [
      { code: 'CS5001', name: 'Advanced Distributed Systems & Cloud', faculty: 'Prof. Alan Turing' },
      { code: 'CS5002', name: 'Database Management Systems & NoSQL', faculty: 'Dr. Edgar Codd' },
      { code: 'CS5003', name: 'Design & Analysis of Algorithms', faculty: 'Dr. Robert Tarjan' },
      { code: 'CS5004L', name: 'Cloud Infrastructure & DevOps Lab', faculty: 'Dr. Sarah Connor' },
    ],
  },
  AIDS: {
    1: [
      { code: 'AI1001', name: 'Foundations of Artificial Intelligence', faculty: 'Dr. Geoffrey Hinton' },
      { code: 'MA1002', name: 'Calculus & Statistics for Data Science', faculty: 'Dr. Ronald Fisher' },
      { code: 'AI1002L', name: 'AI Programming & Python Tools Lab', faculty: 'Dr. Fei-Fei Li' },
    ],
    2: [
      { code: 'AI3001', name: 'Machine Learning Paradigms & Models', faculty: 'Dr. Andrew Ng' },
      { code: 'AI3002', name: 'Data Engineering & Big Data Systems', faculty: 'Prof. Matei Zaharia' },
      { code: 'AI3003L', name: 'Applied Machine Learning Lab', faculty: 'Dr. Arthur Pendelton' },
    ],
    3: [
      { code: 'AI5001', name: 'Deep Neural Networks & Transformers', faculty: 'Dr. Yann LeCun' },
      { code: 'AI5002', name: 'Natural Language Processing & LLMs', faculty: 'Dr. Christopher Manning' },
      { code: 'AI5003L', name: 'Generative AI & Transformer Lab', faculty: 'Dr. Geoffrey Hinton' },
    ],
  },
  ECE: {
    1: [
      { code: 'EC1001', name: 'Basics of Electrical & Electronics', faculty: 'Prof. Claude Shannon' },
      { code: 'MA1001', name: 'Engineering Mathematics I', faculty: 'Dr. Fourier' },
      { code: 'EC1002L', name: 'Basic Electronics Workbench Lab', faculty: 'Dr. William Shockley' },
    ],
    2: [
      { code: 'EC3001', name: 'Signals & Systems Analysis', faculty: 'Dr. Alan Oppenheim' },
      { code: 'EC3002', name: 'Digital Logic Circuits & Verilog HDL', faculty: 'Prof. Morris Mano' },
      { code: 'EC3003L', name: 'Integrated Circuits & Simulation Lab', faculty: 'Dr. Jack Kilby' },
    ],
    3: [
      { code: 'EC5001', name: 'Digital Signal Processing & Filter Design', faculty: 'Prof. John Backus' },
      { code: 'EC5002', name: 'VLSI Design & Embedded Systems', faculty: 'Dr. Carver Mead' },
      { code: 'EC5003L', name: 'VLSI Chip Design & FPGA Laboratory', faculty: 'Prof. Claude Shannon' },
    ],
  },
};

// Generic fallback subject generator for other departments
export function getSubjectsForDeptAndYear(deptCode, yearNumber) {
  if (departmentSubjects[deptCode] && departmentSubjects[deptCode][yearNumber]) {
    return departmentSubjects[deptCode][yearNumber];
  }
  const codePrefix = deptCode.slice(0, 2);
  const semBase = yearNumber === 1 ? '1' : yearNumber === 2 ? '3' : '5';
  return [
    { code: `${codePrefix}${semBase}001`, name: `${deptCode} Core Theoretical Foundations ${yearNumber}`, faculty: `Prof. H. ${deptCode} Senior` },
    { code: `${codePrefix}${semBase}002`, name: `${deptCode} Applied Analytics & Modelling ${yearNumber}`, faculty: `Dr. S. ${deptCode} Lead` },
    { code: `${codePrefix}${semBase}003`, name: `${deptCode} Systems & Experimental Methods`, faculty: `Prof. M. ${deptCode} Specialist` },
    { code: `${codePrefix}${semBase}004L`, name: `${deptCode} Advanced Research & Practice Lab`, faculty: `Dr. K. ${deptCode} Lab Head` },
  ];
}

// Student Name Pool for Realistic Generation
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
 * Generate Student Attendance Roster for a specific Department and Year (1, 2, or 3)
 */
export function generateStudentRoster(deptCode, yearNumber) {
  const subjects = getSubjectsForDeptAndYear(deptCode, yearNumber);
  const baseYearPrefix = yearNumber === 1 ? '26' : yearNumber === 2 ? '25' : '24';
  const count = 30; // 30 students per cohort

  return Array.from({ length: count }, (_, idx) => {
    const person = studentNamesPool[idx % studentNamesPool.length];
    const isLateral = yearNumber === 2 && (idx >= 24); // Students 25-30 are lateral entry
    const regNumber = isLateral
      ? `${baseYearPrefix}${deptCode}L${String(idx - 23).padStart(2, '0')}`
      : `${baseYearPrefix}${deptCode}${String(idx + 101).padStart(3, '0')}`;

    // Cumulative attendance percentages (with deliberate statutory variation)
    // 80% have safe >=75%, 20% are near or below 75% for alerting
    let cumulativeRate;
    if (idx === 4 || idx === 11 || idx === 19 || idx === 27) {
      // Below 75% statutory shortage alert
      cumulativeRate = (61.5 + ((idx * 3.7) % 12)).toFixed(1);
    } else if (idx === 8 || idx === 22) {
      // Borderline 74-76%
      cumulativeRate = (74.2 + (idx % 2)).toFixed(1);
    } else {
      // Safe 82% to 98%
      cumulativeRate = (82.5 + ((idx * 4.9) % 16.5)).toFixed(1);
    }

    const totalHeld = yearNumber === 1 ? 120 : yearNumber === 2 ? 240 : 360;
    const attended = Math.round((parseFloat(cumulativeRate) / 100) * totalHeld);

    // Initial session status distribution:
    // P = Present, A = Absent, L = Late, OD = On-Duty
    let initialStatus = 'P';
    if (idx === 3 || idx === 11 || idx === 21) initialStatus = 'A';
    else if (idx === 7 || idx === 18) initialStatus = 'OD';
    else if (idx === 14) initialStatus = 'L';

    // Subject breakdown
    const subjectAttendance = subjects.map((subj, sIdx) => {
      const offset = ((idx + sIdx) % 5) - 2;
      const rate = Math.min(100, Math.max(50, Math.round(parseFloat(cumulativeRate) + offset * 3)));
      return {
        code: subj.code,
        name: subj.name,
        faculty: subj.faculty,
        attended: Math.round((rate / 100) * 45),
        total: 45,
        percentage: rate,
      };
    });

    return {
      id: `${deptCode}-${yearNumber}-${idx + 1}`,
      regNumber,
      name: `${person.first} ${person.last}`,
      email: `${person.first.toLowerCase()}.${person.last.toLowerCase()}@institution.edu`,
      phone: `+91 98${(40000000 + idx * 137351).toString().slice(0, 8)}`,
      gender: person.gender,
      section: idx < 15 ? 'A' : 'B',
      isLateral,
      category: isLateral ? 'Lateral Entry (Direct 2nd Yr)' : 'Regular Admitted',
      cumulativeRate: parseFloat(cumulativeRate),
      totalHeld,
      attended,
      currentStatus: initialStatus, // 'P' | 'A' | 'L' | 'OD'
      remarks: initialStatus === 'OD' ? 'Inter-collegiate Hackathon / Symposium Duty' : initialStatus === 'A' && idx === 11 ? 'Medical Sick Leave' : '',
      subjectAttendance,
      monthlyTrends: [
        { month: 'Jul', percentage: 92 },
        { month: 'Aug', percentage: 89 },
        { month: 'Sep', percentage: 86 },
        { month: 'Oct', percentage: parseFloat(cumulativeRate) },
        { month: 'Nov', percentage: Math.min(100, parseFloat(cumulativeRate) + 1.2) },
      ],
      concurrencyVersion: 1,
      lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  });
}
