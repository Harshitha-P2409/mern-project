const express = require('express');
const router = express.Router();
const { getChains, createChain, updateChain } = require('../controllers/chainController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getChains);
router.post('/', createChain);
router.patch('/:id', updateChain);

module.exports = router;
