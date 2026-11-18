/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Coursework & Digital Submissions Dataset
 *
 * Supports Coursework catalog, digital submission artifacts,
 * on-time/late submission tracking, grading rubrics, and cohort analytics.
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
  },
  {
    id: 'AIDS',
    code: 'AI&DS',
    name: 'Artificial Intelligence & Data Science',
    themeColor: 'teal',
    iconName: 'Sparkles',
    hodName: 'Dr. Geoffrey Hinton',
    building: 'Von Neumann Intelligence Hub (Block D)',
  },
  {
    id: 'ECE',
    code: 'ECE',
    name: 'Electronics & Communication Engineering',
    themeColor: 'purple',
    iconName: 'Cpu',
    hodName: 'Dr. Claude Shannon',
    building: 'Shannon Communications Pavilion (Block B)',
  },
  {
    id: 'EEE',
    code: 'EEE',
    name: 'Electrical & Electronics Engineering',
    themeColor: 'amber',
    iconName: 'Zap',
    hodName: 'Dr. Nikola Tesla',
    building: 'Tesla Energy Engineering Center (Block C)',
  },
  {
    id: 'IT',
    code: 'IT',
    name: 'Information Technology',
    themeColor: 'indigo',
    iconName: 'Server',
    hodName: 'Prof. Tim Berners-Lee',
    building: 'Software Engineering Tower (Block E)',
  },
  {
    id: 'MECH',
    code: 'MECH',
    name: 'Mechanical Engineering',
    themeColor: 'orange',
    iconName: 'Wrench',
    hodName: 'Dr. Rudolf Diesel',
    building: 'Watt Mechanical Workshop & Robotics Complex',
  },
  {
    id: 'CIVIL',
    code: 'CIVIL',
    name: 'Civil Engineering',
    themeColor: 'rose',
    iconName: 'Building2',
    hodName: 'Dr. Arthur Casagrande',
    building: 'Smeaton Structural & Environmental Complex',
  },
  {
    id: 'BME',
    code: 'BME',
    name: 'Biomedical Engineering',
    themeColor: 'cyan',
    iconName: 'Network',
    hodName: 'Dr. Willem Kolff',
    building: 'Galen Bio-Instrumentation & Imaging Center',
  },
  {
    id: 'CHEM',
    code: 'CHEM',
    name: 'Chemical Engineering',
    themeColor: 'sky',
    iconName: 'Cloud',
    hodName: 'Dr. Fritz Haber',
    building: 'Curie Chemical Synthesis & Reaction Complex',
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

// Department & Year Coursework Generator
export function generateCourseworkList(deptCode, yearNumber) {
  if (deptCode === 'CSE') {
    if (yearNumber === 3) {
      return [
        {
          id: 'CW-CSE3-01',
          code: 'CS5001',
          subjectName: 'Advanced Distributed Systems & Cloud',
          title: 'Distributed Consensus: Raft vs. Paxos Protocol Implementation',
          description: 'Implement election timeouts, log replication, and split-brain recovery simulation in Go or Java.',
          faculty: 'Prof. Alan Turing',
          dueDate: '2026-11-22 23:59:00',
          dueDateFormatted: '22 Nov 2026, 11:59 PM',
          maxMarks: 25,
          weightage: '10% CIA Continuous Internal Assessment',
          status: 'ACTIVE',
          submissionFormat: '.zip, .tar.gz (Source code + Design document)',
          totalStudents: 30,
          submittedCount: 28,
          gradedCount: 24,
          avgScore: 22.8,
        },
        {
          id: 'CW-CSE3-02',
          code: 'CS5002',
          subjectName: 'Database Management Systems & NoSQL',
          title: 'High-Throughput Sharded MongoDB & Redis Cluster Architecture',
          description: 'Design dynamic write concerns, consistent hashing replication rings, and failover benchmarking tests.',
          faculty: 'Dr. Edgar Codd',
          dueDate: '2026-11-25 23:59:00',
          dueDateFormatted: '25 Nov 2026, 11:59 PM',
          maxMarks: 30,
          weightage: '15% CIA Continuous Internal Assessment',
          status: 'ACTIVE',
          submissionFormat: '.zip (Docker Compose configs + Load test scripts)',
          totalStudents: 30,
          submittedCount: 26,
          gradedCount: 18,
          avgScore: 26.5,
        },
        {
          id: 'CW-CSE3-03',
          code: 'CS5003',
          subjectName: 'Design & Analysis of Algorithms',
          title: 'Dynamic Programming & Network Flow: Edmonds-Karp Max-Flow Benchmark',
          description: 'Formal runtime complexity derivation and empirical comparison with Dinic algorithm on large sparse graphs.',
          faculty: 'Dr. Robert Tarjan',
          dueDate: '2026-11-15 23:59:00',
          dueDateFormatted: '15 Nov 2026, 11:59 PM',
          maxMarks: 20,
          weightage: '10% CIA Continuous Internal Assessment',
          status: 'EVALUATED',
          submissionFormat: '.pdf (Formal Analysis Paper + GitHub link)',
          totalStudents: 30,
          submittedCount: 29,
          gradedCount: 29,
          avgScore: 18.2,
        },
        {
          id: 'CW-CSE3-04',
          code: 'CS5004L',
          subjectName: 'Cloud Infrastructure & DevOps Lab',
          title: 'Kubernetes Production Cluster GitOps Pipeline with ArgoCD',
          description: 'Configure automated rollbacks, Helm chart templates, Canary deployments, and Prometheus monitoring exporters.',
          faculty: 'Dr. Sarah Connor',
          dueDate: '2026-11-28 23:59:00',
          dueDateFormatted: '28 Nov 2026, 11:59 PM',
          maxMarks: 50,
          weightage: '20% CIA Laboratory Weightage',
          status: 'ACTIVE',
          submissionFormat: '.yaml, .zip (Repository Manifests + Screen recording)',
          totalStudents: 30,
          submittedCount: 21,
          gradedCount: 12,
          avgScore: 46.0,
        },
      ];
    } else if (yearNumber === 2) {
      return [
        {
          id: 'CW-CSE2-01',
          code: 'CS3001',
          subjectName: 'Data Structures & Algorithms',
          title: 'Self-Balancing AVL & Red-Black Tree Implementation',
          description: 'Construct balanced search trees with tree rotation visualizations and benchmark search latency against standard binary trees.',
          faculty: 'Dr. Donald Knuth',
          dueDate: '2026-11-20 23:59:00',
          dueDateFormatted: '20 Nov 2026, 11:59 PM',
          maxMarks: 25,
          weightage: '10% CIA Continuous Internal Assessment',
          status: 'ACTIVE',
          submissionFormat: '.zip, .cpp (Complete C++ project + Test suites)',
          totalStudents: 30,
          submittedCount: 27,
          gradedCount: 22,
          avgScore: 21.6,
        },
        {
          id: 'CW-CSE2-02',
          code: 'CS3002',
          subjectName: 'Object-Oriented Programming with Java',
          title: 'Enterprise Banking Transaction Simulator with Multi-Threading',
          description: 'Apply synchronized locks, thread pools, and ACID compliant transaction isolation to simulate concurrent ATM withdrawals.',
          faculty: 'Prof. James Gosling',
          dueDate: '2026-11-24 23:59:00',
          dueDateFormatted: '24 Nov 2026, 11:59 PM',
          maxMarks: 30,
          weightage: '15% CIA Continuous Internal Assessment',
          status: 'ACTIVE',
          submissionFormat: '.jar, .zip (Maven build with JUnit 5 tests)',
          totalStudents: 30,
          submittedCount: 25,
          gradedCount: 19,
          avgScore: 25.4,
        },
        {
          id: 'CW-CSE2-03',
          code: 'CS3003',
          subjectName: 'Computer Organization & Architecture',
          title: 'MIPS 5-Stage Pipelined Datapath Simulation in Logisim',
          description: 'Design instruction fetch, decode, execute, memory, and writeback with forwarding units to eliminate data hazards.',
          faculty: 'Dr. John Hennessy',
          dueDate: '2026-11-14 23:59:00',
          dueDateFormatted: '14 Nov 2026, 11:59 PM',
          maxMarks: 25,
          weightage: '10% CIA Continuous Internal Assessment',
          status: 'EVALUATED',
          submissionFormat: '.circ, .pdf (Circuit diagram + Pipeline trace report)',
          totalStudents: 30,
          submittedCount: 28,
          gradedCount: 28,
          avgScore: 22.1,
        },
      ];
    } else {
      return [
        {
          id: 'CW-CSE1-01',
          code: 'CS1001',
          subjectName: 'Problem Solving & Python Programming',
          title: 'Automated Hospital Patient Triage & Health Record CLI System',
          description: 'Develop structured dictionary data models, file I/O persistence, and priority queue sorting for urgent patient triage.',
          faculty: 'Dr. Grace Hopper',
          dueDate: '2026-11-21 23:59:00',
          dueDateFormatted: '21 Nov 2026, 11:59 PM',
          maxMarks: 20,
          weightage: '10% CIA Continuous Internal Assessment',
          status: 'ACTIVE',
          submissionFormat: '.py, .ipynb (Python source code + Jupyter notebook)',
          totalStudents: 30,
          submittedCount: 29,
          gradedCount: 25,
          avgScore: 18.0,
        },
        {
          id: 'CW-CSE1-02',
          code: 'MA1001',
          subjectName: 'Engineering Mathematics I: Linear Algebra',
          title: 'Eigenvalues & Principal Component Analysis Matrix Computations',
          description: 'Demonstrate matrix diagonalisation, orthogonal projections, and dimensionality reduction on sample image datasets.',
          faculty: 'Prof. Srinivasa Ramanujan',
          dueDate: '2026-11-18 23:59:00',
          dueDateFormatted: '18 Nov 2026, 11:59 PM',
          maxMarks: 25,
          weightage: '10% CIA Continuous Internal Assessment',
          status: 'EVALUATED',
          submissionFormat: '.pdf (Handwritten handwritten steps + MATLAB script)',
          totalStudents: 30,
          submittedCount: 30,
          gradedCount: 30,
          avgScore: 23.4,
        },
      ];
    }
  }

  // Fallback for other departments
  const prefix = deptCode.slice(0, 2);
  const semNum = yearNumber === 1 ? '1' : yearNumber === 2 ? '3' : '5';
  return [
    {
      id: `CW-${deptCode}${yearNumber}-01`,
      code: `${prefix}${semNum}001`,
      subjectName: `${deptCode} Theoretical & Applied Principles ${yearNumber}`,
      title: `${deptCode} Computational Modelling & Simulation Benchmark`,
      description: `Formulate mathematical problem formulations, boundary condition verifications, and analytical performance evaluations for ${deptCode}.`,
      faculty: `Prof. H. ${deptCode} Senior`,
      dueDate: '2026-11-23 23:59:00',
      dueDateFormatted: '23 Nov 2026, 11:59 PM',
      maxMarks: 30,
      weightage: '15% CIA Weightage',
      status: 'ACTIVE',
      submissionFormat: '.pdf, .zip (Technical report + Calculation models)',
      totalStudents: 30,
      submittedCount: 27,
      gradedCount: 20,
      avgScore: 25.8,
    },
    {
      id: `CW-${deptCode}${yearNumber}-02`,
      code: `${prefix}${semNum}002`,
      subjectName: `${deptCode} Advanced Experimental Systems`,
      title: `${deptCode} Industrial Case Study & Experimental Verification`,
      description: `Comprehensive industrial audit, process optimization, and compliance verification report tailored for ${deptCode}.`,
      faculty: `Dr. S. ${deptCode} Lead`,
      dueDate: '2026-11-16 23:59:00',
      dueDateFormatted: '16 Nov 2026, 11:59 PM',
      maxMarks: 25,
      weightage: '10% CIA Weightage',
      status: 'EVALUATED',
      submissionFormat: '.pdf (Formal Technical Paper)',
      totalStudents: 30,
      submittedCount: 29,
      gradedCount: 29,
      avgScore: 21.9,
    },
  ];
}

// Student Name Pool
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
 * Generate Student Submissions for a specific Coursework Assignment
 */
export function generateSubmissionsForAssignment(assignment, deptCode, yearNumber) {
  const baseYearPrefix = yearNumber === 1 ? '26' : yearNumber === 2 ? '25' : '24';
  const count = 30; // 30 students

  return Array.from({ length: count }, (_, idx) => {
    const person = studentNamesPool[idx % studentNamesPool.length];
    const isLateral = yearNumber === 2 && idx >= 24;
    const regNumber = isLateral
      ? `${baseYearPrefix}${deptCode}L${String(idx - 23).padStart(2, '0')}`
      : `${baseYearPrefix}${deptCode}${String(idx + 101).padStart(3, '0')}`;

    // Submissions distribution:
    // Most students submitted on-time (SUBMITTED)
    // A couple submitted late (LATE)
    // A couple haven't submitted (PENDING)
    // Most of the submitted ones are GRADED
    let status = 'GRADED';
    let submittedAt = '18 Nov 2026, 04:15 PM';
    let isLate = false;
    let lateBy = null;
    let fileName = `${person.first.toLowerCase()}_${assignment.code.toLowerCase()}_submission.zip`;
    let fileSize = '4.2 MB';
    let marksAwarded = Math.round((assignment.maxMarks * 0.84) + (((idx * 7) % 15) / 100) * assignment.maxMarks);
    marksAwarded = Math.min(assignment.maxMarks, Math.max(12, marksAwarded));
    let feedback = 'Clean modular architecture, well-commented code, and thorough test cases.';

    if (idx === 0 || idx === 1) {
      marksAwarded = assignment.maxMarks;
      feedback = 'Outstanding submission. Flawless algorithm implementation and excellent documentation.';
    } else if (idx === 7 || idx === 22) {
      status = 'LATE';
      isLate = true;
      submittedAt = '20 Nov 2026, 03:30 AM';
      lateBy = '3 Hours 30 Mins Late';
      marksAwarded = Math.round(assignment.maxMarks * 0.72);
      feedback = 'Solid implementation, but penalized 10% for overdue submission past the deadline.';
    } else if (idx === 14 || idx === 28) {
      status = 'PENDING';
      submittedAt = null;
      fileName = null;
      fileSize = null;
      marksAwarded = null;
      feedback = null;
    } else if (idx >= 24 && assignment.status === 'ACTIVE') {
      // Submitted but pending grading
      status = 'SUBMITTED';
      marksAwarded = null;
      feedback = null;
    }

    return {
      id: `SUB-${assignment.id}-${idx + 1}`,
      assignmentId: assignment.id,
      regNumber,
      name: `${person.first} ${person.last}`,
      email: `${person.first.toLowerCase()}.${person.last.toLowerCase()}@institution.edu`,
      section: idx < 15 ? 'A' : 'B',
      isLateral,
      category: isLateral ? 'Lateral Entry' : 'Regular',
      status, // 'GRADED' | 'SUBMITTED' | 'LATE' | 'PENDING'
      isLate,
      lateBy,
      submittedAt,
      fileName,
      fileSize,
      marksAwarded,
      maxMarks: assignment.maxMarks,
      percentage: marksAwarded !== null ? ((marksAwarded / assignment.maxMarks) * 100).toFixed(1) : null,
      feedback,
      evaluatedBy: assignment.faculty,
      evaluatedAt: status === 'GRADED' ? '19 Nov 2026, 11:20 AM' : null,
    };
  });
}
