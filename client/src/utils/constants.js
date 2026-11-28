export const SUBJECTS = [
  { id: "Operating Systems", name: "Operating Systems", color: "from-blue-600 to-indigo-700", icon: "Cpu" },
  { id: "DBMS", name: "DBMS", color: "from-emerald-600 to-teal-700", icon: "Database" },
  { id: "Computer Networks", name: "Computer Networks", color: "from-cyan-600 to-blue-700", icon: "Network" },
  { id: "Algorithms", name: "Algorithms", color: "from-violet-600 to-purple-800", icon: "Binary" },
  { id: "Data Structures", name: "Data Structures", color: "from-amber-600 to-orange-700", icon: "Layers" },
  { id: "Theory of Computation", name: "Theory of Computation", color: "from-rose-600 to-pink-700", icon: "Workflow" },
  { id: "Compiler Design", name: "Compiler Design", color: "from-fuchsia-600 to-purple-700", icon: "Code2" },
  { id: "Digital Logic & Computer Organization", name: "Digital Logic & COA", color: "from-slate-700 to-slate-900", icon: "CircuitBoard" },
  { id: "Engineering Mathematics", name: "Engineering Mathematics", color: "from-teal-600 to-emerald-800", icon: "Sigma" },
  { id: "General Aptitude", name: "General Aptitude", color: "from-indigo-600 to-blue-800", icon: "Brain" }
];

export const YEARS = Array.from({ length: 27 }, (_, i) => 2026 - i); // 2026 down to 2000

export const DIFFICULTY_PRESETS = [
  {
    level: "Hard",
    badge: "Expert Level",
    color: "text-rose-600 bg-rose-50 border-rose-200",
    description: "Contains tough, multi-concept questions (75% Hard, 25% Medium). Best for rank boosting.",
    hardPercent: 75,
    medPercent: 25,
    easyPercent: 0
  },
  {
    level: "Medium",
    badge: "Balanced Exam Standard",
    color: "text-amber-600 bg-amber-50 border-amber-200",
    description: "Balanced mix simulating actual GATE difficulty (40% Medium, 30% Hard, 30% Easy).",
    hardPercent: 30,
    medPercent: 40,
    easyPercent: 30
  },
  {
    level: "Easy",
    badge: "Foundational",
    color: "text-emerald-600 bg-emerald-50 border-emerald-200",
    description: "Foundational and formula-based questions (75% Easy, 20% Medium, 5% Hard). Good for warm-up.",
    hardPercent: 5,
    medPercent: 20,
    easyPercent: 75
  }
];

export const TEST_DURATION_PRESETS = [
  { label: "15 Mins", value: 15, questions: 10 },
  { label: "30 Mins", value: 30, questions: 15 },
  { label: "45 Mins", value: 45, questions: 25 },
  { label: "60 Mins", value: 60, questions: 30 },
  { label: "180 Mins (Full GATE Mock)", value: 180, questions: 65 }
];

export const EXAMS_CONFIG = {
  GATE: {
    id: "GATE",
    name: "GATE CS & IT",
    fullName: "Graduate Aptitude Test in Engineering (CS/IT)",
    tag: "2000–2026 Active",
    pyqCount: 540,
    accent: "sky",
    color: "from-sky-500 via-indigo-600 to-blue-600",
    trajectoryTitle: "Ascent Flight Trajectory to Top IITs",
    trajectorySubtitle: "Follow your flight corridor through 27 years of organizing IIT question archives",
    subjects: SUBJECTS,
    waypoints: [
      { year: 2000, milestone: 'IIT Kharagpur', altitude: '32 Marks (Foundations)', focus: 'Discrete Math & Logic', speed: 'Mach 1.2' },
      { year: 2005, milestone: 'IIT Bombay', altitude: '45 Marks (Core Climb)', focus: 'Data Structures & C', speed: 'Mach 1.8' },
      { year: 2010, milestone: 'IIT Guwahati', altitude: '58 Marks (Troposphere)', focus: 'Operating Systems & EMAT', speed: 'Mach 2.2' },
      { year: 2015, milestone: 'IIT Kanpur', altitude: '68 Marks (Stratosphere)', focus: 'Algorithms & Complexity', speed: 'Mach 2.8' },
      { year: 2020, milestone: 'IIT Delhi', altitude: '76 Marks (Cruising)', focus: 'Computer Networks & TCP', speed: 'Mach 3.2' },
      { year: 2024, milestone: 'IISc Bangalore', altitude: '88 Marks (AIR Top 50)', focus: 'Multi-Concept Traps', speed: 'Mach 4.0' },
      { year: 2025, milestone: 'IIT Roorkee', altitude: '92 Marks (AIR Top 10)', focus: 'Cache & Pipelining', speed: 'Mach 4.5' },
      { year: 2026, milestone: 'IIT Guwahati', altitude: '98 Marks (AIR 1 Orbit)', focus: 'Full Syllabus Matrix', speed: 'Orbital Speed' }
    ]
  },
  ISRO: {
    id: "ISRO",
    name: "ISRO Scientist / Engineer",
    fullName: "ISRO Centralised Recruitment Board (ICRB - Scientist SC)",
    tag: "Scientist-SC Bank",
    pyqCount: 380,
    accent: "amber",
    color: "from-amber-500 via-orange-600 to-red-600",
    trajectoryTitle: "Orbital Launch Trajectory to ISRO HQ",
    trajectorySubtitle: "Ascend through satellite systems, real-time telemetry, and advanced space computing",
    subjects: [
      { id: "Satellite Networks & Protocols", name: "Satellite Networks & Protocols", color: "from-amber-500 to-orange-600" },
      { id: "Real-Time OS & Embedded Systems", name: "Real-Time OS & Embedded Systems", color: "from-rose-500 to-red-600" },
      { id: "Computer Architecture & Space Avionics", name: "Computer Architecture & Avionics", color: "from-blue-600 to-indigo-700" },
      { id: "Advanced Algorithms & Optimization", name: "Algorithms & Optimization", color: "from-purple-600 to-indigo-700" },
      { id: "Data Structures & Graphs", name: "Data Structures & Graphs", color: "from-emerald-600 to-teal-700" },
      { id: "Fault-Tolerant Computing & Reliability", name: "Fault-Tolerant Computing", color: "from-cyan-600 to-blue-700" },
      { id: "Digital Logic & Microprocessors", name: "Digital Logic & Microprocessors", color: "from-slate-700 to-slate-900" },
      { id: "Applied Mathematics & Physics", name: "Applied Mathematics & Physics", color: "from-teal-600 to-emerald-800" }
    ],
    waypoints: [
      { year: 2017, milestone: 'VSSC Thiruvananthapuram', altitude: 'Foundational Propulsion', focus: 'Signals & Microprocessors', speed: 'Mach 2.0' },
      { year: 2019, milestone: 'URSC Bengaluru', altitude: 'Avionics Subsystems', focus: 'Real-Time Kernels & RTOS', speed: 'Mach 3.5' },
      { year: 2021, milestone: 'SAC Ahmedabad', altitude: 'Payload Computing', focus: 'Satellite Data Networks', speed: 'Mach 5.0' },
      { year: 2023, milestone: 'SDSC Sriharikota', altitude: 'Orbital Insertion', focus: 'Fault Tolerance & Reliability', speed: 'Sub-Orbital' },
      { year: 2025, milestone: 'ISTRAC Bengaluru', altitude: 'Deep Space Network', focus: 'Complex Distributed Systems', speed: 'Escape Velocity' },
      { year: 2026, milestone: 'ISRO Headquarters', altitude: 'AIR 1 Scientist-SC', focus: 'Complete ICRB Syllabus', speed: 'Orbital Speed' }
    ]
  },
  BARC: {
    id: "BARC",
    name: "BARC Scientific Officer",
    fullName: "Bhabha Atomic Research Centre (OCES / DGFS)",
    tag: "Scientific Officer",
    pyqCount: 320,
    accent: "emerald",
    color: "from-emerald-500 via-teal-600 to-cyan-700",
    trajectoryTitle: "Scientific Officer Reactor Milestone",
    trajectorySubtitle: "Master high-performance nuclear computing, cryptographic architectures, and core systems",
    subjects: [
      { id: "Nuclear Reactor Computing & Control", name: "Reactor Computing & Control", color: "from-emerald-600 to-teal-700" },
      { id: "High-Performance Computing & Parallel Systems", name: "High-Performance Computing", color: "from-cyan-600 to-blue-700" },
      { id: "Cryptography, Security & Algorithms", name: "Cryptography & Algorithms", color: "from-purple-600 to-indigo-700" },
      { id: "Operating Systems & Process Scheduling", name: "Operating Systems & Scheduling", color: "from-blue-600 to-indigo-700" },
      { id: "Large-Scale Distributed Databases", name: "Distributed Databases", color: "from-amber-600 to-orange-700" },
      { id: "Digital Electronics & Hardware Description", name: "Digital Electronics & HDL", color: "from-slate-700 to-slate-900" },
      { id: "Scientific Computing & Numerical Analysis", name: "Scientific Computing & Math", color: "from-teal-600 to-emerald-800" }
    ],
    waypoints: [
      { year: 2018, milestone: 'BARC Trombay', altitude: 'Stage 1 Physics & C', focus: 'Numerical Methods & C', speed: 'Mach 1.5' },
      { year: 2020, milestone: 'IGCAR Kalpakkam', altitude: 'Stage 2 Reactor Systems', focus: 'Real-Time Control Systems', speed: 'Mach 3.0' },
      { year: 2022, milestone: 'RRCAT Indore', altitude: 'Stage 3 Supercomputing', focus: 'Parallel MPI & GPU Computing', speed: 'Mach 4.5' },
      { year: 2024, milestone: 'VECC Kolkata', altitude: 'Stage 4 Cryptography', focus: 'Secure Hardware & Ciphers', speed: 'Mach 6.0' },
      { year: 2026, milestone: 'DAE / BARC HQ', altitude: 'AIR 1 Scientific Officer', focus: 'Full BARC Syllabus Matrix', speed: 'Orbital Speed' }
    ]
  },
  UGCNET: {
    id: "UGCNET",
    name: "UGC NET Computer Science",
    fullName: "National Eligibility Test (Assistant Professor & JRF Paper II)",
    tag: "JRF & Assistant Prof",
    pyqCount: 450,
    accent: "purple",
    color: "from-purple-500 via-indigo-600 to-pink-600",
    trajectoryTitle: "Junior Research Fellowship (JRF) Milestone",
    trajectorySubtitle: "Master Paper II Computer Science & Applications with verified proofs",
    subjects: [
      { id: "Discrete Structures & Optimization", name: "Discrete Structures & Optimization", color: "from-purple-600 to-indigo-700" },
      { id: "Computer System Architecture", name: "Computer System Architecture", color: "from-blue-600 to-indigo-700" },
      { id: "Programming & Software Engineering", name: "Programming & Software Eng", color: "from-rose-600 to-pink-700" },
      { id: "Database Management Systems", name: "Database Management Systems", color: "from-emerald-600 to-teal-700" },
      { id: "Operating Systems & Linux", name: "Operating Systems & Linux", color: "from-blue-600 to-indigo-700" },
      { id: "Data Communication & Computer Networks", name: "Data Communication & Networks", color: "from-cyan-600 to-blue-700" },
      { id: "Artificial Intelligence & Soft Computing", name: "Artificial Intelligence & ML", color: "from-amber-600 to-orange-700" },
      { id: "Theory of Computation & Compilers", name: "TOC & Compiler Design", color: "from-fuchsia-600 to-purple-700" },
      { id: "Web Technologies & Cloud Computing", name: "Web Tech & Cloud Computing", color: "from-teal-600 to-emerald-800" }
    ],
    waypoints: [
      { year: 2018, milestone: 'Cutoff Qualifier', altitude: '50% Aggregate Marks', focus: 'Discrete Math & Architecture', speed: 'Mach 1.2' },
      { year: 2020, milestone: 'Lectureship Merit', altitude: '60% Assistant Professor', focus: 'DBMS & Software Engineering', speed: 'Mach 2.4' },
      { year: 2022, milestone: 'National Top 5%', altitude: '68% Percentile Band', focus: 'AI & Theoretical Computer Science', speed: 'Mach 3.8' },
      { year: 2024, milestone: 'JRF Top 1%', altitude: '78% JRF Fellowship Award', focus: 'Full Paper II Comprehensive', speed: 'Mach 5.2' },
      { year: 2026, milestone: 'National 99.9%ile', altitude: 'AIR 1 JRF Matrix', focus: 'All 10 Core Units Mastered', speed: 'Orbital Speed' }
    ]
  },
  NIELIT: {
    id: "NIELIT",
    name: "NIELIT Technical Officer",
    fullName: "National Institute of Electronics & Information Technology (Scientist B)",
    tag: "Scientist-B / TA",
    pyqCount: 290,
    accent: "blue",
    color: "from-blue-600 via-cyan-600 to-indigo-700",
    trajectoryTitle: "Scientist-B Technical Merit Curve",
    trajectorySubtitle: "Master digital architecture, network defense, Linux systems, and algorithms",
    subjects: [
      { id: "Digital Logic & Microcontrollers", name: "Digital Logic & Microcontrollers", color: "from-slate-700 to-slate-900" },
      { id: "Computer Architecture & Organization", name: "Computer Architecture & COA", color: "from-blue-600 to-indigo-700" },
      { id: "Operating Systems & System Programming", name: "OS & System Programming", color: "from-indigo-600 to-blue-700" },
      { id: "Data Communication & Cyber Security", name: "Networks & Cyber Security", color: "from-cyan-600 to-blue-700" },
      { id: "Data Structures & Algorithmic Problem Solving", name: "Data Structures & Algorithms", color: "from-emerald-600 to-teal-700" },
      { id: "Engineering Mathematics & General Aptitude", name: "Mathematics & Mental Ability", color: "from-teal-600 to-emerald-800" }
    ],
    waypoints: [
      { year: 2019, milestone: 'Written Qualifier', altitude: 'Foundational Technicals', focus: 'Digital Electronics & Logic', speed: 'Mach 1.5' },
      { year: 2021, milestone: 'Shortlist Merit', altitude: 'Systems & OS Mastery', focus: 'Linux Kernels & Systems', speed: 'Mach 3.0' },
      { year: 2023, milestone: 'Interview Call Band', altitude: 'Cyber Security & Networks', focus: 'Cryptography & Networks', speed: 'Mach 4.5' },
      { year: 2025, milestone: 'Top 10 Selection', altitude: 'AIR Top 10 Merit', focus: 'Complete Scientist-B Syllabus', speed: 'Mach 6.0' },
      { year: 2026, milestone: 'National Merit AIR 1', altitude: 'Scientist-B Rank 1', focus: 'Full NIELIT Matrix', speed: 'Orbital Speed' }
    ]
  }
};

