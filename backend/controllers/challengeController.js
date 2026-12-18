const mongoose = require('mongoose');
const ChallengeProgress = require('../models/ChallengeProgress');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { ensureActiveChallenges } = require('../services/challengeService');
const {
  calculateLevel,
  recordLedgerReward,
  evaluateAndUnlockAchievements,
  evaluateAndUnlockTitles,
} = require('../services/gamificationService');

const getChallenges = asyncHandler(async (req, res) => {
  const data = await ensureActiveChallenges(req.user._id);
  return res.status(200).json({ success: true, data });
});

const claimChallenge = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid challenge ID');
  }

  const doc = await ChallengeProgress.findOneAndUpdate(
    { _id: id, userId: req.user._id, completed: true, claimed: false },
    { $set: { claimed: true, claimedAt: new Date() } },
    { new: true }
  );

  if (!doc) {
    const existing = await ChallengeProgress.findOne({ _id: id, userId: req.user._id });
    if (!existing) throw new ApiError(404, 'Challenge not found');
    if (!existing.completed) throw new ApiError(400, 'Challenge objective not yet completed');
    throw new ApiError(400, 'Challenge reward already claimed');
  }

  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'User not found');

  const previousLevel = user.level || 1;
  await recordLedgerReward({
    userId: user._id,
    sourceType: doc.periodType === 'daily' ? 'DAILY_MISSION' : 'WEEKLY_CHALLENGE',
    sourceId: doc._id,
    rewardKey: `CHALLENGE:${user._id}:${doc.periodType}:${doc.periodKey}:${doc.missionId}`,
    xp: doc.xpReward,
    coins: doc.coinReward,
  });

  user.totalXP = (user.totalXP || 0) + doc.xpReward;
  user.coins = (user.coins || 0) + doc.coinReward;
  if (doc.periodType === 'daily') {
    user.missionsClaimed = (user.missionsClaimed || 0) + 1;
  } else {
    user.challengesCompleted = (user.challengesCompleted || 0) + 1;
  }
  user.level = calculateLevel(user.totalXP);

  const achResult = await evaluateAndUnlockAchievements(user);
  const newlyUnlockedTitles = await evaluateAndUnlockTitles(user);
  await user.save();

  return res.status(200).json({
    success: true,
    message: `Claimed +${doc.xpReward + achResult.bonusXP} XP & +${doc.coinReward + achResult.bonusCoins} Coins!`,
    data: {
      challenge: doc,
      user: user.toSafeObject(),
      xpGained: doc.xpReward + achResult.bonusXP,
      coinsGained: doc.coinReward + achResult.bonusCoins,
      leveledUp: user.level > previousLevel,
      newLevel: user.level,
      newlyUnlocked: achResult.newlyUnlocked,
      newlyUnlockedTitles,
    },
  });
});

module.exports = { getChallenges, claimChallenge };
