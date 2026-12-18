const express = require('express');
const { protect } = require('../../middleware/auth');
const ctrl = require('./controller');

const router = express.Router();

router.get('/status', ctrl.getDemoStatus);
router.post('/login', ctrl.demoLogin);
router.post('/reset', protect, ctrl.resetDemo);

module.exports = router;
