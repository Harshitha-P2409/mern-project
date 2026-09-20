const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Task = require('../models/Task');
const User = require('../models/User');

/**
 * @route   GET /api/tasks
 * @desc    Get all tasks for a specific user (or active tasks)
 * @query   userId, completed (optional filter)
 */
router.get('/', async (req, res) => {
  try {
    const { userId, completed } = req.query;
    const filter = {};

    if (userId) filter.userId = userId;
    if (completed !== undefined) filter.completed = completed === 'true';

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching tasks', error: error.message });
  }
});

/**
 * @route   POST /api/tasks
 * @desc    Create a new task
 * @access  Public (in production, use auth middleware)
 */
router.post('/', async (req, res) => {
  try {
    const { userId, title, category, difficulty } = req.body;

    // Basic validation
    if (!userId || !title || !difficulty) {
      return res.status(400).json({
        success: false,
        message: 'Please provide userId, title, and difficulty',
      });
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found. Please provide a valid userId.',
      });
    }

    const newTask = await Task.create({
      userId,
      title,
      category: category || 'Assignment',
      difficulty,
    });

    return res.status(201).json({
      success: true,
      message: 'Task created successfully!',
      data: newTask,
    });
  } catch (error) {
    console.error('Error creating task:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error creating task',
      error: error.message,
    });
  }
});

/**
 * @route   PATCH /api/tasks/:id/complete
 * @desc    Mark a task as completed, award XP, update user level
 * @access  Public
 */
router.patch('/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;

    // Find task
    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Prevent double completion exploit
    if (task.completed) {
      return res.status(400).json({
        success: false,
        message: 'Task is already marked as completed',
      });
    }

    // Find the associated user
    const user = await User.findById(task.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User associated with this task not found',
      });
    }

    // 1. Mark task completed
    task.completed = true;
    task.completedAt = new Date();
    await task.save();

    // 2. Calculate XP gained from difficulty
    const xpGained = Task.getXPForDifficulty(task.difficulty);

    // 3. Update user totalXP
    const previousLevel = user.level;
    user.totalXP += xpGained;

    // 4. Check level threshold (every 100 XP = 1 level up)
    // Formula: Level 1 is 0-99 XP, Level 2 is 100-199 XP, etc.
    const newLevel = Math.floor(user.totalXP / 100) + 1;
    const leveledUp = newLevel > previousLevel;
    user.level = newLevel;

    await user.save();

    return res.status(200).json({
      success: true,
      message: leveledUp
        ? `🎉 LEVEL UP! You reached Level ${newLevel}! (+${xpGained} XP)`
        : `Task completed! (+${xpGained} XP)`,
      data: {
        task,
        user: {
          _id: user._id,
          username: user.username,
          totalXP: user.totalXP,
          level: user.level,
        },
        xpGained,
        leveledUp,
        newLevel,
        previousLevel,
      },
    });
  } catch (error) {
    console.error('Error completing task:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error completing task',
      error: error.message,
    });
  }
});

/**
 * @route   DELETE /api/tasks/:id
 * @desc    Permanently delete a task by ID (XP & user level remain untouched)
 * @access  Public
 */
router.delete('/:id', async (req, res) => {
  try {
    // 1. Receive the task ID from the URL
    const { id } = req.params;

    // 2. Validate that the ID is a valid MongoDB ObjectId
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID format. Must be a 24-character hexadecimal string.',
      });
    }

    // 3. Find the task
    const task = await Task.findById(id);

    // 4. Return a proper 404 response if the task does not exist
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // 5. Delete the task permanently from MongoDB (XP and user level remain safe & untouched)
    await Task.findByIdAndDelete(id);

    // 6. Return a clear success response containing the deleted task ID/details
    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      taskId: task._id,
      data: task,
    });
  } catch (error) {
    // 7. Handle database/server errors properly
    console.error('Error deleting task:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error deleting task',
      error: error.message,
    });
  }
});

module.exports = router;
