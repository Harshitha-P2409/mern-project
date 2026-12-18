const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { SKILL_BRANCHES, SKILL_NODES } = require('../config/gamificationConfig');
const {
  evaluateAndUnlockAchievements,
  evaluateAndUnlockTitles,
} = require('../services/gamificationService');

const getSkills = asyncHandler(async (req, res) => {
  const user = req.user;
  return res.status(200).json({
    success: true,
    data: {
      branches: SKILL_BRANCHES,
      nodes: SKILL_NODES,
      skillPoints: user.skillPoints || 0,
      unlockedSkills: user.unlockedSkills || [],
      skills: user.skills || {},
    },
  });
});

const unlockSkillNode = asyncHandler(async (req, res) => {
  const { nodeId } = req.body;
  const node = SKILL_NODES.find((n) => n.id === nodeId);
  if (!node) {
    throw new ApiError(404, 'Skill node not found');
  }

  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'User not found');

  const unlockedSet = new Set(user.unlockedSkills || []);
  if (unlockedSet.has(node.id)) {
    throw new ApiError(400, 'Skill node is already unlocked');
  }

  if (node.prerequisiteId && !unlockedSet.has(node.prerequisiteId)) {
    throw new ApiError(400, 'Unlock the previous stage in this branch first');
  }

  if ((user.skillPoints || 0) < node.requiredPoints) {
    throw new ApiError(400, `Requires ${node.requiredPoints} skill points`);
  }

  user.skillPoints -= node.requiredPoints;
  user.unlockedSkills.push(node.id);

  if (!user.skills) user.skills = {};
  if (!user.skills[node.branch]) user.skills[node.branch] = { xp: 0, stage: 0 };
  user.skills[node.branch].stage = Math.max(user.skills[node.branch].stage || 0, node.stage);
  user.markModified('skills');

  const achResult = await evaluateAndUnlockAchievements(user);
  const newlyUnlockedTitles = await evaluateAndUnlockTitles(user);
  await user.save();

  return res.status(200).json({
    success: true,
    message: `Unlocked ${node.name}!`,
    data: {
      node,
      user: user.toSafeObject(),
      newlyUnlocked: achResult.newlyUnlocked,
      newlyUnlockedTitles,
    },
  });
});

module.exports = { getSkills, unlockSkillNode };
