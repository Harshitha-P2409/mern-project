const Task = require('../models/Task');
const User = require('../models/User');
const BossBattle = require('../models/BossBattle');
const QuestChain = require('../models/QuestChain');
const RewardLedger = require('../models/RewardLedger');
const ApiError = require('../utils/ApiError');
const {
  ACHIEVEMENTS,
  ACADEMIC_TITLES,
  CATEGORY_DEFAULT_SKILL,
} = require('../config/gamificationConfig');
const { updateChallengesForCompletedQuest } = require('./challengeService');

const LEVEL_TITLES = {
  1: 'Novice Scholar',
  2: 'Junior Researcher',
  3: 'Campus Quest Leader',
  4: 'Academic Champion',
  5: "Distinguished Dean's Scholar",
};

const DAILY_BONUS_XP = 15;
const DAILY_BONUS_COINS = 10;

function toUTCDayKey(date) {
  const d = new Date(date);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

function getCalendarDayDiff(dateA, dateB) {
  if (!dateA || !dateB) return null;
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((toUTCDayKey(dateB) - toUTCDayKey(dateA)) / msPerDay);
}

function calculateLevel(totalXP) {
  return Math.floor(Math.max(0, totalXP) / 100) + 1;
}

function getTitleForLevel(level) {
  return LEVEL_TITLES[level] || `Distinguished Scholar Lvl ${level}`;
}

function applyStreakForActivity(user, now = new Date()) {
  const dayDiff = getCalendarDayDiff(user.lastActivityDate, now);

  if (dayDiff === null || dayDiff > 1) {
    user.currentStreak = 1;
  } else if (dayDiff === 1) {
    user.currentStreak = (user.currentStreak || 0) + 1;
  } else if (dayDiff === 0 && (user.currentStreak || 0) === 0) {
    user.currentStreak = 1;
  }

  user.longestStreak = Math.max(user.longestStreak || 0, user.currentStreak || 0);
  user.lastActivityDate = now;
}

function canClaimDailyBonus(user, now = new Date()) {
  if (!user.lastDailyBonusDate) return true;
  const dayDiff = getCalendarDayDiff(user.lastDailyBonusDate, now);
  return dayDiff >= 1;
}

async function recordLedgerReward({
  userId,
  sourceType,
  sourceId,
  rewardKey,
  xp = 0,
  coins = 0,
  skillPoints = 0,
  metadata = {},
}) {
  try {
    await RewardLedger.create({
      userId,
      sourceType,
      sourceId: String(sourceId),
      rewardKey,
      xp,
      coins,
      skillPoints,
      metadata,
    });
    return true;
  } catch (err) {
    if (err.code === 11000) {
      return false;
    }
    throw err;
  }
}

function checkAchievementCondition(id, user, completedTasks, extraStats = {}) {
  const catCounts = {};
  for (const t of completedTasks) {
    catCounts[t.category] = (catCounts[t.category] || 0) + 1;
  }
  const distinctCategories = Object.keys(catCounts).length;
  const streak = Math.max(user.currentStreak || 0, user.longestStreak || 0);
  const skills = user.skills || {};
  const unlockedNodesCount = (user.unlockedSkills || []).length;
  const branchesWithNodes = Object.keys(skills).filter((k) => (skills[k]?.stage || 0) >= 1).length;
  const maxSkillStage = Math.max(0, ...Object.values(skills).map((s) => s?.stage || 0));

  switch (id) {
    case 'first_quest':
      return completedTasks.length >= 1;
    case 'assignment_ace':
      return (catCounts.Assignment || 0) >= 3;
    case 'lab_specialist':
      return (catCounts.Lab || 0) >= 2;
    case 'project_builder':
      return (catCounts.Project || 0) >= 2;
    case 'knowledge_seeker':
      return (catCounts.Study || 0) >= 3;
    case 'academic_explorer':
      return distinctCategories >= 4;
    case 'century_club':
      return (user.totalXP || 0) >= 100;
    case 'rising_scholar':
      return (user.totalXP || 0) >= 250;
    case 'level_3_scholar':
      return (user.level || 1) >= 3;
    case 'level_5_scholar':
      return (user.level || 1) >= 5;
    case 'level_10_scholar':
      return (user.level || 1) >= 10;
    case 'level_20_scholar':
      return (user.level || 1) >= 20;
    case 'streak_master':
      return streak >= 3;
    case 'seven_day_streak':
      return streak >= 7;
    case 'two_week_streak':
      return streak >= 14;
    case 'monthly_milestone':
      return streak >= 30;
    case 'hard_hitter':
      return completedTasks.some((t) => t.difficulty === 'Hard');
    case 'first_boss_victory':
      return (user.bossVictories || 0) >= 1;
    case 'titan_defeater':
      return Boolean(extraStats.defeatedTitanOrHardBoss) || (user.bossVictories || 0) >= 1;
    case 'dragon_conqueror':
      return Boolean(extraStats.defeatedDragonOrOverlord) || (user.bossVictories || 0) >= 2;
    case 'five_boss_victories':
      return (user.bossVictories || 0) >= 5;
    case 'first_skill_unlock':
      return unlockedNodesCount >= 1;
    case 'programming_specialist':
      return (skills.programming?.stage || 0) >= 3;
    case 'knowledge_specialist':
      return (skills.knowledge?.stage || 0) >= 3;
    case 'multi_skill_explorer':
      return branchesWithNodes >= 3;
    case 'skill_master':
      return maxSkillStage >= 5;
    case 'first_daily_mission':
      return (user.missionsClaimed || 0) >= 1;
    case 'weekly_champion':
      return (user.challengesCompleted || 0) >= 1;
    case 'quest_chain_finisher':
      return (user.chainsCompleted || 0) >= 1;
    case 'first_campus_upgrade':
      return (user.level || 1) >= 2;
    case 'campus_architect':
      return (user.level || 1) >= 10;
    case 'companion_explorer':
      return Boolean(user.selectedCompanion);
    default:
      return false;
  }
}

async function evaluateAndUnlockAchievements(user, extraStats = {}) {
  const unlockedSet = new Set((user.unlockedAchievements || []).map((a) => a.id));
  const completedTasks = await Task.find({ userId: user._id, completed: true })
    .select('difficulty category')
    .lean();

  const newlyUnlocked = [];
  let bonusXP = 0;
  let bonusCoins = 0;

  let unlockedInPass = true;
  while (unlockedInPass) {
    unlockedInPass = false;
    for (const achievement of ACHIEVEMENTS) {
      if (unlockedSet.has(achievement.id)) continue;
      if (checkAchievementCondition(achievement.id, user, completedTasks, extraStats)) {
        unlockedSet.add(achievement.id);
        user.unlockedAchievements.push({
          id: achievement.id,
          unlockedAt: new Date(),
        });
        newlyUnlocked.push({
          id: achievement.id,
          title: achievement.title,
          rarity: achievement.rarity,
          xpReward: achievement.xpReward,
          coinReward: achievement.coinReward,
        });

        user.totalXP = (user.totalXP || 0) + achievement.xpReward;
        user.coins = (user.coins || 0) + achievement.coinReward;
        user.level = calculateLevel(user.totalXP);

        bonusXP += achievement.xpReward;
        bonusCoins += achievement.coinReward;
        unlockedInPass = true;

        await recordLedgerReward({
          userId: user._id,
          sourceType: 'ACHIEVEMENT_UNLOCKED',
          sourceId: achievement.id,
          rewardKey: `ACHIEVEMENT:${user._id}:${achievement.id}`,
          xp: achievement.xpReward,
          coins: achievement.coinReward,
        });
      }
    }
  }

  return { newlyUnlocked, bonusXP, bonusCoins };
}

async function evaluateAndUnlockTitles(user) {
  const owned = new Set(user.unlockedTitles || ['Novice Scholar']);
  const completedTasks = await Task.find({ userId: user._id, completed: true })
    .select('category')
    .lean();

  const labCount = completedTasks.filter((t) => t.category === 'Lab').length;
  const projectCount = completedTasks.filter((t) => t.category === 'Project').length;
  const skills = user.skills || {};

  const checks = {
    'Novice Scholar': true,
    'Curious Explorer': completedTasks.length >= 1,
    'Knowledge Seeker': (user.level || 1) >= 2 || (user.totalXP || 0) >= 100,
    'Code Apprentice': (skills.programming?.stage || 0) >= 1,
    'Lab Specialist': labCount >= 2,
    'Project Architect': projectCount >= 2 || (user.chainsCompleted || 0) >= 1,
    'Research Pioneer': (skills.research?.stage || 0) >= 2,
    'Algorithm Master': (skills.programming?.stage || 0) >= 3 || (user.bossVictories || 0) >= 1,
    'Quest Conqueror': (user.bossVictories || 0) >= 1,
    'Campus Legend': (user.level || 1) >= 10 || (user.unlockedAchievements || []).length >= 15,
  };

  const newlyUnlockedTitles = [];
  for (const titleObj of ACADEMIC_TITLES) {
    if (!owned.has(titleObj.id) && checks[titleObj.id]) {
      owned.add(titleObj.id);
      user.unlockedTitles.push(titleObj.id);
      newlyUnlockedTitles.push(titleObj.id);
    }
  }

  return newlyUnlockedTitles;
}

function awardSkillProgressForQuest(user, task) {
  const branch = task.skillCategory || CATEGORY_DEFAULT_SKILL[task.category] || 'knowledge';
  if (!user.skills) {
    user.skills = {};
  }
  if (!user.skills[branch]) {
    user.skills[branch] = { xp: 0, stage: 0 };
  }

  const skillXP = task.difficulty === 'Hard' ? 50 : task.difficulty === 'Medium' ? 30 : 15;
  const skillPointsEarned = task.difficulty === 'Hard' ? 2 : 1;

  user.skills[branch].xp = (user.skills[branch].xp || 0) + skillXP;
  user.skillPoints = (user.skillPoints || 0) + skillPointsEarned;
  user.markModified('skills');

  return { branch, skillXP, skillPointsEarned };
}

async function processBossProgressOnQuestComplete(user, task, now) {
  const bosses = await BossBattle.find({
    userId: user._id,
    status: 'Active',
    'milestones.questId': task._id,
  });

  if (!bosses.length) return null;

  let summary = null;
  for (const boss of bosses) {
    let hitDamage = 0;
    let milestoneHit = null;

    for (const ms of boss.milestones) {
      if (String(ms.questId) === String(task._id) && !ms.completed) {
        ms.completed = true;
        ms.completedAt = now;
        hitDamage += ms.hpDamage || 0;
        milestoneHit = ms;
      }
    }

    if (!milestoneHit) continue;

    const allDone = boss.milestones.length > 0 && boss.milestones.every((m) => m.completed);
    boss.currentHP = allDone ? 0 : Math.max(0, boss.currentHP - hitDamage);

    let defeated = false;
    let victoryXP = 0;
    let victoryCoins = 0;
    let victorySkillPoints = 0;

    if (allDone && boss.status !== 'Defeated') {
      boss.status = 'Defeated';
      boss.defeatedAt = now;
      defeated = true;

      if (!boss.rewardClaimed) {
        boss.rewardClaimed = true;
        const granted = await recordLedgerReward({
          userId: user._id,
          sourceType: 'BOSS_DEFEATED',
          sourceId: boss._id,
          rewardKey: `BOSS_VICTORY:${boss._id}`,
          xp: boss.bonusXP,
          coins: boss.bonusCoins,
          skillPoints: boss.skillPointsReward,
          metadata: { bossName: boss.name, bossCharacter: boss.bossCharacter },
        });
        if (granted) {
          victoryXP = boss.bonusXP;
          victoryCoins = boss.bonusCoins;
          victorySkillPoints = boss.skillPointsReward;
          user.totalXP = (user.totalXP || 0) + victoryXP;
          user.coins = (user.coins || 0) + victoryCoins;
          user.skillPoints = (user.skillPoints || 0) + victorySkillPoints;
          user.bossVictories = (user.bossVictories || 0) + 1;
          user.level = calculateLevel(user.totalXP);
        }
      }
    }

    await boss.save();
    summary = {
      bossId: boss._id,
      bossName: boss.name,
      bossCharacter: boss.bossCharacter,
      damageDealt: hitDamage,
      currentHP: boss.currentHP,
      maxHP: boss.maxHP,
      defeated,
      victoryXP,
      victoryCoins,
      victorySkillPoints,
    };
  }

  return summary;
}

async function processChainProgressOnQuestComplete(user, task, now) {
  const chains = await QuestChain.find({
    userId: user._id,
    status: 'Active',
    'stages.questId': task._id,
  });

  if (!chains.length) return null;

  let summary = null;
  for (const chain of chains) {
    let stageUpdated = false;
    for (const st of chain.stages) {
      if (String(st.questId) === String(task._id) && !st.completed) {
        st.completed = true;
        st.completedAt = now;
        stageUpdated = true;
      }
    }
    if (!stageUpdated) continue;

    const allDone = chain.stages.length > 0 && chain.stages.every((s) => s.completed);
    let completed = false;
    let bonusXP = 0;
    let bonusCoins = 0;
    let bonusSkillPoints = 0;

    if (allDone && chain.status !== 'Completed') {
      chain.status = 'Completed';
      chain.completedAt = now;
      completed = true;

      if (!chain.rewardClaimed) {
        chain.rewardClaimed = true;
        const granted = await recordLedgerReward({
          userId: user._id,
          sourceType: 'QUEST_CHAIN_COMPLETED',
          sourceId: chain._id,
          rewardKey: `CHAIN_COMPLETE:${chain._id}`,
          xp: chain.bonusXP,
          coins: chain.bonusCoins,
          skillPoints: chain.skillPointsReward,
        });
        if (granted) {
          bonusXP = chain.bonusXP;
          bonusCoins = chain.bonusCoins;
          bonusSkillPoints = chain.skillPointsReward;
          user.totalXP = (user.totalXP || 0) + bonusXP;
          user.coins = (user.coins || 0) + bonusCoins;
          user.skillPoints = (user.skillPoints || 0) + bonusSkillPoints;
          user.chainsCompleted = (user.chainsCompleted || 0) + 1;
          user.level = calculateLevel(user.totalXP);
        }
      }
    }

    await chain.save();
    summary = {
      chainId: chain._id,
      title: chain.title,
      completed,
      bonusXP,
      bonusCoins,
      bonusSkillPoints,
    };
  }

  return summary;
}

async function completeQuestWithRewards(userId, taskId) {
  const now = new Date();

  const task = await Task.findOneAndUpdate(
    { _id: taskId, userId, completed: false },
    {
      $set: {
        completed: true,
        status: 'Completed',
        completedAt: now,
      },
    },
    { new: true }
  );

  if (!task) {
    const existing = await Task.findById(taskId);
    if (!existing) throw new ApiError(404, 'Quest not found');
    if (String(existing.userId) !== String(userId)) {
      throw new ApiError(403, 'You do not have permission to complete this quest');
    }
    throw new ApiError(400, 'Quest is already completed');
  }

  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');

  const previousLevel = user.level || 1;
  let xpGained = 0;
  let coinsGained = 0;
  let skillPointsGained = 0;
  let newlyUnlocked = [];
  let newlyUnlockedTitles = [];
  let bossUpdate = null;
  let chainUpdate = null;
  let rewardAlreadyClaimed = false;

  const claimedTask = await Task.findOneAndUpdate(
    { _id: taskId, userId, rewardClaimed: false },
    {
      $set: {
        rewardClaimed: true,
        rewardClaimedAt: now,
      },
    },
    { new: true }
  );

  if (claimedTask) {
    const questXP = claimedTask.xpReward ?? Task.getXPForDifficulty(claimedTask.difficulty);
    const questCoins = claimedTask.coinReward ?? Task.getCoinsForDifficulty(claimedTask.difficulty);

    const skillResult = awardSkillProgressForQuest(user, claimedTask);
    skillPointsGained += skillResult.skillPointsEarned;

    await recordLedgerReward({
      userId: user._id,
      sourceType: 'QUEST_COMPLETED',
      sourceId: claimedTask._id,
      rewardKey: `QUEST:${claimedTask._id}`,
      xp: questXP,
      coins: questCoins,
      skillPoints: skillResult.skillPointsEarned,
    });

    xpGained += questXP;
    coinsGained += questCoins;

    user.totalXP = (user.totalXP || 0) + questXP;
    user.coins = (user.coins || 0) + questCoins;
    user.completedQuestCount = (user.completedQuestCount || 0) + 1;
    applyStreakForActivity(user, now);
    user.level = calculateLevel(user.totalXP);

    bossUpdate = await processBossProgressOnQuestComplete(user, claimedTask, now);
    if (bossUpdate?.defeated) {
      xpGained += bossUpdate.victoryXP;
      coinsGained += bossUpdate.victoryCoins;
      skillPointsGained += bossUpdate.victorySkillPoints;
    }

    chainUpdate = await processChainProgressOnQuestComplete(user, claimedTask, now);
    if (chainUpdate?.completed) {
      xpGained += chainUpdate.bonusXP;
      coinsGained += chainUpdate.bonusCoins;
      skillPointsGained += chainUpdate.bonusSkillPoints;
    }

    await updateChallengesForCompletedQuest(user._id, claimedTask, now);

    const extraStats = {
      defeatedTitanOrHardBoss:
        bossUpdate?.defeated && bossUpdate.bossCharacter === 'network_titan',
      defeatedDragonOrOverlord:
        bossUpdate?.defeated &&
        ['deadline_dragon', 'exam_overlord'].includes(bossUpdate.bossCharacter),
    };

    const achievementResult = await evaluateAndUnlockAchievements(user, extraStats);
    newlyUnlocked = achievementResult.newlyUnlocked;
    xpGained += achievementResult.bonusXP;
    coinsGained += achievementResult.bonusCoins;

    newlyUnlockedTitles = await evaluateAndUnlockTitles(user);
    await user.save();
  } else {
    rewardAlreadyClaimed = true;
  }

  const newLevel = user.level;
  const leveledUp = newLevel > previousLevel;

  return {
    task: claimedTask || task,
    user: user.toSafeObject(),
    xpGained,
    coinsGained,
    skillPointsGained,
    leveledUp,
    newLevel,
    previousLevel,
    newlyUnlocked,
    newlyUnlockedTitles,
    bossUpdate,
    chainUpdate,
    rewardAlreadyClaimed,
  };
}

async function claimDailyBonusForUser(userId) {
  const now = new Date();
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');

  if (!canClaimDailyBonus(user, now)) {
    throw new ApiError(400, 'Daily bonus has already been claimed today');
  }

  const previousLevel = user.level || 1;
  user.lastDailyBonusDate = now;
  user.totalXP = (user.totalXP || 0) + DAILY_BONUS_XP;
  user.coins = (user.coins || 0) + DAILY_BONUS_COINS;
  applyStreakForActivity(user, now);
  user.level = calculateLevel(user.totalXP);

  await recordLedgerReward({
    userId: user._id,
    sourceType: 'DAILY_BONUS',
    sourceId: now.toISOString().slice(0, 10),
    rewardKey: `DAILY_BONUS:${user._id}:${now.toISOString().slice(0, 10)}`,
    xp: DAILY_BONUS_XP,
    coins: DAILY_BONUS_COINS,
  });

  const achievementResult = await evaluateAndUnlockAchievements(user);
  const newlyUnlockedTitles = await evaluateAndUnlockTitles(user);
  await user.save();

  const newLevel = user.level;
  return {
    user: user.toSafeObject(),
    xpGained: DAILY_BONUS_XP + achievementResult.bonusXP,
    coinsGained: DAILY_BONUS_COINS + achievementResult.bonusCoins,
    leveledUp: newLevel > previousLevel,
    newLevel,
    previousLevel,
    newlyUnlocked: achievementResult.newlyUnlocked,
    newlyUnlockedTitles,
  };
}

async function awardFocusSessionReward(userId, session) {
  if (!session || !['focus', 'custom'].includes(session.mode)) {
    return { awarded: false, reason: 'Breaks do not grant focus rewards' };
  }
  const mins = Number(session.completedMinutes) || 0;
  if (mins < 10) {
    return { awarded: false, reason: 'Sessions under 10 minutes do not grant rewards' };
  }

  const user = await User.findById(userId);
  if (!user) return { awarded: false, reason: 'User not found' };

  // Cap rewarded focus sessions to 5 per UTC calendar day to prevent farming
  const now = new Date();
  const startOfDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const todayCount = await RewardLedger.countDocuments({
    userId: user._id,
    sourceType: 'FOCUS_SESSION_COMPLETED',
    createdAt: { $gte: startOfDay },
  });
  if (todayCount >= 5) {
    return { awarded: false, reason: 'Daily focus reward cap reached (5/day)' };
  }

  const xp = Math.min(25, Math.max(10, Math.round(mins / 2)));
  const coins = Math.min(15, Math.max(5, Math.round(mins / 4)));

  const ledger = await recordLedgerReward({
    userId: user._id,
    sourceType: 'FOCUS_SESSION_COMPLETED',
    sourceId: String(session._id),
    rewardKey: `FOCUS:${user._id}:${session._id}`,
    xp,
    coins,
    metadata: { title: `Focus Session (${mins}m)`, minutes: mins },
  });

  if (!ledger) {
    return { awarded: false, reason: 'Reward already claimed for this session' };
  }

  const previousLevel = user.level || 1;
  user.totalXP = (user.totalXP || 0) + xp;
  user.coins = (user.coins || 0) + coins;
  user.level = calculateLevel(user.totalXP);
  applyStreakForActivity(user, now);

  const ach = await evaluateAndUnlockAchievements(user);
  const titles = await evaluateAndUnlockTitles(user);
  await user.save();

  return {
    awarded: true,
    xpGained: xp + ach.bonusXP,
    coinsGained: coins + ach.bonusCoins,
    leveledUp: user.level > previousLevel,
    newLevel: user.level,
    newlyUnlocked: ach.newlyUnlocked,
    newlyUnlockedTitles: titles,
  };
}

async function awardGroupContributionReward(userId, { groupQuestId, subtaskId, projectCompleted = false }) {
  const user = await User.findById(userId);
  if (!user) return { awarded: false };

  const now = new Date();
  let totalXP = 0;
  let totalCoins = 0;

  const subLedger = await recordLedgerReward({
    userId: user._id,
    sourceType: 'GROUP_CONTRIBUTION_COMPLETED',
    sourceId: `${groupQuestId}:${subtaskId}`,
    rewardKey: `GROUP_SUB:${user._id}:${groupQuestId}:${subtaskId}`,
    xp: 15,
    coins: 10,
    metadata: { title: 'Group Quest Contribution', groupQuestId, subtaskId },
  });
  if (subLedger) {
    totalXP += 15;
    totalCoins += 10;
  }

  if (projectCompleted) {
    const completeLedger = await recordLedgerReward({
      userId: user._id,
      sourceType: 'GROUP_CONTRIBUTION_COMPLETED',
      sourceId: String(groupQuestId),
      rewardKey: `GROUP_COMPLETE:${user._id}:${groupQuestId}`,
      xp: 25,
      coins: 15,
      metadata: { title: 'Group Quest Completed', groupQuestId },
    });
    if (completeLedger) {
      totalXP += 25;
      totalCoins += 15;
    }
  }

  if (totalXP === 0 && totalCoins === 0) {
    return { awarded: false };
  }

  const previousLevel = user.level || 1;
  user.totalXP = (user.totalXP || 0) + totalXP;
  user.coins = (user.coins || 0) + totalCoins;
  user.level = calculateLevel(user.totalXP);
  applyStreakForActivity(user, now);

  const ach = await evaluateAndUnlockAchievements(user);
  const titles = await evaluateAndUnlockTitles(user);
  await user.save();

  return {
    awarded: true,
    xpGained: totalXP + ach.bonusXP,
    coinsGained: totalCoins + ach.bonusCoins,
    leveledUp: user.level > previousLevel,
    newLevel: user.level,
    newlyUnlocked: ach.newlyUnlocked,
    newlyUnlockedTitles: titles,
  };
}

async function awardFacultyAssignmentReward(userId, { assignmentId, submissionId, difficulty = 'Medium', title = 'Faculty Assignment' }) {
  const user = await User.findById(userId);
  if (!user) return { awarded: false, reason: 'Student not found' };

  const rewardTable = {
    Easy: { xp: 20, coins: 10 },
    Medium: { xp: 40, coins: 20 },
    Hard: { xp: 65, coins: 35 },
  };
  const { xp, coins } = rewardTable[difficulty] || rewardTable.Medium;

  const ledger = await recordLedgerReward({
    userId: user._id,
    sourceType: 'FACULTY_ASSIGNMENT_APPROVED',
    sourceId: String(submissionId),
    rewardKey: `FACULTY_SUB:${user._id}:${submissionId}`,
    xp,
    coins,
    metadata: { title: `Approved: ${title}`, assignmentId, submissionId, difficulty },
  });

  if (!ledger) {
    return { awarded: false, duplicate: true, reason: 'Reward already granted for this submission' };
  }

  const now = new Date();
  const previousLevel = user.level || 1;
  user.totalXP = (user.totalXP || 0) + xp;
  user.coins = (user.coins || 0) + coins;
  user.level = calculateLevel(user.totalXP);
  user.completedQuestCount = (user.completedQuestCount || 0) + 1;
  applyStreakForActivity(user, now);

  const ach = await evaluateAndUnlockAchievements(user);
  const titles = await evaluateAndUnlockTitles(user);
  await user.save();

  return {
    awarded: true,
    xpGained: xp + ach.bonusXP,
    coinsGained: coins + ach.bonusCoins,
    leveledUp: user.level > previousLevel,
    newLevel: user.level,
    newlyUnlocked: ach.newlyUnlocked,
    newlyUnlockedTitles: titles,
  };
}

module.exports = {
  LEVEL_TITLES,
  ACHIEVEMENTS,
  DAILY_BONUS_XP,
  DAILY_BONUS_COINS,
  calculateLevel,
  getTitleForLevel,
  getCalendarDayDiff,
  canClaimDailyBonus,
  applyStreakForActivity,
  recordLedgerReward,
  evaluateAndUnlockAchievements,
  evaluateAndUnlockTitles,
  completeQuestWithRewards,
  claimDailyBonusForUser,
  awardFocusSessionReward,
  awardGroupContributionReward,
  awardFacultyAssignmentReward,
};
