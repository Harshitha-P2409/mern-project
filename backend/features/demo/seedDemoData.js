const crypto = require('crypto');
const mongoose = require('mongoose');
const User = require('../../models/User');
const Task = require('../../models/Task');
const RewardLedger = require('../../models/RewardLedger');
const StoreTransaction = require('../../models/StoreTransaction');
const BossBattle = require('../../models/BossBattle');
const QuestChain = require('../../models/QuestChain');
const ChallengeProgress = require('../../models/ChallengeProgress');
const {
  Subject,
  FocusSession,
  CalendarEvent,
  TimetableSlot,
  AttendanceRecord,
  AcademicNote,
} = require('../productivity/models');
const {
  Friendship,
  StudyRoom,
  Squad,
  GroupQuest,
  CampusEvent,
  ActivityPost,
  CommunityNotification,
} = require('../community/models');
const {
  Classroom,
  FacultyAssignment,
  AssignmentSubmission,
  Department,
  AcademicSemester,
  UserAccountStatus,
  AdminAuditLog,
} = require('../management/models');
const { AcademicGoal, SavedStudyPlan } = require('../analytics/models');
const {
  DEMO_ACCOUNTS,
  isDemoEnvironmentActive,
  getCurrentDbName,
} = require('./demoConfig');
const { STORE_CATALOG } = require('../../config/storeCatalog');
const {
  evaluateAndUnlockAchievements,
  evaluateAndUnlockTitles,
  calculateLevel,
} = require('../../services/gamificationService');

function daysAgo(n, hour = 14) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 15, 0, 0);
  return d;
}

function daysFromNow(n, hour = 17) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(hour, 0, 0, 0);
  return d;
}

function toDateKey(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getISOWeekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

async function seedDemoDatabase({ dropFirst = false } = {}) {
  if (!isDemoEnvironmentActive()) {
    throw new Error(
      `Refusing to seed demo data: DEMO_MODE=${process.env.DEMO_MODE}, db=${getCurrentDbName()}`
    );
  }

  if (dropFirst) {
    await mongoose.connection.dropDatabase();
  }

  const demoPass = `CQDemo_${crypto.randomBytes(12).toString('hex')}`;

  // 1. Store items for demo_student (12 owned items)
  const ownedIds = [
    'outfit_varsity',
    'outfit_lab_coat',
    'acc_headphones',
    'acc_round_spectacles',
    'comp_mini_grad_cap',
    'comp_red_scarf',
    'frame_golden_scholar',
    'frame_emerald_leaves',
    'deco_cherry_grove',
    'deco_lanterns',
    'deco_cafe_seating',
    'theme_ocean_blue',
  ];
  const ownedItems = STORE_CATALOG.filter((i) => ownedIds.includes(i.id));
  const totalSpent = ownedItems.reduce((s, i) => s + i.price, 0);

  // 2. Create primary Demo Student, Faculty, Admin + 15 Leaderboard Peers + Inactive User
  const student = await User.create({
    ...DEMO_ACCOUNTS.STUDENT,
    password: demoPass,
    collegeName: 'National Institute of Engineering',
    department: 'Computer Science & Engineering',
    semester: '5th Semester',
    bio: '5th Sem CSE scholar building distributed systems, MERN apps, and AI agents.',
    totalXP: 120,
    level: 2,
    coins: 120,
    currentStreak: 14,
    longestStreak: 18,
    lastActivityDate: daysAgo(0, 11),
    lastDailyBonusDate: daysAgo(1, 10),
    completedQuestCount: 45,
    selectedTitle: 'Project Architect',
    unlockedTitles: ['Novice Scholar', 'Curious Explorer', 'Knowledge Seeker', 'Code Apprentice', 'Lab Specialist', 'Project Architect'],
    selectedCompanion: 'dragon',
    companionNickname: 'Pyro',
    companionProgression: { level: 10, xp: 980, mood: 'happy' },
    avatarConfig: {
      skinTone: '#e0ac69',
      hairStyle: 'spiky',
      hairColor: '#1f1b18',
      eyeStyle: 'normal',
      expression: 'grin',
      glasses: 'none',
      clothing: 'hoodie',
      clothingColor: '#4f46e5',
      accessory: 'none',
      bgColor: '#e0e7ff',
    },
    unlockedAchievements: [],
    viewedUpgrades: ['academic', 'residence', 'library', 'garden', 'lab', 'activity', 'research'],
    unlockedBuildings: ['academic', 'residence', 'library', 'garden', 'lab', 'activity', 'research'],
    inventory: ownedItems.map((it, idx) => ({
      itemId: it.id,
      quantity: 1,
      acquiredAt: daysAgo(45 - idx * 3),
    })),
    equippedCosmetics: {
      outfit: 'outfit_varsity',
      avatarAccessory: 'acc_headphones',
      companionAccessory: 'comp_mini_grad_cap',
      profileFrame: 'frame_golden_scholar',
      colorTheme: null,
    },
    placedDecorations: [
      { id: 'demo_deco_1', itemId: 'deco_cherry_grove', zoneId: 'zone_quad_north', x: -6.5, z: -4.5, rotation: 0 },
      { id: 'demo_deco_2', itemId: 'deco_lanterns', zoneId: 'zone_promenade_left', x: -4.2, z: 6.2, rotation: 45 },
      { id: 'demo_deco_3', itemId: 'deco_cafe_seating', zoneId: 'zone_library_front', x: -11.5, z: 3.5, rotation: 0 },
    ],
    skillPoints: 9,
    unlockedSkills: [
      'prog_1', 'prog_2', 'prog_3',
      'know_1', 'know_2',
      'res_1', 'res_2',
      'collab_1',
    ],
    skills: {
      programming: { xp: 240, stage: 3 },
      knowledge: { xp: 190, stage: 2 },
      creativity: { xp: 85, stage: 1 },
      leadership: { xp: 60, stage: 1 },
      collaboration: { xp: 120, stage: 2 },
      research: { xp: 165, stage: 2 },
    },
    bossVictories: 3,
    chainsCompleted: 1,
    missionsClaimed: 12,
    challengesCompleted: 4,
  });

  const faculty = await User.create({
    ...DEMO_ACCOUNTS.FACULTY,
    password: demoPass,
    collegeName: 'National Institute of Engineering',
    department: 'Computer Science & Engineering',
    bio: 'Associate Professor of Distributed Systems & DBMS.',
  });

  const faculty2 = await User.create({
    username: 'prof_meera',
    email: 'meera.iyer@campusquest.demo',
    fullName: 'Prof. Meera Iyer',
    role: 'FACULTY',
    password: demoPass,
    department: 'Computer Science & Engineering',
  });

  const admin = await User.create({
    ...DEMO_ACCOUNTS.ADMIN,
    password: demoPass,
    collegeName: 'National Institute of Engineering',
    department: 'Administration',
    bio: 'Dean of Academic Technology & Platform Governance.',
  });

  // 15 fictional demo peers + 1 inactive user
  const peerProfiles = [
    ['ananya_cse', 'Ananya Verma', 1240, 13, 19, 'Code Apprentice'],
    ['rohan_dev', 'Rohan Kulkarni', 1110, 12, 11, 'Algorithm Master'],
    ['sneha_ai', 'Sneha Nair', 890, 9, 9, 'Research Pioneer'],
    ['karthik_m', 'Karthik Menon', 820, 9, 7, 'Lab Specialist'],
    ['divya_s', 'Divya Singh', 760, 8, 12, 'Knowledge Seeker'],
    ['arjun_k', 'Arjun Kapoor', 690, 7, 5, 'Project Architect'],
    ['priya_t', 'Priya Tiwari', 620, 7, 6, 'Curious Explorer'],
    ['nikhil_b', 'Nikhil Bhat', 540, 6, 4, 'Knowledge Seeker'],
    ['megha_r', 'Megha Reddy', 480, 5, 8, 'Lab Specialist'],
    ['aditya_p', 'Aditya Patel', 410, 5, 3, 'Curious Explorer'],
    ['tanya_g', 'Tanya Gupta', 350, 4, 4, 'Novice Scholar'],
    ['siddharth_j', 'Siddharth Joshi', 290, 3, 2, 'Novice Scholar'],
    ['ishita_d', 'Ishita Das', 220, 3, 3, 'Novice Scholar'],
    ['varun_n', 'Varun Nair', 160, 2, 1, 'Novice Scholar'],
    ['pooja_c', 'Pooja Chawla', 110, 2, 2, 'Novice Scholar'],
  ];

  const peers = [];
  for (let i = 0; i < peerProfiles.length; i++) {
    const [uname, fname, xp, lvl, strk, title] = peerProfiles[i];
    const p = await User.create({
      username: uname,
      email: `${uname}@campusquest.demo`,
      fullName: fname,
      password: demoPass,
      role: 'STUDENT',
      department: i % 4 === 0 ? 'Artificial Intelligence' : 'Computer Science & Engineering',
      semester: '5th Semester',
      totalXP: xp,
      level: lvl,
      coins: 120 + i * 15,
      currentStreak: strk,
      longestStreak: strk + 3,
      selectedTitle: title,
      completedQuestCount: Math.max(2, Math.floor(xp / 25)),
    });
    peers.push(p);
  }

  const inactiveUser = await User.create({
    username: 'inactive_demo',
    email: 'inactive.demo@campusquest.demo',
    fullName: 'Suspended Demo Account',
    password: demoPass,
    role: 'STUDENT',
    department: 'Computer Science & Engineering',
    semester: '5th Semester',
  });
  await UserAccountStatus.create({
    userId: inactiveUser._id,
    isActive: false,
    reason: 'Semester leave of absence',
    updatedBy: admin._id,
  });

  // 3. Subjects (6 CSE 5th Sem subjects)
  const subjectDefs = [
    { name: 'Computer Networks', code: 'CS501', faculty: 'Dr. Kavita Rao', color: '#4f46e5', attendanceTarget: 80 },
    { name: 'Database Management Systems', code: 'CS502', faculty: 'Prof. Meera Iyer', color: '#059669', attendanceTarget: 75 },
    { name: 'Theory of Computation', code: 'CS503', faculty: 'Dr. R. Subramanian', color: '#d97706', attendanceTarget: 75 },
    { name: 'Artificial Intelligence', code: 'CS504', faculty: 'Dr. Kavita Rao', color: '#7c3aed', attendanceTarget: 80 },
    { name: 'Software Engineering', code: 'CS505', faculty: 'Prof. S. Deshmukh', color: '#0284c7', attendanceTarget: 75 },
    { name: 'MERN Stack Development', code: 'CS506', faculty: 'Prof. Meera Iyer', color: '#e11d48', attendanceTarget: 85 },
  ];
  const subjects = await Subject.insertMany(
    subjectDefs.map((s) => ({ ...s, userId: student._id, semester: '5th Semester' }))
  );

  // 4. Weekly Timetable (Mon-Fri)
  const timetableEntries = [
    ['Monday', '09:00', '10:00', subjects[0], 'Lecture', 'LH-201'],
    ['Monday', '10:15', '11:15', subjects[1], 'Lecture', 'LH-204'],
    ['Monday', '14:00', '16:00', subjects[5], 'Lab', 'Web Lab 2'],
    ['Tuesday', '09:00', '10:00', subjects[2], 'Lecture', 'LH-105'],
    ['Tuesday', '11:30', '12:30', subjects[3], 'Lecture', 'AI Studio'],
    ['Tuesday', '14:00', '16:00', subjects[1], 'Lab', 'DBMS Lab'],
    ['Wednesday', '10:00', '11:00', subjects[4], 'Lecture', 'LH-302'],
    ['Wednesday', '11:15', '12:15', subjects[0], 'Lecture', 'LH-201'],
    ['Thursday', '09:00', '11:00', subjects[0], 'Lab', 'Network Lab'],
    ['Thursday', '11:30', '12:30', subjects[3], 'Lecture', 'AI Studio'],
    ['Friday', '09:30', '10:30', subjects[2], 'Lecture', 'LH-105'],
    ['Friday', '11:00', '12:00', subjects[5], 'Lecture', 'LH-208'],
  ];
  await TimetableSlot.insertMany(
    timetableEntries.map(([day, st, en, subj, type, room]) => ({
      userId: student._id,
      dayOfWeek: day,
      subjectId: subj._id,
      subjectName: subj.name,
      faculty: subj.faculty,
      classroom: room,
      startTime: st,
      endTime: en,
      type,
      color: subj.color,
    }))
  );

  // 5. Attendance Records (excellent >= 85%, average ~76%, low ~68%)
  const attendanceStats = [
    [subjects[0], 22, 24], // 92% Excellent
    [subjects[1], 19, 24], // 79% Average
    [subjects[2], 15, 22], // 68% Low (<75% target)
    [subjects[3], 20, 23], // 87% Excellent
    [subjects[4], 16, 21], // 76% Average
    [subjects[5], 17, 19], // 89% Excellent
  ];
  for (const [subj, attended, total] of attendanceStats) {
    const history = [];
    for (let i = 0; i < total; i++) {
      history.push({
        date: toDateKey(daysAgo(total - i)),
        status: i < attended ? 'present' : 'absent',
        note: i < attended ? 'Attended session' : 'Missed class',
      });
    }
    await AttendanceRecord.create({
      userId: student._id,
      subjectId: subj._id,
      subjectName: subj.name,
      color: subj.color,
      targetPercent: subj.attendanceTarget,
      attendedCount: attended,
      totalCount: total,
      history,
    });
  }

  // 6. Quests (~12 active including 3 overdue & 6 upcoming, 45 completed over 90 days, 5 archived)
  const activeQuestSpecs = [
    ['Implement Sliding Window Protocol Simulation', 'Computer Networks', 'Lab', 'Hard', 'Urgent', 2, 'Pending'],
    ['Normalize E-Commerce Schema to BCNF', 'Database Management Systems', 'Assignment', 'Medium', 'Due Soon', 3, 'In Progress'],
    ['Convert NFA with Epsilon Moves to DFA', 'Theory of Computation', 'Study', 'Medium', 'Due Soon', 4, 'Pending'],
    ['Build A* Pathfinding Heuristic Visualizer', 'Artificial Intelligence', 'Project', 'Hard', 'Urgent', 1, 'In Progress'],
    ['Draft SRS & Use-Case Diagrams for Campus App', 'Software Engineering', 'Assignment', 'Medium', 'Normal', 5, 'Pending'],
    ['Implement JWT Cookie Auth Middleware', 'MERN Stack Development', 'Lab', 'Hard', 'Due Soon', 6, 'In Progress'],
    ['Prepare OSI vs TCP/IP Summary Sheet', 'Computer Networks', 'Study', 'Easy', 'Normal', 7, 'Pending'],
    ['Host IEEE Coding Sprint Briefing', 'Software Engineering', 'Club', 'Easy', 'Normal', 8, 'Pending'],
    ['Train Decision Tree Classifier on Iris Dataset', 'Artificial Intelligence', 'Lab', 'Medium', 'Normal', 10, 'Pending'],
    // 3 Overdue quests
    ['Submit Subnetting Problem Set #4', 'Computer Networks', 'Assignment', 'Medium', 'Urgent', -2, 'Pending'],
    ['Complete Pumping Lemma Proof Exercises', 'Theory of Computation', 'Study', 'Hard', 'Urgent', -4, 'In Progress'],
    ['Upload MongoDB Aggregation Lab Record', 'Database Management Systems', 'Lab', 'Medium', 'Due Soon', -1, 'Pending'],
  ];

  const activeTasks = [];
  for (const [title, subject, category, difficulty, priority, dueOffset, status] of activeQuestSpecs) {
    const t = await Task.create({
      userId: student._id,
      title,
      description: `5th Semester CSE coursework for ${subject}. Includes deliverable verification and notes.`,
      subject,
      category,
      difficulty,
      priority,
      status,
      completed: false,
      dueDate: daysFromNow(dueOffset),
      subtasks: [
        { title: 'Review lecture slides & references', completed: status === 'In Progress' },
        { title: 'Implement & test core solution', completed: false },
        { title: 'Final formatting & submission check', completed: false },
      ],
    });
    activeTasks.push(t);
  }

  const completedTopics = [
    'TCP Congestion Control Lab', 'SQL Joins & Subqueries Practice', 'DFA Minimization Worksheet',
    'BFS & DFS State Space Search', 'Agile Sprint Retrospective Notes', 'Express REST API Routing',
    'B+ Tree Indexing Lab', 'Context-Free Grammar Ambiguity', 'Minimax Alpha-Beta Pruning',
    'React Hooks & Context Refactor', 'UDP Socket Echo Server', 'MongoDB Schema Validation',
    'Turing Machine Construction', 'Software Testing Equivalence Classes', 'Vite Production Bundling',
  ];
  const completedTasks = [];
  for (let i = 0; i < 45; i++) {
    const subj = subjectDefs[i % subjectDefs.length].name;
    const cat = ['Assignment', 'Lab', 'Study', 'Project', 'Club'][i % 5];
    const diff = ['Easy', 'Medium', 'Hard'][i % 3];
    const compDate = daysAgo(Math.floor(i * 1.9), 16);
    const t = await Task.create({
      userId: student._id,
      title: `${completedTopics[i % completedTopics.length]} #${Math.floor(i / 15) + 1}`,
      description: `Completed ${cat.toLowerCase()} milestone for ${subj}.`,
      subject: subj,
      category: cat,
      difficulty: diff,
      priority: 'Normal',
      status: 'Completed',
      completed: true,
      completedAt: compDate,
      dueDate: compDate,
      rewardGranted: true,
      createdAt: daysAgo(Math.floor(i * 1.9) + 2, 10),
    });
    completedTasks.push(t);

    // Record corresponding 90-day RewardLedger entry for accurate analytics & heatmap
    const xp = diff === 'Hard' ? 50 : diff === 'Medium' ? 25 : 10;
    const coins = diff === 'Hard' ? 30 : diff === 'Medium' ? 15 : 5;
    await RewardLedger.create({
      userId: student._id,
      sourceType: 'QUEST_COMPLETED',
      sourceId: String(t._id),
      rewardKey: `DEMO_QUEST:${student._id}:${t._id}`,
      xp,
      coins,
      skillPoints: diff === 'Hard' ? 2 : 1,
      metadata: { title: t.title, category: cat, subject: subj },
      createdAt: compDate,
      updatedAt: compDate,
    });
  }

  for (let i = 1; i <= 5; i++) {
    await Task.create({
      userId: student._id,
      title: `Archived Semester Prep Task #${i}`,
      subject: subjectDefs[i % 6].name,
      category: 'Study',
      difficulty: 'Easy',
      status: 'Archived',
      completed: false,
    });
  }

  // 7. Store Transactions matching owned items
  for (let i = 0; i < ownedItems.length; i++) {
    const it = ownedItems[i];
    await StoreTransaction.create({
      userId: student._id,
      itemId: it.id,
      itemName: it.name,
      category: it.category,
      price: it.price,
      balanceAfter: Math.max(420, 1200 - totalSpent + i * 20),
      createdAt: daysAgo(45 - i * 3),
    });
  }

  // 8. 10 Study Notes + Focus Sessions (90 days) + Calendar Events
  const noteTitles = [
    ['TCP 3-Way Handshake & Flow Control', 'Computer Networks', 'SYN, SYN-ACK, ACK lifecycle and sliding window buffer sizing.'],
    ['Normalization Forms 1NF to BCNF', 'Database Management Systems', 'Functional dependencies, lossless joins, and dependency preservation.'],
    ['Myhill-Nerode Theorem Summary', 'Theory of Computation', 'Equivalence classes of strings and minimal DFA state counts.'],
    ['A* Search Admissibility Proof', 'Artificial Intelligence', 'When h(n) <= h*(n), A* guarantees optimal path discovery.'],
    ['COCOMO Cost Estimation Notes', 'Software Engineering', 'Organic, semi-detached, and embedded software effort formulas.'],
    ['Mongoose Indexing & Aggregation Pipelines', 'MERN Stack Development', '$match, $group, $lookup, and compound index selectivity.'],
    ['Subnetting & CIDR Cheat Sheet', 'Computer Networks', 'VLSM allocation steps and broadcast address calculations.'],
    ['ACID Transactions & Two-Phase Locking', 'Database Management Systems', 'Strict 2PL prevents cascading aborts and ensures serializability.'],
    ['Context-Free vs Regular Languages', 'Theory of Computation', 'Closure properties under union, intersection, and complement.'],
    ['REST API Security Checklist', 'MERN Stack Development', 'HTTP-only cookies, CORS allowlist, rate limiting, and helmet headers.'],
  ];
  await AcademicNote.insertMany(
    noteTitles.map(([title, subjName, content], idx) => {
      const subj = subjects.find((s) => s.name === subjName);
      return {
        userId: student._id,
        title,
        content,
        subjectId: subj?._id || null,
        category: subjName,
        pinned: idx < 2,
        favorite: idx % 3 === 0,
        checklist: [
          { text: 'Review key theorems', done: true },
          { text: 'Solve 3 practice problems', done: idx % 2 === 0 },
        ],
      };
    })
  );

  for (let i = 0; i < 24; i++) {
    const dt = daysAgo(i * 3, 18);
    await FocusSession.create({
      userId: student._id,
      mode: 'focus',
      durationMinutes: 25,
      completedMinutes: i % 3 === 0 ? 50 : 25,
      environment: ['rainy_library', 'cozy_cafe', 'night_campus'][i % 3],
      questTitle: completedTasks[i]?.title || 'Deep Study Sprint',
      completedAt: dt,
      createdAt: dt,
    });
  }

  await CalendarEvent.insertMany([
    { userId: student._id, title: 'CS501 Mid-Sem Networks Exam', category: 'Exam', date: toDateKey(daysFromNow(5)), startTime: '09:30', endTime: '11:30', subjectId: subjects[0]._id, color: '#e11d48' },
    { userId: student._id, title: 'DBMS Lab Evaluation', category: 'Assignment', date: toDateKey(daysFromNow(3)), startTime: '14:00', endTime: '16:00', subjectId: subjects[1]._id, color: '#059669' },
    { userId: student._id, title: 'MERN Capstone Review', category: 'Project', date: toDateKey(daysFromNow(8)), startTime: '11:00', endTime: '12:30', subjectId: subjects[5]._id, color: '#4f46e5' },
  ]);

  // 9. Boss Battles (2 Active with partial HP, 3 Defeated) & Quest Chains (3)
  await BossBattle.create({
    userId: student._id,
    name: 'The Network Titan',
    objective: 'Master 5th Sem Computer Networks',
    subject: 'Computer Networks',
    difficulty: 'Hard',
    bossCharacter: 'network_titan',
    maxHP: 200,
    currentHP: 100,
    status: 'Active',
    deadline: daysFromNow(6),
    milestones: [
      { title: 'Physical & Data Link Framing', questId: completedTasks[0]._id, hpDamage: 50, completed: true, completedAt: daysAgo(5) },
      { title: 'Routing & IP Addressing', questId: completedTasks[1]._id, hpDamage: 50, completed: true, completedAt: daysAgo(2) },
      { title: 'Sliding Window Simulation', questId: activeTasks[0]._id, hpDamage: 50, completed: false },
      { title: 'Transport Layer Congestion Control', questId: activeTasks[6]._id, hpDamage: 50, completed: false },
    ],
  });

  await BossBattle.create({
    userId: student._id,
    name: 'The Database Golem',
    objective: 'Complete DBMS Normalization & Indexing',
    subject: 'Database Management Systems',
    difficulty: 'Medium',
    bossCharacter: 'database_golem',
    maxHP: 150,
    currentHP: 100,
    status: 'Active',
    deadline: daysFromNow(9),
    milestones: [
      { title: 'ER Diagram & Relational Mapping', questId: completedTasks[2]._id, hpDamage: 50, completed: true, completedAt: daysAgo(4) },
      { title: 'BCNF Schema Normalization', questId: activeTasks[1]._id, hpDamage: 50, completed: false },
      { title: 'Aggregation Pipeline Record', questId: activeTasks[11]._id, hpDamage: 50, completed: false },
    ],
  });

  for (const [bName, bChar, subj, dAgo] of [
    ['The Algorithm Serpent', 'algorithm_serpent', 'Theory of Computation', 35],
    ['The Compiler Colossus', 'compiler_colossus', 'MERN Stack Development', 22],
    ['The Exam Overlord', 'exam_overlord', 'Software Engineering', 12],
  ]) {
    await BossBattle.create({
      userId: student._id,
      name: bName,
      objective: `Conquer ${subj}`,
      subject: subj,
      difficulty: 'Medium',
      bossCharacter: bChar,
      maxHP: 100,
      currentHP: 0,
      status: 'Defeated',
      defeatedAt: daysAgo(dAgo),
      milestones: [
        { title: 'Module 1 Revision', hpDamage: 50, completed: true, completedAt: daysAgo(dAgo + 2) },
        { title: 'Final Practical Assessment', hpDamage: 50, completed: true, completedAt: daysAgo(dAgo) },
      ],
    });
  }

  await QuestChain.create({
    userId: student._id,
    title: 'Full-Stack MERN Mastery Chain',
    category: 'Project',
    status: 'Active',
    stages: [
      { title: 'Design Mongoose Schemas', questId: completedTasks[3]._id, completed: true, completedAt: daysAgo(6) },
      { title: 'Build JWT Cookie Auth', questId: activeTasks[5]._id, completed: false },
      { title: 'Deploy Production Build', questId: activeTasks[3]._id, completed: false },
    ],
  });
  await QuestChain.create({
    userId: student._id,
    title: 'Automata & Formal Languages Chain',
    category: 'Study',
    status: 'Active',
    stages: [
      { title: 'NFA to DFA Conversion', questId: activeTasks[2]._id, completed: false },
      { title: 'Pumping Lemma Proofs', questId: activeTasks[10]._id, completed: false },
    ],
  });
  await QuestChain.create({
    userId: student._id,
    title: 'Software Engineering Lifecycle Chain',
    category: 'Assignment',
    status: 'Completed',
    completedAt: daysAgo(15),
    stages: [
      { title: 'Requirements Elicitation', questId: completedTasks[4]._id, completed: true, completedAt: daysAgo(18) },
      { title: 'Sprint Testing & QA', questId: completedTasks[5]._id, completed: true, completedAt: daysAgo(15) },
    ],
  });

  // 10. Daily Missions & Weekly Challenges
  const todayKey = toDateKey(new Date());
  const weekKey = getISOWeekKey(new Date());
  await ChallengeProgress.insertMany([
    { userId: student._id, periodType: 'daily', periodKey: todayKey, missionId: 'daily_any_1', type: 'complete_any', title: 'Complete 1 Academic Quest', description: 'Finish any quest today', target: 1, progress: 1, xpReward: 20, coinReward: 10, completed: true, claimed: false },
    { userId: student._id, periodType: 'daily', periodKey: todayKey, missionId: 'daily_study_1', type: 'complete_study', title: 'Complete a Study Session', description: 'Finish a study quest', target: 1, progress: 1, xpReward: 25, coinReward: 15, completed: true, claimed: true, claimedAt: daysAgo(0, 10) },
    { userId: student._id, periodType: 'daily', periodKey: todayKey, missionId: 'daily_subtasks_2', type: 'complete_subtasks', title: 'Finish 2 Subtasks', description: 'Check off 2 subtasks', target: 2, progress: 1, xpReward: 20, coinReward: 10, completed: false, claimed: false },
    { userId: student._id, periodType: 'weekly', periodKey: weekKey, missionId: 'weekly_quests_10', type: 'weekly_quests', title: 'Complete 10 Academic Quests', description: 'Steady weekly momentum', target: 10, progress: 7, xpReward: 80, coinReward: 40, completed: false, claimed: false },
    { userId: student._id, periodType: 'weekly', periodKey: weekKey, missionId: 'weekly_labs_3', type: 'weekly_labs', title: 'Complete 3 Lab Activities', description: 'Hands-on lab mastery', target: 3, progress: 3, xpReward: 60, coinReward: 30, completed: true, claimed: false },
  ]);

  // 11. Analytics Goals & Saved Study Plan
  await AcademicGoal.create({
    userId: student._id,
    title: 'Complete 50 Semester Quests',
    metricType: 'quests_completed',
    targetValue: 50,
    currentValue: 45,
    unit: 'quests',
    targetDate: toDateKey(daysFromNow(14)),
    status: 'active',
  });
  await AcademicGoal.create({
    userId: student._id,
    title: 'Log 15 Focus Hours in 5th Sem',
    metricType: 'focus_hours',
    targetValue: 15,
    currentValue: 15,
    unit: 'hours',
    status: 'completed',
    completedAt: daysAgo(3),
  });

  await SavedStudyPlan.create({
    userId: student._id,
    dateKey: toDateKey(new Date()),
    availableMinutes: 120,
    startTime: '18:00',
    focusDuration: 25,
    breakDuration: 5,
    prioritySubjects: ['Computer Networks', 'Artificial Intelligence'],
    totalStudyMinutes: 100,
    blocks: [
      { startTime: '18:00', endTime: '18:25', type: 'focus', title: 'Implement Sliding Window Protocol Simulation', subject: 'Computer Networks', durationMinutes: 25, reason: 'Urgent deadline' },
      { startTime: '18:25', endTime: '18:30', type: 'break', title: 'Short Break', durationMinutes: 5 },
      { startTime: '18:30', endTime: '18:55', type: 'focus', title: 'Build A* Pathfinding Heuristic Visualizer', subject: 'Artificial Intelligence', durationMinutes: 25, reason: 'In-progress project' },
    ],
  });

  // 12. Community: Friendships, Study Rooms, Squads, Group Quests, Events, Feed, Notifications
  await Friendship.insertMany([
    { requesterId: student._id, recipientId: peers[0]._id, status: 'accepted' },
    { requesterId: student._id, recipientId: peers[1]._id, status: 'accepted' },
    { requesterId: peers[2]._id, recipientId: student._id, status: 'accepted' },
    { requesterId: peers[3]._id, recipientId: student._id, status: 'pending' },
    { requesterId: peers[4]._id, recipientId: student._id, status: 'pending' },
  ]);

  await StudyRoom.create({
    hostId: student._id,
    name: '5th Sem CSE Late-Night Sprint',
    code: 'CSE501',
    objective: 'Finish Computer Networks & DBMS labs together',
    environment: 'cozy_library',
    isPrivate: false,
    status: 'active',
    participants: [],
  });
  await StudyRoom.create({
    hostId: peers[0]._id,
    name: 'AI & ML Paper Reading Room',
    code: 'AIML99',
    objective: 'Review A* and Heuristic Search notes',
    environment: 'night_observatory',
    isPrivate: false,
    status: 'active',
    participants: [],
  });

  const squad1 = await Squad.create({
    name: 'Kernel Panthers',
    description: '5th Semester CSE systems & full-stack study squad.',
    inviteCode: 'KRNL55',
    ownerId: student._id,
    members: [
      { userId: student._id, role: 'owner' },
      { userId: peers[0]._id, role: 'member' },
      { userId: peers[1]._id, role: 'member' },
    ],
    objectives: [{ title: 'Complete 3 Group Labs', completed: false, targetDate: toDateKey(daysFromNow(7)) }],
  });

  await GroupQuest.create({
    squadId: squad1._id,
    createdBy: student._id,
    title: 'Build Distributed Key-Value Store Prototype',
    description: 'Collaborative CS501 + CS506 mini-project.',
    deadline: toDateKey(daysFromNow(6)),
    subtasks: [
      { title: 'Design RPC protocol spec', assignedTo: student._id, completed: true, completedAt: daysAgo(1), completedBy: student._id },
      { title: 'Implement Raft leader election', assignedTo: peers[0]._id, completed: false },
      { title: 'Add React cluster dashboard', assignedTo: peers[1]._id, completed: false },
    ],
  });

  await CampusEvent.insertMany([
    {
      title: 'Annual Campus Hackathon 2026',
      description: '24-hour full-stack & AI buildathon in the Main Auditorium.',
      category: 'Hackathons',
      location: 'Main Auditorium',
      eventDate: toDateKey(daysFromNow(5)),
      startTime: '09:00',
      endTime: '21:00',
      createdBy: faculty._id,
      registrations: [{ userId: student._id }, { userId: peers[0]._id }],
    },
    {
      title: 'Distributed Systems Research Seminar',
      description: 'Guest lecture on Raft consensus and cloud storage.',
      category: 'Seminars',
      location: 'CS Seminar Hall',
      eventDate: toDateKey(daysFromNow(2)),
      startTime: '15:00',
      endTime: '17:00',
      createdBy: faculty._id,
      registrations: [{ userId: student._id }],
    },
    {
      title: 'MERN Stack Bootcamp Workshop',
      description: 'Hands-on Express + MongoDB + React workshop.',
      category: 'Technical workshops',
      location: 'Web Lab 2',
      eventDate: toDateKey(daysAgo(10)),
      startTime: '10:00',
      endTime: '13:00',
      createdBy: faculty2._id,
      registrations: [{ userId: student._id }],
    },
  ]);

  await ActivityPost.insertMany([
    { userId: student._id, type: 'milestone', title: 'Reached Level 10 & Unlocked Research Centre!', description: 'Earned 980 XP across 5th Sem CSE quests.', visibility: 'public' },
    { userId: peers[0]._id, type: 'milestone', title: 'Defeated The Algorithm Serpent', description: 'Cleared all Theory of Computation milestones.', visibility: 'public' },
  ]);

  // 13. Management: Departments, Semesters, Classrooms, Assignments, Submissions, Audit Logs
  await Department.insertMany([
    { name: 'Computer Science & Engineering', code: 'CSE', headName: 'Dr. Kavita Rao' },
    { name: 'Artificial Intelligence & Data Science', code: 'AIDS', headName: 'Prof. Meera Iyer' },
    { name: 'Electronics & Communication', code: 'ECE', headName: 'Dr. Anand Nair' },
  ]);

  await AcademicSemester.insertMany([
    { name: 'Odd Semester 2026-27', code: 'ODD26', startDate: toDateKey(daysAgo(60)), endDate: toDateKey(daysFromNow(60)), isCurrent: true },
    { name: 'Even Semester 2025-26', code: 'EVEN26', startDate: toDateKey(daysAgo(200)), endDate: toDateKey(daysAgo(80)), isCurrent: false },
  ]);

  const cls1 = await Classroom.create({
    facultyId: faculty._id,
    name: 'CS501 - Computer Networks (5th Sem)',
    subject: 'Computer Networks',
    department: 'Computer Science & Engineering',
    semester: '5th Semester',
    joinCode: 'CN501A',
    students: [student._id, peers[0]._id, peers[1]._id, peers[2]._id],
  });
  const cls2 = await Classroom.create({
    facultyId: faculty._id,
    name: 'CS504 - Artificial Intelligence',
    subject: 'Artificial Intelligence',
    department: 'Computer Science & Engineering',
    semester: '5th Semester',
    joinCode: 'AI504B',
    students: [student._id, peers[0]._id, peers[3]._id],
  });
  const cls3 = await Classroom.create({
    facultyId: faculty2._id,
    name: 'CS502 - Database Management Systems',
    subject: 'Database Management Systems',
    department: 'Computer Science & Engineering',
    semester: '5th Semester',
    joinCode: 'DB502C',
    students: [student._id, peers[1]._id, peers[4]._id],
  });

  const fa1 = await FacultyAssignment.create({
    classroomId: cls1._id,
    facultyId: faculty._id,
    title: 'TCP Socket Chat Server Lab Record',
    instructions: 'Submit GitHub repository link and architecture summary.',
    type: 'Lab record',
    subject: 'Computer Networks',
    difficulty: 'Medium',
    maxMarks: 100,
    deadline: daysFromNow(4),
    published: true,
  });
  const fa2 = await FacultyAssignment.create({
    classroomId: cls2._id,
    facultyId: faculty._id,
    title: 'A* Search Heuristic Mini-Project',
    instructions: 'Compare Manhattan vs Euclidean heuristics on a 20x20 grid.',
    type: 'Mini project',
    subject: 'Artificial Intelligence',
    difficulty: 'Hard',
    maxMarks: 100,
    deadline: daysFromNow(7),
    published: true,
  });
  const fa3 = await FacultyAssignment.create({
    classroomId: cls1._id,
    facultyId: faculty._id,
    title: 'OSI Model & Framing Quiz Prep',
    instructions: 'Write concise answers covering HDLC and CRC error detection.',
    type: 'Assignment',
    subject: 'Computer Networks',
    difficulty: 'Easy',
    maxMarks: 50,
    deadline: daysFromNow(2),
    published: true,
  });

  // Submissions: Approved, Pending (Submitted), Revision Required
  await AssignmentSubmission.create({
    assignmentId: fa3._id,
    classroomId: cls1._id,
    studentId: student._id,
    status: 'Approved',
    writtenResponse: 'Completed CRC-16 polynomial division and HDLC bit-stuffing examples.',
    marks: 46,
    feedback: 'Clear derivation and well-formatted diagrams!',
    reviewedBy: faculty._id,
    reviewedAt: daysAgo(2),
    rewardGranted: true,
    submittedAt: daysAgo(3),
  });
  await AssignmentSubmission.create({
    assignmentId: fa1._id,
    classroomId: cls1._id,
    studentId: peers[0]._id,
    status: 'Submitted',
    writtenResponse: 'Implemented multi-client TCP chat server in Node.js.',
    githubUrl: 'https://github.com/demo/tcp-chat',
    submittedAt: daysAgo(1),
  });
  await AssignmentSubmission.create({
    assignmentId: fa2._id,
    classroomId: cls2._id,
    studentId: student._id,
    status: 'Revision Required',
    writtenResponse: 'Initial A* grid pathfinder draft.',
    feedback: 'Please include runtime comparison table for both heuristics.',
    reviewedBy: faculty._id,
    reviewedAt: daysAgo(1),
    submittedAt: daysAgo(2),
  });

  await CommunityNotification.insertMany([
    {
      userId: student._id,
      type: 'ASSIGNMENT_APPROVED',
      title: 'Assignment Approved!',
      message: '"OSI Model & Framing Quiz Prep" was approved (46/50).',
      targetTab: 'coursework',
    },
    {
      userId: student._id,
      type: 'REVISION_REQUESTED',
      title: 'Revision Requested',
      message: '"A* Search Heuristic Mini-Project" needs a runtime comparison table.',
      targetTab: 'coursework',
    },
    {
      userId: faculty._id,
      type: 'SUBMISSION_RECEIVED',
      title: 'New Student Submission',
      message: 'ananya_cse submitted "TCP Socket Chat Server Lab Record".',
      targetTab: 'faculty:submissions',
    },
  ]);

  await AdminAuditLog.insertMany([
    { actorId: admin._id, action: 'SEMESTER_ACTIVATED', targetType: 'AcademicSemester', details: 'Set Odd Semester 2026-27 as current semester' },
    { actorId: admin._id, action: 'USER_DEACTIVATED', targetType: 'User', targetId: String(inactiveUser._id), details: 'Deactivated demo user inactive_demo' },
  ]);

  // Reconcile all eligible historical achievements & titles so completing a quest
  // awards only that quest's exact reward (never a backlog dump of past achievements)
  await evaluateAndUnlockAchievements(student);
  await evaluateAndUnlockTitles(student);
  student.level = calculateLevel(student.totalXP);
  student.companionProgression.level = student.level;
  student.companionProgression.xp = student.totalXP;
  await student.save();

  return {
    studentUsername: student.username,
    facultyUsername: faculty.username,
    adminUsername: admin.username,
    counts: {
      users: 1 + 15 + 2 + 1 + 1,
      tasks: activeTasks.length + completedTasks.length + 5,
      subjects: subjects.length,
      notes: noteTitles.length,
      bosses: 5,
      chains: 3,
      classrooms: 3,
      assignments: 3,
    },
  };
}

module.exports = { seedDemoDatabase };
