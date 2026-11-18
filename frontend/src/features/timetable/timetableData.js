/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Master Timetable & Scheduling Dataset
 *
 * Comprehensive weekly schedules across 1st, 2nd, 3rd, and 4th years
 * for all 9 academic departments, with allocated faculty, rooms, and timeslots.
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
    building: 'Smeaton Structural & Geotechnical Labs',
  },
  {
    id: 'CN',
    code: 'CN',
    name: 'Computer Networking',
    themeColor: 'cyan',
    iconName: 'Network',
    hodName: 'Prof. Vint Cerf',
    building: 'Cisco Networking Academy Complex',
  },
  {
    id: 'CC',
    code: 'CC',
    name: 'Cloud Computing',
    themeColor: 'sky',
    iconName: 'Cloud',
    hodName: 'Dr. Werner Vogels',
    building: 'Cloud Infrastructure Data Center Pavilion',
  },
];

export const academicYearsList = [
  {
    id: 'year-1',
    yearNumber: 1,
    title: '1st Year',
    cohortName: 'Freshman Cohort (2026-2030)',
    semesters: 'Semester 1 & 2',
    badge: 'Foundation Sciences & Engineering',
    description: 'Foundational mathematics, physics, computing basics, and engineering graphics.',
    classroom: 'Lecture Hall Block A - LH 101',
    regularEntryOnly: true,
  },
  {
    id: 'year-2',
    yearNumber: 2,
    title: '2nd Year',
    cohortName: 'Sophomore Cohort (2025-2029)',
    semesters: 'Semester 3 & 4',
    badge: 'Core Engineering & Lateral Entry',
    description: 'Core discipline fundamentals, lab sessions, and direct 3rd-semester Lateral Entry onboarding.',
    classroom: 'Lecture Hall Block A - LH 204',
    lateralEntryHighlight: 'Includes Lateral Entry Students (Admitted direct to Sem 3)',
  },
  {
    id: 'year-3',
    yearNumber: 3,
    title: '3rd Year',
    cohortName: 'Junior Cohort (2024-2028)',
    semesters: 'Semester 5 & 6',
    badge: 'Applied Specializations & Advanced Labs',
    description: 'Advanced departmental electives, cloud/distributed systems, and mini-project coursework.',
    classroom: 'Lecture Hall Block A - LH 302',
    regularEntryOnly: false,
  },
  {
    id: 'year-4',
    yearNumber: 4,
    title: '4th Year',
    cohortName: 'Senior Cohort (2023-2027)',
    semesters: 'Semester 7 & 8',
    badge: 'Capstone Projects & Industry Placement',
    description: 'Final year capstone research project, open electives, and corporate internships.',
    classroom: 'Seminar Hall Block A - SH 401',
    regularEntryOnly: false,
  },
];

export const timeSlots = [
  { id: 'p1', periodNumber: 1, time: '08:45 - 09:40 AM', label: 'Period 1' },
  { id: 'p2', periodNumber: 2, time: '09:40 - 10:35 AM', label: 'Period 2' },
  { id: 'break1', isBreak: true, time: '10:35 - 10:50 AM', label: 'Tea Break' },
  { id: 'p3', periodNumber: 3, time: '10:50 - 11:45 AM', label: 'Period 3' },
  { id: 'p4', periodNumber: 4, time: '11:45 - 12:40 PM', label: 'Period 4' },
  { id: 'lunch', isBreak: true, isLunch: true, time: '12:40 - 01:30 PM', label: 'Lunch Break' },
  { id: 'p5', periodNumber: 5, time: '01:30 - 02:25 PM', label: 'Period 5' },
  { id: 'p6', periodNumber: 6, time: '02:25 - 03:20 PM', label: 'Period 6' },
  { id: 'p7', periodNumber: 7, time: '03:20 - 04:15 PM', label: 'Period 7' },
];

export const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Helper to generate timetable schedule for a given department and year
export const generateTimetable = (deptCode, yearNumber) => {
  if (deptCode === 'CSE') {
    if (yearNumber === 1) {
      return {
        section: 'Section A',
        academicTerm: 'Autumn Semester 2026',
        room: 'Lecture Complex LH-101',
        facultyRoster: [
          { code: 'MA101', name: 'Engineering Mathematics I', faculty: 'Dr. Ramanujan K.', designation: 'Professor', hours: 4, room: 'LH-101', type: 'THEORY', email: 'ramanujan.k@university.edu', cabin: 'Cabin 101, Science Block', specialization: 'Calculus, Linear Algebra & Differential Equations' },
          { code: 'PH101', name: 'Applied Engineering Physics', faculty: 'Dr. C.V. Raman', designation: 'Associate Professor', hours: 4, room: 'LH-101', type: 'THEORY', email: 'cv.raman@university.edu', cabin: 'Cabin 108, Physics Wing', specialization: 'Optics, Quantum Mechanics & Solid State Physics' },
          { code: 'CS101', name: 'Problem Solving & Python Programming', faculty: 'Dr. Alan Turing', designation: 'Professor & HOD', hours: 4, room: 'LH-101', type: 'THEORY', email: 'alan.turing@university.edu', cabin: 'HOD Suite, Turing Block', specialization: 'Theoretical CS, Computability & Algorithms' },
          { code: 'EE101', name: 'Basic Electrical & Electronics Eng.', faculty: 'Dr. Nikola Tesla', designation: 'Professor', hours: 3, room: 'LH-101', type: 'THEORY', email: 'nikola.tesla@university.edu', cabin: 'Cabin 112, Tesla Wing', specialization: 'AC Circuit Dynamics & Power Systems' },
          { code: 'CS102P', name: 'Python Programming Laboratory', faculty: 'Prof. Grace Hopper', designation: 'Associate Professor', hours: 3, room: 'Computing Lab 1', type: 'PRACTICAL LAB', email: 'grace.hopper@university.edu', cabin: 'Cabin 202, Turing Block', specialization: 'Programming Languages & Systems Architecture' },
          { code: 'PH102P', name: 'Physics Laboratory', faculty: 'Dr. C.V. Raman', designation: 'Associate Professor', hours: 3, room: 'Physics Lab', type: 'PRACTICAL LAB', email: 'cv.raman@university.edu', cabin: 'Cabin 108, Physics Wing', specialization: 'Experimental Physics & Laser Interferometry' },
        ],
        days: {
          Monday: {
            p1: { code: 'MA101', name: 'Engineering Mathematics I', faculty: 'Dr. Ramanujan K.', room: 'LH-101', type: 'THEORY' },
            p2: { code: 'CS101', name: 'Python Programming', faculty: 'Dr. Alan Turing', room: 'LH-101', type: 'THEORY' },
            p3: { code: 'PH101', name: 'Applied Physics', faculty: 'Dr. C.V. Raman', room: 'LH-101', type: 'THEORY' },
            p4: { code: 'EE101', name: 'Basic Electrical Eng.', faculty: 'Dr. Nikola Tesla', room: 'LH-101', type: 'THEORY' },
            p5: { code: 'CS102P', name: 'Python Programming Lab', faculty: 'Dr. Alan Turing', room: 'Computing Lab 1', type: 'LAB', span: 3 },
            p6: { code: 'CS102P', name: 'Python Programming Lab', faculty: 'Dr. Alan Turing', room: 'Computing Lab 1', type: 'LAB', isContinuation: true },
            p7: { code: 'CS102P', name: 'Python Programming Lab', faculty: 'Dr. Alan Turing', room: 'Computing Lab 1', type: 'LAB', isContinuation: true },
          },
          Tuesday: {
            p1: { code: 'PH101', name: 'Applied Physics', faculty: 'Dr. C.V. Raman', room: 'LH-101', type: 'THEORY' },
            p2: { code: 'MA101', name: 'Engineering Mathematics I', faculty: 'Dr. Ramanujan K.', room: 'LH-101', type: 'THEORY' },
            p3: { code: 'CS101', name: 'Python Programming', faculty: 'Dr. Alan Turing', room: 'LH-101', type: 'THEORY' },
            p4: { code: 'EE101', name: 'Basic Electrical Eng.', faculty: 'Dr. Nikola Tesla', room: 'LH-101', type: 'THEORY' },
            p5: { code: 'MA101', name: 'Mathematics Tutorial', faculty: 'Dr. Ramanujan K.', room: 'LH-101', type: 'TUTORIAL' },
            p6: { code: 'LIB101', name: 'Library & Reading Hour', faculty: 'Central Librarian', room: 'Central Library', type: 'LIBRARY' },
            p7: { code: 'SPT101', name: 'Physical Fitness & Sports', faculty: 'Coach Michael', room: 'Campus Grounds', type: 'MENTORING' },
          },
          Wednesday: {
            p1: { code: 'CS101', name: 'Python Programming', faculty: 'Dr. Alan Turing', room: 'LH-101', type: 'THEORY' },
            p2: { code: 'EE101', name: 'Basic Electrical Eng.', faculty: 'Dr. Nikola Tesla', room: 'LH-101', type: 'THEORY' },
            p3: { code: 'MA101', name: 'Engineering Mathematics I', faculty: 'Dr. Ramanujan K.', room: 'LH-101', type: 'THEORY' },
            p4: { code: 'PH101', name: 'Applied Physics', faculty: 'Dr. C.V. Raman', room: 'LH-101', type: 'THEORY' },
            p5: { code: 'PH102P', name: 'Engineering Physics Lab', faculty: 'Dr. C.V. Raman', room: 'Physics Lab', type: 'LAB', span: 3 },
            p6: { code: 'PH102P', name: 'Engineering Physics Lab', faculty: 'Dr. C.V. Raman', room: 'Physics Lab', type: 'LAB', isContinuation: true },
            p7: { code: 'PH102P', name: 'Engineering Physics Lab', faculty: 'Dr. C.V. Raman', room: 'Physics Lab', type: 'LAB', isContinuation: true },
          },
          Thursday: {
            p1: { code: 'MA101', name: 'Engineering Mathematics I', faculty: 'Dr. Ramanujan K.', room: 'LH-101', type: 'THEORY' },
            p2: { code: 'PH101', name: 'Applied Physics', faculty: 'Dr. C.V. Raman', room: 'LH-101', type: 'THEORY' },
            p3: { code: 'EE101', name: 'Basic Electrical Eng.', faculty: 'Dr. Nikola Tesla', room: 'LH-101', type: 'THEORY' },
            p4: { code: 'CS101', name: 'Python Programming', faculty: 'Dr. Alan Turing', room: 'LH-101', type: 'THEORY' },
            p5: { code: 'ENG101', name: 'Technical English & Soft Skills', faculty: 'Prof. Emma Watson', room: 'Language Lab', type: 'THEORY' },
            p6: { code: 'ENG101', name: 'Communication Practice', faculty: 'Prof. Emma Watson', room: 'Language Lab', type: 'TUTORIAL' },
            p7: { code: 'MENTOR', name: 'Faculty Mentorship Hour', faculty: 'Dr. Alan Turing', room: 'LH-101', type: 'MENTORING' },
          },
          Friday: {
            p1: { code: 'CS101', name: 'Python Programming', faculty: 'Dr. Alan Turing', room: 'LH-101', type: 'THEORY' },
            p2: { code: 'MA101', name: 'Engineering Mathematics I', faculty: 'Dr. Ramanujan K.', room: 'LH-101', type: 'THEORY' },
            p3: { code: 'PH101', name: 'Applied Physics', faculty: 'Dr. C.V. Raman', room: 'LH-101', type: 'THEORY' },
            p4: { code: 'EE101', name: 'Basic Electrical Eng.', faculty: 'Dr. Nikola Tesla', room: 'LH-101', type: 'THEORY' },
            p5: { code: 'ENG101', name: 'Communication Lab', faculty: 'Prof. Emma Watson', room: 'Language Lab', type: 'LAB', span: 2 },
            p6: { code: 'ENG101', name: 'Communication Lab', faculty: 'Prof. Emma Watson', room: 'Language Lab', type: 'LAB', isContinuation: true },
            p7: { code: 'CLUB', name: 'Coding Club & Innovation Lab', faculty: 'Prof. Grace Hopper', room: 'Computing Lab 1', type: 'MENTORING' },
          },
          Saturday: {
            p1: { code: 'MA101', name: 'Mathematics Doubt Clearing', faculty: 'Dr. Ramanujan K.', room: 'LH-101', type: 'TUTORIAL' },
            p2: { code: 'CS101', name: 'Python Problem Solving Clinic', faculty: 'Dr. Alan Turing', room: 'LH-101', type: 'TUTORIAL' },
            p3: { code: 'SEM101', name: 'Guest Lecture / Industry Webinar', faculty: 'External Expert', room: 'Auditorium', type: 'THEORY' },
            p4: { code: 'SEM101', name: 'Guest Lecture / Industry Webinar', faculty: 'External Expert', room: 'Auditorium', type: 'THEORY' },
            p5: null,
            p6: null,
            p7: null,
          }
        }
      };
    }

    if (yearNumber === 2) {
      // 2nd Year (Semester 3) - Core Discipline + Lateral Entry Direct Admission Batch!
      return {
        section: 'Section A (Regular & Lateral Entry Batch)',
        academicTerm: 'Autumn Semester 2026 (Semester 3)',
        room: 'Lecture Complex LH-204',
        lateralEntryNote: '3rd Semester Cohort incorporates 28 Lateral Entry scholars with direct admission.',
        facultyRoster: [
          { code: 'CS301', name: 'Data Structures & Algorithms', faculty: 'Dr. Sarah Connor', designation: 'Associate Professor', hours: 4, room: 'LH-204', type: 'THEORY', email: 'sarah.connor@university.edu', cabin: 'Cabin 214, Turing Block', specialization: 'Algorithmic Complexity & Graph Systems' },
          { code: 'CS302', name: 'Computer Organization & Architecture', faculty: 'Prof. John Backus', designation: 'Professor', hours: 4, room: 'LH-204', type: 'THEORY', email: 'john.backus@university.edu', cabin: 'Cabin 209, Turing Block', specialization: 'Computer Architecture & High-Performance Hardware' },
          { code: 'CS303', name: 'Object-Oriented Programming (Java/C++)', faculty: 'Prof. James Gosling', designation: 'Professor', hours: 4, room: 'LH-204', type: 'THEORY', email: 'james.gosling@university.edu', cabin: 'Cabin 218, Turing Block', specialization: 'JVM Internals & Software Architecture' },
          { code: 'CS304', name: 'Discrete Mathematics & Graph Theory', faculty: 'Dr. Donald Knuth', designation: 'Professor', hours: 4, room: 'LH-204', type: 'THEORY', email: 'donald.knuth@university.edu', cabin: 'Cabin 220, Turing Block', specialization: 'Combinatorics & Analysis of Algorithms' },
          { code: 'CS305P', name: 'Data Structures Laboratory', faculty: 'Dr. Sarah Connor', designation: 'Associate Professor', hours: 3, room: 'Advanced Algorithms Lab', type: 'PRACTICAL LAB', email: 'sarah.connor@university.edu', cabin: 'Cabin 214, Turing Block', specialization: 'Applied Algorithms & C++ Systems' },
          { code: 'CS306P', name: 'Object-Oriented Programming Laboratory', faculty: 'Prof. James Gosling', designation: 'Professor', hours: 3, room: 'Software Engineering Lab 2', type: 'PRACTICAL LAB', email: 'james.gosling@university.edu', cabin: 'Cabin 218, Turing Block', specialization: 'Full-Stack Java Systems & Unit Testing' },
        ],
        days: {
          Monday: {
            p1: { code: 'CS301', name: 'Data Structures & Algorithms', faculty: 'Dr. Sarah Connor', room: 'LH-204', type: 'THEORY' },
            p2: { code: 'CS302', name: 'Computer Organization & Arch.', faculty: 'Prof. John Backus', room: 'LH-204', type: 'THEORY' },
            p3: { code: 'CS303', name: 'OOP with Java', faculty: 'Prof. James Gosling', room: 'LH-204', type: 'THEORY' },
            p4: { code: 'CS304', name: 'Discrete Mathematics', faculty: 'Dr. Donald Knuth', room: 'LH-204', type: 'THEORY' },
            p5: { code: 'CS305P', name: 'Data Structures Laboratory', faculty: 'Dr. Sarah Connor', room: 'Algorithms Lab', type: 'LAB', span: 3 },
            p6: { code: 'CS305P', name: 'Data Structures Laboratory', faculty: 'Dr. Sarah Connor', room: 'Algorithms Lab', type: 'LAB', isContinuation: true },
            p7: { code: 'CS305P', name: 'Data Structures Laboratory', faculty: 'Dr. Sarah Connor', room: 'Algorithms Lab', type: 'LAB', isContinuation: true },
          },
          Tuesday: {
            p1: { code: 'CS303', name: 'OOP with Java', faculty: 'Prof. James Gosling', room: 'LH-204', type: 'THEORY' },
            p2: { code: 'CS304', name: 'Discrete Mathematics', faculty: 'Dr. Donald Knuth', room: 'LH-204', type: 'THEORY' },
            p3: { code: 'CS301', name: 'Data Structures & Algorithms', faculty: 'Dr. Sarah Connor', room: 'LH-204', type: 'THEORY' },
            p4: { code: 'CS302', name: 'Computer Organization & Arch.', faculty: 'Prof. John Backus', room: 'LH-204', type: 'THEORY' },
            p5: { code: 'CS306P', name: 'OOP Java Laboratory', faculty: 'Prof. James Gosling', room: 'Software Lab 2', type: 'LAB', span: 3 },
            p6: { code: 'CS306P', name: 'OOP Java Laboratory', faculty: 'Prof. James Gosling', room: 'Software Lab 2', type: 'LAB', isContinuation: true },
            p7: { code: 'CS306P', name: 'OOP Java Laboratory', faculty: 'Prof. James Gosling', room: 'Software Lab 2', type: 'LAB', isContinuation: true },
          },
          Wednesday: {
            p1: { code: 'CS302', name: 'Computer Organization & Arch.', faculty: 'Prof. John Backus', room: 'LH-204', type: 'THEORY' },
            p2: { code: 'CS301', name: 'Data Structures & Algorithms', faculty: 'Dr. Sarah Connor', room: 'LH-204', type: 'THEORY' },
            p3: { code: 'CS304', name: 'Discrete Mathematics', faculty: 'Dr. Donald Knuth', room: 'LH-204', type: 'THEORY' },
            p4: { code: 'CS303', name: 'OOP with Java', faculty: 'Prof. James Gosling', room: 'LH-204', type: 'THEORY' },
            p5: { code: 'CS301T', name: 'Data Structures Tutorial (LeetCode)', faculty: 'Dr. Sarah Connor', room: 'LH-204', type: 'TUTORIAL' },
            p6: { code: 'LAT-BR', name: 'Lateral Entry Bridge Session', faculty: 'Dr. Alan Turing', room: 'Seminar Hall 2', type: 'MENTORING' },
            p7: { code: 'LIB201', name: 'Departmental Library Hour', faculty: 'Faculty Advisor', room: 'CS Dept Library', type: 'LIBRARY' },
          },
          Thursday: {
            p1: { code: 'CS304', name: 'Discrete Mathematics', faculty: 'Dr. Donald Knuth', room: 'LH-204', type: 'THEORY' },
            p2: { code: 'CS303', name: 'OOP with Java', faculty: 'Prof. James Gosling', room: 'LH-204', type: 'THEORY' },
            p3: { code: 'CS302', name: 'Computer Organization & Arch.', faculty: 'Prof. John Backus', room: 'LH-204', type: 'THEORY' },
            p4: { code: 'CS301', name: 'Data Structures & Algorithms', faculty: 'Dr. Sarah Connor', room: 'LH-204', type: 'THEORY' },
            p5: { code: 'CS304T', name: 'Discrete Math Problem Solving', faculty: 'Dr. Donald Knuth', room: 'LH-204', type: 'TUTORIAL' },
            p6: { code: 'WEB201', name: 'Web Tech Mini-Project Studio', faculty: 'Prof. Tim Berners-Lee', room: 'Project Lab', type: 'LAB', span: 2 },
            p7: { code: 'WEB201', name: 'Web Tech Mini-Project Studio', faculty: 'Prof. Tim Berners-Lee', room: 'Project Lab', type: 'LAB', isContinuation: true },
          },
          Friday: {
            p1: { code: 'CS301', name: 'Data Structures & Algorithms', faculty: 'Dr. Sarah Connor', room: 'LH-204', type: 'THEORY' },
            p2: { code: 'CS302', name: 'Computer Organization & Arch.', faculty: 'Prof. John Backus', room: 'LH-204', type: 'THEORY' },
            p3: { code: 'CS303', name: 'OOP with Java', faculty: 'Prof. James Gosling', room: 'LH-204', type: 'THEORY' },
            p4: { code: 'CS304', name: 'Discrete Mathematics', faculty: 'Dr. Donald Knuth', room: 'LH-204', type: 'THEORY' },
            p5: { code: 'SEMINAR', name: 'Technical Seminar & Paper Review', faculty: 'Dr. Sarah Connor', room: 'LH-204', type: 'THEORY' },
            p6: { code: 'COUNSEL', name: 'Proctoring & Student Counseling', faculty: 'Assigned Mentors', room: 'Faculty Cabins', type: 'MENTORING' },
            p7: { code: 'SPORTS', name: 'Inter-Departmental Athletics', faculty: 'Sports Director', room: 'Sports Complex', type: 'MENTORING' },
          },
          Saturday: {
            p1: { code: 'LAT-BR', name: 'Lateral Entry Advanced Coding', faculty: 'Dr. Sarah Connor', room: 'LH-204', type: 'TUTORIAL' },
            p2: { code: 'HACK', name: 'Department Weekly Code-Sprint', faculty: 'Coding Club Leads', room: 'Software Lab 2', type: 'LAB', span: 2 },
            p3: { code: 'HACK', name: 'Department Weekly Code-Sprint', faculty: 'Coding Club Leads', room: 'Software Lab 2', type: 'LAB', isContinuation: true },
            p4: { code: 'CLUB', name: 'ACM & IEEE Student Branch', faculty: 'Faculty Sponsor', room: 'Auditorium', type: 'MENTORING' },
            p5: null,
            p6: null,
            p7: null,
          }
        }
      };
    }

    if (yearNumber === 3) {
      // 3rd Year (Semester 5) - Advanced Systems, ML & Cloud
      return {
        section: 'Section A',
        academicTerm: 'Autumn Semester 2026 (Semester 5)',
        room: 'Lecture Complex LH-302',
        facultyRoster: [
          { code: 'CS501', name: 'Operating Systems & Concurrency', faculty: 'Dr. Arthur Pendelton', designation: 'Professor', hours: 4, room: 'LH-302', type: 'THEORY', email: 'arthur.pendelton@university.edu', cabin: 'Cabin 304, Turing Block', specialization: 'Kernel Architecture & Concurrency Synchronization' },
          { code: 'CS502', name: 'Database Management Systems & SQL', faculty: 'Prof. James Gosling', designation: 'Professor', hours: 4, room: 'LH-302', type: 'THEORY', email: 'james.gosling@university.edu', cabin: 'Cabin 218, Turing Block', specialization: 'Relational Engines & Transaction Management' },
          { code: 'CS503', name: 'Computer Networks & TCP/IP Protocol', faculty: 'Prof. Vint Cerf', designation: 'Professor', hours: 4, room: 'LH-302', type: 'THEORY', email: 'vint.cerf@university.edu', cabin: 'Cabin 312, Turing Block', specialization: 'Internet Protocols & Network Infrastructure' },
          { code: 'CS504', name: 'Machine Learning Foundations', faculty: 'Dr. Geoffrey Hinton', designation: 'Professor', hours: 4, room: 'LH-302', type: 'THEORY', email: 'geoffrey.hinton@university.edu', cabin: 'Cabin 301, AI Hub', specialization: 'Neural Networks & Deep Learning' },
          { code: 'CS505P', name: 'Operating Systems & Linux Kernel Lab', faculty: 'Dr. Arthur Pendelton', designation: 'Professor', hours: 3, room: 'Unix Systems Lab', type: 'PRACTICAL LAB', email: 'arthur.pendelton@university.edu', cabin: 'Cabin 304, Turing Block', specialization: 'Linux Kernel Modules & POSIX' },
          { code: 'CS506P', name: 'Database & SQL Query Tuning Lab', faculty: 'Prof. James Gosling', designation: 'Professor', hours: 3, room: 'Enterprise DB Lab', type: 'PRACTICAL LAB', email: 'james.gosling@university.edu', cabin: 'Cabin 218, Turing Block', specialization: 'Query Execution & Optimization' },
        ],
        days: {
          Monday: {
            p1: { code: 'CS501', name: 'Operating Systems', faculty: 'Dr. Arthur Pendelton', room: 'LH-302', type: 'THEORY' },
            p2: { code: 'CS502', name: 'Database Management Systems', faculty: 'Prof. James Gosling', room: 'LH-302', type: 'THEORY' },
            p3: { code: 'CS503', name: 'Computer Networks', faculty: 'Prof. Vint Cerf', room: 'LH-302', type: 'THEORY' },
            p4: { code: 'CS504', name: 'Machine Learning', faculty: 'Dr. Geoffrey Hinton', room: 'LH-302', type: 'THEORY' },
            p5: { code: 'CS505P', name: 'OS & Linux Kernel Lab', faculty: 'Dr. Arthur Pendelton', room: 'Unix Lab', type: 'LAB', span: 3 },
            p6: { code: 'CS505P', name: 'OS & Linux Kernel Lab', faculty: 'Dr. Arthur Pendelton', room: 'Unix Lab', type: 'LAB', isContinuation: true },
            p7: { code: 'CS505P', name: 'OS & Linux Kernel Lab', faculty: 'Dr. Arthur Pendelton', room: 'Unix Lab', type: 'LAB', isContinuation: true },
          },
          Tuesday: {
            p1: { code: 'CS504', name: 'Machine Learning', faculty: 'Dr. Geoffrey Hinton', room: 'LH-302', type: 'THEORY' },
            p2: { code: 'CS503', name: 'Computer Networks', faculty: 'Prof. Vint Cerf', room: 'LH-302', type: 'THEORY' },
            p3: { code: 'CS501', name: 'Operating Systems', faculty: 'Dr. Arthur Pendelton', room: 'LH-302', type: 'THEORY' },
            p4: { code: 'CS502', name: 'Database Management Systems', faculty: 'Prof. James Gosling', room: 'LH-302', type: 'THEORY' },
            p5: { code: 'CS506P', name: 'DBMS & SQL Tuning Lab', faculty: 'Prof. James Gosling', room: 'DB Lab', type: 'LAB', span: 3 },
            p6: { code: 'CS506P', name: 'DBMS & SQL Tuning Lab', faculty: 'Prof. James Gosling', room: 'DB Lab', type: 'LAB', isContinuation: true },
            p7: { code: 'CS506P', name: 'DBMS & SQL Tuning Lab', faculty: 'Prof. James Gosling', room: 'DB Lab', type: 'LAB', isContinuation: true },
          },
          Wednesday: {
            p1: { code: 'CS502', name: 'Database Management Systems', faculty: 'Prof. James Gosling', room: 'LH-302', type: 'THEORY' },
            p2: { code: 'CS501', name: 'Operating Systems', faculty: 'Dr. Arthur Pendelton', room: 'LH-302', type: 'THEORY' },
            p3: { code: 'CS504', name: 'Machine Learning', faculty: 'Dr. Geoffrey Hinton', room: 'LH-302', type: 'THEORY' },
            p4: { code: 'CS503', name: 'Computer Networks', faculty: 'Prof. Vint Cerf', room: 'LH-302', type: 'THEORY' },
            p5: { code: 'CS501T', name: 'OS Concurrency Seminar', faculty: 'Dr. Arthur Pendelton', room: 'LH-302', type: 'TUTORIAL' },
            p6: { code: 'PLACEMENT', name: 'Campus Placement & Aptitude Prep', faculty: 'Corporate Relations Cell', room: 'Auditorium', type: 'THEORY' },
            p7: { code: 'MENTOR', name: 'Department Mentoring Session', faculty: 'Dr. Arthur Pendelton', room: 'LH-302', type: 'MENTORING' },
          },
          Thursday: {
            p1: { code: 'CS503', name: 'Computer Networks', faculty: 'Prof. Vint Cerf', room: 'LH-302', type: 'THEORY' },
            p2: { code: 'CS504', name: 'Machine Learning', faculty: 'Dr. Geoffrey Hinton', room: 'LH-302', type: 'THEORY' },
            p3: { code: 'CS502', name: 'Database Management Systems', faculty: 'Prof. James Gosling', room: 'LH-302', type: 'THEORY' },
            p4: { code: 'CS501', name: 'Operating Systems', faculty: 'Dr. Arthur Pendelton', room: 'LH-302', type: 'THEORY' },
            p5: { code: 'MINI-PRJ', name: '3rd Year Capstone Mini-Project', faculty: 'Project Advisory Panel', room: 'Research Lab', type: 'LAB', span: 3 },
            p6: { code: 'MINI-PRJ', name: '3rd Year Capstone Mini-Project', faculty: 'Project Advisory Panel', room: 'Research Lab', type: 'LAB', isContinuation: true },
            p7: { code: 'MINI-PRJ', name: '3rd Year Capstone Mini-Project', faculty: 'Project Advisory Panel', room: 'Research Lab', type: 'LAB', isContinuation: true },
          },
          Friday: {
            p1: { code: 'CS501', name: 'Operating Systems', faculty: 'Dr. Arthur Pendelton', room: 'LH-302', type: 'THEORY' },
            p2: { code: 'CS502', name: 'Database Management Systems', faculty: 'Prof. James Gosling', room: 'LH-302', type: 'THEORY' },
            p3: { code: 'CS503', name: 'Computer Networks', faculty: 'Prof. Vint Cerf', room: 'LH-302', type: 'THEORY' },
            p4: { code: 'CS504', name: 'Machine Learning', faculty: 'Dr. Geoffrey Hinton', room: 'LH-302', type: 'THEORY' },
            p5: { code: 'AI-CLINIC', name: 'Deep Learning Model Review', faculty: 'Dr. Geoffrey Hinton', room: 'AI Lab', type: 'TUTORIAL' },
            p6: { code: 'LIB301', name: 'IEEE Digital Library Reading', faculty: 'Faculty In-Charge', room: 'Central Library', type: 'LIBRARY' },
            p7: { code: 'SPORTS', name: 'Sports & Recreational Activities', faculty: 'Sports Director', room: 'Campus Arena', type: 'MENTORING' },
          },
          Saturday: {
            p1: { code: 'CS503T', name: 'Network Packet Analysis Workshop', faculty: 'Prof. Vint Cerf', room: 'LH-302', type: 'TUTORIAL' },
            p2: { code: 'INTERN', name: 'Summer Internship Evaluation', faculty: 'HOD & Industry Mentors', room: 'Conference Hall', type: 'THEORY' },
            p3: { code: 'INTERN', name: 'Summer Internship Evaluation', faculty: 'HOD & Industry Mentors', room: 'Conference Hall', type: 'THEORY' },
            p4: { code: 'ALUMNI', name: 'Alumni Tech Talk Series', faculty: 'Invited Alumni', room: 'Auditorium', type: 'MENTORING' },
            p5: null,
            p6: null,
            p7: null,
          }
        }
      };
    }

    if (yearNumber === 4) {
      // 4th Year (Semester 7) - Distributed Systems, Compiler, Cloud & Major Project
      return {
        section: 'Section A',
        academicTerm: 'Autumn Semester 2026 (Semester 7)',
        room: 'Seminar Hall SH-401',
        facultyRoster: [
          { code: 'CS701', name: 'Advanced Distributed Systems & Cloud', faculty: 'Dr. Alan Turing', designation: 'Professor & HOD', hours: 4, room: 'SH-401', type: 'THEORY', email: 'alan.turing@university.edu', cabin: 'HOD Suite, Turing Block', specialization: 'Consensus Protocols & Scalability' },
          { code: 'CS702', name: 'Compiler Design & Code Generation', faculty: 'Prof. James Gosling', designation: 'Professor', hours: 4, room: 'SH-401', type: 'THEORY', email: 'james.gosling@university.edu', cabin: 'Cabin 218, Turing Block', specialization: 'Compiler Optimization & SSA' },
          { code: 'CS703', name: 'Cloud Native DevOps & Kubernetes', faculty: 'Dr. Werner Vogels', designation: 'Professor', hours: 4, room: 'SH-401', type: 'THEORY', email: 'werner.vogels@university.edu', cabin: 'Cabin 401, Cloud Pavilion', specialization: 'Cloud Architectures & Virtualization' },
          { code: 'CS704', name: 'Information & Blockchain Security', faculty: 'Dr. Satoshi Nakamoto', designation: 'Adjunct Professor', hours: 3, room: 'SH-401', type: 'THEORY', email: 'satoshi.n@university.edu', cabin: 'Cabin 409, Turing Block', specialization: 'Cryptographic Protocols & DLT' },
          { code: 'CS705P', name: 'Cloud Infrastructure & Kubernetes Lab', faculty: 'Dr. Werner Vogels', designation: 'Professor', hours: 3, room: 'Cloud Data Center Lab', type: 'PRACTICAL LAB', email: 'werner.vogels@university.edu', cabin: 'Cabin 401, Cloud Pavilion', specialization: 'Containers & Cloud DevOps' },
          { code: 'CS706P', name: 'Major Capstone Project Phase 1', faculty: 'Institutional Research Guides', designation: 'Project Board', hours: 6, room: 'Innovation Incubation Center', type: 'PRACTICAL LAB', email: 'projects@university.edu', cabin: 'Research Boardroom', specialization: 'Applied Capstone Mentorship' },
        ],
        days: {
          Monday: {
            p1: { code: 'CS701', name: 'Distributed Systems & Cloud', faculty: 'Dr. Alan Turing', room: 'SH-401', type: 'THEORY' },
            p2: { code: 'CS702', name: 'Compiler Design', faculty: 'Prof. James Gosling', room: 'SH-401', type: 'THEORY' },
            p3: { code: 'CS703', name: 'Cloud Native DevOps', faculty: 'Dr. Werner Vogels', room: 'SH-401', type: 'THEORY' },
            p4: { code: 'CS704', name: 'Blockchain Security', faculty: 'Dr. Satoshi Nakamoto', room: 'SH-401', type: 'THEORY' },
            p5: { code: 'CS705P', name: 'Cloud & K8s Lab', faculty: 'Dr. Werner Vogels', room: 'Cloud Lab', type: 'LAB', span: 3 },
            p6: { code: 'CS705P', name: 'Cloud & K8s Lab', faculty: 'Dr. Werner Vogels', room: 'Cloud Lab', type: 'LAB', isContinuation: true },
            p7: { code: 'CS705P', name: 'Cloud & K8s Lab', faculty: 'Dr. Werner Vogels', room: 'Cloud Lab', type: 'LAB', isContinuation: true },
          },
          Tuesday: {
            p1: { code: 'CS703', name: 'Cloud Native DevOps', faculty: 'Dr. Werner Vogels', room: 'SH-401', type: 'THEORY' },
            p2: { code: 'CS704', name: 'Blockchain Security', faculty: 'Dr. Satoshi Nakamoto', room: 'SH-401', type: 'THEORY' },
            p3: { code: 'CS701', name: 'Distributed Systems & Cloud', faculty: 'Dr. Alan Turing', room: 'SH-401', type: 'THEORY' },
            p4: { code: 'CS702', name: 'Compiler Design', faculty: 'Prof. James Gosling', room: 'SH-401', type: 'THEORY' },
            p5: { code: 'CS706P', name: 'Major Project Phase 1', faculty: 'Project Board', room: 'Incubation Lab', type: 'LAB', span: 3 },
            p6: { code: 'CS706P', name: 'Major Project Phase 1', faculty: 'Project Board', room: 'Incubation Lab', type: 'LAB', isContinuation: true },
            p7: { code: 'CS706P', name: 'Major Project Phase 1', faculty: 'Project Board', room: 'Incubation Lab', type: 'LAB', isContinuation: true },
          },
          Wednesday: {
            p1: { code: 'CS702', name: 'Compiler Design', faculty: 'Prof. James Gosling', room: 'SH-401', type: 'THEORY' },
            p2: { code: 'CS701', name: 'Distributed Systems & Cloud', faculty: 'Dr. Alan Turing', room: 'SH-401', type: 'THEORY' },
            p3: { code: 'CS703', name: 'Cloud Native DevOps', faculty: 'Dr. Werner Vogels', room: 'SH-401', type: 'THEORY' },
            p4: { code: 'CS704', name: 'Blockchain Security', faculty: 'Dr. Satoshi Nakamoto', room: 'SH-401', type: 'THEORY' },
            p5: { code: 'CS706P', name: 'Major Project Phase 1', faculty: 'Project Board', room: 'Incubation Lab', type: 'LAB', span: 3 },
            p6: { code: 'CS706P', name: 'Major Project Phase 1', faculty: 'Project Board', room: 'Incubation Lab', type: 'LAB', isContinuation: true },
            p7: { code: 'CS706P', name: 'Major Project Phase 1', faculty: 'Project Board', room: 'Incubation Lab', type: 'LAB', isContinuation: true },
          },
          Thursday: {
            p1: { code: 'CS701', name: 'Distributed Systems & Cloud', faculty: 'Dr. Alan Turing', room: 'SH-401', type: 'THEORY' },
            p2: { code: 'CS702', name: 'Compiler Design', faculty: 'Prof. James Gosling', room: 'SH-401', type: 'THEORY' },
            p3: { code: 'CS703', name: 'Cloud Native DevOps', faculty: 'Dr. Werner Vogels', room: 'SH-401', type: 'THEORY' },
            p4: { code: 'CAREER', name: 'Campus Placement Technical Interview', faculty: 'Placement Cell', room: 'SH-401', type: 'MENTORING' },
            p5: { code: 'PATENT', name: 'IPR & Patent Drafting Clinic', faculty: 'Dean of Research', room: 'SH-401', type: 'THEORY' },
            p6: { code: 'RES-WR', name: 'IEEE Research Paper Writing Workshop', faculty: 'Dr. Alan Turing', room: 'SH-401', type: 'TUTORIAL' },
            p7: { code: 'LIB401', name: 'Advanced Thesis Literature Review', faculty: 'Research Mentor', room: 'Central Library', type: 'LIBRARY' },
          },
          Friday: {
            p1: { code: 'CS701', name: 'Distributed Systems & Cloud', faculty: 'Dr. Alan Turing', room: 'SH-401', type: 'THEORY' },
            p2: { code: 'CS702', name: 'Compiler Design', faculty: 'Prof. James Gosling', room: 'SH-401', type: 'THEORY' },
            p3: { code: 'CS703', name: 'Cloud Native DevOps', faculty: 'Dr. Werner Vogels', room: 'SH-401', type: 'THEORY' },
            p4: { code: 'CS704', name: 'Blockchain Security', faculty: 'Dr. Satoshi Nakamoto', room: 'SH-401', type: 'THEORY' },
            p5: { code: 'INCUB', name: 'Startup Pitch & Product Demo', faculty: 'Incubation Director', room: 'Incubation Hub', type: 'LAB', span: 2 },
            p6: { code: 'INCUB', name: 'Startup Pitch & Product Demo', faculty: 'Incubation Director', room: 'Incubation Hub', type: 'LAB', isContinuation: true },
            p7: { code: 'SPORTS', name: 'Campus Sports & Recreation', faculty: 'Sports Director', room: 'Sports Arena', type: 'MENTORING' },
          },
          Saturday: {
            p1: { code: 'CS706P', name: 'Project Milestone Progress Review', faculty: 'Project Advisory Panel', room: 'SH-401', type: 'THEORY' },
            p2: { code: 'CS706P', name: 'Project Milestone Progress Review', faculty: 'Project Advisory Panel', room: 'SH-401', type: 'THEORY' },
            p3: { code: 'IND-MTR', name: 'Corporate Industry Mentorship Circle', faculty: 'Industry Executives', room: 'Boardroom', type: 'MENTORING' },
            p4: { code: 'IND-MTR', name: 'Corporate Industry Mentorship Circle', faculty: 'Industry Executives', room: 'Boardroom', type: 'MENTORING' },
            p5: null,
            p6: null,
            p7: null,
          }
        }
      };
    }
  }

  // Generic fallback generator for all other 8 departments
  const deptPrefix = deptCode.substring(0, 3);
  const facultyNames = [
    { name: 'Dr. Alexander Bell', title: 'Professor & HOD' },
    { name: 'Dr. Marie Curie', title: 'Professor' },
    { name: 'Prof. Isaac Newton', title: 'Associate Professor' },
    { name: 'Dr. Richard Feynman', title: 'Associate Professor' },
    { name: 'Prof. Katherine Johnson', title: 'Assistant Professor (Senior)' },
  ];

  const sub1 = `${deptPrefix}${yearNumber}01`;
  const sub2 = `${deptPrefix}${yearNumber}02`;
  const sub3 = `${deptPrefix}${yearNumber}03`;
  const sub4 = `${deptPrefix}${yearNumber}04`;
  const lab1 = `${deptPrefix}${yearNumber}05L`;

  return {
    section: 'Section A',
    academicTerm: 'Autumn Semester 2026',
    room: `Department Hall LH-${yearNumber}0${yearNumber}`,
    lateralEntryNote: yearNumber === 2 ? 'Direct 3rd Semester admission batch for Lateral Entry Diploma graduates.' : null,
    facultyRoster: [
      { code: sub1, name: `${deptCode} Core Foundations ${yearNumber}`, faculty: facultyNames[0].name, designation: facultyNames[0].title, hours: 4, room: `LH-${yearNumber}01`, type: 'THEORY', email: 'faculty1@university.edu', cabin: `Cabin ${yearNumber}01, Block ${deptPrefix}`, specialization: `${deptCode} Core Disciplines` },
      { code: sub2, name: `${deptCode} Applied Principles & Analysis`, faculty: facultyNames[1].name, designation: facultyNames[1].title, hours: 4, room: `LH-${yearNumber}01`, type: 'THEORY', email: 'faculty2@university.edu', cabin: `Cabin ${yearNumber}02, Block ${deptPrefix}`, specialization: `${deptCode} Applied Engineering` },
      { code: sub3, name: `${deptCode} System Design & Simulation`, faculty: facultyNames[2].name, designation: facultyNames[2].title, hours: 4, room: `LH-${yearNumber}01`, type: 'THEORY', email: 'faculty3@university.edu', cabin: `Cabin ${yearNumber}03, Block ${deptPrefix}`, specialization: `${deptCode} Modeling & CAD` },
      { code: sub4, name: `${deptCode} Engineering Mathematics & Computation`, faculty: facultyNames[3].name, designation: facultyNames[3].title, hours: 4, room: `LH-${yearNumber}01`, type: 'THEORY', email: 'faculty4@university.edu', cabin: `Cabin ${yearNumber}04, Block ${deptPrefix}`, specialization: 'Mathematical Simulation' },
      { code: lab1, name: `${deptCode} Experimental Practicals & Research Lab`, faculty: facultyNames[4].name, designation: facultyNames[4].title, hours: 3, room: `${deptCode} Special Lab`, type: 'PRACTICAL LAB', email: 'faculty5@university.edu', cabin: `Cabin ${yearNumber}05, Block ${deptPrefix}`, specialization: 'Experimental Validation' },
    ],
    days: {
      Monday: {
        p1: { code: sub1, name: `${deptCode} Core Foundations`, faculty: facultyNames[0].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p2: { code: sub2, name: `${deptCode} Applied Principles`, faculty: facultyNames[1].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p3: { code: sub3, name: `${deptCode} System Design`, faculty: facultyNames[2].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p4: { code: sub4, name: `${deptCode} Mathematics`, faculty: facultyNames[3].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p5: { code: lab1, name: `${deptCode} Practical Lab`, faculty: facultyNames[4].name, room: `${deptCode} Lab`, type: 'LAB', span: 3 },
        p6: { code: lab1, name: `${deptCode} Practical Lab`, faculty: facultyNames[4].name, room: `${deptCode} Lab`, type: 'LAB', isContinuation: true },
        p7: { code: lab1, name: `${deptCode} Practical Lab`, faculty: facultyNames[4].name, room: `${deptCode} Lab`, type: 'LAB', isContinuation: true },
      },
      Tuesday: {
        p1: { code: sub3, name: `${deptCode} System Design`, faculty: facultyNames[2].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p2: { code: sub4, name: `${deptCode} Mathematics`, faculty: facultyNames[3].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p3: { code: sub1, name: `${deptCode} Core Foundations`, faculty: facultyNames[0].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p4: { code: sub2, name: `${deptCode} Applied Principles`, faculty: facultyNames[1].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p5: { code: `${sub1}T`, name: `${deptCode} Tutorial & Problem Solving`, faculty: facultyNames[0].name, room: `LH-${yearNumber}01`, type: 'TUTORIAL' },
        p6: { code: 'LIB', name: 'Department Reference Library', faculty: 'Faculty In-Charge', room: 'Library', type: 'LIBRARY' },
        p7: { code: 'SPORTS', name: 'Physical Education & Sports', faculty: 'Coach', room: 'Grounds', type: 'MENTORING' },
      },
      Wednesday: {
        p1: { code: sub2, name: `${deptCode} Applied Principles`, faculty: facultyNames[1].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p2: { code: sub1, name: `${deptCode} Core Foundations`, faculty: facultyNames[0].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p3: { code: sub4, name: `${deptCode} Mathematics`, faculty: facultyNames[3].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p4: { code: sub3, name: `${deptCode} System Design`, faculty: facultyNames[2].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p5: { code: 'PRJ', name: `${deptCode} Collaborative Project Studio`, faculty: facultyNames[1].name, room: 'Project Room', type: 'LAB', span: 2 },
        p6: { code: 'PRJ', name: `${deptCode} Collaborative Project Studio`, faculty: facultyNames[1].name, room: 'Project Room', type: 'LAB', isContinuation: true },
        p7: { code: 'MENTOR', name: 'Academic Mentoring & Advising', faculty: facultyNames[0].name, room: `LH-${yearNumber}01`, type: 'MENTORING' },
      },
      Thursday: {
        p1: { code: sub4, name: `${deptCode} Mathematics`, faculty: facultyNames[3].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p2: { code: sub3, name: `${deptCode} System Design`, faculty: facultyNames[2].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p3: { code: sub2, name: `${deptCode} Applied Principles`, faculty: facultyNames[1].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p4: { code: sub1, name: `${deptCode} Core Foundations`, faculty: facultyNames[0].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p5: { code: `${sub3}T`, name: `${deptCode} Simulation Workshop`, faculty: facultyNames[2].name, room: 'CAD/Sim Lab', type: 'TUTORIAL' },
        p6: { code: 'SEMINAR', name: 'Student Technical Presentation', faculty: facultyNames[1].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p7: { code: 'COUNSEL', name: 'Counseling & Career Guidance', faculty: 'Mentor', room: 'Faculty Lounge', type: 'MENTORING' },
      },
      Friday: {
        p1: { code: sub1, name: `${deptCode} Core Foundations`, faculty: facultyNames[0].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p2: { code: sub2, name: `${deptCode} Applied Principles`, faculty: facultyNames[1].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p3: { code: sub3, name: `${deptCode} System Design`, faculty: facultyNames[2].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p4: { code: sub4, name: `${deptCode} Mathematics`, faculty: facultyNames[3].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p5: { code: lab1, name: `${deptCode} Practical Lab Session`, faculty: facultyNames[4].name, room: `${deptCode} Lab`, type: 'LAB', span: 2 },
        p6: { code: lab1, name: `${deptCode} Practical Lab Session`, faculty: facultyNames[4].name, room: `${deptCode} Lab`, type: 'LAB', isContinuation: true },
        p7: { code: 'INNOV', name: 'Department Hackathon & Innovation', faculty: 'Faculty Coordinator', room: 'Maker Space', type: 'MENTORING' },
      },
      Saturday: {
        p1: { code: sub1, name: `${deptCode} Review & Quiz`, faculty: facultyNames[0].name, room: `LH-${yearNumber}01`, type: 'TUTORIAL' },
        p2: { code: sub2, name: `${deptCode} Case Studies`, faculty: facultyNames[1].name, room: `LH-${yearNumber}01`, type: 'THEORY' },
        p3: { code: 'IND-WEB', name: 'Industry Technical Masterclass', faculty: 'Visiting Fellow', room: 'Seminar Hall', type: 'THEORY' },
        p4: { code: 'IND-WEB', name: 'Industry Technical Masterclass', faculty: 'Visiting Fellow', room: 'Seminar Hall', type: 'THEORY' },
        p5: null,
        p6: null,
        p7: null,
      }
    }
  };
};
