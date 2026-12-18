const ChallengeProgress = require('../models/ChallengeProgress');
const {
  DAILY_MISSION_TEMPLATES,
  WEEKLY_CHALLENGE_TEMPLATES,
} = require('../config/gamificationConfig');

function getDailyPeriodKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function getNextDailyResetISO(date = new Date()) {
  const next = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1, 0, 0, 0));
  return next.toISOString();
}

function getISOWeekInfo(date = new Date()) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  const periodKey = `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;

  // Week start (Monday) and end (Sunday)
  const monday = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const currentDay = monday.getUTCDay() || 7;
  monday.setUTCDate(monday.getUTCDate() - (currentDay - 1));
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  sunday.setUTCHours(23, 59, 59, 999);

  return {
    periodKey,
    startDate: monday.toISOString(),
    endDate: sunday.toISOString(),
  };
}

async function ensureActiveChallenges(userId, now = new Date()) {
  const dailyKey = getDailyPeriodKey(now);
  const weekInfo = getISOWeekInfo(now);

  await Promise.all([
    ...DAILY_MISSION_TEMPLATES.map((tpl) =>
      ChallengeProgress.findOneAndUpdate(
        { userId, periodType: 'daily', periodKey: dailyKey, missionId: tpl.id },
        {
          $setOnInsert: {
            userId,
            periodType: 'daily',
            periodKey: dailyKey,
            missionId: tpl.id,
            title: tpl.title,
            description: tpl.description,
            type: tpl.type,
            target: tpl.target,
            progress: 0,
            xpReward: tpl.xpReward,
            coinReward: tpl.coinReward,
            completed: false,
            claimed: false,
          },
        },
        { upsert: true, new: true }
      )
    ),
    ...WEEKLY_CHALLENGE_TEMPLATES.map((tpl) =>
      ChallengeProgress.findOneAndUpdate(
        { userId, periodType: 'weekly', periodKey: weekInfo.periodKey, missionId: tpl.id },
        {
          $setOnInsert: {
            userId,
            periodType: 'weekly',
            periodKey: weekInfo.periodKey,
            missionId: tpl.id,
            title: tpl.title,
            description: tpl.description,
            type: tpl.type,
            target: tpl.target,
            progress: 0,
            xpReward: tpl.xpReward,
            coinReward: tpl.coinReward,
            completed: false,
            claimed: false,
          },
        },
        { upsert: true, new: true }
      )
    ),
  ]);

  const [dailyMissions, weeklyChallenges, history] = await Promise.all([
    ChallengeProgress.find({ userId, periodType: 'daily', periodKey: dailyKey }).sort({ createdAt: 1 }).lean(),
    ChallengeProgress.find({ userId, periodType: 'weekly', periodKey: weekInfo.periodKey }).sort({ createdAt: 1 }).lean(),
    ChallengeProgress.find({ userId, claimed: true, periodKey: { $nin: [dailyKey, weekInfo.periodKey] } })
      .sort({ claimedAt: -1 })
      .limit(12)
      .lean(),
  ]);

  return {
    dailyMissions,
    weeklyChallenges,
    history,
    dailyResetAt: getNextDailyResetISO(now),
    weekInfo,
  };
}

async function updateChallengesForCompletedQuest(userId, task, now = new Date()) {
  const dailyKey = getDailyPeriodKey(now);
  const weekInfo = getISOWeekInfo(now);
  await ensureActiveChallenges(userId, now);

  const docs = await ChallengeProgress.find({
    userId,
    $or: [
      { periodType: 'daily', periodKey: dailyKey },
      { periodType: 'weekly', periodKey: weekInfo.periodKey },
    ],
  });

  const updated = [];

  for (const doc of docs) {
    let nextProgress = doc.progress;
    const meta = { ...(doc.metadata || {}) };

    if (doc.type === 'quests_completed') {
      nextProgress += 1;
    } else if (doc.type === 'study_or_assignment' && ['Study', 'Assignment'].includes(task.category)) {
      nextProgress += 1;
    } else if (doc.type === 'lab_or_project' && ['Lab', 'Project'].includes(task.category)) {
      nextProgress += 1;
    } else if (doc.type === 'medium_or_hard' && ['Medium', 'Hard'].includes(task.difficulty)) {
      nextProgress += 1;
    } else if (doc.type === 'distinct_categories') {
      const seen = new Set(meta.categories || []);
      seen.add(task.category);
      meta.categories = Array.from(seen);
      nextProgress = meta.categories.length;
    } else if (doc.type === 'active_days') {
      const days = new Set(meta.days || []);
      days.add(dailyKey);
      meta.days = Array.from(days);
      nextProgress = meta.days.length;
    }

    const capped = Math.min(doc.target, nextProgress);
    if (capped !== doc.progress || JSON.stringify(meta) !== JSON.stringify(doc.metadata || {})) {
      doc.progress = capped;
      doc.metadata = meta;
      doc.markModified('metadata');
      if (capped >= doc.target) {
        doc.completed = true;
      }
      await doc.save();
      updated.push(doc);
    }
  }

  return updated;
}

module.exports = {
  getDailyPeriodKey,
  getNextDailyResetISO,
  getISOWeekInfo,
  ensureActiveChallenges,
  updateChallengesForCompletedQuest,
};
