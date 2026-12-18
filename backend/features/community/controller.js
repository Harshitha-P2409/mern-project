const mongoose = require('mongoose');
const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');
const User = require('../../models/User');
const {
  EVENT_CATEGORIES,
  Friendship,
  StudyRoom,
  Squad,
  GroupQuest,
  CampusEvent,
  ActivityPost,
  CommunityNotification,
} = require('./models');
const {
  PUBLIC_USER_FIELDS,
  generateInviteCode,
  computeServerTimerState,
  createNotification,
} = require('./utils');
const { isUserOnline } = require('./socket');

function assertId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label}`);
  }
}

/* ==================== FRIENDS ==================== */
const searchUsers = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.status(200).json({ success: true, data: [] });

  const users = await User.find({
    _id: { $ne: req.user._id },
    username: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' },
  })
    .select(PUBLIC_USER_FIELDS)
    .limit(15)
    .lean();

  const data = users.map((u) => ({
    _id: u._id,
    username: u.username,
    fullName: u.fullName,
    avatarConfig: u.avatarConfig,
    equippedCosmetics: u.equippedCosmetics,
    level: u.level,
    selectedTitle: u.selectedTitle,
    online: isUserOnline(u._id),
  }));

  return res.status(200).json({ success: true, data });
});

const getFriends = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const rows = await Friendship.find({
    $or: [{ requesterId: userId }, { recipientId: userId }],
  })
    .populate('requesterId', PUBLIC_USER_FIELDS)
    .populate('recipientId', PUBLIC_USER_FIELDS)
    .sort({ updatedAt: -1 })
    .lean();

  const accepted = [];
  const incoming = [];
  const outgoing = [];
  const blocked = [];

  for (const r of rows) {
    const isRequester = String(r.requesterId?._id) === String(userId);
    const other = isRequester ? r.recipientId : r.requesterId;
    if (!other) continue;
    const item = {
      friendshipId: r._id,
      user: {
        _id: other._id,
        username: other.username,
        fullName: other.fullName,
        avatarConfig: other.avatarConfig,
        equippedCosmetics: other.equippedCosmetics,
        level: other.level,
        selectedTitle: other.selectedTitle,
        achievementsCount: (other.unlockedAchievements || []).length,
        online: isUserOnline(other._id),
      },
      status: r.status,
      createdAt: r.createdAt,
    };

    if (r.status === 'accepted') accepted.push(item);
    else if (r.status === 'pending') {
      if (isRequester) outgoing.push(item);
      else incoming.push(item);
    } else if (r.status === 'blocked' && String(r.blockedBy) === String(userId)) {
      blocked.push(item);
    }
  }

  return res.status(200).json({ success: true, data: { accepted, incoming, outgoing, blocked } });
});

const sendFriendRequest = asyncHandler(async (req, res) => {
  const { recipientId } = req.body || {};
  assertId(recipientId, 'recipient ID');
  if (String(recipientId) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot send a friend request to yourself');
  }

  const recipient = await User.findById(recipientId).select('username').lean();
  if (!recipient) throw new ApiError(404, 'Student not found');

  const existing = await Friendship.findOne({
    $or: [
      { requesterId: req.user._id, recipientId },
      { requesterId: recipientId, recipientId: req.user._id },
    ],
  });
  if (existing) {
    if (existing.status === 'blocked') throw new ApiError(403, 'Cannot send request to this user');
    if (existing.status === 'accepted') throw new ApiError(400, 'Already friends');
    throw new ApiError(400, 'Friend request already pending');
  }

  const friendship = await Friendship.create({
    requesterId: req.user._id,
    recipientId,
    status: 'pending',
  });

  await createNotification(recipientId, {
    type: 'friend_request',
    title: 'New Friend Request',
    message: `${req.user.username} sent you a friend request.`,
    targetTab: 'friends',
    metadata: { friendshipId: friendship._id },
  });

  return res.status(201).json({ success: true, data: friendship });
});

const respondFriendRequest = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'request ID');
  const { action } = req.body || {};
  if (!['accept', 'reject'].includes(action)) throw new ApiError(400, 'Action must be accept or reject');

  const friendship = await Friendship.findById(req.params.id);
  if (!friendship || friendship.status !== 'pending') throw new ApiError(404, 'Pending request not found');
  if (String(friendship.recipientId) !== String(req.user._id)) {
    throw new ApiError(403, 'Only the recipient can respond to this request');
  }

  if (action === 'reject') {
    await Friendship.findByIdAndDelete(friendship._id);
    return res.status(200).json({ success: true, message: 'Friend request rejected' });
  }

  friendship.status = 'accepted';
  await friendship.save();

  await createNotification(friendship.requesterId, {
    type: 'friend_accepted',
    title: 'Friend Request Accepted',
    message: `${req.user.username} accepted your friend request.`,
    targetTab: 'friends',
  });

  return res.status(200).json({ success: true, data: friendship });
});

const cancelFriendRequest = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'request ID');
  const deleted = await Friendship.findOneAndDelete({
    _id: req.params.id,
    requesterId: req.user._id,
    status: 'pending',
  });
  if (!deleted) throw new ApiError(404, 'Outgoing request not found');
  return res.status(200).json({ success: true, message: 'Friend request cancelled' });
});

const removeFriend = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'friendship ID');
  const deleted = await Friendship.findOneAndDelete({
    _id: req.params.id,
    status: 'accepted',
    $or: [{ requesterId: req.user._id }, { recipientId: req.user._id }],
  });
  if (!deleted) throw new ApiError(404, 'Friendship not found');
  return res.status(200).json({ success: true, message: 'Friend removed' });
});

const blockUser = asyncHandler(async (req, res) => {
  assertId(req.params.userId, 'user ID');
  if (String(req.params.userId) === String(req.user._id)) {
    throw new ApiError(400, 'Cannot block yourself');
  }

  let doc = await Friendship.findOne({
    $or: [
      { requesterId: req.user._id, recipientId: req.params.userId },
      { requesterId: req.params.userId, recipientId: req.user._id },
    ],
  });

  if (doc) {
    doc.status = 'blocked';
    doc.blockedBy = req.user._id;
    await doc.save();
  } else {
    doc = await Friendship.create({
      requesterId: req.user._id,
      recipientId: req.params.userId,
      status: 'blocked',
      blockedBy: req.user._id,
    });
  }

  return res.status(200).json({ success: true, data: doc });
});

const unblockUser = asyncHandler(async (req, res) => {
  assertId(req.params.userId, 'user ID');
  const deleted = await Friendship.findOneAndDelete({
    status: 'blocked',
    blockedBy: req.user._id,
    $or: [{ requesterId: req.params.userId }, { recipientId: req.params.userId }],
  });
  if (!deleted) throw new ApiError(404, 'Blocked user record not found');
  return res.status(200).json({ success: true, message: 'User unblocked' });
});

const getFriendAchievements = asyncHandler(async (req, res) => {
  assertId(req.params.userId, 'user ID');
  const isFriend = await Friendship.findOne({
    status: 'accepted',
    $or: [
      { requesterId: req.user._id, recipientId: req.params.userId },
      { requesterId: req.params.userId, recipientId: req.user._id },
    ],
  }).lean();
  if (!isFriend) throw new ApiError(403, 'You can only view achievements of accepted friends');

  const friend = await User.findById(req.params.userId)
    .select('username fullName level selectedTitle unlockedAchievements')
    .lean();
  if (!friend) throw new ApiError(404, 'Friend not found');

  return res.status(200).json({ success: true, data: friend });
});

/* ==================== STUDY ROOMS ==================== */
const getStudyRooms = asyncHandler(async (req, res) => {
  const rooms = await StudyRoom.find({
    $or: [
      { hostId: req.user._id },
      { 'participants.userId': req.user._id },
    ],
  })
    .sort({ updatedAt: -1 })
    .limit(20)
    .lean();

  const data = rooms.map((r) => ({
    ...r,
    timerState: computeServerTimerState(r.timer),
  }));
  return res.status(200).json({ success: true, data });
});

const createStudyRoom = asyncHandler(async (req, res) => {
  const { name, objective, environment = 'cozy_library', isPrivate = true, durationMinutes = 25 } = req.body || {};
  if (!name || !String(name).trim()) throw new ApiError(400, 'Room name is required');

  const durationSeconds = Math.min(7200, Math.max(60, (Number(durationMinutes) || 25) * 60));
  const code = generateInviteCode(6);

  const room = await StudyRoom.create({
    hostId: req.user._id,
    name: String(name).trim(),
    code,
    objective: objective ? String(objective).trim() : 'Deep focus session',
    environment,
    isPrivate: Boolean(isPrivate),
    timer: {
      mode: 'focus',
      durationSeconds,
      isRunning: false,
      startedAt: null,
      remainingOnPause: durationSeconds,
    },
    participants: [
      {
        userId: req.user._id,
        username: req.user.username,
        avatarConfig: req.user.avatarConfig || {},
        equippedCosmetics: req.user.equippedCosmetics || {},
        ready: true,
      },
    ],
  });

  return res.status(201).json({
    success: true,
    data: { ...room.toObject(), timerState: computeServerTimerState(room.timer) },
  });
});

const joinStudyRoom = asyncHandler(async (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  if (!code) throw new ApiError(400, 'Invitation code is required');

  const room = await StudyRoom.findOne({ code, status: 'active' });
  if (!room) throw new ApiError(404, 'Active study room not found for this code');

  const exists = room.participants.some((p) => String(p.userId) === String(req.user._id));
  if (!exists) {
    room.participants.push({
      userId: req.user._id,
      username: req.user.username,
      avatarConfig: req.user.avatarConfig || {},
      equippedCosmetics: req.user.equippedCosmetics || {},
      ready: false,
    });
    await room.save();
  }

  return res.status(200).json({
    success: true,
    data: { ...room.toObject(), timerState: computeServerTimerState(room.timer) },
  });
});

const leaveStudyRoom = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'room ID');
  const room = await StudyRoom.findById(req.params.id);
  if (!room) throw new ApiError(404, 'Study room not found');

  room.participants = room.participants.filter((p) => String(p.userId) !== String(req.user._id));
  await room.save();
  return res.status(200).json({ success: true, message: 'Left study room' });
});

const toggleReady = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'room ID');
  const room = await StudyRoom.findById(req.params.id);
  if (!room) throw new ApiError(404, 'Study room not found');

  const p = room.participants.find((x) => String(x.userId) === String(req.user._id));
  if (!p) throw new ApiError(403, 'You must join this room first');
  p.ready = req.body?.ready !== undefined ? Boolean(req.body.ready) : !p.ready;
  await room.save();

  return res.status(200).json({
    success: true,
    data: { ...room.toObject(), timerState: computeServerTimerState(room.timer) },
  });
});

const controlRoomTimer = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'room ID');
  const room = await StudyRoom.findById(req.params.id);
  if (!room) throw new ApiError(404, 'Study room not found');
  if (String(room.hostId) !== String(req.user._id)) {
    throw new ApiError(403, 'Only the room host can control the timer');
  }

  const { action, mode, durationSeconds } = req.body || {};
  const nowMs = Date.now();
  const current = computeServerTimerState(room.timer, nowMs);

  if (action === 'start' || action === 'resume') {
    room.timer.isRunning = true;
    room.timer.startedAt = new Date(nowMs);
    room.timer.remainingOnPause = current.remainingSeconds || room.timer.durationSeconds;
  } else if (action === 'pause') {
    room.timer.isRunning = false;
    room.timer.startedAt = null;
    room.timer.remainingOnPause = current.remainingSeconds;
  } else if (action === 'reset' || action === 'configure') {
    const nextDur = Math.min(7200, Math.max(60, Number(durationSeconds) || room.timer.durationSeconds));
    room.timer.mode = mode === 'break' ? 'break' : 'focus';
    room.timer.durationSeconds = nextDur;
    room.timer.isRunning = false;
    room.timer.startedAt = null;
    room.timer.remainingOnPause = nextDur;
  } else {
    throw new ApiError(400, 'Invalid timer action');
  }

  await room.save();
  return res.status(200).json({
    success: true,
    data: { ...room.toObject(), timerState: computeServerTimerState(room.timer) },
  });
});

const completeRoomSession = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'room ID');
  const room = await StudyRoom.findById(req.params.id);
  if (!room) throw new ApiError(404, 'Study room not found');
  const p = room.participants.find((x) => String(x.userId) === String(req.user._id));
  if (!p) throw new ApiError(403, 'Not a participant');

  p.completedCount += 1;
  p.statusMessage = 'Completed session!';
  room.history.push({
    mode: room.timer.mode,
    durationMinutes: Math.round((room.timer.durationSeconds || 1500) / 60),
    completedByCount: room.participants.length,
  });
  await room.save();

  return res.status(200).json({
    success: true,
    data: { ...room.toObject(), timerState: computeServerTimerState(room.timer) },
  });
});

const sendRoomReaction = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'room ID');
  const { reaction } = req.body || {};
  const ALLOWED = ['clap', 'fire', 'coffee', 'sparkles', 'thumbsup'];
  if (!ALLOWED.includes(reaction)) throw new ApiError(400, 'Unsupported reaction');

  const room = await StudyRoom.findById(req.params.id);
  if (!room) throw new ApiError(404, 'Study room not found');
  if (!room.participants.some((p) => String(p.userId) === String(req.user._id))) {
    throw new ApiError(403, 'Not a participant');
  }

  room.reactions.push({ userId: req.user._id, username: req.user.username, reaction });
  if (room.reactions.length > 25) room.reactions = room.reactions.slice(-25);
  await room.save();
  return res.status(200).json({
    success: true,
    data: { ...room.toObject(), timerState: computeServerTimerState(room.timer) },
  });
});

const endStudyRoom = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'room ID');
  const room = await StudyRoom.findOneAndUpdate(
    { _id: req.params.id, hostId: req.user._id },
    { $set: { status: 'ended', 'timer.isRunning': false } },
    { new: true }
  );
  if (!room) throw new ApiError(404, 'Room not found or not host');
  return res.status(200).json({ success: true, data: room });
});

/* ==================== SQUADS ==================== */
const getSquads = asyncHandler(async (req, res) => {
  const squads = await Squad.find({ 'members.userId': req.user._id })
    .populate('members.userId', PUBLIC_USER_FIELDS)
    .sort({ updatedAt: -1 })
    .lean();
  return res.status(200).json({ success: true, data: squads });
});

const createSquad = asyncHandler(async (req, res) => {
  const { name, description, color = '#6366f1', icon = 'shield' } = req.body || {};
  if (!name || !String(name).trim()) throw new ApiError(400, 'Squad name is required');

  const squad = await Squad.create({
    name: String(name).trim(),
    description: description ? String(description).trim() : '',
    color,
    icon,
    inviteCode: generateInviteCode(6),
    ownerId: req.user._id,
    members: [{ userId: req.user._id, role: 'owner' }],
  });

  const populated = await Squad.findById(squad._id).populate('members.userId', PUBLIC_USER_FIELDS).lean();
  return res.status(201).json({ success: true, data: populated });
});

const joinSquad = asyncHandler(async (req, res) => {
  const inviteCode = String(req.body?.inviteCode || '').trim().toUpperCase();
  if (!inviteCode) throw new ApiError(400, 'Squad invite code is required');

  const squad = await Squad.findOne({ inviteCode });
  if (!squad) throw new ApiError(404, 'Squad not found');

  const already = squad.members.some((m) => String(m.userId) === String(req.user._id));
  if (!already) {
    squad.members.push({ userId: req.user._id, role: 'member' });
    await squad.save();
  }
  const populated = await Squad.findById(squad._id).populate('members.userId', PUBLIC_USER_FIELDS).lean();
  return res.status(200).json({ success: true, data: populated });
});

const leaveSquad = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'squad ID');
  const squad = await Squad.findById(req.params.id);
  if (!squad) throw new ApiError(404, 'Squad not found');
  if (String(squad.ownerId) === String(req.user._id)) {
    throw new ApiError(400, 'Squad owner cannot leave; delete or transfer ownership first');
  }
  squad.members = squad.members.filter((m) => String(m.userId) !== String(req.user._id));
  await squad.save();
  return res.status(200).json({ success: true, message: 'Left squad' });
});

const removeSquadMember = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'squad ID');
  assertId(req.params.memberId, 'member ID');
  const squad = await Squad.findById(req.params.id);
  if (!squad) throw new ApiError(404, 'Squad not found');
  if (String(squad.ownerId) !== String(req.user._id)) {
    throw new ApiError(403, 'Only squad owner can manage members');
  }
  if (String(req.params.memberId) === String(squad.ownerId)) {
    throw new ApiError(400, 'Cannot remove the squad owner');
  }
  squad.members = squad.members.filter((m) => String(m.userId) !== String(req.params.memberId));
  await squad.save();
  return res.status(200).json({ success: true, data: squad });
});

const addSquadObjective = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'squad ID');
  const { title, targetDate } = req.body || {};
  if (!title || !String(title).trim()) throw new ApiError(400, 'Objective title is required');
  const squad = await Squad.findOne({ _id: req.params.id, 'members.userId': req.user._id });
  if (!squad) throw new ApiError(404, 'Squad not found');
  squad.objectives.push({ title: String(title).trim(), targetDate: targetDate || '' });
  await squad.save();
  return res.status(201).json({ success: true, data: squad });
});

const toggleSquadObjective = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'squad ID');
  const squad = await Squad.findOne({ _id: req.params.id, 'members.userId': req.user._id });
  if (!squad) throw new ApiError(404, 'Squad not found');
  const obj = squad.objectives.id(req.params.objId);
  if (!obj) throw new ApiError(404, 'Objective not found');
  obj.completed = !obj.completed;
  await squad.save();
  return res.status(200).json({ success: true, data: squad });
});

const addSquadMilestone = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'squad ID');
  const { title } = req.body || {};
  if (!title || !String(title).trim()) throw new ApiError(400, 'Milestone title is required');
  const squad = await Squad.findOne({ _id: req.params.id, 'members.userId': req.user._id });
  if (!squad) throw new ApiError(404, 'Squad not found');
  squad.milestones.push({ title: String(title).trim() });
  await squad.save();
  return res.status(201).json({ success: true, data: squad });
});

const toggleSquadMilestone = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'squad ID');
  const squad = await Squad.findOne({ _id: req.params.id, 'members.userId': req.user._id });
  if (!squad) throw new ApiError(404, 'Squad not found');
  const mile = squad.milestones.id(req.params.mileId);
  if (!mile) throw new ApiError(404, 'Milestone not found');
  mile.completed = !mile.completed;
  mile.completedAt = mile.completed ? new Date() : null;
  await squad.save();
  return res.status(200).json({ success: true, data: squad });
});

/* ==================== GROUP QUESTS ==================== */
const getGroupQuests = asyncHandler(async (req, res) => {
  const squads = await Squad.find({ 'members.userId': req.user._id }).select('_id').lean();
  const squadIds = squads.map((s) => s._id);
  const quests = await GroupQuest.find({ squadId: { $in: squadIds } })
    .populate('subtasks.assignedTo', 'username fullName')
    .sort({ status: 1, createdAt: -1 })
    .lean();
  return res.status(200).json({ success: true, data: quests });
});

const createGroupQuest = asyncHandler(async (req, res) => {
  const { squadId, title, description, deadline, subtasks = [] } = req.body || {};
  assertId(squadId, 'squad ID');
  if (!title || !String(title).trim()) throw new ApiError(400, 'Group quest title is required');

  const squad = await Squad.findOne({ _id: squadId, 'members.userId': req.user._id }).lean();
  if (!squad) throw new ApiError(403, 'You must be a member of the squad');

  const memberIds = new Set(squad.members.map((m) => String(m.userId)));
  const cleanSubtasks = (Array.isArray(subtasks) ? subtasks : [])
    .filter((s) => s && s.title && String(s.title).trim())
    .map((s) => ({
      title: String(s.title).trim(),
      assignedTo:
        s.assignedTo && memberIds.has(String(s.assignedTo)) ? s.assignedTo : null,
    }));

  const quest = await GroupQuest.create({
    squadId,
    createdBy: req.user._id,
    title: String(title).trim(),
    description: description ? String(description).trim() : '',
    deadline: deadline || '',
    subtasks: cleanSubtasks,
  });

  // Notify assigned members
  for (const st of cleanSubtasks) {
    if (st.assignedTo && String(st.assignedTo) !== String(req.user._id)) {
      await createNotification(st.assignedTo, {
        type: 'group_quest_assigned',
        title: 'Assigned Group Subtask',
        message: `${req.user.username} assigned "${st.title}" in ${quest.title}.`,
        targetTab: 'quests',
        metadata: { groupQuestId: quest._id },
      });
    }
  }

  return res.status(201).json({ success: true, data: quest });
});

const toggleGroupSubtask = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'group quest ID');
  const quest = await GroupQuest.findById(req.params.id);
  if (!quest) throw new ApiError(404, 'Group quest not found');

  const squad = await Squad.findOne({ _id: quest.squadId, 'members.userId': req.user._id }).lean();
  if (!squad) throw new ApiError(403, 'Not a member of this squad');

  const sub = quest.subtasks.id(req.params.subId);
  if (!sub) throw new ApiError(404, 'Subtask not found');

  const isOwner = String(squad.ownerId) === String(req.user._id);
  const isCreator = String(quest.createdBy) === String(req.user._id);
  const isAssignee = sub.assignedTo && String(sub.assignedTo) === String(req.user._id);

  // Enforce permission: assigned member or squad owner/creator
  if (sub.assignedTo && !isAssignee && !isOwner && !isCreator) {
    throw new ApiError(403, 'You cannot modify another member\'s assigned work');
  }

  sub.completed = !sub.completed;
  sub.completedAt = sub.completed ? new Date() : null;
  sub.completedBy = sub.completed ? req.user._id : null;

  if (sub.completed) {
    const c = quest.contributions.find((x) => String(x.userId) === String(req.user._id));
    if (c) c.count += 1;
    else quest.contributions.push({ userId: req.user._id, count: 1 });
  }

  const allDone = quest.subtasks.length > 0 && quest.subtasks.every((s) => s.completed);
  const justCompleted = allDone && quest.status !== 'completed';
  quest.status = allDone ? 'completed' : 'active';
  quest.completedAt = allDone ? new Date() : null;

  await quest.save();

  if (justCompleted) {
    for (const m of squad.members) {
      await createNotification(m.userId, {
        type: 'group_project_completed',
        title: 'Group Quest Completed!',
        message: `"${quest.title}" has been completed by your squad.`,
        targetTab: 'quests',
        metadata: { groupQuestId: quest._id },
      });
    }
  }

  let reward = null;
  if (sub.completed) {
    const { awardGroupContributionReward } = require('../../services/gamificationService');
    reward = await awardGroupContributionReward(req.user._id, {
      groupQuestId: quest._id,
      subtaskId: sub._id,
      projectCompleted: justCompleted,
    });
  }

  return res.status(200).json({
    success: true,
    data: quest,
    reward,
    gamificationHook: sub.completed
      ? {
          event: 'GROUP_CONTRIBUTION_COMPLETED',
          userId: req.user._id,
          groupQuestId: quest._id,
          subtaskId: sub._id,
          projectCompleted: justCompleted,
        }
      : null,
  });
});

/* ==================== CAMPUS EVENTS ==================== */
const getEvents = asyncHandler(async (req, res) => {
  const { category, q } = req.query;
  const filter = {};
  if (category && EVENT_CATEGORIES.includes(category)) filter.category = category;
  if (q && String(q).trim()) {
    filter.title = { $regex: String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  }

  const events = await CampusEvent.find(filter).sort({ eventDate: 1 }).lean();
  const data = events.map((ev) => ({
    ...ev,
    registeredCount: (ev.registrations || []).length,
    isRegistered: (ev.registrations || []).some((r) => String(r.userId) === String(req.user._id)),
    registrations: undefined, // privacy: don't expose all registrants list to students
  }));

  return res.status(200).json({ success: true, data });
});

const registerEvent = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'event ID');
  const ev = await CampusEvent.findById(req.params.id);
  if (!ev || ev.status !== 'upcoming') throw new ApiError(404, 'Upcoming event not found');

  if (ev.registrations.some((r) => String(r.userId) === String(req.user._id))) {
    throw new ApiError(400, 'You are already registered for this event');
  }
  if (ev.registrations.length >= ev.capacity) {
    throw new ApiError(400, 'Event has reached capacity');
  }
  if (ev.registrationDeadline) {
    const todayKey = new Date().toISOString().slice(0, 10);
    if (todayKey > ev.registrationDeadline) {
      throw new ApiError(400, 'Registration deadline has passed');
    }
  }

  ev.registrations.push({ userId: req.user._id });
  await ev.save();
  return res.status(200).json({ success: true, message: 'Registered for event' });
});

const cancelRegistration = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'event ID');
  const ev = await CampusEvent.findById(req.params.id);
  if (!ev) throw new ApiError(404, 'Event not found');
  ev.registrations = ev.registrations.filter((r) => String(r.userId) !== String(req.user._id));
  await ev.save();
  return res.status(200).json({ success: true, message: 'Registration cancelled' });
});

const createEvent = asyncHandler(async (req, res) => {
  const { title, description, category, location, eventDate, startTime, endTime, registrationDeadline, capacity } = req.body || {};
  if (!title || !eventDate) throw new ApiError(400, 'Event title and date are required');
  const ev = await CampusEvent.create({
    createdBy: req.user._id,
    title: String(title).trim(),
    description: description ? String(description).trim() : '',
    category: category || 'Technical workshops',
    location: location || 'Main Auditorium',
    eventDate,
    startTime: startTime || '10:00',
    endTime: endTime || '12:00',
    registrationDeadline: registrationDeadline || '',
    capacity: Math.max(1, Number(capacity) || 100),
  });
  return res.status(201).json({ success: true, data: ev });
});

const updateEvent = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'event ID');
  const updates = {};
  for (const k of ['title', 'description', 'category', 'location', 'eventDate', 'startTime', 'endTime', 'registrationDeadline', 'capacity', 'status']) {
    if (req.body[k] !== undefined) updates[k] = req.body[k];
  }
  const ev = await CampusEvent.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true, runValidators: true });
  if (!ev) throw new ApiError(404, 'Event not found');
  return res.status(200).json({ success: true, data: ev });
});

const cancelEvent = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'event ID');
  const ev = await CampusEvent.findByIdAndUpdate(req.params.id, { $set: { status: 'cancelled' } }, { new: true });
  if (!ev) throw new ApiError(404, 'Event not found');
  return res.status(200).json({ success: true, data: ev });
});

/* ==================== ACTIVITY FEED ==================== */
const getFeed = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [friendships, squads] = await Promise.all([
    Friendship.find({
      status: 'accepted',
      $or: [{ requesterId: userId }, { recipientId: userId }],
    }).lean(),
    Squad.find({ 'members.userId': userId }).select('_id').lean(),
  ]);

  const friendIds = friendships.map((f) =>
    String(f.requesterId) === String(userId) ? f.recipientId : f.requesterId
  );
  const squadIds = squads.map((s) => s._id);

  const posts = await ActivityPost.find({
    $or: [
      { userId },
      { visibility: 'public' },
      { visibility: 'friends', userId: { $in: friendIds } },
      { visibility: 'squad', squadId: { $in: squadIds } },
    ],
  })
    .populate('userId', 'username fullName avatarConfig equippedCosmetics level')
    .sort({ createdAt: -1 })
    .limit(40)
    .lean();

  return res.status(200).json({ success: true, data: posts });
});

const createFeedPost = asyncHandler(async (req, res) => {
  const { type = 'milestone', title, description, visibility = 'friends', squadId } = req.body || {};
  if (!title || !String(title).trim()) throw new ApiError(400, 'Post title is required');
  const post = await ActivityPost.create({
    userId: req.user._id,
    type,
    title: String(title).trim(),
    description: description ? String(description).trim() : '',
    visibility,
    squadId: squadId && mongoose.Types.ObjectId.isValid(squadId) ? squadId : null,
  });
  const populated = await ActivityPost.findById(post._id)
    .populate('userId', 'username fullName avatarConfig equippedCosmetics level')
    .lean();
  return res.status(201).json({ success: true, data: populated });
});

const reactFeedPost = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'post ID');
  const { type = 'clap' } = req.body || {};
  const post = await ActivityPost.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');

  const existing = post.reactions.find((r) => String(r.userId) === String(req.user._id));
  if (existing) existing.type = type;
  else post.reactions.push({ userId: req.user._id, type });

  await post.save();
  return res.status(200).json({ success: true, data: post });
});

/* ==================== NOTIFICATIONS ==================== */
const getNotifications = asyncHandler(async (req, res) => {
  const items = await CommunityNotification.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(40)
    .lean();
  const unreadCount = items.filter((i) => !i.read).length;
  return res.status(200).json({ success: true, data: { items, unreadCount } });
});

const markNotificationRead = asyncHandler(async (req, res) => {
  assertId(req.params.id, 'notification ID');
  const doc = await CommunityNotification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: { read: true } },
    { new: true }
  );
  if (!doc) throw new ApiError(404, 'Notification not found');
  return res.status(200).json({ success: true, data: doc });
});

const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await CommunityNotification.updateMany({ userId: req.user._id, read: false }, { $set: { read: true } });
  return res.status(200).json({ success: true, message: 'All notifications marked as read' });
});

module.exports = {
  searchUsers,
  getFriends,
  sendFriendRequest,
  respondFriendRequest,
  cancelFriendRequest,
  removeFriend,
  blockUser,
  unblockUser,
  getFriendAchievements,
  getStudyRooms,
  createStudyRoom,
  joinStudyRoom,
  leaveStudyRoom,
  toggleReady,
  controlRoomTimer,
  completeRoomSession,
  sendRoomReaction,
  endStudyRoom,
  getSquads,
  createSquad,
  joinSquad,
  leaveSquad,
  removeSquadMember,
  addSquadObjective,
  toggleSquadObjective,
  addSquadMilestone,
  toggleSquadMilestone,
  getGroupQuests,
  createGroupQuest,
  toggleGroupSubtask,
  getEvents,
  registerEvent,
  cancelRegistration,
  createEvent,
  updateEvent,
  cancelEvent,
  getFeed,
  createFeedPost,
  reactFeedPost,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};
