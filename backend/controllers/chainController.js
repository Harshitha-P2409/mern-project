const mongoose = require('mongoose');
const QuestChain = require('../models/QuestChain');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { CHAIN_REWARDS, CATEGORY_DEFAULT_SKILL } = require('../config/gamificationConfig');

const getChains = asyncHandler(async (req, res) => {
  const chains = await QuestChain.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .populate('stages.questId', 'title completed status difficulty category')
    .lean();

  return res.status(200).json({ success: true, count: chains.length, data: chains });
});

const createChain = asyncHandler(async (req, res) => {
  const { title, description, category = 'Project', stages = [] } = req.body;
  if (!title || !String(title).trim()) {
    throw new ApiError(400, 'Quest chain title is required');
  }
  if (!Array.isArray(stages) || stages.length === 0) {
    throw new ApiError(400, 'At least one stage is required');
  }

  const chain = new QuestChain({
    userId: req.user._id,
    title: String(title).trim(),
    description: description ? String(description).trim() : '',
    category,
    bonusXP: CHAIN_REWARDS.bonusXP,
    bonusCoins: CHAIN_REWARDS.bonusCoins,
    skillPointsReward: CHAIN_REWARDS.skillPoints,
    stages: [],
  });

  const builtStages = [];
  for (const st of stages) {
    let questId = null;
    if (st.questId && mongoose.Types.ObjectId.isValid(st.questId)) {
      const existing = await Task.findOne({ _id: st.questId, userId: req.user._id });
      if (existing) {
        existing.chainId = chain._id;
        await existing.save();
        questId = existing._id;
      }
    }
    if (!questId) {
      const newTask = await Task.create({
        userId: req.user._id,
        title: String(st.title).trim(),
        category,
        skillCategory: CATEGORY_DEFAULT_SKILL[category] || 'knowledge',
        difficulty: st.difficulty || 'Medium',
        priority: 'Normal',
        chainId: chain._id,
      });
      questId = newTask._id;
    }
    builtStages.push({
      title: String(st.title).trim(),
      questId,
      completed: false,
    });
  }

  chain.stages = builtStages;
  await chain.save();

  const populated = await QuestChain.findById(chain._id)
    .populate('stages.questId', 'title completed status difficulty category')
    .lean();

  return res.status(201).json({
    success: true,
    message: 'Quest chain created!',
    data: populated,
  });
});

const updateChain = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid chain ID');
  }
  const chain = await QuestChain.findOne({ _id: id, userId: req.user._id });
  if (!chain) throw new ApiError(404, 'Quest chain not found');

  const { title, description, status, stages } = req.body;
  if (title !== undefined) chain.title = String(title).trim();
  if (description !== undefined) chain.description = String(description).trim();
  if (status === 'Archived' || status === 'Active') {
    chain.status = status === 'Active' && chain.stages.every((s) => s.completed) ? 'Completed' : status;
  }

  if (Array.isArray(stages)) {
    const updatedStages = [];
    for (const st of stages) {
      if (st._id) {
        const prev = chain.stages.id(st._id);
        if (prev) {
          prev.title = st.title ? String(st.title).trim() : prev.title;
          updatedStages.push(prev);
          continue;
        }
      }
      const newTask = await Task.create({
        userId: req.user._id,
        title: String(st.title).trim(),
        category: chain.category,
        skillCategory: CATEGORY_DEFAULT_SKILL[chain.category] || 'knowledge',
        difficulty: 'Medium',
        chainId: chain._id,
      });
      updatedStages.push({
        title: String(st.title).trim(),
        questId: newTask._id,
        completed: false,
      });
    }
    chain.stages = updatedStages;
  }

  await chain.save();
  const populated = await QuestChain.findById(chain._id)
    .populate('stages.questId', 'title completed status difficulty category')
    .lean();

  return res.status(200).json({ success: true, data: populated });
});

module.exports = { getChains, createChain, updateChain };
