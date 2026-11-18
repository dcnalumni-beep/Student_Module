/**
 * STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
 * Academic Curriculum & Master Subjects Dataset
 *
 * Comprehensive academic data including syllabus breakdown (5 units),
 * textbooks, reference guides, course outcomes, and faculty allocations.
 */

export const departmentsList = [
  {
    id: 'CSE',
    code: 'CSE',
    name: 'Computer Science & Engineering',
    themeColor: 'blue',
    iconName: 'Code2',
    regulation: 'CBCS Regulation 2026',
    degree: 'B.E. Computer Science & Engineering',
  },
  {
    id: 'AIDS',
    code: 'AI&DS',
    name: 'Artificial Intelligence & Data Science',
    themeColor: 'teal',
    iconName: 'Sparkles',
    regulation: 'CBCS Regulation 2026',
    degree: 'B.Tech Artificial Intelligence & Data Science',
  },
  {
    id: 'ECE',
    code: 'ECE',
    name: 'Electronics & Communication Engineering',
    themeColor: 'purple',
    iconName: 'Cpu',
    regulation: 'CBCS Regulation 2026',
    degree: 'B.E. Electronics & Communication Engineering',
  },
  {
    id: 'EEE',
    code: 'EEE',
    name: 'Electrical & Electronics Engineering',
    themeColor: 'amber',
    iconName: 'Zap',
    regulation: 'CBCS Regulation 2026',
    degree: 'B.E. Electrical & Electronics Engineering',
  },
  {
    id: 'IT',
    code: 'IT',
    name: 'Information Technology',
    themeColor: 'indigo',
    iconName: 'Server',
    regulation: 'CBCS Regulation 2026',
    degree: 'B.Tech Information Technology',
  },
  {
    id: 'MECH',
    code: 'MECH',
    name: 'Mechanical Engineering',
    themeColor: 'orange',
    iconName: 'Wrench',
    regulation: 'CBCS Regulation 2026',
    degree: 'B.E. Mechanical Engineering',
  },
  {
    id: 'CIVIL',
    code: 'CIVIL',
    name: 'Civil Engineering',
    themeColor: 'rose',
    iconName: 'Building2',
    regulation: 'CBCS Regulation 2026',
    degree: 'B.E. Civil Engineering',
  },
  {
    id: 'CN',
    code: 'CN',
    name: 'Computer Networking',
    themeColor: 'cyan',
    iconName: 'Network',
    regulation: 'CBCS Regulation 2026',
    degree: 'B.E. Computer Networking & Cybersecurity',
  },
  {
    id: 'CC',
    code: 'CC',
    name: 'Cloud Computing',
    themeColor: 'sky',
    iconName: 'Cloud',
    regulation: 'CBCS Regulation 2026',
    degree: 'B.Tech Cloud Computing & Virtualization',
  },
];

export const subjectsByDepartment = {
  CSE: [
    {
      id: 'sub-cse-101',
      code: 'CS101',
      name: 'Problem Solving & Python Programming',
      semester: 1,
      type: 'THEORY',
      credits: 4,
      ltp: '3-0-2',
      contactHours: 60,
      faculty: 'Dr. Alan Turing',
      facultyDesignation: 'Professor & HOD',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Understand computational problem-solving paradigms and algorithmic thinking.',
        'Develop modular programs using Python data structures, functions, and control flow.',
        'Apply file handling, exception mechanisms, and standard libraries for automation.',
        'Implement fundamental search and sort algorithms with performance awareness.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Formulate algorithmic logic and pseudocode for complex computational problems.', level: 'Apply (K3)' },
        { code: 'CO2', text: 'Construct robust Python scripts using collections, dictionary mappings, and OOP.', level: 'Apply (K3)' },
        { code: 'CO3', text: 'Design modular programs handling unexpected runtime exceptions and disk I/O.', level: 'Create (K6)' },
        { code: 'CO4', text: 'Evaluate sorting and search efficiency using computational time complexity.', level: 'Analyze (K4)' },
        { code: 'CO5', text: 'Build real-world automation scripts and data cleansing utilities.', level: 'Apply (K3)' }
      ],
      units: [
        {
          unitNumber: 1,
          title: 'Algorithmic Problem Solving & Python Essentials',
          hours: 12,
          topics: [
            'Algorithms, Building blocks of algorithms (statements, state, control flow, functions)',
            'Notation (pseudo code, flow chart, programming language), algorithmic problem solving',
            'Python interpreter and interactive mode, variables, expressions, statements, tuple assignment',
            'Precedence of operators, comments; Modules and functions, function definition and call, flow of execution',
            'Parameters and arguments; Illustrative programs: exchange the values of two variables, distance between points'
          ]
        },
        {
          unitNumber: 2,
          title: 'Control Flow, Functions & Strings',
          hours: 12,
          topics: [
            'Conditionals: Boolean values and operators, conditional (if), alternative (if-else), chained conditional (if-elif-else)',
            'Iteration: state, while, for, break, continue, pass; Fruitful functions: return values, parameters, local and global scope',
            'Function composition, recursion; Strings: string slices, immutability, string methods, string module',
            'Lists as arrays; Illustrative programs: square root, GCD, exponentiation, linear search, binary search'
          ]
        },
        {
          unitNumber: 3,
          title: 'Compound Data: Lists, Tuples & Dictionaries',
          hours: 12,
          topics: [
            'Lists: list operations, list slices, list methods, list loop, mutability, aliasing, cloning lists, list parameters',
            'Tuples: tuple assignment, tuple as return value; Dictionaries: operations and methods, dictionary keys and values',
            'Advanced dictionary comprehensions and nested data representations',
            'Illustrative programs: selection sort, insertion sort, merge sort, histogram generation'
          ]
        },
        {
          unitNumber: 4,
          title: 'Files, Modules & Exception Handling',
          hours: 12,
          topics: [
            'Files and exception: text files, reading and writing files, format operator, command line arguments',
            'Errors and exceptions, handling exceptions, modules, packages; OS and Sys modules',
            'Serialization with JSON and Pickle; Illustrative programs: word count, copy file, log file parsing'
          ]
        },
        {
          unitNumber: 5,
          title: 'Object-Oriented Programming & Standard Tooling',
          hours: 12,
          topics: [
            'Classes and objects, programmer-defined types, attributes, instances as arguments, pure functions, modifiers',
            'Inheritance, polymorphism, operator overloading, encapsulation, encapsulation design principles',
            'Standard packages: NumPy arrays basics, Matplotlib data visualization fundamentals, Virtual Environments'
          ]
        }
      ],
      textbooks: [
        { title: 'Think Python: How to Think Like a Computer Scientist', author: 'Allen B. Downey', edition: '2nd Edition', publisher: "O'Reilly Media", year: '2016', isbn: '978-1491939369' },
        { title: 'Introduction to Computation and Programming Using Python', author: 'John V. Guttag', edition: '3rd Edition', publisher: 'MIT Press', year: '2021', isbn: '978-0262542364' }
      ],
      referenceBooks: [
        { title: 'Programming in Python 3: A Complete Introduction to the Python Language', author: 'Mark Summerfield', edition: '2nd Edition', publisher: 'Addison-Wesley Professional', year: '2018' },
        { title: 'Python Programming: An Introduction to Computer Science', author: 'John Zelle', edition: '3rd Edition', publisher: 'Franklin, Beedle & Associates', year: '2017' }
      ],
      referenceGuides: [
        { title: 'Official Python 3.12 Documentation & Tutorial', type: 'Official Docs', url: 'https://docs.python.org/3/tutorial/', note: 'Authoritative language reference and standard library guide.' },
        { title: 'NPTEL: Programming, Data Structures and Algorithms Using Python', type: 'Video Lectures', url: 'https://nptel.ac.in/courses/106106145', note: 'Conducted by Prof. Madhavan Mukund (CMI).' },
        { title: 'Automate the Boring Stuff with Python Practical Guide', type: 'Hands-on Guide', url: 'https://automatetheboringstuff.com/', note: 'Practical exercises on file processing, regex, and automation.' },
        { title: 'Department Lab Manual & Code Repository', type: 'Institutional Guide', url: '#', note: 'Contains 14 mandatory exercises with test benchmarks and unit tests.' }
      ]
    },
    {
      id: 'sub-cse-301',
      code: 'CS301',
      name: 'Data Structures & Algorithms',
      semester: 3,
      type: 'THEORY',
      credits: 4,
      ltp: '3-1-0',
      contactHours: 60,
      faculty: 'Dr. Sarah Connor',
      facultyDesignation: 'Associate Professor',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Master linear and non-linear data structures including linked lists, trees, and graphs.',
        'Analyze asymptotic time and space complexities using Big-O notation.',
        'Implement dynamic programming, greedy, and divide-and-conquer algorithm design techniques.',
        'Solve complex indexing and associative storage problems with hashing techniques.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Implement and manipulate linked lists, stacks, and double-ended queues.', level: 'Apply (K3)' },
        { code: 'CO2', text: 'Construct and balance self-balancing binary search trees (AVL, Red-Black).', level: 'Analyze (K4)' },
        { code: 'CO3', text: 'Execute graph traversal algorithms (BFS, DFS, Dijkstra, Prim-Kruskal).', level: 'Apply (K3)' },
        { code: 'CO4', text: 'Design optimal solutions using dynamic programming and branch-and-bound.', level: 'Create (K6)' },
        { code: 'CO5', text: 'Synthesize hash tables handling collisions via chaining and open addressing.', level: 'Evaluate (K5)' }
      ],
      units: [
        {
          unitNumber: 1,
          title: 'Linear Data Structures: Stacks, Queues & Linked Lists',
          hours: 12,
          topics: [
            'Abstract Data Types (ADTs), Array-based vs pointer-based lists',
            'Singly Linked Lists, Doubly Linked Lists, Circular Linked Lists, skip lists',
            'Stack ADT: Array and Linked List implementations, Infix to Postfix conversion, Parenthesis matching',
            'Queue ADT: Circular Queues, Deques, Priority Queues using heaps, applications in task scheduling'
          ]
        },
        {
          unitNumber: 2,
          title: 'Hierarchical Structures: Trees & Binary Search Trees',
          hours: 12,
          topics: [
            'Tree terminology, Binary Trees, representation, properties, tree traversals (Preorder, Inorder, Postorder)',
            'Expression Trees, Binary Search Tree (BST) insertion, deletion, searching, threaded binary trees',
            'Balanced Trees: AVL Trees (single and double rotations), Red-Black Tree invariants, B-Trees and B+ Trees indexing',
            'Trie data structures for prefix matching and autocomplete engines'
          ]
        },
        {
          unitNumber: 3,
          title: 'Graphs: Representations, Traversals & Shortest Paths',
          hours: 12,
          topics: [
            'Graph representations: Adjacency Matrix, Adjacency Lists, incident matrix',
            'Breadth-First Search (BFS) and Depth-First Search (DFS), topological sorting, strongly connected components (Tarjan/Kosaraju)',
            'Minimum Spanning Trees: Prim algorithm, Kruskal algorithm with Disjoint-Set Union (DSU)',
            'Shortest Path: Single-source shortest path (Dijkstra algorithm, Bellman-Ford algorithm), All-pairs shortest path (Floyd-Warshall)'
          ]
        },
        {
          unitNumber: 4,
          title: 'Algorithm Design Paradigms & Sorting',
          hours: 12,
          topics: [
            'Divide and Conquer: Master Theorem, Merge Sort, Quick Sort (randomized pivoting)',
            'Greedy Strategy: Fractional Knapsack, Huffman Coding, Activity Selection Problem',
            'Dynamic Programming: Memoization vs Tabulation, 0/1 Knapsack, Longest Common Subsequence (LCS), Matrix Chain Multiplication',
            'Backtracking: N-Queens problem, Subset Sum problem, Sudoku solver'
          ]
        },
        {
          unitNumber: 5,
          title: 'Hashing, Advanced Heaps & Complexity Classes',
          hours: 12,
          topics: [
            'Hash functions, collision resolution: Separate chaining, Linear probing, Quadratic probing, Double hashing, Cuckoo hashing',
            'Binomial Heaps, Fibonacci Heaps, Disjoint Set Union operations',
            'Tractable vs Intractable problems: P, NP, NP-Complete, and NP-Hard problems with representative examples (SAT, TSP, Vertex Cover)'
          ]
        }
      ],
      textbooks: [
        { title: 'Introduction to Algorithms (CLRS)', author: 'Cormen, Leiserson, Rivest, Stein', edition: '4th Edition', publisher: 'MIT Press', year: '2022', isbn: '978-0262046305' },
        { title: 'Data Structures and Algorithm Analysis in C++', author: 'Mark Allen Weiss', edition: '4th Edition', publisher: 'Pearson', year: '2014', isbn: '978-0132847377' }
      ],
      referenceBooks: [
        { title: 'Algorithm Design', author: 'Jon Kleinberg, Éva Tardos', edition: '1st Edition', publisher: 'Pearson', year: '2013' },
        { title: 'The Art of Computer Programming, Vol 1 & 3', author: 'Donald E. Knuth', edition: '3rd Edition', publisher: 'Addison-Wesley', year: '2011' }
      ],
      referenceGuides: [
        { title: 'MIT OpenCourseWare 6.006: Introduction to Algorithms', type: 'Video Lectures', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/', note: 'Comprehensive recorded lecture series with problem sets.' },
        { title: 'VisuAlgo: Visualizing Data Structures and Algorithms', type: 'Interactive Tool', url: 'https://visualgo.net/', note: 'Live interactive animations for AVL rotations, Dijkstra, and B-Trees.' },
        { title: 'LeetCode & HackerRank DSA Practice Blueprint', type: 'Practice Guide', url: '#', note: 'Categorized curation of 150 essential algorithmic interview challenges.' }
      ]
    },
    {
      id: 'sub-cse-302P',
      code: 'CS302P',
      name: 'Data Structures & Algorithms Laboratory',
      semester: 3,
      type: 'PRACTICAL',
      credits: 2,
      ltp: '0-0-4',
      contactHours: 60,
      faculty: 'Dr. Sarah Connor',
      facultyDesignation: 'Associate Professor',
      internalMarks: 60,
      externalMarks: 40,
      objectives: [
        'Implement robust linear and non-linear data structures in C++ and Python.',
        'Empirically measure and visualize time complexity across increasing input sizes.',
        'Build real-world applications using graph traversals and optimal pathfinding algorithms.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Implement linked lists, stacks, and circular queues with dynamic memory management.', level: 'Apply (K3)' },
        { code: 'CO2', text: 'Construct and balance binary search trees and heap structures.', level: 'Analyze (K4)' },
        { code: 'CO3', text: 'Execute shortest-path and spanning-tree algorithms on weighted networks.', level: 'Create (K6)' }
      ],
      labExperiments: [
        { expNo: 1, title: 'Array List & Singly Linked List Operations with Dynamic Memory Management', software: 'GCC / GDB / Clang' },
        { expNo: 2, title: 'Stack Application: Infix to Postfix Conversion & Arithmetic Expression Evaluation', software: 'C++17' },
        { expNo: 3, title: 'Circular Queue and Double-Ended Queue (Deque) Implementation', software: 'C++17' },
        { expNo: 4, title: 'Binary Search Tree (BST) Insertion, Deletion, and In-order/Pre-order Traversal', software: 'C++ / Python' },
        { expNo: 5, title: 'Self-Balancing AVL Tree Rotations (LL, RR, LR, RL) with Height Verification', software: 'C++17' },
        { expNo: 6, title: 'Min-Heap and Max-Heap Implementation for Priority Queue Task Schedulers', software: 'C++17' },
        { expNo: 7, title: 'Graph Traversal: Breadth First Search (BFS) and Depth First Search (DFS)', software: 'C++ / Python' },
        { expNo: 8, title: 'Dijkstra Single Source Shortest Path on Directed Weighted Graph', software: 'C++17' },
        { expNo: 9, title: 'Minimum Spanning Tree using Kruskal Algorithm with Disjoint Set Union (DSU)', software: 'C++17' },
        { expNo: 10, title: 'Dynamic Programming: 0/1 Knapsack and Longest Common Subsequence (LCS)', software: 'C++ / Python' },
        { expNo: 11, title: 'Hash Table with Quadratic Probing and Separate Chaining Collision Resolution', software: 'C++17' },
        { expNo: 12, title: 'Empirical Benchmark of Merge Sort vs Quick Sort vs Heap Sort with Matplotlib', software: 'Python Matplotlib' }
      ],
      textbooks: [
        { title: 'Data Structures and Algorithm Analysis in C++', author: 'Mark Allen Weiss', edition: '4th Edition', publisher: 'Pearson', year: '2014' }
      ],
      referenceBooks: [
        { title: 'The Algorithm Design Manual', author: 'Steven S. Skiena', edition: '3rd Edition', publisher: 'Springer', year: '2020' }
      ],
      referenceGuides: [
        { title: 'Institutional Lab Manual & Test Suite', type: 'Lab Manual', url: '#', note: 'Standard test inputs and unit testing framework.' }
      ]
    },
    {
      id: 'sub-cse-401',
      code: 'CS401',
      name: 'Database Management Systems & SQL Internals',
      semester: 4,
      type: 'THEORY',
      credits: 4,
      ltp: '3-0-2',
      contactHours: 60,
      faculty: 'Prof. James Gosling',
      facultyDesignation: 'Professor',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Understand relational data modeling, schema normalization, and relational algebra.',
        'Master complex SQL queries, triggers, stored procedures, and query optimization.',
        'Analyze transaction isolation levels, concurrency control, and WAL logging mechanisms.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Design normalized relational schemas up to BCNF and 4NF.', level: 'Create (K6)' },
        { code: 'CO2', text: 'Formulate high-performance SQL queries with multi-table joins and subqueries.', level: 'Apply (K3)' },
        { code: 'CO3', text: 'Analyze ACID transactions and resolve deadlock conditions using lock tables.', level: 'Analyze (K4)' },
        { code: 'CO4', text: 'Evaluate B-Tree vs LSM-Tree storage engine indexing efficiency.', level: 'Evaluate (K5)' }
      ],
      units: [
        {
          unitNumber: 1,
          title: 'Relational Model, Entity-Relationship & Relational Algebra',
          hours: 12,
          topics: [
            'Database system concepts and architecture, data models, schemas and instances',
            'Entity-Relationship (ER) model: entities, attributes, relationships, cardinality constraints, Enhanced ER (EER) modeling',
            'Relational model: domains, relations, keys (candidate, primary, foreign), integrity constraints',
            'Relational Algebra: Select, Project, Cartesian Product, Join (Theta, Equi, Natural, Outer), Union, Difference, Division'
          ]
        },
        {
          unitNumber: 2,
          title: 'SQL Dialect, Views, Triggers & Advanced Querying',
          hours: 12,
          topics: [
            'DDL, DML, DCL commands, table creation, alter constraints, composite keys',
            'Complex Queries: Nested subqueries, correlated queries, window functions (ROW_NUMBER, RANK, DENSE_RANK), CTEs',
            'Views: Updatable views, materialized views, security access controls',
            'Stored procedures, user-defined functions, triggers (BEFORE, AFTER, INSTEAD OF), cursor management'
          ]
        },
        {
          unitNumber: 3,
          title: 'Database Normalization & Functional Dependencies',
          hours: 12,
          topics: [
            'Pitfalls in relational design, informal design guidelines for relation schemas',
            'Functional Dependencies (FDs), Armstrong Axioms, closure of attribute sets, minimal cover',
            'Normal Forms: First Normal Form (1NF), Second Normal Form (2NF), Third Normal Form (3NF)',
            'Boyce-Codd Normal Form (BCNF), Multi-Valued Dependencies and Fourth Normal Form (4NF), Lossless-join decomposition, Dependency preservation'
          ]
        },
        {
          unitNumber: 4,
          title: 'Transaction Processing, Concurrency & Recovery',
          hours: 12,
          topics: [
            'Transaction concepts, ACID properties, transaction states, concurrent execution',
            'Schedules: Serializability, conflict serializability, precedence graphs, view serializability',
            'Concurrency Control: Lock-based protocols, Two-Phase Locking (2PL), Strict 2PL, Rigorous 2PL, Timestamp-based ordering, Validation protocols',
            'Deadlock prevention and detection, Wait-Die, Wound-Wait schemes',
            'Recovery: Log-based recovery, Write-Ahead Logging (WAL), Checkpointing, ARIES algorithm overview'
          ]
        },
        {
          unitNumber: 5,
          title: 'Storage Engines, Indexing & Query Optimization',
          hours: 12,
          topics: [
            'File organization: Heap files, sorted files, hash files; Buffer management strategies',
            'Indexing: Clustered vs non-clustered indexes, Dense vs Sparse indexes',
            'B-Tree and B+ Tree index structures, insertion, deletion, range query performance',
            'Query Processing: Parsing, translation, relational query optimization, Cost-based optimizer, Join algorithms (Nested-loop, Block-nested, Hash join)'
          ]
        }
      ],
      textbooks: [
        { title: 'Database System Concepts', author: 'Silberschatz, Korth, Sudarshan', edition: '7th Edition', publisher: 'McGraw-Hill', year: '2019', isbn: '978-0078022159' },
        { title: 'Fundamentals of Database Systems', author: 'Ramez Elmasri, Shamkant B. Navathe', edition: '7th Edition', publisher: 'Pearson', year: '2016' }
      ],
      referenceBooks: [
        { title: 'Database Management Systems', author: 'Raghu Ramakrishnan, Johannes Gehrke', edition: '3rd Edition', publisher: 'McGraw-Hill', year: '2014' },
        { title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', edition: '1st Edition', publisher: "O'Reilly Media", year: '2017' }
      ],
      referenceGuides: [
        { title: 'MySQL 8.4 Reference Manual & Query Optimization Guide', type: 'Official Docs', url: 'https://dev.mysql.com/doc/refman/8.4/en/', note: 'Official guide on InnoDB buffer pool, indexes, and execution plans.' },
        { title: 'CMU 15-445/645: Intro to Database Systems', type: 'Video Lectures', url: 'https://15445.courses.cs.cmu.edu/', note: 'Conducted by Prof. Andy Pavlo (Carnegie Mellon).' }
      ]
    },
    {
      id: 'sub-cse-501',
      code: 'CS501',
      name: 'Operating Systems & Concurrency Architecture',
      semester: 5,
      type: 'THEORY',
      credits: 3,
      ltp: '3-0-0',
      contactHours: 45,
      faculty: 'Dr. Arthur Pendelton',
      facultyDesignation: 'Professor',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Examine kernel structures, process lifecycle, multi-threading, and CPU scheduling.',
        'Address synchronization issues using mutexes, semaphores, and condition variables.',
        'Master virtual memory management, paging algorithms, and file system implementations.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Evaluate CPU scheduling algorithms using turnaround and waiting metrics.', level: 'Analyze (K4)' },
        { code: 'CO2', text: 'Resolve race conditions using semaphores and lock-free concurrency primitives.', level: 'Create (K6)' },
        { code: 'CO3', text: 'Design page replacement policies and analyze thrashing phenomena.', level: 'Evaluate (K5)' },
        { code: 'CO4', text: 'Understand Linux ext4 and VFS file system internals.', level: 'Understand (K2)' }
      ],
      units: [
        {
          unitNumber: 1,
          title: 'OS Architectures, Processes & Threads',
          hours: 9,
          topics: [
            'Operating system structure, dual-mode operation, system calls, OS services',
            'Process concept, PCB, process states, context switching, fork/exec system calls',
            'Threads: User threads, kernel threads, multithreading models, POSIX pthreads API'
          ]
        },
        {
          unitNumber: 2,
          title: 'CPU Scheduling & Synchronization',
          hours: 9,
          topics: [
            'Scheduling criteria, FCFS, SJF, Round Robin, Multilevel Feedback Queue scheduling',
            'Critical section problem, Peterson algorithm, hardware instructions (TAS, CAS)',
            'Semaphores, Mutexes, Monitors, Classical problems: Dining Philosophers, Producer-Consumer, Readers-Writers'
          ]
        },
        {
          unitNumber: 3,
          title: 'Deadlocks & Resource Allocation',
          hours: 9,
          topics: [
            'Deadlock characterization: 4 necessary conditions, Resource-Allocation Graphs',
            'Deadlock prevention, Deadlock avoidance: Banker algorithm, safety state analysis',
            'Deadlock detection and recovery strategies in modern server kernels'
          ]
        },
        {
          unitNumber: 4,
          title: 'Memory Management & Virtual Memory',
          hours: 9,
          topics: [
            'Contiguous allocation, paging, segmentation, TLB hardware and page table structures (multi-level, inverted)',
            'Virtual memory: Demand paging, page fault handling, page replacement (FIFO, LRU, Optimal, Clock algorithm)',
            'Allocation of frames, Thrashing, Working-set model, copy-on-write memory'
          ]
        },
        {
          unitNumber: 5,
          title: 'Storage, File Systems & Linux Kernel Case Study',
          hours: 9,
          topics: [
            'File concept, access methods, directory structures, disk scheduling (SSTF, SCAN, C-SCAN)',
            'File system implementation: Allocation methods (contiguous, linked, indexed), free space management',
            'Virtual File System (VFS), Linux ext4 inode layout, journal architectures'
          ]
        }
      ],
      textbooks: [
        { title: 'Operating System Concepts', author: 'Silberschatz, Galvin, Gagne', edition: '10th Edition', publisher: 'Wiley', year: '2018', isbn: '978-1119456339' },
        { title: 'Modern Operating Systems', author: 'Andrew S. Tanenbaum, Herbert Bos', edition: '4th Edition', publisher: 'Pearson', year: '2015' }
      ],
      referenceBooks: [
        { title: 'Operating Systems: Three Easy Pieces (OSTEP)', author: 'Remzi H. Arpaci-Dusseau, Andrea C. Arpaci-Dusseau', edition: '1.0 Edition', publisher: 'Arpaci-Dusseau Books', year: '2018' }
      ],
      referenceGuides: [
        { title: 'OSTEP Online Free Textbook & Projects', type: 'Open Textbook', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/', note: 'Renowned resource with conceptual virtualization and concurrency code.' }
      ]
    },
    {
      id: 'sub-cse-601',
      code: 'CS601',
      name: 'Advanced Distributed Systems & Cloud Infrastructure',
      semester: 6,
      type: 'THEORY',
      credits: 4,
      ltp: '3-1-0',
      contactHours: 60,
      faculty: 'Dr. Alan Turing',
      facultyDesignation: 'Professor & HOD',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Understand consensus protocols (Raft, Paxos) and CAP theorem trade-offs.',
        'Implement resilient RPC services with gRPC, Protocol Buffers, and message queues.',
        'Architect scalable cloud infrastructure using microservices, containers, and Kubernetes.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Evaluate distributed consensus algorithms under network partitions.', level: 'Analyze (K4)' },
        { code: 'CO2', text: 'Construct low-latency RPC interfaces using Protocol Buffers and streaming.', level: 'Create (K6)' },
        { code: 'CO3', text: 'Design containerized microservice architectures with Kubernetes orchestrations.', level: 'Create (K6)' }
      ],
      units: [
        {
          unitNumber: 1,
          title: 'Distributed System Foundations & Models',
          hours: 12,
          topics: [
            'Characterization of distributed systems, design goals, challenges, architectural styles',
            'Synchronous vs Asynchronous networks, Clock synchronization: Lamport logical clocks, Vector clocks, NTP',
            'State Machine Replication, Global state recording (Chandy-Lamport algorithm)'
          ]
        },
        {
          unitNumber: 2,
          title: 'Consensus Protocols & Fault Tolerance',
          hours: 12,
          topics: [
            'The Byzantine Generals Problem, FLP Impossibility result overview',
            'Paxos Consensus: Synod algorithm, Multi-Paxos leader election and log synchronization',
            'Raft Consensus: Leader election, log replication, safety guarantees, cluster membership changes',
            'CAP Theorem: Consistency, Availability, Partition tolerance trade-offs, PACELC theorem'
          ]
        },
        {
          unitNumber: 3,
          title: 'Interprocess Communication & Modern RPC',
          hours: 12,
          topics: [
            'Message passing paradigms, socket programming, Remote Procedure Call (RPC) lifecycle',
            'Protocol Buffers IDL, gRPC unary, client-streaming, server-streaming, and bidirectional RPCs',
            'Message-Oriented Middleware: Publish-Subscribe models, Apache Kafka stream architecture, RabbitMQ AMQP'
          ]
        },
        {
          unitNumber: 4,
          title: 'Distributed Storage & Consistency Models',
          hours: 12,
          topics: [
            'Strong consistency, Sequential consistency, Causal consistency, Eventual consistency',
            'Distributed Hash Tables (DHT): Chord protocol, consistent hashing with virtual nodes',
            'Distributed Key-Value Stores: Amazon Dynamo architecture, Google Spanner TrueTime API and distributed transactions'
          ]
        },
        {
          unitNumber: 5,
          title: 'Cloud Infrastructure, Containers & Kubernetes',
          hours: 12,
          topics: [
            'Virtualization vs OS-level containerization, Docker image layers and container runtimes (containerd, OCI)',
            'Kubernetes Architecture: Control Plane (etcd, kube-apiserver, scheduler), Worker nodes (kubelet, kube-proxy)',
            'K8s Resources: Pods, Deployments, Services (ClusterIP, NodePort, LoadBalancer), Ingress, ConfigMaps, Secrets',
            'Cloud Native Observability: Prometheus metrics collection, Grafana dashboards, Jaeger distributed tracing'
          ]
        }
      ],
      textbooks: [
        { title: 'Distributed Systems: Concepts and Design', author: 'Coulouris, Dollimore, Kindberg, Blair', edition: '5th Edition', publisher: 'Pearson', year: '2012', isbn: '978-0132143011' },
        { title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', edition: '1st Edition', publisher: "O'Reilly Media", year: '2017', isbn: '978-1449373320' }
      ],
      referenceBooks: [
        { title: 'Kubernetes in Action', author: 'Marko Luksa', edition: '2nd Edition', publisher: 'Manning', year: '2022' }
      ],
      referenceGuides: [
        { title: 'The Raft Consensus Algorithm Interactive Visualization', type: 'Interactive Guide', url: 'https://raft.github.io/', note: 'Visual step-through of leader heartbeats, voting, and network splits.' }
      ]
    },
    {
      id: 'sub-cse-701',
      code: 'CS701',
      name: 'Compiler Design & Intermediate Representation',
      semester: 7,
      type: 'ELECTIVE',
      credits: 3,
      ltp: '3-0-0',
      contactHours: 45,
      faculty: 'Prof. James Gosling',
      facultyDesignation: 'Professor',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Explore lexical analysis, syntax directed translation, and grammar parsing.',
        'Construct Abstract Syntax Trees (AST) and generate Three-Address Code (TAC).',
        'Apply data-flow analysis, SSA form, and register allocation optimizations.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Build Lex and Yacc specifications for programming language grammars.', level: 'Create (K6)' },
        { code: 'CO2', text: 'Eliminate left-recursion and construct LL(1) and LALR(1) parsing tables.', level: 'Apply (K3)' },
        { code: 'CO3', text: 'Optimize intermediate representations using loop-invariant code motion.', level: 'Evaluate (K5)' }
      ],
      units: [
        { unitNumber: 1, title: 'Lexical Analysis & Finite Automata', hours: 9, topics: ['Compiler structure, Lexical tokens, Regular expressions to DFA, Lex tool syntax'] },
        { unitNumber: 2, title: 'Syntax Analysis & Context-Free Grammars', hours: 9, topics: ['Top-down parsing, LL(1) grammars, Bottom-up parsing, Shift-reduce, LR(0), SLR(1), LALR(1)'] },
        { unitNumber: 3, title: 'Syntax-Directed Translation & AST Construction', hours: 9, topics: ['Syntax-Directed Definitions, S-attributed and L-attributed SDDs, Type systems and checking'] },
        { unitNumber: 4, title: 'Intermediate Code Generation & SSA Form', hours: 9, topics: ['Three-Address Code (TAC), Quadruples, Triples, Static Single Assignment (SSA) form'] },
        { unitNumber: 5, title: 'Code Optimization & Register Allocation', hours: 9, topics: ['Basic blocks, Control Flow Graphs, Common subexpression elimination, Graph-coloring register allocation'] }
      ],
      textbooks: [
        { title: 'Compilers: Principles, Techniques, and Tools (Dragon Book)', author: 'Aho, Lam, Sethi, Ullman', edition: '2nd Edition', publisher: 'Pearson', year: '2006' }
      ],
      referenceBooks: [
        { title: 'Engineering a Compiler', author: 'Keith D. Cooper, Linda Torczon', edition: '3rd Edition', publisher: 'Morgan Kaufmann', year: '2022' }
      ],
      referenceGuides: [
        { title: 'Stanford CS143: Compilers Course Notes', type: 'University Courseware', url: 'https://web.stanford.edu/class/cs143/', note: 'Includes lecture slides on cool-to-MIPS code generation.' }
      ]
    }
  ],

  AIDS: [
    {
      id: 'sub-aids-301',
      code: 'AI301',
      name: 'Mathematical Foundations for Machine Learning',
      semester: 3,
      type: 'THEORY',
      credits: 4,
      ltp: '3-1-0',
      contactHours: 60,
      faculty: 'Dr. John Backus',
      facultyDesignation: 'Professor',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Master linear algebra, eigenvalues, SVD decomposition, and vector spaces.',
        'Apply multivariate calculus, gradients, Hessians, and optimization algorithms.',
        'Understand probability distributions, Bayes rule, and information theory.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Perform Singular Value Decomposition (SVD) and Principal Component Analysis.', level: 'Analyze (K4)' },
        { code: 'CO2', text: 'Derive analytical gradients for neural network loss functions.', level: 'Evaluate (K5)' },
        { code: 'CO3', text: 'Apply probabilistic inference to maximum likelihood estimation problems.', level: 'Apply (K3)' }
      ],
      units: [
        { unitNumber: 1, title: 'Linear Algebra & Matrix Decompositions', hours: 12, topics: ['Vector spaces, Basis, Orthogonality, Gram-Schmidt process, Eigenvalues, SVD, Low-rank approximation'] },
        { unitNumber: 2, title: 'Vector Calculus & Gradient Optimization', hours: 12, topics: ['Jacobian, Hessian matrices, Taylor series approximations, Convex optimization, Gradient Descent, Momentum'] },
        { unitNumber: 3, title: 'Probability Theory & Random Variables', hours: 12, topics: ['Probability spaces, Conditional probability, Bayes theorem, Gaussian distributions, Covariance matrices'] },
        { unitNumber: 4, title: 'Statistical Estimation & Inference', hours: 12, topics: ['Maximum Likelihood Estimation (MLE), Maximum A Posteriori (MAP), Hypothesis testing, p-values'] },
        { unitNumber: 5, title: 'Information Theory & Divergence Metrics', hours: 12, topics: ['Entropy, Mutual Information, Kullback-Leibler (KL) Divergence, Cross-Entropy loss derivations'] }
      ],
      textbooks: [
        { title: 'Mathematics for Machine Learning', author: 'Deisenroth, Faisal, Ong', edition: '1st Edition', publisher: 'Cambridge University Press', year: '2020', isbn: '978-1108455145' }
      ],
      referenceBooks: [
        { title: 'Pattern Recognition and Machine Learning', author: 'Christopher M. Bishop', edition: '1st Edition', publisher: 'Springer', year: '2006' }
      ],
      referenceGuides: [
        { title: 'MIT 18.065: Matrix Methods in Data Analysis, Signal Processing, and Machine Learning', type: 'Video Lectures', url: 'https://ocw.mit.edu/courses/18-065-matrix-methods-in-data-analysis-signal-processing-and-machine-learning-spring-2018/', note: 'Lectures by Prof. Gilbert Strang.' }
      ]
    },
    {
      id: 'sub-aids-401',
      code: 'AI401',
      name: 'Applied Machine Learning & Statistical Modeling',
      semester: 4,
      type: 'THEORY',
      credits: 4,
      ltp: '3-0-2',
      contactHours: 60,
      faculty: 'Dr. Geoffrey Hinton',
      facultyDesignation: 'Professor',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Implement supervised and unsupervised machine learning models using Scikit-Learn.',
        'Address overfitting via regularization (L1, L2, ElasticNet) and cross-validation.',
        'Build ensemble models: Random Forests, AdaBoost, Gradient Boosting, XGBoost.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Build regression and classification pipelines with hyperparameter tuning.', level: 'Create (K6)' },
        { code: 'CO2', text: 'Construct gradient boosted trees achieving high ROC-AUC and F1 scores.', level: 'Apply (K3)' },
        { code: 'CO3', text: 'Deploy unsupervised clustering (K-Means, DBSCAN) and dimensionality reduction.', level: 'Analyze (K4)' }
      ],
      units: [
        { unitNumber: 1, title: 'Supervised Learning: Regression & Regularization', hours: 12, topics: ['Linear regression, Cost functions, Ridge, Lasso, ElasticNet, Logistic regression, Odds ratio'] },
        { unitNumber: 2, title: 'Classification Models & Support Vector Machines', hours: 12, topics: ['Decision Trees, Gini impurity, Information Gain, Support Vector Machines, Kernel trick (RBF, Polynomial)'] },
        { unitNumber: 3, title: 'Ensemble Learning: Bagging, Boosting & Stacking', hours: 12, topics: ['Random Forests, Extra Trees, AdaBoost, Gradient Boosting Machines (GBM), XGBoost, LightGBM'] },
        { unitNumber: 4, title: 'Unsupervised Learning: Clustering & Dimensionality Reduction', hours: 12, topics: ['K-Means, K-Medoids, Hierarchical clustering, DBSCAN, PCA, t-SNE, UMAP embedding'] },
        { unitNumber: 5, title: 'Model Evaluation, Feature Engineering & MLOps Pipeline', hours: 12, topics: ['Cross-validation schemes, Precision, Recall, ROC-AUC, PR curves, Data pipelines, Model serialization'] }
      ],
      textbooks: [
        { title: 'Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow', author: 'Aurélien Géron', edition: '3rd Edition', publisher: "O'Reilly Media", year: '2022' }
      ],
      referenceBooks: [
        { title: 'The Elements of Statistical Learning', author: 'Hastie, Tibshirani, Friedman', edition: '2nd Edition', publisher: 'Springer', year: '2009' }
      ],
      referenceGuides: [
        { title: 'Scikit-Learn Official User Guide & API Reference', type: 'Official Docs', url: 'https://scikit-learn.org/stable/user_guide.html', note: 'Comprehensive guide to algorithms and tuning.' }
      ]
    },
    {
      id: 'sub-aids-501',
      code: 'AI501',
      name: 'Deep Learning & Neural Network Architectures',
      semester: 5,
      type: 'THEORY',
      credits: 4,
      ltp: '3-0-2',
      contactHours: 60,
      faculty: 'Dr. Yann LeCun',
      facultyDesignation: 'Professor',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Formulate backpropagation algorithms and loss landscapes in multi-layer perceptrons.',
        'Construct Convolutional Neural Networks (CNNs) for computer vision tasks.',
        'Implement Transformer architectures with self-attention for natural language understanding.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Train deep convolutional networks with batch normalization and residual links.', level: 'Create (K6)' },
        { code: 'CO2', text: 'Implement multi-head self-attention mechanisms in PyTorch.', level: 'Create (K6)' },
        { code: 'CO3', text: 'Optimize model weights using AdamW, cosine annealing, and mixed precision.', level: 'Evaluate (K5)' }
      ],
      units: [
        { unitNumber: 1, title: 'Neural Networks & Backpropagation Internals', hours: 12, topics: ['Perceptrons, Activation functions (ReLU, GELU, Swish), Backpropagation calculus, Computational graphs, PyTorch Autograd'] },
        { unitNumber: 2, title: 'Deep CNNs: ResNet, EfficientNet & Vision Transformers', hours: 12, topics: ['Convolution operations, Pooling, Receptive fields, ResNet skip connections, Inception modules, Vision Transformers (ViT)'] },
        { unitNumber: 3, title: 'Sequential Models & Recurrent Architectures', hours: 12, topics: ['RNNs, Vanishing gradients, LSTMs, GRUs, Bidirectional RNNs, Sequence-to-Sequence models with attention'] },
        { unitNumber: 4, title: 'Transformers & Large Language Models', hours: 12, topics: ['Scaled Dot-Product Attention, Multi-Head Attention, Positional Encodings, BERT, GPT decoder architectures, Tokenizers'] },
        { unitNumber: 5, title: 'Generative AI & Optimization Dynamics', hours: 12, topics: ['Autoencoders, VAEs, Diffusion models foundations, LoRA fine-tuning, Quantization (INT8, FP4), TensorRT inference'] }
      ],
      textbooks: [
        { title: 'Deep Learning', author: 'Ian Goodfellow, Yoshua Bengio, Aaron Courville', edition: '1st Edition', publisher: 'MIT Press', year: '2016' }
      ],
      referenceBooks: [
        { title: 'Dive into Deep Learning (d2l.ai)', author: 'Aston Zhang et al.', edition: 'Interactive Online', publisher: 'Cambridge University Press', year: '2023' }
      ],
      referenceGuides: [
        { title: 'PyTorch Deep Learning Tutorials & GitHub Recipes', type: 'Official Docs', url: 'https://pytorch.org/tutorials/', note: 'Practical models with PyTorch 2.x compile.' }
      ]
    }
  ],

  ECE: [
    {
      id: 'sub-ece-301',
      code: 'EC301',
      name: 'Signals & Systems Analysis',
      semester: 3,
      type: 'THEORY',
      credits: 4,
      ltp: '3-1-0',
      contactHours: 60,
      faculty: 'Dr. Claude Shannon',
      facultyDesignation: 'Professor',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Analyze continuous-time and discrete-time signals and Linear Time-Invariant (LTI) systems.',
        'Apply Fourier Series, Continuous-Time Fourier Transform (CTFT), and Laplace Transforms.',
        'Perform Z-Transform operations for discrete-time filter design.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Evaluate convolution integrals and sums for LTI systems.', level: 'Analyze (K4)' },
        { code: 'CO2', text: 'Synthesize frequency domain spectra using Fourier and Laplace methods.', level: 'Apply (K3)' },
        { code: 'CO3', text: 'Determine system stability using pole-zero plots in the Z-plane.', level: 'Evaluate (K5)' }
      ],
      units: [
        { unitNumber: 1, title: 'Classification of Signals & Systems', hours: 12, topics: ['Continuous vs discrete time, Periodic, Energy, Power signals, LTI systems, Impulse response, Convolution'] },
        { unitNumber: 2, title: 'Continuous-Time Fourier Series & Transform', hours: 12, topics: ['Fourier Series representation, Dirichlet conditions, CTFT properties, Frequency response, Bode plots'] },
        { unitNumber: 3, title: 'Laplace Transform & System Transfer Functions', hours: 12, topics: ['Region of Convergence (ROC), Laplace transform properties, Inverse Laplace, Transfer function poles and zeros'] },
        { unitNumber: 4, title: 'Discrete-Time Signals & Z-Transforms', hours: 12, topics: ['Sampling Theorem, Nyquist rate, Aliasing, Discrete-time convolution, Z-Transform, Inverse Z-Transform'] },
        { unitNumber: 5, title: 'Discrete Fourier Transform & FFT Algorithms', hours: 12, topics: ['DTFT, DFT properties, Radix-2 Decimation-in-Time (DIT) and Decimation-in-Frequency (DIF) FFT algorithms'] }
      ],
      textbooks: [
        { title: 'Signals and Systems', author: 'Alan V. Oppenheim, Alan S. Willsky', edition: '2nd Edition', publisher: 'Prentice Hall', year: '1996' }
      ],
      referenceBooks: [
        { title: 'Linear Systems and Signals', author: 'B.P. Lathi', edition: '3rd Edition', publisher: 'Oxford University Press', year: '2017' }
      ],
      referenceGuides: [
        { title: 'MIT OpenCourseWare 6.007: Signals and Systems', type: 'Video Lectures', url: 'https://ocw.mit.edu/courses/6-007-signals-and-systems-spring-2011/', note: 'Full video lectures by Prof. Dennis Freeman.' }
      ]
    },
    {
      id: 'sub-ece-401',
      code: 'EC401',
      name: 'Digital VLSI Circuit Design',
      semester: 4,
      type: 'THEORY',
      credits: 4,
      ltp: '3-0-2',
      contactHours: 60,
      faculty: 'Dr. Carver Mead',
      facultyDesignation: 'Professor',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Understand MOSFET operation, inverter characteristics, dynamic power dissipation.',
        'Design combinational and sequential CMOS circuits using stick diagrams and layouts.',
        'Implement Verilog HDL modules and synthesize logic on FPGA platforms.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Analyze CMOS inverter noise margins and propagation delays.', level: 'Analyze (K4)' },
        { code: 'CO2', text: 'Design static and dynamic CMOS logic gates with minimal layout area.', level: 'Create (K6)' },
        { code: 'CO3', text: 'Synthesize Verilog RTL models on Xilinx Artix-7 FPGAs.', level: 'Apply (K3)' }
      ],
      units: [
        { unitNumber: 1, title: 'MOS Transistor Theory & CMOS Inverters', hours: 12, topics: ['MOSFET I-V equations, Threshold voltage, Body effect, Static and dynamic characteristics of CMOS inverter, Delay estimation'] },
        { unitNumber: 2, title: 'CMOS Combinational Logic Design', hours: 12, topics: ['Static CMOS logic, Ratioed logic, Pass-Transistor Logic, Transmission gates, Dynamic logic, Domino logic'] },
        { unitNumber: 3, title: 'Sequential Circuit Design & Clocking', hours: 12, topics: ['Static latches and flip-flops, Dynamic registers, Clock skew, Setup time, Hold time, Timing analysis'] },
        { unitNumber: 4, title: 'Verilog HDL & RTL Synthesis', hours: 12, topics: ['Behavioral, Dataflow, Structural modeling in Verilog, Testbenches, FSM design, Logic synthesis'] },
        { unitNumber: 5, title: 'FPGA Architecture & Physical Design Flow', hours: 12, topics: ['FPGA Configurable Logic Blocks (CLBs), LUTs, Floorplanning, Placement, Routing, Design for Testability (DFT)'] }
      ],
      textbooks: [
        { title: 'CMOS VLSI Design: A Circuits and Systems Perspective', author: 'Neil H.E. Weste, David Money Harris', edition: '4th Edition', publisher: 'Addison-Wesley', year: '2010' }
      ],
      referenceBooks: [
        { title: 'Digital Integrated Circuits: A Design Perspective', author: 'Jan M. Rabaey, Anantha Chandrakasan', edition: '2nd Edition', publisher: 'Pearson', year: '2003' }
      ],
      referenceGuides: [
        { title: 'Cadence & Synopsys VLSI Design Reference Suite', type: 'Lab Manual', url: '#', note: 'Standard cell libraries and DRC/LVS rule decks.' }
      ]
    }
  ],

  EEE: [
    {
      id: 'sub-eee-301',
      code: 'EE301',
      name: 'Electrical Circuit Analysis & Network Synthesis',
      semester: 3,
      type: 'THEORY',
      credits: 4,
      ltp: '3-1-0',
      contactHours: 60,
      faculty: 'Dr. Nikola Tesla',
      facultyDesignation: 'Professor',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Apply mesh, nodal, Thevenin, and Norton analysis on AC and DC networks.',
        'Analyze three-phase balanced and unbalanced circuits.',
        'Synthesize two-port networks and active RC filters.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Solve transient and steady-state responses of RLC circuits.', level: 'Analyze (K4)' },
        { code: 'CO2', text: 'Calculate active, reactive, and apparent power in three-phase systems.', level: 'Apply (K3)' }
      ],
      units: [
        { unitNumber: 1, title: 'Basic Circuit Laws & Network Theorems', hours: 12, topics: ['KCL, KVL, Nodal and Mesh analysis, Thevenin, Norton, Superposition, Maximum Power Transfer theorems'] },
        { unitNumber: 2, title: 'Transient Response of RLC Circuits', hours: 12, topics: ['First-order RL and RC circuits, Second-order RLC circuits, Damping factor, Natural frequency, State variable analysis'] },
        { unitNumber: 3, title: 'Sinusoidal Steady-State & Three-Phase Circuits', hours: 12, topics: ['Phasors, Impedance, Admittance, AC power, Power factor correction, Star and Delta connections'] },
        { unitNumber: 4, title: 'Two-Port Network Parameters', hours: 12, topics: ['Z-parameters, Y-parameters, ABCD transmission parameters, H-hybrid parameters, Interconnection of two-port networks'] },
        { unitNumber: 5, title: 'Resonance & Network Synthesis', hours: 12, topics: ['Series and Parallel resonance, Quality factor, Bandwidth, Foster and Cauer network synthesis forms'] }
      ],
      textbooks: [
        { title: 'Engineering Circuit Analysis', author: 'William H. Hayt, Jack Kemmerly', edition: '9th Edition', publisher: 'McGraw-Hill', year: '2018' }
      ],
      referenceBooks: [
        { title: 'Network Analysis', author: 'M.E. Van Valkenburg', edition: '3rd Edition', publisher: 'Pearson', year: '2019' }
      ],
      referenceGuides: [
        { title: 'NPTEL: Basic Electrical Circuits', type: 'Video Lectures', url: 'https://nptel.ac.in/courses/108101091', note: 'Conducted by IIT Madras.' }
      ]
    }
  ],

  IT: [
    {
      id: 'sub-it-401',
      code: 'IT401',
      name: 'Full-Stack Web Architectures & Micro-Frontends',
      semester: 4,
      type: 'THEORY',
      credits: 4,
      ltp: '3-0-2',
      contactHours: 60,
      faculty: 'Prof. Tim Berners-Lee',
      facultyDesignation: 'Professor',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Architect responsive React/Next.js client applications with state management.',
        'Design secure REST and GraphQL APIs with Node.js, Express, and JWT authentication.',
        'Implement micro-frontends with Module Federation and CDN edge caching.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Build modular React applications with hooks, context, and Tailwind CSS.', level: 'Create (K6)' },
        { code: 'CO2', text: 'Implement authentication, RBAC, and rate-limiting middleware in Express.', level: 'Apply (K3)' },
        { code: 'CO3', text: 'Deploy full-stack applications with Docker and CI/CD pipelines.', level: 'Create (K6)' }
      ],
      units: [
        { unitNumber: 1, title: 'Modern JavaScript, TypeScript & DOM Internals', hours: 12, topics: ['ES6+ features, Async/Await, Promises, Event Loop, TypeScript interfaces, Generics, Webpack/Vite bundlers'] },
        { unitNumber: 2, title: 'React Core, Hooks & Component Architecture', hours: 12, topics: ['Virtual DOM, JSX, Hooks (useState, useEffect, useMemo, useCallback), Custom hooks, Context API, Tailwind CSS'] },
        { unitNumber: 3, title: 'Server-Side Engineering with Node.js & Express', hours: 12, topics: ['Node.js runtime, Event emitter, Streams, Express middleware, RESTful API design, JWT authentication, Zod validation'] },
        { unitNumber: 4, title: 'Data Persistence, ORMs & Caching', hours: 12, topics: ['Relational persistence with Prisma/Sequelize, Redis caching, Session management, Database migrations'] },
        { unitNumber: 5, title: 'Micro-Frontends & Cloud Deployment', hours: 12, topics: ['Webpack Module Federation, Micro-frontends routing, Docker containerization, Nginx reverse proxy, CI/CD with GitHub Actions'] }
      ],
      textbooks: [
        { title: 'Full Stack Development with React & Node', author: 'Robin Wieruch', edition: '2nd Edition', publisher: 'Self-published', year: '2023' }
      ],
      referenceBooks: [
        { title: 'You Don’t Know JS Yet', author: 'Kyle Simpson', edition: '2nd Edition', publisher: 'Independently Published', year: '2020' }
      ],
      referenceGuides: [
        { title: 'Official React Documentation & Patterns', type: 'Official Docs', url: 'https://react.dev/', note: 'Latest React 19 documentation and patterns.' }
      ]
    }
  ],

  MECH: [
    {
      id: 'sub-mech-301',
      code: 'ME301',
      name: 'Thermodynamics & Thermal Power Engineering',
      semester: 3,
      type: 'THEORY',
      credits: 4,
      ltp: '3-1-0',
      contactHours: 60,
      faculty: 'Dr. Rudolf Diesel',
      facultyDesignation: 'Professor & HOD',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Apply the First and Second Laws of Thermodynamics to closed and open systems.',
        'Analyze Rankine, Brayton, Otto, and Diesel thermodynamic cycles.',
        'Evaluate thermal efficiency, entropy generation, and exergy destruction.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Evaluate energy balances across turbines, compressors, and nozzles.', level: 'Analyze (K4)' },
        { code: 'CO2', text: 'Determine cycle efficiency and power output for steam and gas turbines.', level: 'Apply (K3)' }
      ],
      units: [
        { unitNumber: 1, title: 'Basic Concepts & First Law of Thermodynamics', hours: 12, topics: ['Thermodynamic systems, States, Processes, First law for closed systems, Steady-flow energy equation (SFEE)'] },
        { unitNumber: 2, title: 'Second Law of Thermodynamics & Entropy', hours: 12, topics: ['Heat engines, Refrigerators, Kelvin-Planck and Clausius statements, Carnot cycle, Entropy principle, Exergy'] },
        { unitNumber: 3, title: 'Properties of Pure Substances & Steam Power Cycles', hours: 12, topics: ['P-v-T surfaces, Steam tables, Mollier chart, Rankine cycle with reheat and regeneration'] },
        { unitNumber: 4, title: 'Gas Power Cycles', hours: 12, topics: ['Air standard assumptions, Otto cycle, Diesel cycle, Dual cycle, Brayton cycle for gas turbines'] },
        { unitNumber: 5, title: 'Refrigeration & Psychrometrics', hours: 12, topics: ['Vapor compression refrigeration cycle (VCRS), Refrigerants, Psychrometric chart, Air conditioning processes'] }
      ],
      textbooks: [
        { title: 'Thermodynamics: An Engineering Approach', author: 'Yunus A. Çengel, Michael A. Boles', edition: '9th Edition', publisher: 'McGraw-Hill', year: '2019' }
      ],
      referenceBooks: [
        { title: 'Engineering Thermodynamics', author: 'P.K. Nag', edition: '6th Edition', publisher: 'McGraw-Hill', year: '2018' }
      ],
      referenceGuides: [
        { title: 'NPTEL: Basic Thermodynamics', type: 'Video Lectures', url: 'https://nptel.ac.in/courses/112105123', note: 'Conducted by IIT Kharagpur.' }
      ]
    }
  ],

  CIVIL: [
    {
      id: 'sub-civil-301',
      code: 'CE301',
      name: 'Structural Analysis & Mechanics of Materials',
      semester: 3,
      type: 'THEORY',
      credits: 4,
      ltp: '3-1-0',
      contactHours: 60,
      faculty: 'Dr. Arthur Casagrande',
      facultyDesignation: 'Professor',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Analyze determinate and indeterminate beams, trusses, and frames.',
        'Construct Shear Force Diagrams (SFD) and Bending Moment Diagrams (BMD).',
        'Apply slope-deflection and moment distribution methods for structural design.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Plot accurate SFD and BMD for distributed and point loads.', level: 'Apply (K3)' },
        { code: 'CO2', text: 'Determine deflection of beams using Castigliano theorem and unit load method.', level: 'Analyze (K4)' }
      ],
      units: [
        { unitNumber: 1, title: 'Stresses, Strains & Principal Planes', hours: 12, topics: ['Stress-strain relationship, Hooke law, Mohr circle of stress, Principal stresses and strains'] },
        { unitNumber: 2, title: 'Bending & Shear in Beams', hours: 12, topics: ['Pure bending theory, Flexure formula, Shear stresses in rectangular, I-beams, Shear center'] },
        { unitNumber: 3, title: 'Deflection of Determinate Beams', hours: 12, topics: ['Double integration method, Macaulay method, Moment-Area theorems, Conjugate beam method'] },
        { unitNumber: 4, title: 'Energy Methods & Indeterminate Trusses', hours: 12, topics: ['Strain energy, Castigliano first and second theorems, Unit load method, Indeterminate trusses'] },
        { unitNumber: 5, title: 'Slope-Deflection & Moment Distribution Methods', hours: 12, topics: ['Slope-deflection equations for continuous beams, Hardy Cross moment distribution method'] }
      ],
      textbooks: [
        { title: 'Structural Analysis', author: 'R.C. Hibbeler', edition: '10th Edition', publisher: 'Pearson', year: '2017' }
      ],
      referenceBooks: [
        { title: 'Mechanics of Materials', author: 'Ferdinand P. Beer, E. Russell Johnston', edition: '8th Edition', publisher: 'McGraw-Hill', year: '2019' }
      ],
      referenceGuides: [
        { title: 'NPTEL: Structural Analysis I', type: 'Video Lectures', url: 'https://nptel.ac.in/courses/105105166', note: 'Conducted by IIT Kharagpur.' }
      ]
    }
  ],

  CN: [
    {
      id: 'sub-cn-401',
      code: 'CN401',
      name: 'Computer Networks & TCP/IP Protocol Suite',
      semester: 4,
      type: 'THEORY',
      credits: 4,
      ltp: '3-0-2',
      contactHours: 60,
      faculty: 'Prof. Vint Cerf',
      facultyDesignation: 'Professor',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Analyze OSI and TCP/IP protocol stacks, packet flow, and socket programming.',
        'Understand routing algorithms (OSPF, BGP, RIP) and IPv4/IPv6 subnetting.',
        'Implement network packet capture, firewall rules, and Wireshark inspection.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Configure VLSM subnet masks and routing tables.', level: 'Apply (K3)' },
        { code: 'CO2', text: 'Analyze TCP congestion control (Tahoe, Reno, BBR) dynamics.', level: 'Analyze (K4)' },
        { code: 'CO3', text: 'Inspect and debug live network packets with Wireshark and tcpdump.', level: 'Apply (K3)' }
      ],
      units: [
        { unitNumber: 1, title: 'Physical & Data Link Layers', hours: 12, topics: ['Network topologies, Transmission media, Framing, Error detection (CRC), Flow control (Sliding Window), CSMA/CD, Ethernet'] },
        { unitNumber: 2, title: 'Network Layer & IP Addressing', hours: 12, topics: ['IPv4 addressing, Subnetting (CIDR, VLSM), IPv6 header, NAT, ARP, ICMP, DHCP'] },
        { unitNumber: 3, title: 'Routing Protocols & Algorithms', hours: 12, topics: ['Distance Vector routing, Link State routing, OSPF, BGP inter-domain routing, Software-Defined Networking (SDN) concepts'] },
        { unitNumber: 4, title: 'Transport Layer Protocols: TCP & UDP', hours: 12, topics: ['TCP 3-way handshake, Flow control, Congestion control algorithms, UDP lightweight transport, QUIC protocol'] },
        { unitNumber: 5, title: 'Application Layer Protocols & Network Security', hours: 12, topics: ['DNS, HTTP/1.1, HTTP/2, HTTP/3, TLS handshake, SSL certificates, Firewalls, Wireshark packet capture lab'] }
      ],
      textbooks: [
        { title: 'Computer Networking: A Top-Down Approach', author: 'James F. Kurose, Keith W. Ross', edition: '8th Edition', publisher: 'Pearson', year: '2021' }
      ],
      referenceBooks: [
        { title: 'TCP/IP Illustrated, Volume 1', author: 'W. Richard Stevens, Kevin R. Fall', edition: '2nd Edition', publisher: 'Addison-Wesley', year: '2011' }
      ],
      referenceGuides: [
        { title: 'Wireshark Official User Guide & Sample Captures', type: 'Interactive Guide', url: 'https://www.wireshark.org/docs/', note: 'Comprehensive guide to packet filtering and analysis.' }
      ]
    }
  ],

  CC: [
    {
      id: 'sub-cc-501',
      code: 'CC501',
      name: 'Cloud Computing, Virtualization & Serverless',
      semester: 5,
      type: 'THEORY',
      credits: 4,
      ltp: '3-0-2',
      contactHours: 60,
      faculty: 'Dr. Werner Vogels',
      facultyDesignation: 'Professor',
      internalMarks: 40,
      externalMarks: 60,
      objectives: [
        'Explore cloud service models (IaaS, PaaS, SaaS) and virtualization hypervisors (KVM, ESXi).',
        'Architect scalable systems using AWS/GCP services (EC2, S3, RDS, Lambda).',
        'Implement Infrastructure as Code (IaC) with Terraform and Ansible.'
      ],
      outcomes: [
        { code: 'CO1', text: 'Design highly available cloud VPC architectures with multi-AZ redundancy.', level: 'Create (K6)' },
        { code: 'CO2', text: 'Automate infrastructure provisioning using declarative Terraform scripts.', level: 'Apply (K3)' },
        { code: 'CO3', text: 'Deploy event-driven serverless architectures with AWS Lambda and DynamoDB.', level: 'Create (K6)' }
      ],
      units: [
        { unitNumber: 1, title: 'Cloud Computing Paradigms & Hypervisor Architectures', hours: 12, topics: ['Cloud characteristics (NIST), IaaS, PaaS, SaaS, Bare-metal vs Type-1 and Type-2 Hypervisors, KVM, QEMU, SR-IOV'] },
        { unitNumber: 2, title: 'Cloud Networking & Virtual Private Clouds (VPC)', hours: 12, topics: ['VPC architecture, Public and Private subnets, Route tables, Internet Gateways, NAT Gateways, Security Groups, NACLs'] },
        { unitNumber: 3, title: 'Cloud Storage & Managed Databases', hours: 12, topics: ['Block storage (EBS), Object storage (S3 bucket policies, lifecycle rules), Managed relational databases (RDS, Aurora), DynamoDB NoSQL'] },
        { unitNumber: 4, title: 'Serverless Computing & Microservices', hours: 12, topics: ['Serverless paradigm, Function-as-a-Service (FaaS), AWS Lambda, API Gateway, EventBridge, CloudWatch logging'] },
        { unitNumber: 5, title: 'Infrastructure as Code (IaC) & Cloud Security', hours: 12, topics: ['Terraform HCL syntax, State files, Modules, AWS IAM least privilege, CloudTrail audit logs, Cost optimization'] }
      ],
      textbooks: [
        { title: 'Cloud Computing: Concepts, Technology & Architecture', author: 'Thomas Erl, Ricardo Puttini, Zaigham Mahmood', edition: '1st Edition', publisher: 'Prentice Hall', year: '2013' }
      ],
      referenceBooks: [
        { title: 'Terraform: Up & Running', author: 'Yevgeniy Brikman', edition: '3rd Edition', publisher: "O'Reilly Media", year: '2022' }
      ],
      referenceGuides: [
        { title: 'AWS Well-Architected Framework Documentation', type: 'Official Docs', url: 'https://aws.amazon.com/architecture/well-architected/', note: 'Official pillar guidelines on reliability, security, and performance.' }
      ]
    }
  ]
};
