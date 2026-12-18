const express = require('express');
const router = express.Router();
const {
  getAchievements,
  getTitles,
  selectTitle,
  getRoadmap,
} = require('../controllers/progressionController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/achievements', getAchievements);
router.get('/titles', getTitles);
router.patch('/titles/select', selectTitle);
router.get('/roadmap', getRoadmap);

module.exports = router;
