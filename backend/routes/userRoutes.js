const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  claimDailyBonus,
  listUsers,
} = require('../controllers/userController');
const { protect, requireRole } = require('../middleware/auth');

router.get('/profile', protect, getProfile);
router.patch('/profile', protect, updateProfile);
router.post('/daily-bonus', protect, claimDailyBonus);

// Admin-only route for user management foundation
router.get('/', protect, requireRole('ADMIN'), listUsers);

module.exports = router;
