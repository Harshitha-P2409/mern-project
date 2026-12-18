const express = require('express');
const router = express.Router();
const { getSkills, unlockSkillNode } = require('../controllers/skillController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getSkills);
router.post('/unlock', unlockSkillNode);

module.exports = router;
