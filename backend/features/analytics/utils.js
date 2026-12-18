function toLocalDateKey(input = new Date()) {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getLocalDayBounds(dateKey) {
  const [y, m, d] = String(dateKey).split('-').map(Number);
  const start = new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
  const end = new Date(y, (m || 1) - 1, d || 1, 23, 59, 59, 999);
  return { start, end };
}

function parseDateRange(range = '30d', customStart, customEnd, now = new Date()) {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  let start;

  if (range === '7d') {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
  } else if (range === 'month') {
    start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  } else if (range === 'semester') {
    // Typical semester window: Jan 1 or Jul 1 of current year
    const semMonth = now.getMonth() < 6 ? 0 : 6;
    start = new Date(now.getFullYear(), semMonth, 1, 0, 0, 0, 0);
  } else if (range === 'custom' && customStart && /^\d{4}-\d{2}-\d{2}$/.test(customStart)) {
    const s = getLocalDayBounds(customStart).start;
    const e =
      customEnd && /^\d{4}-\d{2}-\d{2}$/.test(customEnd)
        ? getLocalDayBounds(customEnd).end
        : end;
    return s <= e ? { start: s, end: e, range: 'custom' } : { start: e, end: s, range: 'custom' };
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29, 0, 0, 0, 0);
  }

  return { start, end, range };
}

function toMinutes(timeStr) {
  const [h, m] = String(timeStr || '00:00').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function minutesToTime(totalMinutes) {
  const wrapped = ((Math.floor(totalMinutes) % 1440) + 1440) % 1440;
  const h = String(Math.floor(wrapped / 60)).padStart(2, '0');
  const m = String(wrapped % 60).padStart(2, '0');
  return `${h}:${m}`;
}

function buildHeatmapDays({ tasks = [], focusSessions = [], ledgerEntries = [], now = new Date() }) {
  const countMap = new Map();
  const seenEvents = new Set();

  const addEvent = (key, uniqueId, weight = 1) => {
    if (!key) return;
    if (uniqueId && seenEvents.has(uniqueId)) return;
    if (uniqueId) seenEvents.add(uniqueId);
    const prev = countMap.get(key) || { count: 0, quests: 0, focusMinutes: 0, xp: 0 };
    prev.count += weight;
    countMap.set(key, prev);
  };

  for (const t of tasks) {
    if (t.completed && t.completedAt) {
      const k = toLocalDateKey(t.completedAt);
      if (k) {
        addEvent(k, `task:${t._id}`, 1);
        const entry = countMap.get(k);
        entry.quests += 1;
      }
    }
  }

  for (const s of focusSessions) {
    if (s.mode === 'focus' && s.completedAt) {
      const k = toLocalDateKey(s.completedAt);
      if (k) {
        addEvent(k, `focus:${s._id}`, 1);
        const entry = countMap.get(k);
        entry.focusMinutes += Number(s.completedMinutes || 0);
      }
    }
  }

  for (const l of ledgerEntries) {
    const k = toLocalDateKey(l.createdAt);
    if (!k) continue;
    // Do not double-count quest completions already counted from Task
    if (l.sourceType === 'QUEST_COMPLETED') {
      const entry = countMap.get(k) || { count: 0, quests: 0, focusMinutes: 0, xp: 0 };
      entry.xp += Number(l.xp || 0);
      countMap.set(k, entry);
      continue;
    }
    addEvent(k, `ledger:${l._id}`, 1);
    const entry = countMap.get(k);
    entry.xp += Number(l.xp || 0);
  }

  const days = [];
  for (let offset = 364; offset >= 0; offset -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = toLocalDateKey(d);
    const stats = countMap.get(key) || { count: 0, quests: 0, focusMinutes: 0, xp: 0 };
    days.push({
      dateKey: key,
      dayOfWeek: d.getDay(),
      month: d.getMonth(),
      ...stats,
    });
  }

  // Compute current and longest streak from genuine activity days
  let longestStreak = 0;
  let running = 0;
  for (const day of days) {
    if (day.count > 0) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].count > 0) {
      currentStreak += 1;
    } else if (i === days.length - 1) {
      // Today hasn't had activity yet; check yesterday
      continue;
    } else {
      break;
    }
  }

  return { days, currentStreak, longestStreak };
}

/**
 * Rule-based explainable academic recommendation engine.
 * Extension point: pass results into an optional LLM ranker/rephraser in future phases.
 */
function generateRecommendations({
  tasks = [],
  attendance = [],
  bosses = [],
  focusSessions = [],
  user = {},
  now = new Date(),
}) {
  const recommendations = [];
  const todayKey = toLocalDateKey(now);
  const incompleteTasks = tasks.filter((t) => !t.completed && !t.isArchived);

  // 1. Overdue quests
  const overdue = incompleteTasks.filter((t) => t.dueDate && toLocalDateKey(t.dueDate) < todayKey);
  if (overdue.length > 0) {
    const top = overdue[0];
    recommendations.push({
      id: 'overdue-quests',
      type: 'deadline',
      priority: 'high',
      title: `Prioritize overdue quest: "${top.title}"`,
      summary: `You have ${overdue.length} overdue academic quest${overdue.length > 1 ? 's' : ''}.`,
      reason: `"${top.title}" passed its due date (${toLocalDateKey(top.dueDate)}), making it the highest-risk item for your academic timeline.`,
      actionLabel: 'Open Kanban / Quests',
      targetTab: 'activity',
      metadata: { count: overdue.length, taskId: top._id },
    });
  }

  // 2. Upcoming deadlines within 48 hours or Urgent priority
  const soonCutoff = new Date(now.getTime() + 48 * 60 * 60 * 1000);
  const urgentSoon = incompleteTasks.filter(
    (t) =>
      (t.dueDate && new Date(t.dueDate) <= soonCutoff && toLocalDateKey(t.dueDate) >= todayKey) ||
      t.priority === 'Urgent'
  );
  if (urgentSoon.length > 0) {
    const top = urgentSoon[0];
    recommendations.push({
      id: 'upcoming-urgent',
      type: 'deadline',
      priority: 'high',
      title: `Prepare for "${top.title}"`,
      summary: `${urgentSoon.length} urgent or due-within-48h task${urgentSoon.length > 1 ? 's' : ''} need immediate focus.`,
      reason: `Marked as ${top.priority} priority${top.dueDate ? ` with deadline ${toLocalDateKey(top.dueDate)}` : ''}.`,
      actionLabel: 'Plan Study Block',
      targetTab: 'planner',
      metadata: { count: urgentSoon.length, taskId: top._id },
    });
  }

  // 3. Attendance recovery
  for (const rec of attendance) {
    const total = Number(rec.totalCount || 0);
    const attended = Number(rec.attendedCount || 0);
    const target = Number(rec.targetPercent || 75);
    if (total > 0) {
      const pct = Math.round((attended / total) * 1000) / 10;
      if (pct < target) {
        const ratio = target / 100;
        const needed = target === 100 ? null : Math.max(1, Math.ceil((ratio * total - attended) / (1 - ratio)));
        recommendations.push({
          id: `attendance-${rec._id || rec.subjectName}`,
          type: 'attendance',
          priority: pct < target - 10 ? 'high' : 'medium',
          title: `Recover attendance in ${rec.subjectName} (${pct}%)`,
          summary:
            needed !== null
              ? `Attend the next ${needed} consecutive class${needed > 1 ? 'es' : ''} to reach ${target}%.`
              : `100% target cannot be recovered after absences; keep attending all remaining classes.`,
          reason: `Current attendance is ${attended}/${total} (${pct}%), which is below your ${target}% threshold.`,
          actionLabel: 'View Subjects',
          targetTab: 'subjects',
          metadata: { subject: rec.subjectName, pct, target, needed },
        });
      }
    }
  }

  // 4. Large Hard tasks without subtasks
  const largeNoSubtasks = incompleteTasks.filter(
    (t) => t.difficulty === 'Hard' && (!t.subtasks || t.subtasks.length === 0)
  );
  if (largeNoSubtasks.length > 0) {
    const sample = largeNoSubtasks[0];
    recommendations.push({
      id: 'break-down-hard',
      type: 'workload',
      priority: 'medium',
      title: `Break "${sample.title}" into smaller milestones`,
      summary: `${largeNoSubtasks.length} Hard quest${largeNoSubtasks.length > 1 ? 's' : ''} have no subtasks yet.`,
      reason: `Hard quests without subtasks increase procrastination risk; splitting into 3–4 subtasks improves completion velocity.`,
      actionLabel: 'Build Study Plan',
      targetTab: 'planner',
      metadata: { count: largeNoSubtasks.length, taskId: sample._id },
    });
  }

  // 5. Active Boss Battle milestones
  const activeBosses = bosses.filter((b) => b.status === 'Active');
  if (activeBosses.length > 0) {
    const boss = activeBosses[0];
    const remaining = (boss.milestones || []).filter((m) => !m.completed).length;
    if (remaining > 0) {
      recommendations.push({
        id: `boss-${boss._id}`,
        type: 'exam_prep',
        priority: 'medium',
        title: `Advance Boss Battle: ${boss.name}`,
        summary: `${remaining} milestone${remaining > 1 ? 's' : ''} remaining (${boss.currentHP}/${boss.maxHP} HP left).`,
        reason: `Completing boss milestones yields bonus XP, coins, and skill points while clearing major exam/project deliverables.`,
        actionLabel: 'Schedule Milestone',
        targetTab: 'planner',
        metadata: { bossId: boss._id, remaining },
      });
    }
  }

  // 6. Focus session duration suggestion based on recent 7d focus history
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const recentFocus = focusSessions.filter((s) => s.mode === 'focus' && new Date(s.completedAt) >= weekAgo);
  const avgMins =
    recentFocus.length > 0
      ? Math.round(recentFocus.reduce((acc, s) => acc + Number(s.completedMinutes || 0), 0) / recentFocus.length)
      : 0;
  recommendations.push({
    id: 'focus-cadence',
    type: 'focus',
    priority: 'low',
    title:
      avgMins >= 40
        ? 'Maintain 45-minute deep-focus blocks'
        : avgMins > 0
        ? `Step up focus blocks from ${avgMins}m to 25–30m`
        : 'Start with two 25-minute Pomodoro sessions today',
    summary:
      recentFocus.length > 0
        ? `You completed ${recentFocus.length} focus session${recentFocus.length > 1 ? 's' : ''} averaging ${avgMins}m over the last 7 days.`
        : 'No focus sessions recorded in the past 7 days.',
    reason: `Rule-based cadence calibration using your last 7 days of Focus Room logs (${recentFocus.length} sessions).`,
    actionLabel: 'Generate Daily Plan',
    targetTab: 'planner',
    metadata: { recentCount: recentFocus.length, avgMins },
  });

  // 7. Balanced workload / Skill branch suggestion
  if (user.skills) {
    const branches = Object.entries(user.skills).map(([k, v]) => ({ branch: k, xp: v?.xp || 0 }));
    branches.sort((a, b) => a.xp - b.xp);
    if (branches.length > 0 && branches[branches.length - 1].xp > branches[0].xp + 50) {
      recommendations.push({
        id: 'skill-balance',
        type: 'skills',
        priority: 'low',
        title: `Develop your ${branches[0].branch} skill branch`,
        summary: `${branches[0].branch} (${branches[0].xp} XP) trails ${branches[branches.length - 1].branch} (${branches[branches.length - 1].xp} XP).`,
        reason: `Balancing skill branches unlocks cross-disciplinary perks and rounds out your academic profile.`,
        actionLabel: 'Inspect Skills',
        targetTab: 'skills',
        metadata: { lowest: branches[0], highest: branches[branches.length - 1] },
      });
    }
  }

  return {
    recommendations,
    engine: 'deterministic-rules-v1',
    aiExtensionPoint: {
      supported: true,
      mode: 'rule-based',
      note: 'Optional future LLM ranker/summarizer can consume recommendations[].metadata without altering persistence.',
    },
  };
}

function generateStudyPlan({
  tasks = [],
  timetableSlots = [],
  availableMinutes = 120,
  startTime = '17:00',
  focusDuration = 25,
  breakDuration = 5,
  prioritySubjects = [],
  now = new Date(),
}) {
  const safeAvailable = Math.min(720, Math.max(15, Number(availableMinutes) || 120));
  const safeFocus = Math.min(120, Math.max(10, Number(focusDuration) || 25));
  const safeBreak = Math.min(60, Math.max(0, Number(breakDuration) || 5));
  const prioritySet = new Set((prioritySubjects || []).map((s) => String(s).toLowerCase().trim()).filter(Boolean));

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayDay = dayNames[now.getDay()];
  const busyIntervals = timetableSlots
    .filter((s) => s.dayOfWeek === todayDay)
    .map((s) => ({ start: toMinutes(s.startTime), end: toMinutes(s.endTime), label: s.subjectName }));

  const priorityWeights = { Urgent: 40, 'Due Soon': 25, Normal: 10, Low: 0 };
  const difficultyWeights = { Hard: 20, Medium: 10, Easy: 5 };
  const todayMs = now.getTime();

  const candidates = tasks
    .filter((t) => !t.completed && !t.isArchived)
    .map((t) => {
      let score = (priorityWeights[t.priority] || 10) + (difficultyWeights[t.difficulty] || 10);
      const reasons = [`${t.priority || 'Normal'} priority`, `${t.difficulty || 'Medium'} difficulty`];
      if (t.dueDate) {
        const diffDays = (new Date(t.dueDate).getTime() - todayMs) / (1000 * 60 * 60 * 24);
        if (diffDays <= 0) {
          score += 50;
          reasons.push('overdue');
        } else if (diffDays <= 2) {
          score += 35;
          reasons.push('due within 48h');
        } else if (diffDays <= 7) {
          score += 15;
          reasons.push('due this week');
        }
      }
      const subj = String(t.subject || t.category || '').trim();
      if (subj && prioritySet.has(subj.toLowerCase())) {
        score += 30;
        reasons.push('priority subject');
      }
      return { task: t, score, reason: reasons.join(', ') };
    })
    .sort((a, b) => b.score - a.score);

  const blocks = [];
  let cursor = toMinutes(startTime);
  let remaining = safeAvailable;
  let totalStudyMinutes = 0;
  let taskIdx = 0;

  while (remaining >= 10) {
    // Advance past any timetable conflict
    const conflict = busyIntervals.find((b) => cursor < b.end && cursor + Math.min(safeFocus, remaining) > b.start);
    if (conflict) {
      cursor = conflict.end;
      continue;
    }

    const blockDur = Math.min(safeFocus, remaining);
    if (blockDur < 10) break;

    const item = candidates.length > 0 ? candidates[taskIdx % candidates.length] : null;
    blocks.push({
      startTime: minutesToTime(cursor),
      endTime: minutesToTime(cursor + blockDur),
      type: 'focus',
      title: item ? item.task.title : 'Independent Review & Practice',
      subject: item ? item.task.subject || item.task.category || '' : prioritySubjects[0] || 'General',
      taskId: item ? item.task._id : null,
      durationMinutes: blockDur,
      reason: item ? item.reason : 'No pending tasks; allocated general study block',
    });

    cursor += blockDur;
    remaining -= blockDur;
    totalStudyMinutes += blockDur;
    taskIdx += 1;

    if (safeBreak > 0 && remaining >= safeBreak + 10) {
      blocks.push({
        startTime: minutesToTime(cursor),
        endTime: minutesToTime(cursor + safeBreak),
        type: 'break',
        title: 'Short Recovery Break',
        subject: '',
        taskId: null,
        durationMinutes: safeBreak,
        reason: 'Rest interval between focus blocks',
      });
      cursor += safeBreak;
      remaining -= safeBreak;
    }
  }

  return {
    dateKey: toLocalDateKey(now),
    availableMinutes: safeAvailable,
    startTime,
    focusDuration: safeFocus,
    breakDuration: safeBreak,
    prioritySubjects,
    blocks,
    totalStudyMinutes,
  };
}

function computeGoalProgress(goal, { tasks = [], focusSessions = [], attendance = [], bosses = [], user = {} }) {
  let current = Number(goal.currentValue || 0);
  if (goal.metricType === 'quests_completed') {
    current = tasks.filter((t) => t.completed).length;
  } else if (goal.metricType === 'focus_hours') {
    const mins = focusSessions
      .filter((s) => s.mode === 'focus')
      .reduce((acc, s) => acc + Number(s.completedMinutes || 0), 0);
    current = Math.round((mins / 60) * 10) / 10;
  } else if (goal.metricType === 'attendance_percent') {
    const total = attendance.reduce((a, r) => a + Number(r.totalCount || 0), 0);
    const attended = attendance.reduce((a, r) => a + Number(r.attendedCount || 0), 0);
    current = total > 0 ? Math.round((attended / total) * 1000) / 10 : 0;
  } else if (goal.metricType === 'boss_milestones') {
    current = bosses.reduce(
      (acc, b) => acc + (b.milestones || []).filter((m) => m.completed).length,
      0
    );
  } else if (goal.metricType === 'skill_branch' && goal.skillBranch && user.skills?.[goal.skillBranch]) {
    current = Number(user.skills[goal.skillBranch].stage || 0);
  }

  const pct = Math.min(100, Math.round((current / Math.max(1, goal.targetValue)) * 100));
  return { current, percentage: pct, reached: current >= goal.targetValue };
}

module.exports = {
  toLocalDateKey,
  getLocalDayBounds,
  parseDateRange,
  toMinutes,
  minutesToTime,
  buildHeatmapDays,
  generateRecommendations,
  generateStudyPlan,
  computeGoalProgress,
};
