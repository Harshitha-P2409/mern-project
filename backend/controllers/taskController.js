const mongoose = require('mongoose');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { completeQuestWithRewards } = require('../services/gamificationService');
const { CATEGORY_DEFAULT_SKILL } = require('../config/gamificationConfig');

function assertValidObjectId(id) {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid quest ID format');
  }
}

const getTasks = asyncHandler(async (req, res) => {
  const { status, category, difficulty, priority, completed, search } = req.query;
  const filter = { userId: req.user._id };

  if (status) filter.status = status;
  if (category && category !== 'All') filter.category = category;
  if (difficulty) filter.difficulty = difficulty;
  if (priority) filter.priority = priority;
  if (completed !== undefined) filter.completed = completed === 'true';
  if (search && String(search).trim()) {
    const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { subject: { $regex: escaped, $options: 'i' } },
      { description: { $regex: escaped, $options: 'i' } },
    ];
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  return res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks,
  });
});

const getTaskById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidObjectId(id);

  const task = await Task.findById(id);
  if (!task) {
    throw new ApiError(404, 'Quest not found');
  }
  if (String(task.userId) !== String(req.user._id)) {
    throw new ApiError(403, 'You do not have permission to view this quest');
  }

  return res.status(200).json({
    success: true,
    data: task,
  });
});

const createTask = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    subject,
    category,
    difficulty,
    priority,
    urgency,
    dueDate,
    subtasks,
    status,
    skillCategory,
  } = req.body;

  if (!title || !String(title).trim()) {
    throw new ApiError(400, 'Quest title is required');
  }

  const normalizedCategory = category || 'Assignment';
  const normalizedDifficulty = difficulty || 'Medium';
  const allowedCreateStatuses = ['Pending', 'In Progress'];
  const initialStatus = allowedCreateStatuses.includes(status) ? status : 'Pending';

  const newTask = await Task.create({
    userId: req.user._id,
    title: String(title).trim(),
    description: description ? String(description).trim() : '',
    subject: subject ? String(subject).trim() : '',
    category: normalizedCategory,
    skillCategory: skillCategory || CATEGORY_DEFAULT_SKILL[normalizedCategory] || 'knowledge',
    difficulty: normalizedDifficulty,
    priority: priority || urgency || 'Normal',
    status: initialStatus,
    dueDate: dueDate || null,
    subtasks: Array.isArray(subtasks) ? subtasks : [],
    xpReward: Task.getXPForDifficulty(normalizedDifficulty),
    coinReward: Task.getCoinsForDifficulty(normalizedDifficulty),
  });

  return res.status(201).json({
    success: true,
    message: 'Quest created successfully!',
    data: newTask,
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidObjectId(id);

  const task = await Task.findById(id);
  if (!task) {
    throw new ApiError(404, 'Quest not found');
  }
  if (String(task.userId) !== String(req.user._id)) {
    throw new ApiError(403, 'You do not have permission to modify this quest');
  }

  const {
    title,
    description,
    subject,
    category,
    difficulty,
    priority,
    urgency,
    dueDate,
    subtasks,
    status,
  } = req.body;

  if (title !== undefined) task.title = String(title).trim();
  if (description !== undefined) task.description = String(description).trim();
  if (subject !== undefined) task.subject = String(subject).trim();
  if (category !== undefined) task.category = category;
  if (difficulty !== undefined) {
    task.difficulty = difficulty;
    task.xpReward = Task.getXPForDifficulty(difficulty);
    task.coinReward = Task.getCoinsForDifficulty(difficulty);
  }
  if (priority !== undefined || urgency !== undefined) {
    task.priority = priority || urgency;
  }
  if (dueDate !== undefined) task.dueDate = dueDate || null;
  if (subtasks !== undefined) {
    if (!Array.isArray(subtasks)) {
      throw new ApiError(400, 'Subtasks must be an array');
    }
    task.subtasks = subtasks;
  }
  if (status !== undefined) {
    if (status === 'Completed') {
      throw new ApiError(400, 'Use /complete endpoint to mark a quest as completed');
    }
    task.status = status;
    if (status === 'Pending' || status === 'In Progress') {
      task.completed = false;
      task.completedAt = null;
    }
  }

  await task.save();

  return res.status(200).json({
    success: true,
    message: 'Quest updated successfully',
    data: task,
  });
});

const completeTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidObjectId(id);

  const result = await completeQuestWithRewards(req.user._id, id);

  return res.status(200).json({
    success: true,
    message: result.rewardAlreadyClaimed
      ? 'Quest marked as completed (rewards already claimed previously).'
      : result.leveledUp
      ? `🎉 LEVEL UP! You reached Level ${result.newLevel}! (+${result.xpGained} XP)`
      : `Quest completed! (+${result.xpGained} XP, +${result.coinsGained} Coins)`,
    data: result,
  });
});

const reopenTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidObjectId(id);

  const task = await Task.findById(id);
  if (!task) {
    throw new ApiError(404, 'Quest not found');
  }
  if (String(task.userId) !== String(req.user._id)) {
    throw new ApiError(403, 'You do not have permission to reopen this quest');
  }
  if (!task.completed && task.status !== 'Completed' && task.status !== 'Archived') {
    throw new ApiError(400, 'Quest is already active');
  }

  // Reopen quest without resetting rewardClaimed so it cannot be farmed for duplicate XP/coins
  task.completed = false;
  task.status = 'Pending';
  task.completedAt = null;
  await task.save();

  return res.status(200).json({
    success: true,
    message: 'Quest reopened',
    data: task,
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidObjectId(id);

  const task = await Task.findById(id);
  if (!task) {
    throw new ApiError(404, 'Quest not found');
  }
  if (String(task.userId) !== String(req.user._id)) {
    throw new ApiError(403, 'You do not have permission to delete this quest');
  }

  await Task.findByIdAndDelete(id);

  return res.status(200).json({
    success: true,
    message: 'Quest deleted successfully',
    taskId: task._id,
    data: task,
  });
});

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  completeTask,
  reopenTask,
  deleteTask,
};
