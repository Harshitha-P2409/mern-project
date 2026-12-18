const express = require('express');
const router = express.Router();
const { protect } = require('../../middleware/auth');
const ctrl = require('./controller');

router.use(protect);

router.get('/overview', ctrl.getOverview);
router.get('/activity', ctrl.getActivity);
router.get('/heatmap', ctrl.getHeatmap);
router.get('/subjects', ctrl.getSubjectsBreakdown);
router.get('/skills', ctrl.getSkills);
router.get('/wrapped', ctrl.getWrapped);
router.get('/recommendations', ctrl.getRecommendations);

router.post('/study-planner/generate', ctrl.generatePlan);
router.get('/study-planner', ctrl.getPlans);
router.post('/study-planner', ctrl.savePlan);
router.delete('/study-planner/:id', ctrl.deletePlan);

router.get('/goals', ctrl.getGoals);
router.post('/goals', ctrl.createGoal);
router.patch('/goals/:id', ctrl.updateGoal);
router.delete('/goals/:id', ctrl.deleteGoal);

module.exports = router;
