const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../../middleware/auth');
const ctrl = require('./controller');

router.use(protect);

// Friends
router.get('/friends/search', ctrl.searchUsers);
router.get('/friends', ctrl.getFriends);
router.post('/friends/request', ctrl.sendFriendRequest);
router.post('/friends/:id/respond', ctrl.respondFriendRequest);
router.delete('/friends/:id/cancel', ctrl.cancelFriendRequest);
router.delete('/friends/:id', ctrl.removeFriend);
router.post('/friends/:userId/block', ctrl.blockUser);
router.delete('/friends/:userId/block', ctrl.unblockUser);
router.get('/friends/:userId/achievements', ctrl.getFriendAchievements);

// Study Rooms
router.get('/rooms', ctrl.getStudyRooms);
router.post('/rooms', ctrl.createStudyRoom);
router.post('/rooms/join', ctrl.joinStudyRoom);
router.post('/rooms/:id/leave', ctrl.leaveStudyRoom);
router.post('/rooms/:id/ready', ctrl.toggleReady);
router.post('/rooms/:id/timer', ctrl.controlRoomTimer);
router.post('/rooms/:id/complete', ctrl.completeRoomSession);
router.post('/rooms/:id/reactions', ctrl.sendRoomReaction);
router.post('/rooms/:id/end', ctrl.endStudyRoom);

// Squads
router.get('/squads', ctrl.getSquads);
router.post('/squads', ctrl.createSquad);
router.post('/squads/join', ctrl.joinSquad);
router.post('/squads/:id/leave', ctrl.leaveSquad);
router.delete('/squads/:id/members/:memberId', ctrl.removeSquadMember);
router.post('/squads/:id/objectives', ctrl.addSquadObjective);
router.patch('/squads/:id/objectives/:objId', ctrl.toggleSquadObjective);
router.post('/squads/:id/milestones', ctrl.addSquadMilestone);
router.patch('/squads/:id/milestones/:mileId', ctrl.toggleSquadMilestone);

// Group Quests
router.get('/group-quests', ctrl.getGroupQuests);
router.post('/group-quests', ctrl.createGroupQuest);
router.patch('/group-quests/:id/subtasks/:subId', ctrl.toggleGroupSubtask);

// Campus Events
router.get('/events', ctrl.getEvents);
router.post('/events/:id/register', ctrl.registerEvent);
router.delete('/events/:id/register', ctrl.cancelRegistration);
router.post('/events', requireRole('FACULTY', 'ADMIN'), ctrl.createEvent);
router.patch('/events/:id', requireRole('FACULTY', 'ADMIN'), ctrl.updateEvent);
router.post('/events/:id/cancel', requireRole('FACULTY', 'ADMIN'), ctrl.cancelEvent);

// Activity Feed
router.get('/feed', ctrl.getFeed);
router.post('/feed', ctrl.createFeedPost);
router.post('/feed/:id/react', ctrl.reactFeedPost);

// Notifications
router.get('/notifications', ctrl.getNotifications);
router.patch('/notifications/:id/read', ctrl.markNotificationRead);
router.post('/notifications/read-all', ctrl.markAllNotificationsRead);

module.exports = router;
