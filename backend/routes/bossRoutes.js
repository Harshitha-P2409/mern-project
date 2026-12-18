const express = require('express');
const router = express.Router();
const { getBosses, createBoss, updateBoss, deleteBoss } = require('../controllers/bossController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getBosses);
router.post('/', createBoss);
router.patch('/:id', updateBoss);
router.delete('/:id', deleteBoss);

module.exports = router;
