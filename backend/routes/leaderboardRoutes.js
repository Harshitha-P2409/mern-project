const express = require('express');
const router = express.Router();
const User = require('../models/User');

/**
 * @route   GET /api/leaderboard
 * @desc    Fetch students sorted by totalXP in descending order
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 50;

    // Fetch top users, excluding sensitive fields like password
    const topUsers = await User.find({})
      .select('username totalXP level createdAt')
      .sort({ totalXP: -1, createdAt: 1 }) // Tie-break with oldest account
      .limit(limit)
      .lean();

    // Attach dynamic rank index to each user
    const leaderboard = topUsers.map((user, index) => ({
      rank: index + 1,
      _id: user._id,
      username: user.username,
      totalXP: user.totalXP,
      level: user.level,
    }));

    return res.status(200).json({
      success: true,
      count: leaderboard.length,
      data: leaderboard,
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching leaderboard',
      error: error.message,
    });
  }
});

module.exports = router;
