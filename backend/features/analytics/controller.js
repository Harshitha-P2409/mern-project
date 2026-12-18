const mongoose = require('mongoose');
const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');
const User = require('../../models/User');
const Task = require('../../models/Task');
const RewardLedger = require('../../models/RewardLedger');
const { AcademicGoal, SavedStudyPlan } = require('./models');
const {
  toLocalDateKey,
  parseDateRange,
  buildHeatmapDays,
  generateRecommendations,
  generateStudyPlan,
  computeGoalProgress,
} = require('./utils');

function safeRequire(modulePath) {
  try {
    return require(modulePath);
  } catch {
    return null;
  }
}

const BossBattle = safeRequire('../../models/BossBattle');
const ChallengeProgress = safeRequire('../../models/ChallengeProgress');
const StoreTransaction = safeRequire('../../models/StoreTransaction');
const productivityModels = safeRequire('../productivity/models');

function assertId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label}`);
  }
}

async function safeFind(Model, query, projection = null, sort = null) {
  if (!Model) return [];
  let q = Model.find(query, projection);
  if (sort) q = q.sort(sort);
  return q.lean();
}

/* ==================== OVERVIEW ==================== */
const getOverview = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { start, end, range } = parseDateRange(req.query.range, req.query.start, req.query.end);

  const [
    user,
    completedTasks,
    upcomingTasks,
    ledgerInRange,
    storeTxInRange,
    bosses,
    challengesClaimed,
    focusInRange,
    attendanceRecords,
  ] = await Promise.all([
    User.findById(userId)
      .select('username fullName totalXP level coins currentStreak longestStreak skills skillPoints unlockedSkills unlockedAchievements unlockedBuildings')
      .lean(),
    Task.find({ userId, completed: true, completedAt: { $gte: start, $lte: end } })
      .select('difficulty category subject completedAt')
      .lean(),
    Task.find({ userId, completed: false, isArchived: { $ne: true }, dueDate: { $ne: null } })
      .select('title subject category priority difficulty dueDate')
      .sort({ dueDate: 1 })
      .limit(6)
      .lean(),
    RewardLedger.find({ userId, createdAt: { $gte: start, $lte: end } })
      .select('xp coins skillPoints sourceType createdAt')
      .lean(),
    safeFind(StoreTransaction, { userId, createdAt: { $gte: start, $lte: end } }, 'price createdAt'),
    safeFind(BossBattle, { userId }, 'name status difficulty maxHP currentHP milestones defeatedAt'),
    safeFind(ChallengeProgress, { userId, claimed: true, claimedAt: { $gte: start, $lte: end } }, 'periodType claimedAt'),
    safeFind(
      productivityModels?.FocusSession,
      { userId, mode: 'focus', completedAt: { $gte: start, $lte: end } },
      'completedMinutes completedAt'
    ),
    safeFind(productivityModels?.AttendanceRecord, { userId }, 'subjectName targetPercent attendedCount totalCount'),
  ]);

  const xpEarned = ledgerInRange.reduce((sum, l) => sum + Number(l.xp || 0), 0);
  const coinsEarned = ledgerInRange.reduce((sum, l) => sum + Number(l.coins || 0), 0);
  const coinsSpent = storeTxInRange.reduce((sum, t) => sum + Number(t.price || 0), 0);
  const focusMinutes = focusInRange.reduce((sum, f) => sum + Number(f.completedMinutes || 0), 0);

  const totalAttended = attendanceRecords.reduce((sum, r) => sum + Number(r.attendedCount || 0), 0);
  const totalClasses = attendanceRecords.reduce((sum, r) => sum + Number(r.totalCount || 0), 0);
  const overallAttendancePct = totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 1000) / 10 : null;

  const bossesDefeated = bosses.filter(
    (b) => b.status === 'Defeated' && (!b.defeatedAt || (new Date(b.defeatedAt) >= start && new Date(b.defeatedAt) <= end))
  ).length;

  const skillEntries = Object.entries(user?.skills || {}).map(([branch, val]) => ({
    branch,
    xp: val?.xp || 0,
    stage: val?.stage || 0,
  }));

  return res.status(200).json({
    success: true,
    data: {
      range,
      startDate: toLocalDateKey(start),
      endDate: toLocalDateKey(end),
      kpis: {
        questsCompleted: completedTasks.length,
        xpEarned,
        totalXP: user?.totalXP || 0,
        level: user?.level || 1,
        coinsEarned,
        coinsSpent,
        currentCoins: user?.coins || 0,
        currentStreak: user?.currentStreak || 0,
        longestStreak: user?.longestStreak || 0,
        focusHours: Math.round((focusMinutes / 60) * 10) / 10,
        focusMinutes,
        bossesDefeated,
        totalBosses: bosses.length,
        challengesCompleted: challengesClaimed.length,
        overallAttendancePct,
        totalClasses,
        totalAttended,
        unlockedSkillsCount: (user?.unlockedSkills || []).length,
        skillPoints: user?.skillPoints || 0,
      },
      skills: skillEntries,
      upcomingDeadlines: upcomingTasks,
    },
  });
});

/* ==================== ACTIVITY & CHARTS ==================== */
const getActivity = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { start, end, range } = parseDateRange(req.query.range, req.query.start, req.query.end);

  const [tasksInRange, ledgerInRange, storeTxInRange, focusInRange, bosses] = await Promise.all([
    Task.find({ userId, completed: true, completedAt: { $gte: start, $lte: end } })
      .select('difficulty category subject completedAt')
      .lean(),
    RewardLedger.find({ userId, createdAt: { $gte: start, $lte: end } })
      .select('xp coins createdAt')
      .sort({ createdAt: 1 })
      .lean(),
    safeFind(StoreTransaction, { userId, createdAt: { $gte: start, $lte: end } }, 'price createdAt'),
    safeFind(
      productivityModels?.FocusSession,
      { userId, mode: 'focus', completedAt: { $gte: start, $lte: end } },
      'completedMinutes completedAt'
    ),
    safeFind(BossBattle, { userId }, 'name status difficulty maxHP currentHP milestones defeatedAt'),
  ]);

  // Daily buckets across [start..end]
  const dayBuckets = new Map();
  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  while (cursor <= endDay) {
    const key = toLocalDateKey(cursor);
    dayBuckets.set(key, {
      dateKey: key,
      label: key.slice(5),
      quests: 0,
      xp: 0,
      focusMinutes: 0,
      coinsEarned: 0,
      coinsSpent: 0,
    });
    cursor.setDate(cursor.getDate() + 1);
  }

  for (const t of tasksInRange) {
    const k = toLocalDateKey(t.completedAt);
    if (k && dayBuckets.has(k)) dayBuckets.get(k).quests += 1;
  }
  for (const l of ledgerInRange) {
    const k = toLocalDateKey(l.createdAt);
    if (k && dayBuckets.has(k)) {
      dayBuckets.get(k).xp += Number(l.xp || 0);
      dayBuckets.get(k).coinsEarned += Number(l.coins || 0);
    }
  }
  for (const tx of storeTxInRange) {
    const k = toLocalDateKey(tx.createdAt);
    if (k && dayBuckets.has(k)) dayBuckets.get(k).coinsSpent += Number(tx.price || 0);
  }
  for (const f of focusInRange) {
    const k = toLocalDateKey(f.completedAt);
    if (k && dayBuckets.has(k)) dayBuckets.get(k).focusMinutes += Number(f.completedMinutes || 0);
  }

  const dailySeries = Array.from(dayBuckets.values());
  let cumulativeXP = 0;
  const xpAreaSeries = dailySeries.map((d) => {
    cumulativeXP += d.xp;
    return { dateKey: d.dateKey, label: d.label, dailyXP: d.xp, cumulativeXP };
  });

  // Weekly aggregation (groups of 7 days from dailySeries)
  const weeklySeries = [];
  for (let i = 0; i < dailySeries.length; i += 7) {
    const slice = dailySeries.slice(i, i + 7);
    weeklySeries.push({
      label: slice[0]?.label || `W${weeklySeries.length + 1}`,
      quests: slice.reduce((a, b) => a + b.quests, 0),
      xp: slice.reduce((a, b) => a + b.xp, 0),
      focusMinutes: slice.reduce((a, b) => a + b.focusMinutes, 0),
      coinsEarned: slice.reduce((a, b) => a + b.coinsEarned, 0),
      coinsSpent: slice.reduce((a, b) => a + b.coinsSpent, 0),
    });
  }

  // Difficulty distribution
  const difficultyCounts = { Easy: 0, Medium: 0, Hard: 0 };
  for (const t of tasksInRange) {
    if (difficultyCounts[t.difficulty] !== undefined) difficultyCounts[t.difficulty] += 1;
  }

  // Boss battle stats
  const bossStats = {
    total: bosses.length,
    active: bosses.filter((b) => b.status === 'Active').length,
    defeated: bosses.filter((b) => b.status === 'Defeated').length,
    archived: bosses.filter((b) => b.status === 'Archived').length,
    milestonesCompleted: bosses.reduce(
      (acc, b) => acc + (b.milestones || []).filter((m) => m.completed).length,
      0
    ),
    milestonesTotal: bosses.reduce((acc, b) => acc + (b.milestones || []).length, 0),
  };

  return res.status(200).json({
    success: true,
    data: {
      range,
      dailySeries,
      weeklySeries,
      xpAreaSeries,
      difficultyDistribution: [
        { label: 'Easy', value: difficultyCounts.Easy, color: '#10b981' },
        { label: 'Medium', value: difficultyCounts.Medium, color: '#f59e0b' },
        { label: 'Hard', value: difficultyCounts.Hard, color: '#ef4444' },
      ],
      bossStats,
    },
  });
});

/* ==================== HEATMAP ==================== */
const getHeatmap = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const yearAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 365);

  const [tasks, focusSessions, ledgerEntries] = await Promise.all([
    Task.find({ userId, completed: true, completedAt: { $gte: yearAgo } })
      .select('_id completed completedAt')
      .lean(),
    safeFind(
      productivityModels?.FocusSession,
      { userId, mode: 'focus', completedAt: { $gte: yearAgo } },
      '_id mode completedMinutes completedAt'
    ),
    RewardLedger.find({ userId, createdAt: { $gte: yearAgo } })
      .select('_id sourceType xp createdAt')
      .lean(),
  ]);

  const heatmap = buildHeatmapDays({ tasks, focusSessions, ledgerEntries, now });
  return res.status(200).json({ success: true, data: heatmap });
});

/* ==================== SUBJECTS BREAKDOWN ==================== */
const getSubjectsBreakdown = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { start, end } = parseDateRange(req.query.range || '30d', req.query.start, req.query.end);

  const [subjects, tasks, attendance, focusSessions] = await Promise.all([
    safeFind(productivityModels?.Subject, { userId }, 'name code color attendanceTarget'),
    Task.find({ userId, createdAt: { $lte: end } })
      .select('subject category completed completedAt')
      .lean(),
    safeFind(productivityModels?.AttendanceRecord, { userId }, 'subjectName targetPercent attendedCount totalCount color'),
    safeFind(
      productivityModels?.FocusSession,
      { userId, mode: 'focus', completedAt: { $gte: start, $lte: end } },
      'questTitle completedMinutes'
    ),
  ]);

  const map = new Map();
  const ensure = (name, color = '#6366f1') => {
    const key = (name || 'General').trim() || 'General';
    if (!map.has(key)) {
      map.set(key, {
        subject: key,
        color,
        questsCompleted: 0,
        questsPending: 0,
        attendancePct: null,
        attendedCount: 0,
        totalCount: 0,
        targetPercent: 75,
      });
    }
    return map.get(key);
  };

  for (const s of subjects) ensure(s.name, s.color);
  for (const t of tasks) {
    const entry = ensure(t.subject || t.category || 'General');
    if (t.completed && t.completedAt && new Date(t.completedAt) >= start && new Date(t.completedAt) <= end) {
      entry.questsCompleted += 1;
    } else if (!t.completed) {
      entry.questsPending += 1;
    }
  }
  for (const a of attendance) {
    const entry = ensure(a.subjectName, a.color);
    entry.attendedCount = Number(a.attendedCount || 0);
    entry.totalCount = Number(a.totalCount || 0);
    entry.targetPercent = Number(a.targetPercent || 75);
    entry.attendancePct =
      entry.totalCount > 0 ? Math.round((entry.attendedCount / entry.totalCount) * 1000) / 10 : null;
  }

  const totalFocusMinutes = focusSessions.reduce((a, b) => a + Number(b.completedMinutes || 0), 0);

  return res.status(200).json({
    success: true,
    data: {
      subjects: Array.from(map.values()).sort((a, b) => b.questsCompleted - a.questsCompleted),
      totalFocusMinutes,
    },
  });
});

/* ==================== SKILLS PROGRESSION ==================== */
const getSkills = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('skills skillPoints unlockedSkills')
    .lean();

  const branches = ['programming', 'knowledge', 'creativity', 'leadership', 'collaboration', 'research'].map(
    (key) => ({
      branch: key,
      label: key.charAt(0).toUpperCase() + key.slice(1),
      xp: user?.skills?.[key]?.xp || 0,
      stage: user?.skills?.[key]?.stage || 0,
    })
  );

  return res.status(200).json({
    success: true,
    data: {
      branches,
      skillPoints: user?.skillPoints || 0,
      unlockedSkills: user?.unlockedSkills || [],
    },
  });
});

/* ==================== MONTHLY WRAPPED ==================== */
const getWrapped = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const month = Math.min(12, Math.max(1, Number(req.query.month) || now.getMonth() + 1));
  const year = Math.min(2100, Math.max(2020, Number(req.query.year) || now.getFullYear()));

  const start = new Date(year, month - 1, 1, 0, 0, 0, 0);
  const end = new Date(year, month, 0, 23, 59, 59, 999);
  const monthName = start.toLocaleString('en-US', { month: 'long' });

  const [user, completedTasks, ledger, focusSessions, bosses] = await Promise.all([
    User.findById(userId)
      .select('username fullName level totalXP currentStreak longestStreak skills unlockedAchievements unlockedBuildings')
      .lean(),
    Task.find({ userId, completed: true, completedAt: { $gte: start, $lte: end } })
      .select('title category subject difficulty completedAt')
      .lean(),
    RewardLedger.find({ userId, createdAt: { $gte: start, $lte: end } })
      .select('xp coins skillPoints sourceType createdAt')
      .lean(),
    safeFind(
      productivityModels?.FocusSession,
      { userId, mode: 'focus', completedAt: { $gte: start, $lte: end } },
      'completedMinutes completedAt'
    ),
    safeFind(BossBattle, { userId, status: 'Defeated', defeatedAt: { $gte: start, $lte: end } }, 'name bossCharacter defeatedAt'),
  ]);

  const xpEarned = ledger.reduce((sum, l) => sum + Number(l.xp || 0), 0);
  const coinsEarned = ledger.reduce((sum, l) => sum + Number(l.coins || 0), 0);
  const focusMinutes = focusSessions.reduce((sum, s) => sum + Number(s.completedMinutes || 0), 0);

  // Most active day, subject, and category from genuine month data
  const dayCounts = new Map();
  const subjectCounts = new Map();
  const categoryCounts = new Map();

  for (const t of completedTasks) {
    const dk = toLocalDateKey(t.completedAt);
    if (dk) dayCounts.set(dk, (dayCounts.get(dk) || 0) + 1);
    if (t.subject) subjectCounts.set(t.subject, (subjectCounts.get(t.subject) || 0) + 1);
    if (t.category) categoryCounts.set(t.category, (categoryCounts.get(t.category) || 0) + 1);
  }
  for (const s of focusSessions) {
    const dk = toLocalDateKey(s.completedAt);
    if (dk) dayCounts.set(dk, (dayCounts.get(dk) || 0) + 1);
  }

  const pickTop = (map) => {
    let best = null;
    for (const [k, v] of map.entries()) {
      if (!best || v > best.count) best = { name: k, count: v };
    }
    return best;
  };

  const achievementsInMonth = (user?.unlockedAchievements || []).filter(
    (a) => a.unlockedAt && new Date(a.unlockedAt) >= start && new Date(a.unlockedAt) <= end
  );

  const skillBranches = Object.entries(user?.skills || {})
    .map(([branch, val]) => ({ branch, xp: val?.xp || 0, stage: val?.stage || 0 }))
    .sort((a, b) => b.xp - a.xp);

  return res.status(200).json({
    success: true,
    data: {
      month,
      year,
      monthName,
      studentName: user?.fullName || user?.username || 'Scholar',
      level: user?.level || 1,
      questsCompleted: completedTasks.length,
      xpEarned,
      coinsEarned,
      focusHours: Math.round((focusMinutes / 60) * 10) / 10,
      focusSessionsCount: focusSessions.length,
      mostActiveDay: pickTop(dayCounts),
      mostActiveSubject: pickTop(subjectCounts),
      favouriteCategory: pickTop(categoryCounts),
      topSkill: skillBranches[0] || null,
      skillsDeveloped: skillBranches.filter((s) => s.xp > 0 || s.stage > 0),
      bossesDefeated: bosses.map((b) => b.name),
      achievementsUnlockedCount: achievementsInMonth.length,
      unlockedBuildingsCount: (user?.unlockedBuildings || []).length,
      currentStreak: user?.currentStreak || 0,
      longestStreak: user?.longestStreak || 0,
    },
  });
});

/* ==================== RECOMMENDATIONS ==================== */
const getRecommendations = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [user, tasks, attendance, bosses, focusSessions] = await Promise.all([
    User.findById(userId).select('skills currentStreak').lean(),
    Task.find({ userId }).select('title subject category priority difficulty dueDate subtasks completed isArchived').lean(),
    safeFind(productivityModels?.AttendanceRecord, { userId }, 'subjectName targetPercent attendedCount totalCount'),
    safeFind(BossBattle, { userId }, 'name status currentHP maxHP milestones deadline'),
    safeFind(productivityModels?.FocusSession, { userId, mode: 'focus' }, 'completedMinutes completedAt'),
  ]);

  const result = generateRecommendations({ tasks, attendance, bosses, focusSessions, user });
  return res.status(200).json({ success: true, data: result });
});

/* ==================== STUDY PLANNER ==================== */
const generatePlan = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const {
    availableMinutes = 120,
    startTime = '17:00',
    focusDuration = 25,
    breakDuration = 5,
    prioritySubjects = [],
  } = req.body || {};

  const [tasks, timetableSlots] = await Promise.all([
    Task.find({ userId, completed: false, isArchived: { $ne: true } })
      .select('title subject category priority difficulty dueDate')
      .lean(),
    safeFind(productivityModels?.TimetableSlot, { userId }, 'dayOfWeek subjectName startTime endTime'),
  ]);

  const plan = generateStudyPlan({
    tasks,
    timetableSlots,
    availableMinutes,
    startTime,
    focusDuration,
    breakDuration,
    prioritySubjects,
  });

  return res.status(200).json({ success: true, data: plan });
});

const getPlans = asyncHandler(async (req, res) => {
  const data = await SavedStudyPlan.find({ userId: req.user._id })
    .sort({ dateKey: -1, createdAt: -1 })
    .limit(20)
    .lean();
  return res.status(200).json({ success: true, data });
});

const savePlan = asyncHandler(async (req, res) => {
  const { dateKey, availableMinutes, startTime, focusDuration, breakDuration, prioritySubjects, blocks, totalStudyMinutes, notes } = req.body || {};
  const resolvedDate = dateKey && /^\d{4}-\d{2}-\d{2}$/.test(dateKey) ? dateKey : toLocalDateKey();
  const safeAvailable = Math.min(720, Math.max(15, Number(availableMinutes) || 120));
  const safeBlocks = Array.isArray(blocks) ? blocks : [];
  const computedTotal = safeBlocks.reduce((acc, b) => acc + Number(b.durationMinutes || 0), 0);

  if (computedTotal > safeAvailable) {
    throw new ApiError(400, 'Planned blocks cannot exceed available study time');
  }

  const saved = await SavedStudyPlan.create({
    userId: req.user._id,
    dateKey: resolvedDate,
    availableMinutes: safeAvailable,
    startTime: startTime || '17:00',
    focusDuration: Math.min(120, Math.max(10, Number(focusDuration) || 25)),
    breakDuration: Math.min(60, Math.max(0, Number(breakDuration) || 5)),
    prioritySubjects: Array.isArray(prioritySubjects) ? prioritySubjects : [],
    blocks: safeBlocks,
    totalStudyMinutes: Number(totalStudyMinutes) || computedTotal,
    notes: notes ? String(notes).trim() : '',
  });

  return res.status(201).json({ success: true, data: saved });
});

const deletePlan = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'study plan ID');
  const deleted = await SavedStudyPlan.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!deleted) throw new ApiError(404, 'Study plan not found');
  return res.status(200).json({ success: true, message: 'Study plan deleted' });
});

/* ==================== GOALS ==================== */
const getGoals = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [goals, user, tasks, focusSessions, attendance, bosses] = await Promise.all([
    AcademicGoal.find({ userId }).sort({ status: 1, createdAt: -1 }).lean(),
    User.findById(userId).select('skills').lean(),
    Task.find({ userId, completed: true }).select('completed').lean(),
    safeFind(productivityModels?.FocusSession, { userId, mode: 'focus' }, 'mode completedMinutes'),
    safeFind(productivityModels?.AttendanceRecord, { userId }, 'attendedCount totalCount'),
    safeFind(BossBattle, { userId }, 'milestones'),
  ]);

  const enriched = goals.map((g) => {
    const progress = computeGoalProgress(g, { tasks, focusSessions, attendance, bosses, user });
    return {
      ...g,
      computedValue: progress.current,
      progressPercent: g.status === 'completed' ? 100 : progress.percentage,
    };
  });

  return res.status(200).json({ success: true, data: enriched });
});

const createGoal = asyncHandler(async (req, res) => {
  const { title, description, metricType, targetValue, currentValue, unit, skillBranch, targetDate } = req.body || {};
  if (!title || !String(title).trim()) throw new ApiError(400, 'Goal title is required');
  const numTarget = Math.max(1, Number(targetValue) || 1);

  const goal = await AcademicGoal.create({
    userId: req.user._id,
    title: String(title).trim(),
    description: description ? String(description).trim() : '',
    metricType: metricType || 'quests_completed',
    targetValue: numTarget,
    currentValue: Math.max(0, Number(currentValue) || 0),
    unit: unit ? String(unit).trim() : 'units',
    skillBranch: skillBranch || '',
    targetDate: targetDate || '',
  });

  return res.status(201).json({ success: true, data: goal });
});

const updateGoal = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'goal ID');
  const updates = {};
  for (const k of ['title', 'description', 'metricType', 'targetValue', 'currentValue', 'unit', 'skillBranch', 'targetDate', 'status']) {
    if (req.body[k] !== undefined) updates[k] = req.body[k];
  }
  if (updates.status === 'completed') {
    updates.completedAt = new Date();
  } else if (updates.status === 'active') {
    updates.completedAt = null;
  }

  const goal = await AcademicGoal.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!goal) throw new ApiError(404, 'Goal not found');
  return res.status(200).json({ success: true, data: goal });
});

const deleteGoal = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'goal ID');
  const deleted = await AcademicGoal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!deleted) throw new ApiError(404, 'Goal not found');
  return res.status(200).json({ success: true, message: 'Goal deleted' });
});

module.exports = {
  getOverview,
  getActivity,
  getHeatmap,
  getSubjectsBreakdown,
  getSkills,
  getWrapped,
  getRecommendations,
  generatePlan,
  getPlans,
  savePlan,
  deletePlan,
  getGoals,
  createGoal,
  updateGoal,
  deleteGoal,
};
