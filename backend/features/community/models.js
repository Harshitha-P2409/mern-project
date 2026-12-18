const mongoose = require('mongoose');

const friendshipSchema = new mongoose.Schema(
  {
    requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: ['pending', 'accepted', 'blocked'], default: 'pending' },
    blockedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

friendshipSchema.index({ requesterId: 1, recipientId: 1 }, { unique: true });

const studyRoomParticipantSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    avatarConfig: { type: mongoose.Schema.Types.Mixed, default: {} },
    equippedCosmetics: { type: mongoose.Schema.Types.Mixed, default: {} },
    ready: { type: Boolean, default: false },
    completedCount: { type: Number, default: 0 },
    statusMessage: { type: String, trim: true, maxlength: 80, default: 'Focusing' },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const studyRoomSchema = new mongoose.Schema(
  {
    hostId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    objective: { type: String, trim: true, maxlength: 200, default: 'Deep focus session' },
    environment: {
      type: String,
      enum: ['cozy_library', 'rainy_cafe', 'night_observatory', 'forest_cabin'],
      default: 'cozy_library',
    },
    isPrivate: { type: Boolean, default: true },
    status: { type: String, enum: ['active', 'ended'], default: 'active' },
    timer: {
      mode: { type: String, enum: ['focus', 'break'], default: 'focus' },
      durationSeconds: { type: Number, default: 1500, min: 60, max: 7200 },
      isRunning: { type: Boolean, default: false },
      startedAt: { type: Date, default: null },
      remainingOnPause: { type: Number, default: 1500, min: 0 },
    },
    participants: { type: [studyRoomParticipantSchema], default: [] },
    reactions: {
      type: [
        {
          userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
          username: String,
          reaction: String,
          createdAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    history: {
      type: [
        {
          mode: String,
          durationMinutes: Number,
          completedByCount: Number,
          completedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

const squadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 400, default: '' },
    color: { type: String, default: '#6366f1' },
    icon: { type: String, default: 'shield' },
    inviteCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    members: {
      type: [
        {
          userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
          role: { type: String, enum: ['owner', 'member'], default: 'member' },
          joinedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    objectives: {
      type: [
        {
          title: { type: String, required: true, trim: true, maxlength: 160 },
          completed: { type: Boolean, default: false },
          targetDate: { type: String, default: '' },
        },
      ],
      default: [],
    },
    milestones: {
      type: [
        {
          title: { type: String, required: true, trim: true, maxlength: 160 },
          completed: { type: Boolean, default: false },
          completedAt: { type: Date, default: null },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

const groupSubtaskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
    completedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { _id: true }
);

const groupQuestSchema = new mongoose.Schema(
  {
    squadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Squad', required: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    deadline: { type: String, default: '' },
    status: { type: String, enum: ['active', 'completed'], default: 'active' },
    completedAt: { type: Date, default: null },
    subtasks: { type: [groupSubtaskSchema], default: [] },
    contributions: {
      type: [
        {
          userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
          count: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

const EVENT_CATEGORIES = [
  'Hackathons',
  'Technical workshops',
  'Seminars',
  'Coding competitions',
  'Cultural activities',
  'Sports',
  'Club activities',
  'Guest lectures',
];

const campusEventSchema = new mongoose.Schema(
  {
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, trim: true, maxlength: 800, default: '' },
    category: { type: String, enum: EVENT_CATEGORIES, default: 'Technical workshops' },
    location: { type: String, trim: true, maxlength: 120, default: 'Main Auditorium' },
    eventDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    startTime: { type: String, default: '10:00' },
    endTime: { type: String, default: '12:00' },
    registrationDeadline: { type: String, default: '' },
    capacity: { type: Number, default: 100, min: 1 },
    status: { type: String, enum: ['upcoming', 'cancelled', 'completed'], default: 'upcoming' },
    registrations: {
      type: [
        {
          userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
          registeredAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

const activityPostSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['achievement', 'boss_victory', 'squad_project', 'event', 'milestone'],
      default: 'milestone',
    },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, trim: true, maxlength: 300, default: '' },
    visibility: { type: String, enum: ['friends', 'squad', 'public'], default: 'friends' },
    squadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Squad', default: null },
    reactions: {
      type: [
        {
          userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
          type: { type: String, enum: ['clap', 'fire', 'star', 'rocket'], default: 'clap' },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

const communityNotificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: [
        'friend_request',
        'friend_accepted',
        'squad_invite',
        'group_quest_assigned',
        'room_invite',
        'event_reminder',
        'group_project_completed',
        'NEW_ASSIGNMENT',
        'SUBMISSION_RECEIVED',
        'ASSIGNMENT_APPROVED',
        'REVISION_REQUESTED',
        'FACULTY_FEEDBACK',
      ],
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    message: { type: String, trim: true, maxlength: 300, default: '' },
    targetTab: { type: String, default: 'overview' },
    read: { type: Boolean, default: false },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

communityNotificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

const Friendship = mongoose.models.Friendship || mongoose.model('Friendship', friendshipSchema);
const StudyRoom = mongoose.models.StudyRoom || mongoose.model('StudyRoom', studyRoomSchema);
const Squad = mongoose.models.Squad || mongoose.model('Squad', squadSchema);
const GroupQuest = mongoose.models.GroupQuest || mongoose.model('GroupQuest', groupQuestSchema);
const CampusEvent = mongoose.models.CampusEvent || mongoose.model('CampusEvent', campusEventSchema);
const ActivityPost = mongoose.models.ActivityPost || mongoose.model('ActivityPost', activityPostSchema);
const CommunityNotification =
  mongoose.models.CommunityNotification ||
  mongoose.model('CommunityNotification', communityNotificationSchema);

module.exports = {
  EVENT_CATEGORIES,
  Friendship,
  StudyRoom,
  Squad,
  GroupQuest,
  CampusEvent,
  ActivityPost,
  CommunityNotification,
};
