const mongoose = require('mongoose');
const BossBattle = require('../models/BossBattle');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { BOSS_REWARD_MAP, CATEGORY_DEFAULT_SKILL } = require('../config/gamificationConfig');

function distributeHP(maxHP, milestones) {
  const totalWeight = milestones.reduce((sum, m) => sum + (Number(m.weight) || 1), 0) || 1;
  let allocated = 0;
  return milestones.map((m, idx) => {
    const isLast = idx === milestones.length - 1;
    const dmg = isLast
      ? Math.max(1, maxHP - allocated)
      : Math.max(1, Math.round(((Number(m.weight) || 1) / totalWeight) * maxHP));
    allocated += dmg;
    return { ...m, hpDamage: dmg };
  });
}

const getBosses = asyncHandler(async (req, res) => {
  const bosses = await BossBattle.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .populate('milestones.questId', 'title completed status difficulty category')
    .lean();

  return res.status(200).json({ success: true, count: bosses.length, data: bosses });
});

const createBoss = asyncHandler(async (req, res) => {
  const {
    name,
    objective,
    subject,
    description,
    deadline,
    difficulty = 'Medium',
    bossCharacter = 'network_titan',
    milestones = [],
  } = req.body;

  if (!name || !String(name).trim()) {
    throw new ApiError(400, 'Boss name is required');
  }
  if (!Array.isArray(milestones) || milestones.length === 0) {
    throw new ApiError(400, 'At least one milestone is required to start a Boss Battle');
  }

  const rewardCfg = BOSS_REWARD_MAP[difficulty] || BOSS_REWARD_MAP.Medium;
  const weighted = distributeHP(rewardCfg.maxHP, milestones);

  const boss = new BossBattle({
    userId: req.user._id,
    name: String(name).trim(),
    objective: objective ? String(objective).trim() : '',
    subject: subject ? String(subject).trim() : '',
    description: description ? String(description).trim() : '',
    deadline: deadline || null,
    difficulty,
    bossCharacter,
    maxHP: rewardCfg.maxHP,
    currentHP: rewardCfg.maxHP,
    bonusXP: rewardCfg.bonusXP,
    bonusCoins: rewardCfg.bonusCoins,
    skillPointsReward: rewardCfg.skillPoints,
    milestones: [],
  });

  const builtMilestones = [];
  for (const ms of weighted) {
    let questId = null;
    if (ms.questId && mongoose.Types.ObjectId.isValid(ms.questId)) {
      const existing = await Task.findOne({ _id: ms.questId, userId: req.user._id });
      if (existing) {
        existing.bossId = boss._id;
        await existing.save();
        questId = existing._id;
      }
    }

    if (!questId) {
      const category = ms.category || 'Study';
      const newTask = await Task.create({
        userId: req.user._id,
        title: String(ms.title).trim(),
        subject: boss.subject,
        category,
        skillCategory: CATEGORY_DEFAULT_SKILL[category] || 'knowledge',
        difficulty: difficulty === 'Hard' ? 'Medium' : 'Easy',
        priority: 'Due Soon',
        dueDate: boss.deadline,
        questType: 'boss',
        bossId: boss._id,
      });
      questId = newTask._id;
    }

    builtMilestones.push({
      title: String(ms.title).trim(),
      weight: Number(ms.weight) || 1,
      hpDamage: ms.hpDamage,
      questId,
      completed: false,
    });
  }

  boss.milestones = builtMilestones;
  await boss.save();

  const populated = await BossBattle.findById(boss._id)
    .populate('milestones.questId', 'title completed status difficulty category')
    .lean();

  return res.status(201).json({
    success: true,
    message: 'Boss Battle initiated! Complete linked quests to deal damage.',
    data: populated,
  });
});

const updateBoss = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid boss ID');
  }
  const boss = await BossBattle.findOne({ _id: id, userId: req.user._id });
  if (!boss) {
    throw new ApiError(404, 'Boss battle not found');
  }

  const { name, objective, subject, description, deadline, status, addMilestones } = req.body;
  if (name !== undefined) boss.name = String(name).trim();
  if (objective !== undefined) boss.objective = String(objective).trim();
  if (subject !== undefined) boss.subject = String(subject).trim();
  if (description !== undefined) boss.description = String(description).trim();
  if (deadline !== undefined) boss.deadline = deadline || null;
  if (status === 'Archived' || status === 'Active') {
    boss.status = status === 'Active' && boss.currentHP === 0 ? 'Defeated' : status;
  }

  if (Array.isArray(addMilestones) && addMilestones.length > 0 && boss.status !== 'Defeated') {
    const existingQuestIds = new Set(
      (boss.milestones || []).map((m) => String(m.questId || ''))
    );

    for (const ms of addMilestones) {
      let linkedTask = null;
      if (ms.questId && mongoose.Types.ObjectId.isValid(ms.questId)) {
        if (existingQuestIds.has(String(ms.questId))) {
          throw new ApiError(409, 'This quest is already linked to the boss battle');
        }
        linkedTask = await Task.findOne({ _id: ms.questId, userId: req.user._id });
        if (!linkedTask) {
          throw new ApiError(404, 'Linked quest not found');
        }
        if (linkedTask.completed) {
          throw new ApiError(400, 'Cannot link an already completed quest');
        }
        linkedTask.bossId = boss._id;
        await linkedTask.save();
      } else {
        const cleanTitle = String(ms.title || '').trim();
        if (!cleanTitle) continue;
        linkedTask = await Task.create({
          userId: req.user._id,
          title: cleanTitle,
          subject: boss.subject || '',
          category: 'Project',
          skillCategory: CATEGORY_DEFAULT_SKILL.Project || 'programming',
          difficulty: boss.difficulty,
          priority: 'Due Soon',
          bossId: boss._id,
        });
      }

      existingQuestIds.add(String(linkedTask._id));
      boss.milestones.push({
        title: linkedTask.title,
        questId: linkedTask._id,
        weight: Number(ms.weight) || 1,
        hpDamage: 1,
        completed: false,
      });
    }

    // Redistribute remaining currentHP across incomplete milestones while preserving completed ones
    const incomplete = boss.milestones.filter((m) => !m.completed);
    if (incomplete.length > 0 && boss.currentHP > 0) {
      const distributed = distributeHP(boss.currentHP, incomplete.map((m) => ({ weight: m.weight || 1 })));
      incomplete.forEach((m, idx) => {
        m.hpDamage = distributed[idx].hpDamage;
      });
    }
  }

  await boss.save();
  const populated = await BossBattle.findById(boss._id)
    .populate('milestones.questId', 'title completed status difficulty category')
    .lean();
  return res.status(200).json({ success: true, data: populated });
});

const deleteBoss = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid boss ID');
  }
  const boss = await BossBattle.findOneAndDelete({ _id: id, userId: req.user._id });
  if (!boss) {
    throw new ApiError(404, 'Boss battle not found');
  }
  return res.status(200).json({ success: true, message: 'Boss battle deleted' });
});

module.exports = { getBosses, createBoss, updateBoss, deleteBoss };
