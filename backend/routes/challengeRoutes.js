const express = require('express');
const router = express.Router();
const { getChallenges, claimChallenge } = require('../controllers/challengeController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getChallenges);
router.post('/:id/claim', claimChallenge);

module.exports = router;
