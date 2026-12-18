const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const {
  canClaimDailyBonus,
  claimDailyBonusForUser,
  evaluateAndUnlockAchievements,
} = require('../services/gamificationService');

const ALLOWED_PROFILE_FIELDS = [
  'fullName',
  'username',
  'avatar',
  'avatarConfig',
  'collegeName',
  'department',
  'semester',
  'bio',
  'selectedCompanion',
  'companionNickname',
  'companionVisible',
  'environmentPrefs',
  'viewedUpgrades',
  'weeklyCompetitionOptIn',
  'selectedTheme',
  'soundPreferences',
  'notificationPreferences',
];

const getProfile = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
    dailyBonusAvailable: canClaimDailyBonus(req.user),
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const updates = {};
  for (const field of ALLOWED_PROFILE_FIELDS) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'No valid profile fields provided for update');
  }

  if (updates.username !== undefined) {
    const trimmed = String(updates.username).trim();
    if (trimmed.length < 3 || trimmed.length > 30) {
      throw new ApiError(400, 'Username must be between 3 and 30 characters');
    }
    const existing = await User.findOne({
      _id: { $ne: req.user._id },
      username: { $regex: new RegExp(`^${trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
    });
    if (existing) {
      throw new ApiError(409, 'This username is already taken');
    }
    updates.username = trimmed;
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (updates.selectedCompanion) {
    await evaluateAndUnlockAchievements(user);
    await user.save();
  }

  return res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user: user.toSafeObject(),
    dailyBonusAvailable: canClaimDailyBonus(user),
  });
});

const claimDailyBonus = asyncHandler(async (req, res) => {
  const result = await claimDailyBonusForUser(req.user._id);

  return res.status(200).json({
    success: true,
    message: `Daily bonus claimed! (+${result.xpGained} XP, +${result.coinsGained} Coins)`,
    data: result,
  });
});

// Admin-only user listing
const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).sort({ createdAt: -1 }).lean();
  return res.status(200).json({
    success: true,
    count: users.length,
    data: users,
  });
});

module.exports = {
  getProfile,
  updateProfile,
  claimDailyBonus,
  listUsers,
};
