const express = require('express');
const { protect } = require('../middleware/auth');
const storeController = require('../controllers/storeController');

const router = express.Router();

router.use(protect);

router.get('/catalog', storeController.getCatalog);
router.post('/purchase', storeController.purchaseItem);
router.post('/equip', storeController.equipItem);
router.post('/unequip', storeController.unequipSlot);
router.post('/restore-defaults', storeController.restoreDefaults);
router.get('/transactions', storeController.getTransactions);

router.post('/decorations', storeController.placeDecoration);
router.patch('/decorations/:id', storeController.updateDecoration);
router.delete('/decorations/:id', storeController.removeDecoration);

module.exports = router;
