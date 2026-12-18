const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { ACHIEVEMENTS, ACADEMIC_TITLES } = require('../config/gamificationConfig');

const LEVEL_MILESTONES = [
  { level: 1, xpRequired: 0, campusUpgrade: 'Main Academic Hall & Student Residence', companionStage: 'Young Companion', title: 'Novice Scholar' },
  { level: 2, xpRequired: 100, campusUpgrade: "Scholar's Library Wing", companionStage: null, title: 'Knowledge Seeker' },
  { level: 3, xpRequired: 200, campusUpgrade: 'Campus Garden & Fountain Plaza', companionStage: null, title: null },
  { level: 5, xpRequired: 400, campusUpgrade: 'Computer Lab Tech Wing', companionStage: 'Growing Companion (Stage 2)', title: null },
  { level: 7, xpRequired: 600, campusUpgrade: 'Student Activity Centre Terrace', companionStage: null, title: null },
  { level: 10, xpRequired: 900, campusUpgrade: 'Research Centre Observatory Dome', companionStage: 'Advanced Companion (Stage 3)', title: 'Campus Legend' },
  { level: 15, xpRequired: 1400, campusUpgrade: 'Hall of Fame Grand Pillars', companionStage: null, title: null },
  { level: 20, xpRequired: 1900, campusUpgrade: 'Master University Estate', companionStage: 'Fully Evolved Companion (Stage 4)', title: null },
];

const getAchievements = asyncHandler(async (req, res) => {
  const unlockedMap = new Map(
    (req.user.unlockedAchievements || []).map((a) => [a.id, a.unlockedAt])
  );

  const list = ACHIEVEMENTS.map((a) => ({
    ...a,
    unlocked: unlockedMap.has(a.id),
    unlockedAt: unlockedMap.get(a.id) || null,
  }));

  return res.status(200).json({
    success: true,
    count: list.length,
    unlockedCount: list.filter((a) => a.unlocked).length,
    data: list,
  });
});

const getTitles = asyncHandler(async (req, res) => {
  const owned = new Set(req.user.unlockedTitles || ['Novice Scholar']);
  const titles = ACADEMIC_TITLES.map((t) => ({
    ...t,
    unlocked: owned.has(t.id),
  }));

  return res.status(200).json({
    success: true,
    data: {
      selectedTitle: req.user.selectedTitle || 'Novice Scholar',
      unlockedTitles: Array.from(owned),
      titles,
    },
  });
});

const selectTitle = asyncHandler(async (req, res) => {
  const { title } = req.body;
  if (!title) throw new ApiError(400, 'Title is required');

  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'User not found');

  const owned = new Set(user.unlockedTitles || ['Novice Scholar']);
  if (!owned.has(title)) {
    throw new ApiError(403, 'You have not unlocked this academic title yet');
  }

  user.selectedTitle = title;
  await user.save();

  return res.status(200).json({
    success: true,
    message: `Academic title updated to "${title}"`,
    user: user.toSafeObject(),
  });
});

const getRoadmap = asyncHandler(async (req, res) => {
  const user = req.user;
  return res.status(200).json({
    success: true,
    data: {
      currentLevel: user.level || 1,
      totalXP: user.totalXP || 0,
      milestones: LEVEL_MILESTONES.map((m) => ({
        ...m,
        completed: (user.level || 1) >= m.level,
      })),
    },
  });
});

module.exports = { getAchievements, getTitles, selectTitle, getRoadmap };
