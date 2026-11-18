/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Faculty Directory & Academic Pedagogy Master Dataset
 *
 * Provides comprehensive faculty dossiers across all 9 institutional departments,
 * including academic credentials, doctoral specializations, active coursework workloads,
 * Scopus/IEEE research publications, patents, sponsored grants, and student mentorship allocations.
 */

export const masterFacultyList = [
  // ===========================================================================
  // 1. COMPUTER SCIENCE & ENGINEERING (CSE)
  // ===========================================================================
  {
    id: 'FAC-CSE-01',
    empId: 'EMP1001',
    name: 'Dr. K. Ramanathan',
    title: 'Dr.',
    gender: 'Male',
    designation: 'Professor & Head of Department',
    rankCategory: 'HOD',
    dept: 'CSE',
    deptName: 'Computer Science & Engineering',
    email: 'ramanathan.k@institution.edu',
    phone: '+91 98401 54321',
    officeRoom: 'Tech Tower, Cabin TT-204',
    officeHours: 'Mon, Wed, Fri: 2:00 PM – 4:30 PM',
    joiningDate: '2008-06-15',
    experienceYears: 18,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Distributed Systems',
    doctorateAlmaMater: 'IIT Madras (Indian Institute of Technology)',
    thesisTitle: 'Fault-Tolerant Byzantine Consensus in Distributed Edge Networks',
    specializations: ['Distributed Systems', 'Cloud Edge Computing', 'Byzantine Fault Tolerance', 'Blockchain Protocols'],
    bio: 'Dr. K. Ramanathan has served as HOD of Computer Science & Engineering for over 6 years. His research focuses on high-availability distributed ledger protocols and edge-cloud orchestration. He is a Senior Member of IEEE and has guided 9 Ph.D. scholars to graduation.',
    currentStatus: 'AVAILABLE', // 'AVAILABLE' | 'IN_LECTURE' | 'IN_LAB' | 'ON_LEAVE'
    statusMessage: 'Available in Cabin TT-204 for research consultation',
    
    // Pedagogy & Teaching Workload
    weeklyWorkloadHours: 16,
    studentRating: 4.92,
    passPercentage: 96.5,
    activeSubjects: [
      { code: 'CS8001', name: 'Advanced Distributed Systems', type: 'Theory', sem: 'Sem 5', section: 'A & B', credits: 4, studentsEnrolled: 120, room: 'Lecture Hall 204' },
      { code: 'CS8005', name: 'Full-Stack Software Architecture Lab', type: 'Laboratory', sem: 'Sem 5', section: 'A', credits: 2, studentsEnrolled: 60, room: 'Advanced Systems Lab' }
    ],

    // Research, Publications & Grants
    researchStats: {
      totalPublications: 48,
      scopusIndexed: 36,
      ieeeConference: 18,
      springerJournals: 14,
      patentsGranted: 3,
      patentsFiled: 2,
      citations: 1420,
      hIndex: 19,
      i10Index: 28,
      fundedGrantsAmount: '₹54.5 Lakhs',
      fundingAgencies: ['DST-SERB', 'AICTE RPS', 'MeitY']
    },
    featuredPublications: [
      { title: 'Asynchronous Consensus Mechanisms for Fault-Tolerant Distributed Architectures', journal: 'IEEE Transactions on Parallel & Distributed Systems', year: 2024, doi: '10.1109/TPDS.2024.3129841' },
      { title: 'Dynamic Load Rebalancing in Heterogeneous Edge Compute Clusters', journal: 'Springer Cluster Computing', year: 2023, doi: '10.1007/s10586-023-04121-x' }
    ],

    // Mentorship & Institutional Roles
    menteeCount: 24,
    classAdvisorFor: 'B.Tech CSE 3rd Year (Section A)',
    institutionalRoles: ['Chairman — Departmental Board of Studies (BOS)', 'Institutional NBA Tier-1 Coordinator', 'Academic Council Executive Member']
  },
  {
    id: 'FAC-CSE-02',
    empId: 'EMP1002',
    name: 'Dr. Priya Sundaram',
    title: 'Dr.',
    gender: 'Female',
    designation: 'Professor',
    rankCategory: 'PROFESSOR',
    dept: 'CSE',
    deptName: 'Computer Science & Engineering',
    email: 'priya.s@institution.edu',
    phone: '+91 98401 54322',
    officeRoom: 'Tech Tower, Cabin TT-205',
    officeHours: 'Tue, Thu: 10:30 AM – 1:00 PM',
    joiningDate: '2011-08-01',
    experienceYears: 15,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Artificial Intelligence & Deep Learning',
    doctorateAlmaMater: 'IISc Bangalore (Indian Institute of Science)',
    thesisTitle: 'Deep Generative Adversarial Networks for Multi-Modal Medical Diagnostics',
    specializations: ['Deep Learning', 'Neural Network Interpretability', 'Computer Vision', 'Medical Image Segmentation'],
    bio: 'Dr. Priya Sundaram leads the AI & Machine Learning Research Center. She has authored over 40 international journal articles and has received the Best Researcher Award twice. She actively mentors female engineering scholars in STEM.',
    currentStatus: 'IN_LECTURE',
    statusMessage: 'Conducting Neural Networks Lecture in LH-205 until 11:30 AM',

    weeklyWorkloadHours: 15,
    studentRating: 4.88,
    passPercentage: 95.8,
    activeSubjects: [
      { code: 'CS8003', name: 'Machine Learning & Neural Nets', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 62, room: 'Lecture Hall 205' },
      { code: 'CS8006', name: 'Deep Learning & Vision Practicum', type: 'Laboratory', sem: 'Sem 5', section: 'B', credits: 2, studentsEnrolled: 58, room: 'AI Research Lab' }
    ],

    researchStats: {
      totalPublications: 42,
      scopusIndexed: 32,
      ieeeConference: 16,
      springerJournals: 12,
      patentsGranted: 2,
      patentsFiled: 3,
      citations: 1850,
      hIndex: 22,
      i10Index: 31,
      fundedGrantsAmount: '₹68.0 Lakhs',
      fundingAgencies: ['DST-ICPS', 'Cognizant AI Hub', 'NVIDIA Academic Grants']
    },
    featuredPublications: [
      { title: 'Explainable Attention Ensembles in High-Resolution Histopathology Vision', journal: 'IEEE Transactions on Medical Imaging', year: 2024, doi: '10.1109/TMI.2024.104821' },
      { title: 'Self-Supervised Few-Shot Contrastive Learning for Radiology Modalities', journal: 'ACM Computing Surveys', year: 2023, doi: '10.1145/3549811' }
    ],

    menteeCount: 22,
    classAdvisorFor: 'B.Tech CSE 3rd Year (Section B)',
    institutionalRoles: ['Director — AI & Machine Learning Center of Excellence', 'Dean of Women in Engineering Committee', 'NAAC Criterion III Lead']
  },
  {
    id: 'FAC-CSE-03',
    empId: 'EMP1003',
    name: 'Prof. Rajesh Khanna',
    title: 'Prof.',
    gender: 'Male',
    designation: 'Associate Professor',
    rankCategory: 'ASSOCIATE_PROFESSOR',
    dept: 'CSE',
    deptName: 'Computer Science & Engineering',
    email: 'rajesh.k@institution.edu',
    phone: '+91 98401 54323',
    officeRoom: 'Systems Block, Cabin SB-104',
    officeHours: 'Mon, Thu: 3:00 PM – 5:00 PM',
    joiningDate: '2015-07-10',
    experienceYears: 11,
    isDoctorate: false,
    highestDegree: 'M.Tech in Software Engineering (Ph.D. Defense Pending)',
    doctorateAlmaMater: 'NIT Surathkal',
    thesisTitle: 'Microservice Reliability Profiling in Cloud-Native Serverless Architectures',
    specializations: ['Full-Stack Architectures', 'Kubernetes Orchestration', 'Microservices', 'GitOps & CI/CD Pipelines'],
    bio: 'Prof. Rajesh Khanna spent 5 years in enterprise software engineering at Infosys before transitioning to academia. He brings deep industry practices into the laboratory curriculum and leads the college competitive coding society.',
    currentStatus: 'AVAILABLE',
    statusMessage: 'Reviewing student software capstone repos in SB-104',

    weeklyWorkloadHours: 18,
    studentRating: 4.85,
    passPercentage: 94.2,
    activeSubjects: [
      { code: 'CS8005', name: 'Full-Stack Software Architecture', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 60, room: 'Systems Lab 2' }
    ],

    researchStats: {
      totalPublications: 16,
      scopusIndexed: 12,
      ieeeConference: 8,
      springerJournals: 4,
      patentsGranted: 1,
      patentsFiled: 1,
      citations: 340,
      hIndex: 10,
      i10Index: 12,
      fundedGrantsAmount: '₹18.0 Lakhs',
      fundingAgencies: ['AICTE Modernization (MODROBS)']
    },
    featuredPublications: [
      { title: 'Serverless Autoscaling Bottleneck Identification in Microservice Graphs', journal: 'IEEE Software Systems', year: 2024, doi: '10.1109/SW.2024.11029' }
    ],

    menteeCount: 20,
    classAdvisorFor: 'B.Tech CSE 2nd Year (Section A)',
    institutionalRoles: ['Institutional Hackathon Coordinator', 'Industry-Institute Partnership Cell (IIPC) Liaison']
  },
  {
    id: 'FAC-CSE-04',
    empId: 'EMP1004',
    name: 'Dr. Anandhi Murugan',
    title: 'Dr.',
    gender: 'Female',
    designation: 'Associate Professor',
    rankCategory: 'ASSOCIATE_PROFESSOR',
    dept: 'CSE',
    deptName: 'Computer Science & Engineering',
    email: 'anandhi.m@institution.edu',
    phone: '+91 98401 54324',
    officeRoom: 'Tech Tower, Cabin TT-206',
    officeHours: 'Wed, Fri: 11:00 AM – 1:00 PM',
    joiningDate: '2014-06-20',
    experienceYears: 12,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Cloud Computing & Network Virtualization',
    doctorateAlmaMater: 'Anna University, Chennai',
    thesisTitle: 'Energy-Aware VM Placement and Migration Strategies in Multi-Tenant Cloud Data Centers',
    specializations: ['Cloud Infrastructure', 'DevOps & SRE', 'Virtual Machine Migration', 'Green Computing'],
    bio: 'Dr. Anandhi Murugan is in-charge of the Advanced Systems & Cloud Computing Lab (NVIDIA RTX A5000 cluster). Her research focuses on algorithmic reduction of energy consumption in hyper-scale cloud facilities.',
    currentStatus: 'IN_LAB',
    statusMessage: 'Conducting Cloud DevOps Practicum in Advanced Systems Lab',

    weeklyWorkloadHours: 16,
    studentRating: 4.82,
    passPercentage: 95.0,
    activeSubjects: [
      { code: 'CS8002', name: 'Cloud Infrastructure & DevOps', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 60, room: 'Lecture Hall 206' }
    ],

    researchStats: {
      totalPublications: 26,
      scopusIndexed: 20,
      ieeeConference: 10,
      springerJournals: 8,
      patentsGranted: 2,
      patentsFiled: 1,
      citations: 620,
      hIndex: 14,
      i10Index: 18,
      fundedGrantsAmount: '₹28.5 Lakhs',
      fundingAgencies: ['DST-SEED', 'AWS Cloud Research Credits']
    },
    featuredPublications: [
      { title: 'Zero-Downtime Live Container Migration via Adaptive Memory Compression', journal: 'IEEE Transactions on Cloud Computing', year: 2023, doi: '10.1109/TCC.2023.29810' }
    ],

    menteeCount: 18,
    classAdvisorFor: 'B.Tech CSE 2nd Year (Section B)',
    institutionalRoles: ['Lab In-Charge — Cloud Virtualization Facility', 'Internal Quality Assurance Cell (IQAC) Auditor']
  },
  {
    id: 'FAC-CSE-05',
    empId: 'EMP1005',
    name: 'Prof. Karthik S.',
    title: 'Prof.',
    gender: 'Male',
    designation: 'Assistant Professor',
    rankCategory: 'ASSISTANT_PROFESSOR',
    dept: 'CSE',
    deptName: 'Computer Science & Engineering',
    email: 'karthik.s@institution.edu',
    phone: '+91 98401 54325',
    officeRoom: 'Tech Tower, Cabin TT-201',
    officeHours: 'Tue, Thu: 2:30 PM – 4:30 PM',
    joiningDate: '2020-01-15',
    experienceYears: 6,
    isDoctorate: false,
    highestDegree: 'M.E. in Cyber Security & Network Forensics',
    doctorateAlmaMater: 'NIT Trichy',
    thesisTitle: 'Intrusion Detection Systems in Industrial IoT Protocols',
    specializations: ['Cyber Security', 'Network Forensics', 'Penetration Testing', 'Cryptographic Protocols'],
    bio: 'Prof. Karthik S. is a certified ethical hacker (CEH) and guides students in national cyber security capture-the-flag (CTF) contests. He oversees the campus network vulnerability audit squad.',
    currentStatus: 'AVAILABLE',
    statusMessage: 'Available in Cabin TT-201 for cyber security consultations',

    weeklyWorkloadHours: 20,
    studentRating: 4.78,
    passPercentage: 92.5,
    activeSubjects: [
      { code: 'CS8004', name: 'Information & Network Security', type: 'Theory', sem: 'Sem 5', section: 'A & B', credits: 3, studentsEnrolled: 120, room: 'Lecture Hall 201' }
    ],

    researchStats: {
      totalPublications: 8,
      scopusIndexed: 6,
      ieeeConference: 5,
      springerJournals: 2,
      patentsGranted: 0,
      patentsFiled: 1,
      citations: 110,
      hIndex: 5,
      i10Index: 4,
      fundedGrantsAmount: '₹8.0 Lakhs',
      fundingAgencies: ['Cyber Security Awareness Grant (C-DAC)']
    },
    featuredPublications: [
      { title: 'Anomaly Detection in Modbus SCADA Protocols using LightGBM', journal: 'IEEE Security & Privacy Letters', year: 2024, doi: '10.1109/LSP.2024.112' }
    ],

    menteeCount: 16,
    classAdvisorFor: 'B.Tech CSE 1st Year (Section A)',
    institutionalRoles: ['Campus Information Security Officer (CISO) Liaison', 'Cyber Club Faculty Coordinator']
  },
  {
    id: 'FAC-CSE-06',
    empId: 'EMP1006',
    name: 'Prof. Sneha Deshmukh',
    title: 'Prof.',
    gender: 'Female',
    designation: 'Assistant Professor',
    rankCategory: 'ASSISTANT_PROFESSOR',
    dept: 'CSE',
    deptName: 'Computer Science & Engineering',
    email: 'sneha.d@institution.edu',
    phone: '+91 98401 54326',
    officeRoom: 'Tech Tower, Cabin TT-202',
    officeHours: 'Mon, Wed: 10:00 AM – 12:00 PM',
    joiningDate: '2021-08-01',
    experienceYears: 5,
    isDoctorate: false,
    highestDegree: 'M.Tech in Computer Science',
    doctorateAlmaMater: 'IIT Bombay',
    thesisTitle: 'Graph Neural Networks for Semantic Code Clone Detection',
    specializations: ['Data Structures & Algorithms', 'Graph Neural Networks', 'Automata Theory', 'Compiler Optimizations'],
    bio: 'Prof. Sneha Deshmukh holds an M.Tech from IIT Bombay. She is known for her vibrant, interactive problem-solving sessions in algorithms and has trained over 400 students for top product engineering placements.',
    currentStatus: 'AVAILABLE',
    statusMessage: 'Holding open algorithmic doubt-clearing clinic in TT-202',

    weeklyWorkloadHours: 20,
    studentRating: 4.89,
    passPercentage: 94.8,
    activeSubjects: [
      { code: 'CS3002', name: 'Data Structures & Algorithms in C++', type: 'Theory', sem: 'Sem 3', section: 'A', credits: 4, studentsEnrolled: 64, room: 'Lecture Hall 202' }
    ],

    researchStats: {
      totalPublications: 7,
      scopusIndexed: 5,
      ieeeConference: 4,
      springerJournals: 1,
      patentsGranted: 0,
      patentsFiled: 1,
      citations: 95,
      hIndex: 4,
      i10Index: 3,
      fundedGrantsAmount: '₹5.5 Lakhs',
      fundingAgencies: ['AICTE Pragati Research Grant']
    },
    featuredPublications: [
      { title: 'Semantic Code Similarity Detection via Heterogeneous Program Graphs', journal: 'ACM SIGPLAN Software Engineering', year: 2024, doi: '10.1145/361280.11' }
    ],

    menteeCount: 16,
    classAdvisorFor: 'B.Tech CSE 1st Year (Section B)',
    institutionalRoles: ['Coding Contests Faculty Lead', 'First Year Orientation Committee']
  },

  // ===========================================================================
  // 2. ARTIFICIAL INTELLIGENCE & DATA SCIENCE (AI&DS)
  // ===========================================================================
  {
    id: 'FAC-AI-01',
    empId: 'EMP2001',
    name: 'Dr. Vikramaditya Sen',
    title: 'Dr.',
    gender: 'Male',
    designation: 'Professor & Head of Department',
    rankCategory: 'HOD',
    dept: 'AI&DS',
    deptName: 'Artificial Intelligence & Data Science',
    email: 'vikram.sen@institution.edu',
    phone: '+91 98401 65431',
    officeRoom: 'AI Center, Cabin AI-101',
    officeHours: 'Mon, Tue, Thu: 2:00 PM – 4:00 PM',
    joiningDate: '2016-04-12',
    experienceYears: 19,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Statistical Machine Learning',
    doctorateAlmaMater: 'Carnegie Mellon University & IIT Kharagpur Joint Fellow',
    thesisTitle: 'Bayesian Non-Parametric Modeling in Streaming Data Analytics',
    specializations: ['Bayesian Machine Learning', 'Big Data Analytics', 'Transformer Models', 'Reinforcement Learning'],
    bio: 'Dr. Vikramaditya Sen leads the AI&DS department, achieving the institution’s highest departmental mean CGPA (8.48). He has collaborated with Microsoft Research and authored 3 foundational textbooks on Statistical Machine Learning.',
    currentStatus: 'AVAILABLE',
    statusMessage: 'In Office AI-101 conducting departmental curriculum alignment',

    weeklyWorkloadHours: 14,
    studentRating: 4.95,
    passPercentage: 97.2,
    activeSubjects: [
      { code: 'AD8001', name: 'Foundation Transformers & LLM Architectures', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 60, room: 'AI Hall 1' }
    ],

    researchStats: {
      totalPublications: 54,
      scopusIndexed: 44,
      ieeeConference: 22,
      springerJournals: 18,
      patentsGranted: 4,
      patentsFiled: 2,
      citations: 2840,
      hIndex: 26,
      i10Index: 38,
      fundedGrantsAmount: '₹92.0 Lakhs',
      fundingAgencies: ['DST-SERB Core Grant', 'Microsoft Academic Alliance', 'Google Faculty Research Awards']
    },
    featuredPublications: [
      { title: 'Parameter-Efficient Sparse Attention in Long-Context Reasoning Transformers', journal: 'IEEE Transactions on Pattern Analysis and Machine Intelligence (TPAMI)', year: 2024, doi: '10.1109/TPAMI.2024.11928' }
    ],

    menteeCount: 22,
    classAdvisorFor: 'B.Tech AI&DS 3rd Year (Section A)',
    institutionalRoles: ['Dean of Academic Research & Innovation', 'Institutional AI Ethics Board Chairman']
  },
  {
    id: 'FAC-AI-02',
    empId: 'EMP2002',
    name: 'Dr. Shalini Mukherjee',
    title: 'Dr.',
    gender: 'Female',
    designation: 'Professor',
    rankCategory: 'PROFESSOR',
    dept: 'AI&DS',
    deptName: 'Artificial Intelligence & Data Science',
    email: 'shalini.m@institution.edu',
    phone: '+91 98401 65432',
    officeRoom: 'AI Center, Cabin AI-102',
    officeHours: 'Wed, Fri: 10:30 AM – 1:00 PM',
    joiningDate: '2018-07-01',
    experienceYears: 14,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Natural Language Processing',
    doctorateAlmaMater: 'IIT Delhi',
    thesisTitle: 'Cross-Lingual Transfer Learning for Indic Low-Resource Languages',
    specializations: ['Natural Language Processing', 'Indic LLMs', 'Speech Synthesis', 'Conversational AI'],
    bio: 'Dr. Shalini Mukherjee specializes in computational linguistics and Indic language AI models. She coordinates the AI translation research grant and serves on the national AI standardization committee.',
    currentStatus: 'IN_LAB',
    statusMessage: 'Overseeing GPU benchmark tests in AI Research Lab',

    weeklyWorkloadHours: 15,
    studentRating: 4.86,
    passPercentage: 96.0,
    activeSubjects: [
      { code: 'AD8003', name: 'Natural Language Processing & Speech Processing', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 60, room: 'AI Hall 2' }
    ],

    researchStats: {
      totalPublications: 38,
      scopusIndexed: 30,
      ieeeConference: 15,
      springerJournals: 11,
      patentsGranted: 2,
      patentsFiled: 2,
      citations: 1620,
      hIndex: 18,
      i10Index: 26,
      fundedGrantsAmount: '₹55.0 Lakhs',
      fundingAgencies: ['MeitY Bhashini Mission', 'DST-TDP']
    },
    featuredPublications: [
      { title: 'Cross-Lingual Subword Tokenization Strategies for Low-Resource Dravidian Languages', journal: 'ACM Transactions on Asian and Low-Resource Language Information Processing', year: 2024, doi: '10.1145/362810' }
    ],

    menteeCount: 20,
    classAdvisorFor: 'B.Tech AI&DS 3rd Year (Section B)',
    institutionalRoles: ['Coordinator — MeitY Indic AI Center', 'Admissions Academic Counseling Committee']
  },
  {
    id: 'FAC-AI-03',
    empId: 'EMP2003',
    name: 'Dr. Ashwin Raman',
    title: 'Dr.',
    gender: 'Male',
    designation: 'Associate Professor',
    rankCategory: 'ASSOCIATE_PROFESSOR',
    dept: 'AI&DS',
    deptName: 'Artificial Intelligence & Data Science',
    email: 'ashwin.r@institution.edu',
    phone: '+91 98401 65433',
    officeRoom: 'AI Center, Cabin AI-103',
    officeHours: 'Tue, Thu: 3:00 PM – 5:00 PM',
    joiningDate: '2019-06-15',
    experienceYears: 10,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Computer Vision & Robotics',
    doctorateAlmaMater: 'NTU Singapore (Nanyang Technological University)',
    thesisTitle: 'Autonomous Navigation in Dynamic Cluttered Terrains via Deep RL',
    specializations: ['Robotics & Autonomous Navigation', 'Reinforcement Learning', 'Edge AI Vision', 'Point Cloud Processing'],
    bio: 'Dr. Ashwin Raman leads the Autonomous Robotics Prototyping Laboratory. He holds 2 international robotics patents and has co-authored publications with robotics labs across Singapore and Germany.',
    currentStatus: 'AVAILABLE',
    statusMessage: 'Available in Cabin AI-103',

    weeklyWorkloadHours: 16,
    studentRating: 4.84,
    passPercentage: 94.5,
    activeSubjects: [
      { code: 'AD8004', name: 'Computer Vision & Deep Generative Models', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 60, room: 'AI Studio' }
    ],

    researchStats: {
      totalPublications: 22,
      scopusIndexed: 18,
      ieeeConference: 12,
      springerJournals: 5,
      patentsGranted: 2,
      patentsFiled: 1,
      citations: 780,
      hIndex: 13,
      i10Index: 16,
      fundedGrantsAmount: '₹34.0 Lakhs',
      fundingAgencies: ['DRDO Research Grant', 'DST FastTrack']
    },
    featuredPublications: [
      { title: 'Real-Time 3D LiDAR SLAM with Graph-Based Loop Closure Optimization', journal: 'IEEE Robotics and Automation Letters (RA-L)', year: 2023, doi: '10.1109/LRA.2023.32890' }
    ],

    menteeCount: 18,
    classAdvisorFor: 'B.Tech AI&DS 2nd Year (Section A)',
    institutionalRoles: ['Robotics Society Faculty Mentor', 'Patent Assessment Committee']
  },
  {
    id: 'FAC-AI-04',
    empId: 'EMP2004',
    name: 'Prof. Divya Bharathi',
    title: 'Prof.',
    gender: 'Female',
    designation: 'Assistant Professor',
    rankCategory: 'ASSISTANT_PROFESSOR',
    dept: 'AI&DS',
    deptName: 'Artificial Intelligence & Data Science',
    email: 'divya.b@institution.edu',
    phone: '+91 98401 65434',
    officeRoom: 'AI Center, Cabin AI-104',
    officeHours: 'Mon, Fri: 11:00 AM – 1:00 PM',
    joiningDate: '2021-09-01',
    experienceYears: 6,
    isDoctorate: false,
    highestDegree: 'M.Tech in Data Science & Big Data Engineering',
    doctorateAlmaMater: 'NIT Trichy',
    thesisTitle: 'Federated Learning for Privacy-Preserving Health Analytics',
    specializations: ['Data Mining & Feature Engineering', 'Big Data Infrastructure', 'Predictive Modeling', 'Tableau / PowerBI Analytics'],
    bio: 'Prof. Divya Bharathi specializes in enterprise data pipelines and visualization dashboards. She is an AWS Certified Big Data Specialist and coaches student teams for data engineering hackathons.',
    currentStatus: 'AVAILABLE',
    statusMessage: 'Conducting office hours in Cabin AI-104',

    weeklyWorkloadHours: 19,
    studentRating: 4.81,
    passPercentage: 93.8,
    activeSubjects: [
      { code: 'AD3004', name: 'Database Systems & Data Warehousing', type: 'Theory', sem: 'Sem 3', section: 'A', credits: 3, studentsEnrolled: 62, room: 'Lecture Hall 103' }
    ],

    researchStats: {
      totalPublications: 9,
      scopusIndexed: 7,
      ieeeConference: 5,
      springerJournals: 2,
      patentsGranted: 0,
      patentsFiled: 1,
      citations: 140,
      hIndex: 6,
      i10Index: 5,
      fundedGrantsAmount: '₹6.5 Lakhs',
      fundingAgencies: ['AICTE IKS Research Scheme']
    },
    featuredPublications: [
      { title: 'Differential Privacy in Distributed Clinical Record Mining', journal: 'Springer Health Information Science', year: 2024, doi: '10.1007/s13755.109' }
    ],

    menteeCount: 16,
    classAdvisorFor: 'B.Tech AI&DS 1st Year (Section A)',
    institutionalRoles: ['Data Analytics Society Advisor', 'Women in Tech Student Chapter Mentor']
  },

  // ===========================================================================
  // 3. ELECTRONICS & COMMUNICATION ENGINEERING (ECE)
  // ===========================================================================
  {
    id: 'FAC-ECE-01',
    empId: 'EMP3001',
    name: 'Dr. S. Meenakshi',
    title: 'Dr.',
    gender: 'Female',
    designation: 'Professor & Head of Department',
    rankCategory: 'HOD',
    dept: 'ECE',
    deptName: 'Electronics & Communication Engineering',
    email: 'meenakshi.s@institution.edu',
    phone: '+91 98401 76541',
    officeRoom: 'Comm Block, Cabin CB-101',
    officeHours: 'Mon, Wed, Thu: 2:30 PM – 4:30 PM',
    joiningDate: '2006-08-10',
    experienceYears: 20,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Signal Processing & Wireless Communications',
    doctorateAlmaMater: 'IISc Bangalore',
    thesisTitle: 'MIMO-OFDM Channel Estimation Under High Mobility Conditions',
    specializations: ['5G/6G Wireless Communications', 'Adaptive Signal Processing', 'MIMO Antenna Arrays', 'Radar Waveform Design'],
    bio: 'Dr. S. Meenakshi has headed the ECE department for 7 years. She has published over 50 IEEE papers and led funded defense R&D projects with DRDO on advanced phase-array radar communications.',
    currentStatus: 'AVAILABLE',
    statusMessage: 'In Cabin CB-101 reviewing IEEE communications manuscripts',

    weeklyWorkloadHours: 14,
    studentRating: 4.90,
    passPercentage: 95.4,
    activeSubjects: [
      { code: 'EC8002', name: 'Digital Signal Processing (DSP)', type: 'Theory', sem: 'Sem 5', section: 'A & B', credits: 4, studentsEnrolled: 120, room: 'LH-101' }
    ],

    researchStats: {
      totalPublications: 56,
      scopusIndexed: 48,
      ieeeConference: 26,
      springerJournals: 14,
      patentsGranted: 3,
      patentsFiled: 2,
      citations: 2150,
      hIndex: 23,
      i10Index: 35,
      fundedGrantsAmount: '₹84.0 Lakhs',
      fundingAgencies: ['DRDO CARS', 'ISRO RESPOND', 'DST-SERB']
    },
    featuredPublications: [
      { title: 'Deep Reinforcement Learning for Beamforming in Millimeter-Wave Massive MIMO Networks', journal: 'IEEE Transactions on Wireless Communications', year: 2024, doi: '10.1109/TWC.2024.33829' }
    ],

    menteeCount: 24,
    classAdvisorFor: 'B.Tech ECE 3rd Year (Section A)',
    institutionalRoles: ['Dean of Faculty Affairs', 'IEEE Madras Section Vice-Chair']
  },
  {
    id: 'FAC-ECE-02',
    empId: 'EMP3002',
    name: 'Dr. Varun Natarajan',
    title: 'Dr.',
    gender: 'Male',
    designation: 'Professor',
    rankCategory: 'PROFESSOR',
    dept: 'ECE',
    deptName: 'Electronics & Communication Engineering',
    email: 'varun.n@institution.edu',
    phone: '+91 98401 76542',
    officeRoom: 'Comm Block, Cabin CB-102',
    officeHours: 'Tue, Fri: 11:00 AM – 1:00 PM',
    joiningDate: '2010-06-18',
    experienceYears: 16,
    isDoctorate: true,
    highestDegree: 'Ph.D. in VLSI System Design & Nanoscale Circuits',
    doctorateAlmaMater: 'IIT Delhi',
    thesisTitle: 'Sub-Threshold CMOS Circuit Design for Ultra-Low Power Implantable Medical Devices',
    specializations: ['Cadence VLSI Suite', 'FinFET Device Modeling', 'ASIC / FPGA Design', 'Low-Power Analog Circuits'],
    bio: 'Dr. Varun Natarajan heads the Cadence VLSI & Chip Design Suite (40 workstations). He has tape-out experience with TSMC 28nm processes and has delivered custom silicon for biomedical sensors.',
    currentStatus: 'IN_LAB',
    statusMessage: 'Conducting VLSI tape-out timing verification in Cadence Suite',

    weeklyWorkloadHours: 16,
    studentRating: 4.87,
    passPercentage: 94.6,
    activeSubjects: [
      { code: 'EC8001', name: 'VLSI System Architecture & CMOS', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 62, room: 'VLSI Studio' },
      { code: 'EC8005', name: 'Cadence IC Layout Design Lab', type: 'Laboratory', sem: 'Sem 5', section: 'A', credits: 2, studentsEnrolled: 62, room: 'Cadence Lab' }
    ],

    researchStats: {
      totalPublications: 40,
      scopusIndexed: 32,
      ieeeConference: 18,
      springerJournals: 10,
      patentsGranted: 4,
      patentsFiled: 1,
      citations: 1390,
      hIndex: 19,
      i10Index: 29,
      fundedGrantsAmount: '₹62.0 Lakhs',
      fundingAgencies: ['MeitY C2S (Chips to Startup)', 'Synopsys University Program']
    },
    featuredPublications: [
      { title: 'Sub-100mV Radiation-Hardened FinFET Static RAM Cell for Space Applications', journal: 'IEEE Journal of Solid-State Circuits (JSSC)', year: 2024, doi: '10.1109/JSSC.2024.33910' }
    ],

    menteeCount: 20,
    classAdvisorFor: 'B.Tech ECE 3rd Year (Section B)',
    institutionalRoles: ['Director — Microelectronics & Clean Room Facility', 'Institute Research Review Committee']
  },
  {
    id: 'FAC-ECE-03',
    empId: 'EMP3003',
    name: 'Dr. Geetha Raghavan',
    title: 'Dr.',
    gender: 'Female',
    designation: 'Associate Professor',
    rankCategory: 'ASSOCIATE_PROFESSOR',
    dept: 'ECE',
    deptName: 'Electronics & Communication Engineering',
    email: 'geetha.r@institution.edu',
    phone: '+91 98401 76543',
    officeRoom: 'Comm Block, Cabin CB-105',
    officeHours: 'Mon, Thu: 10:00 AM – 12:00 PM',
    joiningDate: '2015-08-01',
    experienceYears: 13,
    isDoctorate: true,
    highestDegree: 'Ph.D. in RF & Microwave Engineering',
    doctorateAlmaMater: 'NIT Trichy',
    thesisTitle: 'Metamaterial-Inspired Microstrip Antennas for Satellite Payloads',
    specializations: ['RF & Microwave Engineering', 'Metasurface Antennas', 'Electromagnetic Compatibility (EMC)', 'Terahertz Wireless'],
    bio: 'Dr. Geetha Raghavan oversees the RF Anechoic Chamber testing facility. Her investigations on flexible wearable antenna arrays have resulted in 2 granted patents and ongoing ISRO research allocations.',
    currentStatus: 'AVAILABLE',
    statusMessage: 'Available in Cabin CB-105',

    weeklyWorkloadHours: 16,
    studentRating: 4.83,
    passPercentage: 93.9,
    activeSubjects: [
      { code: 'EC8003', name: 'RF & Microwave Telecommunications', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 62, room: 'RF Studio' }
    ],

    researchStats: {
      totalPublications: 28,
      scopusIndexed: 22,
      ieeeConference: 12,
      springerJournals: 7,
      patentsGranted: 2,
      patentsFiled: 2,
      citations: 740,
      hIndex: 14,
      i10Index: 18,
      fundedGrantsAmount: '₹41.0 Lakhs',
      fundingAgencies: ['ISRO RESPOND', 'DST WOS-A']
    },
    featuredPublications: [
      { title: 'Dual-Band Conformal Textile Antennas with Low SAR for Military Body-Centric Networks', journal: 'IEEE Antennas and Wireless Propagation Letters', year: 2023, doi: '10.1109/LAWP.2023.32981' }
    ],

    menteeCount: 18,
    classAdvisorFor: 'B.Tech ECE 2nd Year (Section A)',
    institutionalRoles: ['Coordinator — RF & Anechoic Testing Range', 'NBA Criteria 4 (Students Performance) Lead']
  },
  {
    id: 'FAC-ECE-04',
    empId: 'EMP3004',
    name: 'Prof. Praveen Kumar',
    title: 'Prof.',
    gender: 'Male',
    designation: 'Assistant Professor',
    rankCategory: 'ASSISTANT_PROFESSOR',
    dept: 'ECE',
    deptName: 'Electronics & Communication Engineering',
    email: 'praveen.k@institution.edu',
    phone: '+91 98401 76544',
    officeRoom: 'Comm Block, Cabin CB-106',
    officeHours: 'Wed, Fri: 3:00 PM – 5:00 PM',
    joiningDate: '2020-07-15',
    experienceYears: 7,
    isDoctorate: false,
    highestDegree: 'M.Tech in Embedded Systems & IoT',
    doctorateAlmaMater: 'NIT Surathkal',
    thesisTitle: 'Real-Time Edge Sensor Fusion on ARM Cortex-M Processors',
    specializations: ['Embedded C', 'ARM Cortex Kernels', 'RTOS Scheduling', 'IoT Edge Hardware'],
    bio: 'Prof. Praveen Kumar coaches student teams in Texas Instruments and embedded hardware competitions. He leads the student Embedded & Robotics club and teaches low-level microcontroller assembly.',
    currentStatus: 'AVAILABLE',
    statusMessage: 'Conducting office consultations in CB-106',

    weeklyWorkloadHours: 20,
    studentRating: 4.80,
    passPercentage: 93.0,
    activeSubjects: [
      { code: 'EC8004', name: 'Embedded ARM Microcontrollers', type: 'Theory', sem: 'Sem 5', section: 'A & B', credits: 3, studentsEnrolled: 120, room: 'LH-102' }
    ],

    researchStats: {
      totalPublications: 10,
      scopusIndexed: 7,
      ieeeConference: 6,
      springerJournals: 2,
      patentsGranted: 1,
      patentsFiled: 1,
      citations: 160,
      hIndex: 7,
      i10Index: 6,
      fundedGrantsAmount: '₹12.0 Lakhs',
      fundingAgencies: ['TI University Program Grant']
    },
    featuredPublications: [
      { title: 'Sub-Milliwatt Hardware Watchdog for Fault-Resilient LoRaWAN Nodes', journal: 'IEEE Embedded Systems Letters', year: 2024, doi: '10.1109/LES.2024.1189' }
    ],

    menteeCount: 16,
    classAdvisorFor: 'B.Tech ECE 1st Year (Section A)',
    institutionalRoles: ['Embedded Systems Club Advisor', 'Placement Training Coordinator (Core VLSI/Embedded)']
  },

  // ===========================================================================
  // 4. ELECTRICAL & ELECTRONICS ENGINEERING (EEE)
  // ===========================================================================
  {
    id: 'FAC-EEE-01',
    empId: 'EMP4001',
    name: 'Dr. R. Govindaraj',
    title: 'Dr.',
    gender: 'Male',
    designation: 'Professor & Head of Department',
    rankCategory: 'HOD',
    dept: 'EEE',
    deptName: 'Electrical & Electronics Engineering',
    email: 'govindaraj.r@institution.edu',
    phone: '+91 98401 87651',
    officeRoom: 'Power Block, Cabin PB-101',
    officeHours: 'Mon, Wed, Fri: 1:30 PM – 3:30 PM',
    joiningDate: '2007-07-20',
    experienceYears: 17,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Power Systems & Smart Microgrids',
    doctorateAlmaMater: 'NIT Trichy',
    thesisTitle: 'Optimal Dispatch and Voltage Stability Analysis in Hybrid Wind-Solar Microgrids',
    specializations: ['Smart Grid Architectures', 'Renewable Energy Integration', 'High Voltage Engineering', 'FACTS Controllers'],
    bio: 'Dr. R. Govindaraj heads the EEE department and the Smart Grid & Renewable Energy Center (dSPACE real-time simulators). He has advised TANGEDCO on microgrid stability and published 45+ journals.',
    currentStatus: 'AVAILABLE',
    statusMessage: 'In PB-101 holding open consultation',

    weeklyWorkloadHours: 15,
    studentRating: 4.88,
    passPercentage: 94.8,
    activeSubjects: [
      { code: 'EE8001', name: 'High-Voltage Power Transmission & Smart Grids', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 60, room: 'Power Hall 1' }
    ],

    researchStats: {
      totalPublications: 46,
      scopusIndexed: 38,
      ieeeConference: 20,
      springerJournals: 12,
      patentsGranted: 2,
      patentsFiled: 2,
      citations: 1580,
      hIndex: 20,
      i10Index: 32,
      fundedGrantsAmount: '₹72.5 Lakhs',
      fundingAgencies: ['MNRE R&D Scheme', 'DST-SERB', 'CPRI Research Grant']
    },
    featuredPublications: [
      { title: 'Resilient Frequency Regulation in Islanded Microgrids with High Inverter Penetration', journal: 'IEEE Transactions on Power Systems', year: 2024, doi: '10.1109/TPWRS.2024.33129' }
    ],

    menteeCount: 22,
    classAdvisorFor: 'B.Tech EEE 3rd Year (Section A)',
    institutionalRoles: ['Campus Energy Efficiency Committee Chair', 'Institutional Board of Governors Faculty Nominee']
  },
  {
    id: 'FAC-EEE-02',
    empId: 'EMP4002',
    name: 'Dr. Malathi Chen',
    title: 'Dr.',
    gender: 'Female',
    designation: 'Associate Professor',
    rankCategory: 'ASSOCIATE_PROFESSOR',
    dept: 'EEE',
    deptName: 'Electrical & Electronics Engineering',
    email: 'malathi.c@institution.edu',
    phone: '+91 98401 87652',
    officeRoom: 'Power Block, Cabin PB-103',
    officeHours: 'Tue, Thu: 10:00 AM – 12:30 PM',
    joiningDate: '2014-07-01',
    experienceYears: 12,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Power Electronics & Electric Vehicle Drives',
    doctorateAlmaMater: 'IIT Roorkee',
    thesisTitle: 'Wide Bandgap GaN/SiC Multilevel Inverter Topologies for EV Fast Chargers',
    specializations: ['Power Electronics', 'EV Motor Drives', 'GaN / SiC Converter Architectures', 'Wireless Power Transfer'],
    bio: 'Dr. Malathi Chen heads the Electrical Machines & High Voltage Lab. Her research on Gallium Nitride (GaN) fast-charging circuits has been commercialized with leading Indian automotive components manufacturers.',
    currentStatus: 'IN_LAB',
    statusMessage: 'Conducting high-power inverter dynamometer testing in Machines Lab',

    weeklyWorkloadHours: 17,
    studentRating: 4.85,
    passPercentage: 94.0,
    activeSubjects: [
      { code: 'EE8002', name: 'Power Electronics & Inverter Drives', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 60, room: 'Power Hall 2' }
    ],

    researchStats: {
      totalPublications: 30,
      scopusIndexed: 24,
      ieeeConference: 14,
      springerJournals: 8,
      patentsGranted: 3,
      patentsFiled: 1,
      citations: 890,
      hIndex: 16,
      i10Index: 21,
      fundedGrantsAmount: '₹48.0 Lakhs',
      fundingAgencies: ['DST-FIST', 'ARAI Automotive Research Initiative']
    },
    featuredPublications: [
      { title: 'High-Efficiency Dual-Active-Bridge DC-DC Converter Using Silicon Carbide MOSFETs for Heavy-Duty EVs', journal: 'IEEE Transactions on Industrial Electronics', year: 2024, doi: '10.1109/TIE.2024.33980' }
    ],

    menteeCount: 18,
    classAdvisorFor: 'B.Tech EEE 3rd Year (Section B)',
    institutionalRoles: ['EV Innovation Hub Director', 'IEEE Power Electronics Society Chapter Advisor']
  },
  {
    id: 'FAC-EEE-03',
    empId: 'EMP4003',
    name: 'Prof. Suresh Babu',
    title: 'Prof.',
    gender: 'Male',
    designation: 'Associate Professor',
    rankCategory: 'ASSOCIATE_PROFESSOR',
    dept: 'EEE',
    deptName: 'Electrical & Electronics Engineering',
    email: 'suresh.b@institution.edu',
    phone: '+91 98401 87653',
    officeRoom: 'Power Block, Cabin PB-104',
    officeHours: 'Mon, Thu: 3:00 PM – 5:00 PM',
    joiningDate: '2016-08-15',
    experienceYears: 11,
    isDoctorate: false,
    highestDegree: 'M.E. in High Voltage Engineering & Switchgear',
    doctorateAlmaMater: 'College of Engineering Guindy (Anna University)',
    thesisTitle: 'Dielectric Breakdown Phenomena in Eco-Friendly Gas Mixtures for GIS',
    specializations: ['High Voltage Switchgear', 'Dielectrics & Insulators', 'Substation Automation', 'Lightning Protection'],
    bio: 'Prof. Suresh Babu has 11 years of academic experience and is known for rigorous high-voltage laboratory practicums. He coordinates the university industrial safety and electrical compliance drills.',
    currentStatus: 'AVAILABLE',
    statusMessage: 'In Cabin PB-104',

    weeklyWorkloadHours: 18,
    studentRating: 4.79,
    passPercentage: 92.8,
    activeSubjects: [
      { code: 'EE3001', name: 'DC Machines & Transformers', type: 'Theory', sem: 'Sem 3', section: 'A', credits: 4, studentsEnrolled: 62, room: 'Power Lab Studio' }
    ],

    researchStats: {
      totalPublications: 14,
      scopusIndexed: 10,
      ieeeConference: 7,
      springerJournals: 3,
      patentsGranted: 1,
      patentsFiled: 0,
      citations: 280,
      hIndex: 9,
      i10Index: 8,
      fundedGrantsAmount: '₹14.0 Lakhs',
      fundingAgencies: ['AICTE Research Promotion Scheme']
    },
    featuredPublications: [
      { title: 'Evaluation of Alternative Fluoronitrile Gas Mixtures in Medium-Voltage Distribution Switchgear', journal: 'IEEE Transactions on Dielectrics and Electrical Insulation', year: 2023, doi: '10.1109/TDEI.2023.3109' }
    ],

    menteeCount: 18,
    classAdvisorFor: 'B.Tech EEE 2nd Year (Section A)',
    institutionalRoles: ['Campus Electrical Safety Officer', 'Laboratory Equipment Procurement Member']
  },

  // ===========================================================================
  // 5. INFORMATION TECHNOLOGY (IT)
  // ===========================================================================
  {
    id: 'FAC-IT-01',
    empId: 'EMP5001',
    name: 'Dr. Harish Venkatesh',
    title: 'Dr.',
    gender: 'Male',
    designation: 'Professor & Head of Department',
    rankCategory: 'HOD',
    dept: 'IT',
    deptName: 'Information Technology',
    email: 'harish.v@institution.edu',
    phone: '+91 98401 98761',
    officeRoom: 'IT Complex, Cabin IT-101',
    officeHours: 'Mon, Tue, Thu: 2:00 PM – 4:30 PM',
    joiningDate: '2011-06-15',
    experienceYears: 16,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Enterprise Cloud & Web Scale Architectures',
    doctorateAlmaMater: 'IIT Kharagpur',
    thesisTitle: 'Decentralized Identity Verification Protocols in Zero-Trust Web Architectures',
    specializations: ['Enterprise Web Systems', 'Decentralized Identity', 'Zero-Trust Architecture', 'Information Retrieval'],
    bio: 'Dr. Harish Venkatesh has spearheaded the IT Department to Rank 3 across the engineering institution (8.28 Avg CGPA). He has consulted for enterprise tech firms in Bangalore on zero-trust architectures.',
    currentStatus: 'AVAILABLE',
    statusMessage: 'Available in Cabin IT-101',

    weeklyWorkloadHours: 15,
    studentRating: 4.88,
    passPercentage: 95.6,
    activeSubjects: [
      { code: 'IT8001', name: 'Web-Scale Enterprise Systems & Protocols', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 64, room: 'IT Hall 1' }
    ],

    researchStats: {
      totalPublications: 38,
      scopusIndexed: 30,
      ieeeConference: 15,
      springerJournals: 12,
      patentsGranted: 3,
      patentsFiled: 2,
      citations: 1240,
      hIndex: 18,
      i10Index: 27,
      fundedGrantsAmount: '₹51.0 Lakhs',
      fundingAgencies: ['DST-SERB', 'MeitY IT Innovation Grant']
    },
    featuredPublications: [
      { title: 'Self-Sovereign Identity Verification in Large-Scale Heterogeneous Cloud Services', journal: 'IEEE Transactions on Services Computing', year: 2024, doi: '10.1109/TSC.2024.33921' }
    ],

    menteeCount: 22,
    classAdvisorFor: 'B.Tech IT 3rd Year (Section A)',
    institutionalRoles: ['Institutional IT Director & Network Operations Chief', 'Academic Misconduct Committee Member']
  },
  {
    id: 'FAC-IT-02',
    empId: 'EMP5002',
    name: 'Dr. Revathi Balan',
    title: 'Dr.',
    gender: 'Female',
    designation: 'Professor',
    rankCategory: 'PROFESSOR',
    dept: 'IT',
    deptName: 'Information Technology',
    email: 'revathi.b@institution.edu',
    phone: '+91 98401 98762',
    officeRoom: 'IT Complex, Cabin IT-102',
    officeHours: 'Wed, Fri: 10:30 AM – 1:00 PM',
    joiningDate: '2013-08-01',
    experienceYears: 14,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Data Mining & Knowledge Graphs',
    doctorateAlmaMater: 'Anna University, Chennai',
    thesisTitle: 'Temporal Knowledge Graph Reasoning for Financial Fraud Detection',
    specializations: ['Knowledge Graphs', 'Semantic Web', 'FinTech Analytics', 'Graph Neural Networks'],
    bio: 'Dr. Revathi Balan leads research in Knowledge Graph Reasoning and graph-based anti-fraud systems. She has received multiple Best Teacher awards and mentors women in computer science research.',
    currentStatus: 'IN_LECTURE',
    statusMessage: 'Teaching Knowledge Representation in IT Hall 2 until 12:15 PM',

    weeklyWorkloadHours: 16,
    studentRating: 4.86,
    passPercentage: 95.0,
    activeSubjects: [
      { code: 'IT8003', name: 'Knowledge Graph Reasoning & Analytics', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 64, room: 'IT Hall 2' }
    ],

    researchStats: {
      totalPublications: 32,
      scopusIndexed: 26,
      ieeeConference: 13,
      springerJournals: 9,
      patentsGranted: 2,
      patentsFiled: 1,
      citations: 980,
      hIndex: 16,
      i10Index: 22,
      fundedGrantsAmount: '₹38.5 Lakhs',
      fundingAgencies: ['DST-WOS', 'ICSSR Project Scheme']
    },
    featuredPublications: [
      { title: 'Temporal Relation Path Reasoning in Heterogeneous Graph Networks', journal: 'Information Sciences (Elsevier)', year: 2024, doi: '10.1016/j.ins.2024.1190' }
    ],

    menteeCount: 20,
    classAdvisorFor: 'B.Tech IT 3rd Year (Section B)',
    institutionalRoles: ['Library Committee Faculty Advisor', 'NAAC Criterion II (Teaching-Learning) Lead']
  },

  // ===========================================================================
  // 6. MECHANICAL ENGINEERING (MECH)
  // ===========================================================================
  {
    id: 'FAC-MECH-01',
    empId: 'EMP6001',
    name: 'Dr. Balaji Sundar',
    title: 'Dr.',
    gender: 'Male',
    designation: 'Professor & Head of Department',
    rankCategory: 'HOD',
    dept: 'MECH',
    deptName: 'Mechanical Engineering',
    email: 'balaji.s@institution.edu',
    phone: '+91 98401 23461',
    officeRoom: 'Mechanical Tower, Cabin MT-101',
    officeHours: 'Mon, Wed, Fri: 2:00 PM – 4:00 PM',
    joiningDate: '2005-06-15',
    experienceYears: 21,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Computational Fluid Dynamics & Thermal Engineering',
    doctorateAlmaMater: 'IIT Madras',
    thesisTitle: 'Turbulent Heat Transfer in Micro-Channel Heat Sinks for Electronic Cooling',
    specializations: ['Computational Fluid Dynamics (CFD)', 'Micro-Channel Cooling', 'Thermal System Optimization', 'Turbomachinery'],
    bio: 'Dr. Balaji Sundar has led the Mechanical Engineering department through two successful NBA Tier-1 accreditation cycles. He oversees the Advanced CNC & 5-Axis Robotic Milling Center.',
    currentStatus: 'AVAILABLE',
    statusMessage: 'In Cabin MT-101 reviewing CAD lab capstone blueprints',

    weeklyWorkloadHours: 15,
    studentRating: 4.86,
    passPercentage: 93.8,
    activeSubjects: [
      { code: 'ME8001', name: 'Computational Fluid Dynamics (CFD)', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 60, room: 'Mech Hall 1' }
    ],

    researchStats: {
      totalPublications: 52,
      scopusIndexed: 42,
      ieeeConference: 18,
      springerJournals: 20,
      patentsGranted: 4,
      patentsFiled: 2,
      citations: 1820,
      hIndex: 22,
      i10Index: 34,
      fundedGrantsAmount: '₹88.0 Lakhs',
      fundingAgencies: ['ARDB (Aeronautical Research & Development Board)', 'DST-SERB', 'BHEL R&D']
    },
    featuredPublications: [
      { title: 'Convective Heat Transfer Enhancement Using Hybrid Nanofluids in Ribbed Micro-Channels', journal: 'International Journal of Heat and Mass Transfer', year: 2024, doi: '10.1016/j.ijheatmasstransfer.2024.12401' }
    ],

    menteeCount: 22,
    classAdvisorFor: 'B.Tech MECH 3rd Year (Section A)',
    institutionalRoles: ['Dean of Infrastructure & Campus Maintenance', 'SAE Collegiate Club Faculty Advisor']
  },
  {
    id: 'FAC-MECH-02',
    empId: 'EMP6002',
    name: 'Prof. Deepa Varghese',
    title: 'Prof.',
    gender: 'Female',
    designation: 'Associate Professor',
    rankCategory: 'ASSOCIATE_PROFESSOR',
    dept: 'MECH',
    deptName: 'Mechanical Engineering',
    email: 'deepa.v@institution.edu',
    phone: '+91 98401 23462',
    officeRoom: 'Mechanical Tower, Cabin MT-104',
    officeHours: 'Tue, Thu: 10:30 AM – 1:00 PM',
    joiningDate: '2016-07-20',
    experienceYears: 11,
    isDoctorate: false,
    highestDegree: 'M.Tech in Additive Manufacturing & CAD/CAM',
    doctorateAlmaMater: 'NIT Calicut',
    thesisTitle: 'Topology Optimization for Direct Metal Laser Sintering (DMLS) Aerospace Components',
    specializations: ['Additive Manufacturing / 3D Metal Printing', 'Parametric CAD Modeling', 'Finite Element Analysis', 'Composite Materials'],
    bio: 'Prof. Deepa Varghese is in-charge of the 3D Printing & Additive Fabrication Studio. She coaches the SAE BAJA student racing team in composite chassis design.',
    currentStatus: 'IN_LAB',
    statusMessage: 'Overseeing titanium 3D print sintering in Additive Studio',

    weeklyWorkloadHours: 17,
    studentRating: 4.82,
    passPercentage: 93.2,
    activeSubjects: [
      { code: 'ME8003', name: 'Additive Manufacturing & Rapid Prototyping', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 60, room: 'CAD Studio' }
    ],

    researchStats: {
      totalPublications: 15,
      scopusIndexed: 11,
      ieeeConference: 6,
      springerJournals: 5,
      patentsGranted: 1,
      patentsFiled: 2,
      citations: 310,
      hIndex: 9,
      i10Index: 9,
      fundedGrantsAmount: '₹22.5 Lakhs',
      fundingAgencies: ['AICTE MODROBS Additive Lab Grant']
    },
    featuredPublications: [
      { title: 'Lattice Structure Topology Optimization for Weight Reduction in Jet Engine Brackets', journal: 'Journal of Materials Processing Technology', year: 2024, doi: '10.1016/j.jmatprotec.2024.1180' }
    ],

    menteeCount: 18,
    classAdvisorFor: 'B.Tech MECH 2nd Year (Section A)',
    institutionalRoles: ['SAE BAJA Design Mentor', 'Sports & Gymnasium Faculty Committee']
  },

  // ===========================================================================
  // 7. CIVIL ENGINEERING (CIVIL)
  // ===========================================================================
  {
    id: 'FAC-CIVIL-01',
    empId: 'EMP7001',
    name: 'Dr. M. Ganesan',
    title: 'Dr.',
    gender: 'Male',
    designation: 'Professor & Head of Department',
    rankCategory: 'HOD',
    dept: 'CIVIL',
    deptName: 'Civil Engineering',
    email: 'ganesan.m@institution.edu',
    phone: '+91 98401 34571',
    officeRoom: 'Civil Block, Cabin CE-101',
    officeHours: 'Mon, Wed: 1:30 PM – 4:00 PM',
    joiningDate: '2002-09-01',
    experienceYears: 24,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Earthquake & Structural Engineering',
    doctorateAlmaMater: 'Anna University, Chennai',
    thesisTitle: 'Seismic Retrofitting of Reinforced Concrete Frames Using Carbon Fiber Polymers',
    specializations: ['Structural Engineering', 'Seismic Retrofitting', 'Concrete Technology', 'Tall Building Dynamics'],
    bio: 'Dr. M. Ganesan has 24 years of academic and structural consultancy experience. He has vetted seismic integrity blueprints for metro rail stations and bridges across Tamil Nadu.',
    currentStatus: 'AVAILABLE',
    statusMessage: 'In Cabin CE-101',

    weeklyWorkloadHours: 14,
    studentRating: 4.84,
    passPercentage: 93.0,
    activeSubjects: [
      { code: 'CE8001', name: 'Advanced Structural Analysis & Design', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 55, room: 'Structures Hall' }
    ],

    researchStats: {
      totalPublications: 44,
      scopusIndexed: 34,
      ieeeConference: 12,
      springerJournals: 18,
      patentsGranted: 2,
      patentsFiled: 1,
      citations: 1310,
      hIndex: 18,
      i10Index: 28,
      fundedGrantsAmount: '₹58.0 Lakhs',
      fundingAgencies: ['CSIR Structural Engineering Research Center', 'DST-NURD']
    },
    featuredPublications: [
      { title: 'Performance of Post-Tensioned Self-Centering Concrete Bridge Piers Under Cyclic Loading', journal: 'ASCE Journal of Structural Engineering', year: 2023, doi: '10.1061/JSENDH.STENG-11920' }
    ],

    menteeCount: 22,
    classAdvisorFor: 'B.Tech CIVIL 3rd Year (Section A)',
    institutionalRoles: ['Campus Master Plan Planning Committee', 'Structural Safety Inspector']
  },
  {
    id: 'FAC-CIVIL-02',
    empId: 'EMP7002',
    name: 'Prof. Anitha Selvan',
    title: 'Prof.',
    gender: 'Female',
    designation: 'Associate Professor',
    rankCategory: 'ASSOCIATE_PROFESSOR',
    dept: 'CIVIL',
    deptName: 'Civil Engineering',
    email: 'anitha.s@institution.edu',
    phone: '+91 98401 34572',
    officeRoom: 'Civil Block, Cabin CE-103',
    officeHours: 'Tue, Thu: 10:00 AM – 12:30 PM',
    joiningDate: '2014-06-15',
    experienceYears: 12,
    isDoctorate: false,
    highestDegree: 'M.E. in Geotechnical & Foundation Engineering',
    doctorateAlmaMater: 'IIT Roorkee',
    thesisTitle: 'Liquefaction Potential Assessment of Coastal Saturated Sand Deposits',
    specializations: ['Geotechnical Engineering', 'Soil Mechanics', 'Slope Stability', 'Ground Improvement Techniques'],
    bio: 'Prof. Anitha Selvan is in-charge of the Soil Mechanics & Geotechnical Testing Lab. She regularly conducts soil bearing capacity tests for public infrastructure initiatives.',
    currentStatus: 'AVAILABLE',
    statusMessage: 'Conducting geotechnical project review in CE-103',

    weeklyWorkloadHours: 18,
    studentRating: 4.80,
    passPercentage: 92.4,
    activeSubjects: [
      { code: 'CE8002', name: 'Soil Mechanics & Foundation Engineering', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 55, room: 'Geotech Studio' }
    ],

    researchStats: {
      totalPublications: 16,
      scopusIndexed: 12,
      ieeeConference: 5,
      springerJournals: 6,
      patentsGranted: 1,
      patentsFiled: 1,
      citations: 320,
      hIndex: 10,
      i10Index: 11,
      fundedGrantsAmount: '₹19.0 Lakhs',
      fundingAgencies: ['AICTE Research Scheme', 'PWD Consultancy Cell']
    },
    featuredPublications: [
      { title: 'Dynamic Soil-Structure Interaction in Marine Piled Foundations Under Wave Actions', journal: 'Elsevier Soil Dynamics and Earthquake Engineering', year: 2024, doi: '10.1016/j.soildyn.2024.1082' }
    ],

    menteeCount: 18,
    classAdvisorFor: 'B.Tech CIVIL 2nd Year (Section A)',
    institutionalRoles: ['Geotech Testing Consultancy Head', 'Women Grievance Cell Member']
  },

  // ===========================================================================
  // 8. BIOMEDICAL ENGINEERING (BME)
  // ===========================================================================
  {
    id: 'FAC-BME-01',
    empId: 'EMP8001',
    name: 'Dr. Sunita Kulkarni',
    title: 'Dr.',
    gender: 'Female',
    designation: 'Professor & Head of Department',
    rankCategory: 'HOD',
    dept: 'BME',
    deptName: 'Biomedical Engineering',
    email: 'sunita.k@institution.edu',
    phone: '+91 98401 45681',
    officeRoom: 'Bio Tower, Cabin BT-101',
    officeHours: 'Mon, Wed: 11:00 AM – 1:30 PM',
    joiningDate: '2012-07-01',
    experienceYears: 15,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Biomedical Instrumentation & Biosensors',
    doctorateAlmaMater: 'IIT Bombay',
    thesisTitle: 'Implantable Micro-Electrode Arrays for Neural Signal Recording',
    specializations: ['Biosensors & Bioinstrumentation', 'Neural Engineering', 'Medical Imaging Systems', 'Point-of-Care Diagnostics'],
    bio: 'Dr. Sunita Kulkarni leads the Biomedical Engineering department and holds 4 medical device patents. Her team has built wearable ECG and pulse telemetry sensors licensed to hospital healthcare networks.',
    currentStatus: 'AVAILABLE',
    statusMessage: 'In Cabin BT-101 evaluating biomedical sensor testing data',

    weeklyWorkloadHours: 15,
    studentRating: 4.91,
    passPercentage: 96.2,
    activeSubjects: [
      { code: 'BM8001', name: 'Biomedical Instrumentation & Biosensors', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 50, room: 'Bio Studio 1' }
    ],

    researchStats: {
      totalPublications: 42,
      scopusIndexed: 35,
      ieeeConference: 18,
      springerJournals: 14,
      patentsGranted: 4,
      patentsFiled: 2,
      citations: 1670,
      hIndex: 21,
      i10Index: 30,
      fundedGrantsAmount: '₹76.0 Lakhs',
      fundingAgencies: ['ICMR Medical Device Hub', 'DBT (Department of Biotechnology)', 'BIRAC BIG Grant']
    },
    featuredPublications: [
      { title: 'Non-Invasive Continuous Glucose Monitoring via Graphene-Based Salivary Transistors', journal: 'IEEE Transactions on Biomedical Engineering (TBME)', year: 2024, doi: '10.1109/TBME.2024.33910' }
    ],

    menteeCount: 20,
    classAdvisorFor: 'B.Tech BME 3rd Year (Section A)',
    institutionalRoles: ['Institutional Human Ethics Committee (IHEC) Chair', 'Medical Device Innovation Cell Lead']
  },
  {
    id: 'FAC-BME-02',
    empId: 'EMP8002',
    name: 'Dr. Arunkumar P.',
    title: 'Dr.',
    gender: 'Male',
    designation: 'Associate Professor',
    rankCategory: 'ASSOCIATE_PROFESSOR',
    dept: 'BME',
    deptName: 'Biomedical Engineering',
    email: 'arunkumar.p@institution.edu',
    phone: '+91 98401 45682',
    officeRoom: 'Bio Tower, Cabin BT-103',
    officeHours: 'Tue, Thu: 2:00 PM – 4:30 PM',
    joiningDate: '2017-06-15',
    experienceYears: 10,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Biomechanics & Rehabilitation Robotics',
    doctorateAlmaMater: 'IIT Madras',
    thesisTitle: 'Upper-Limb Powered Exoskeleton Control via Myoelectric EMG Pattern Decoding',
    specializations: ['Rehabilitation Robotics', 'EMG Signal Decoding', 'Biomaterials & Implants', 'Prosthetic Design'],
    bio: 'Dr. Arunkumar P. develops affordable 3D printed bionic prosthetics for amputees. His rehabilitation lab has provided custom myoelectric arms to more than 40 patients through institutional CSR programs.',
    currentStatus: 'IN_LAB',
    statusMessage: 'Calibrating bionic myoelectric hand prototype in Prosthetics Lab',

    weeklyWorkloadHours: 16,
    studentRating: 4.85,
    passPercentage: 94.7,
    activeSubjects: [
      { code: 'BM8002', name: 'Biomechanics & Rehabilitation Engineering', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 50, room: 'Bio Studio 2' }
    ],

    researchStats: {
      totalPublications: 24,
      scopusIndexed: 19,
      ieeeConference: 11,
      springerJournals: 7,
      patentsGranted: 2,
      patentsFiled: 1,
      citations: 690,
      hIndex: 14,
      i10Index: 18,
      fundedGrantsAmount: '₹36.0 Lakhs',
      fundingAgencies: ['DST TIDE Scheme', 'TATA Innovation Fellowship']
    },
    featuredPublications: [
      { title: 'Adaptive Proportional Myoelectric Control of 6-DOF Robotic Hand Prosthesis', journal: 'IEEE Transactions on Neural Systems and Rehabilitation Engineering', year: 2024, doi: '10.1109/TNSRE.2024.1029' }
    ],

    menteeCount: 18,
    classAdvisorFor: 'B.Tech BME 2nd Year (Section A)',
    institutionalRoles: ['Prosthetic Rehabilitation Center Lead', 'Hospital Internship Liaison']
  },

  // ===========================================================================
  // 9. CHEMICAL ENGINEERING (CHEM)
  // ===========================================================================
  {
    id: 'FAC-CHEM-01',
    empId: 'EMP9001',
    name: 'Dr. Venkatesh Prasad',
    title: 'Dr.',
    gender: 'Male',
    designation: 'Professor & Head of Department',
    rankCategory: 'HOD',
    dept: 'CHEM',
    deptName: 'Chemical Engineering',
    email: 'venkatesh.p@institution.edu',
    phone: '+91 98401 56791',
    officeRoom: 'Chem Complex, Cabin CH-101',
    officeHours: 'Mon, Thu: 2:00 PM – 4:30 PM',
    joiningDate: '2009-08-01',
    experienceYears: 18,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Catalysis & Reaction Kinetics',
    doctorateAlmaMater: 'IIT Bombay',
    thesisTitle: 'Nanostructured Heterogeneous Catalysts for Green Hydrogen Generation via Water Splitting',
    specializations: ['Green Hydrogen', 'Heterogeneous Catalysis', 'Process Safety & Simulation', 'Reaction Kinetics'],
    bio: 'Dr. Venkatesh Prasad has guided chemical engineering R&D with petrochemical and green hydrogen refineries. He is a Fellow of the Indian Institute of Chemical Engineers (IIChE).',
    currentStatus: 'AVAILABLE',
    statusMessage: 'In Cabin CH-101 available for academic meetings',

    weeklyWorkloadHours: 15,
    studentRating: 4.87,
    passPercentage: 94.2,
    activeSubjects: [
      { code: 'CH8001', name: 'Chemical Reaction Engineering & Catalysis', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 48, room: 'Chem Hall 1' }
    ],

    researchStats: {
      totalPublications: 45,
      scopusIndexed: 37,
      ieeeConference: 10,
      springerJournals: 22,
      patentsGranted: 3,
      patentsFiled: 2,
      citations: 1720,
      hIndex: 21,
      i10Index: 31,
      fundedGrantsAmount: '₹70.0 Lakhs',
      fundingAgencies: ['MNRE National Hydrogen Mission', 'DST-SERB', 'CPCL Energy Grant']
    },
    featuredPublications: [
      { title: 'Highly Efficient Solar Water Splitting over Platinum-Free Transition Metal Phosphide Electrocatalysts', journal: 'ACS Catalysis', year: 2024, doi: '10.1021/acscatal.3c04910' }
    ],

    menteeCount: 20,
    classAdvisorFor: 'B.Tech CHEM 3rd Year (Section A)',
    institutionalRoles: ['Campus Chemical & Hazardous Waste Safety Officer', 'IIChE Regional Chapter President']
  },
  {
    id: 'FAC-CHEM-02',
    empId: 'EMP9002',
    name: 'Dr. Rohini Sengupta',
    title: 'Dr.',
    gender: 'Female',
    designation: 'Associate Professor',
    rankCategory: 'ASSOCIATE_PROFESSOR',
    dept: 'CHEM',
    deptName: 'Chemical Engineering',
    email: 'rohini.s@institution.edu',
    phone: '+91 98401 56792',
    officeRoom: 'Chem Complex, Cabin CH-103',
    officeHours: 'Tue, Fri: 10:00 AM – 12:30 PM',
    joiningDate: '2016-06-15',
    experienceYears: 11,
    isDoctorate: true,
    highestDegree: 'Ph.D. in Polymer Science & Membrane Separations',
    doctorateAlmaMater: 'IIT Kharagpur',
    thesisTitle: 'Nanofiltration Thin-Film Membranes for Industrial Wastewater Desalination and Heavy Metal Removal',
    specializations: ['Membrane Technology', 'Desalination', 'Wastewater Treatment', 'Polymer Nanocomposites'],
    bio: 'Dr. Rohini Sengupta leads the Environmental Chemical Technology Unit. Her patented thin-film composite membranes are utilized for zero-liquid discharge in industrial textile effluent treatment plants.',
    currentStatus: 'IN_LAB',
    statusMessage: 'Conducting membrane permeability testing in Environmental Lab',

    weeklyWorkloadHours: 16,
    studentRating: 4.84,
    passPercentage: 93.6,
    activeSubjects: [
      { code: 'CH8002', name: 'Mass Transfer Operations & Separations', type: 'Theory', sem: 'Sem 5', section: 'A', credits: 4, studentsEnrolled: 48, room: 'Chem Hall 2' }
    ],

    researchStats: {
      totalPublications: 26,
      scopusIndexed: 21,
      ieeeConference: 8,
      springerJournals: 12,
      patentsGranted: 2,
      patentsFiled: 1,
      citations: 780,
      hIndex: 15,
      i10Index: 19,
      fundedGrantsAmount: '₹38.0 Lakhs',
      fundingAgencies: ['DST-WOS', 'Central Pollution Control Board (CPCB) Grant']
    },
    featuredPublications: [
      { title: 'Graphene Oxide-Infused Polyamide Nanofiltration Membranes for Effective PFAS Removal from Potable Water', journal: 'Elsevier Journal of Membrane Science', year: 2024, doi: '10.1016/j.memsci.2024.1220' }
    ],

    menteeCount: 18,
    classAdvisorFor: 'B.Tech CHEM 2nd Year (Section A)',
    institutionalRoles: ['Campus Sustainability & Water Recycling Lead', 'Equal Opportunity Cell Member']
  }
];

// Pre-computed Dynamic Faculty Metrics across the entire Institution
export const getFacultyDemographics = (list = masterFacultyList) => {
  const total = list.length;
  const maleCount = list.filter((f) => f.gender === 'Male').length;
  const femaleCount = list.filter((f) => f.gender === 'Female').length;
  const malePercentage = total > 0 ? parseFloat(((maleCount / total) * 100).toFixed(1)) : 0;
  const femalePercentage = total > 0 ? parseFloat(((femaleCount / total) * 100).toFixed(1)) : 0;
  const doctoratesCount = list.filter((f) => f.isDoctorate).length;
  const doctoratePercentage = total > 0 ? parseFloat(((doctoratesCount / total) * 100).toFixed(1)) : 0;

  // Breakdown by Designation
  const byRank = {
    hods: list.filter((f) => f.rankCategory === 'HOD').length,
    professors: list.filter((f) => f.rankCategory === 'PROFESSOR').length,
    associateProfessors: list.filter((f) => f.rankCategory === 'ASSOCIATE_PROFESSOR').length,
    assistantProfessors: list.filter((f) => f.rankCategory === 'ASSISTANT_PROFESSOR').length,
  };

  // Breakdown by Department
  const byDepartment = {};
  list.forEach((f) => {
    if (!byDepartment[f.dept]) {
      byDepartment[f.dept] = { dept: f.dept, name: f.deptName, total: 0, male: 0, female: 0, doctorates: 0 };
    }
    byDepartment[f.dept].total += 1;
    if (f.gender === 'Male') byDepartment[f.dept].male += 1;
    if (f.gender === 'Female') byDepartment[f.dept].female += 1;
    if (f.isDoctorate) byDepartment[f.dept].doctorates += 1;
  });

  // Aggregated Research Output
  const totalPublications = list.reduce((acc, f) => acc + (f.researchStats?.totalPublications || 0), 0);
  const totalPatentsGranted = list.reduce((acc, f) => acc + (f.researchStats?.patentsGranted || 0), 0);
  const totalCitations = list.reduce((acc, f) => acc + (f.researchStats?.citations || 0), 0);
  const avgStudentRating = total > 0 ? (list.reduce((acc, f) => acc + f.studentRating, 0) / total).toFixed(2) : '4.85';

  return {
    total,
    maleCount,
    femaleCount,
    malePercentage,
    femalePercentage,
    doctoratesCount,
    doctoratePercentage,
    byRank,
    byDepartment: Object.values(byDepartment),
    totalPublications,
    totalPatentsGranted,
    totalCitations,
    avgStudentRating,
    studentFacultyRatio: '1:15' // UGC / AICTE Guideline Compliant
  };
};
