const User = require('../models/User');
const RewardLedger = require('../models/RewardLedger');
const asyncHandler = require('../utils/asyncHandler');
const { getISOWeekInfo } = require('../services/challengeService');

const getLeaderboard = asyncHandler(async (req, res) => {
  const scope = ['all', 'weekly', 'department'].includes(req.query.scope)
    ? req.query.scope
    : 'all';
  const parsedLimit = parseInt(req.query.limit, 10);
  const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 100) : 50;

  if (scope === 'weekly') {
    const weekInfo = getISOWeekInfo(new Date());
    const start = new Date(weekInfo.startDate);
    const end = new Date(weekInfo.endDate);

    const rows = await RewardLedger.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end }, xp: { $gt: 0 } } },
      { $group: { _id: '$userId', weeklyXP: { $sum: '$xp' } } },
      { $sort: { weeklyXP: -1 } },
      { $limit: limit },
    ]);

    const userIds = rows.map((r) => r._id);
    const users = await User.find({
      _id: { $in: userIds },
      role: 'STUDENT',
      weeklyCompetitionOptIn: { $ne: false },
    })
      .select('username fullName totalXP level currentStreak selectedTitle avatarConfig equippedCosmetics department createdAt')
      .lean();

    const userMap = new Map(users.map((u) => [String(u._id), u]));

    const leaderboard = rows
      .filter((r) => userMap.has(String(r._id)))
      .map((r) => {
        const u = userMap.get(String(r._id));
        return {
          _id: u._id,
          username: u.username,
          fullName: u.fullName || '',
          weeklyXP: r.weeklyXP,
          totalXP: r.weeklyXP, // Displayed score in weekly view
          allTimeXP: u.totalXP || 0,
          level: u.level || 1,
          currentStreak: u.currentStreak || 0,
          selectedTitle: u.selectedTitle || 'Novice Scholar',
          avatarConfig: u.avatarConfig || null,
          equippedCosmetics: u.equippedCosmetics || null,
          department: u.department || '',
          createdAt: u.createdAt,
        };
      })
      .sort((a, b) => b.weeklyXP - a.weeklyXP || new Date(a.createdAt) - new Date(b.createdAt))
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

    const myEntry = leaderboard.find((e) => String(e._id) === String(req.user._id)) || null;

    return res.status(200).json({
      success: true,
      scope: 'weekly',
      weekInfo,
      myRank: myEntry?.rank || null,
      myWeeklyXP: myEntry?.weeklyXP || 0,
      count: leaderboard.length,
      data: leaderboard,
    });
  }

  const filter = { role: 'STUDENT' };
  if (scope === 'department') {
    if (!req.user.department) {
      return res.status(200).json({
        success: true,
        scope: 'department',
        department: '',
        count: 0,
        data: [],
      });
    }
    filter.department = req.user.department;
  }

  const topUsers = await User.find(filter)
    .select('username fullName totalXP level currentStreak coins selectedTitle avatar avatarConfig equippedCosmetics selectedCompanion department createdAt')
    .sort({ totalXP: -1, createdAt: 1 })
    .limit(limit)
    .lean();

  const leaderboard = topUsers.map((user, index) => ({
    rank: index + 1,
    _id: user._id,
    username: user.username,
    fullName: user.fullName || '',
    totalXP: user.totalXP || 0,
    level: user.level || 1,
    currentStreak: user.currentStreak || 0,
    streak: user.currentStreak || 0,
    coins: user.coins || 0,
    selectedTitle: user.selectedTitle || 'Novice Scholar',
    avatar: user.avatar || '',
    avatarConfig: user.avatarConfig || null,
    equippedCosmetics: user.equippedCosmetics || null,
    selectedCompanion: user.selectedCompanion || null,
    department: user.department || '',
  }));

  return res.status(200).json({
    success: true,
    scope,
    department: req.user.department || '',
    count: leaderboard.length,
    data: leaderboard,
  });
});

module.exports = { getLeaderboard };
