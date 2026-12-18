const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const ROLES = ['STUDENT', 'FACULTY', 'ADMIN'];

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      trim: true,
      maxlength: [80, 'Full name cannot exceed 80 characters'],
      default: '',
    },
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username cannot exceed 30 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/\S+@\S+\.\S+/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ROLES,
        message: '{VALUE} is not a valid role',
      },
      default: 'STUDENT',
    },
    avatar: {
      type: String,
      trim: true,
      default: '',
    },
    collegeName: {
      type: String,
      trim: true,
      maxlength: [120, 'College name cannot exceed 120 characters'],
      default: '',
    },
    department: {
      type: String,
      trim: true,
      maxlength: [100, 'Department cannot exceed 100 characters'],
      default: '',
    },
    semester: {
      type: String,
      trim: true,
      maxlength: [30, 'Semester cannot exceed 30 characters'],
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [300, 'Bio cannot exceed 300 characters'],
      default: '',
    },

    // Core Gamification Progression
    totalXP: {
      type: Number,
      default: 0,
      min: [0, 'XP cannot be negative'],
    },
    level: {
      type: Number,
      default: 1,
      min: [1, 'Level must be at least 1'],
    },
    coins: {
      type: Number,
      default: 0,
      min: [0, 'Coins cannot be negative'],
    },
    currentStreak: {
      type: Number,
      default: 0,
      min: [0, 'Streak cannot be negative'],
    },
    longestStreak: {
      type: Number,
      default: 0,
      min: [0, 'Longest streak cannot be negative'],
    },
    lastActivityDate: {
      type: Date,
      default: null,
    },
    lastDailyBonusDate: {
      type: Date,
      default: null,
    },
    completedQuestCount: {
      type: Number,
      default: 0,
      min: [0, 'Completed quest count cannot be negative'],
    },
    unlockedAchievements: {
      type: [
        {
          id: { type: String, required: true },
          unlockedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    selectedTitle: {
      type: String,
      trim: true,
      default: 'Novice Scholar',
    },

    // Future Feature Extension Points (Companions, Campus, Shop, Skills)
    selectedCompanion: {
      type: String,
      enum: [null, 'fox', 'cat', 'owl', 'dragon', 'robot'],
      default: null,
    },
    companionNickname: {
      type: String,
      trim: true,
      maxlength: [30, 'Companion nickname cannot exceed 30 characters'],
      default: '',
    },
    companionVisible: {
      type: Boolean,
      default: true,
    },
    companionProgression: {
      level: { type: Number, default: 1, min: 1 },
      xp: { type: Number, default: 0, min: 0 },
      mood: { type: String, default: 'happy' },
    },
    avatarConfig: {
      skinTone: { type: String, default: '#f1c27d' },
      hairStyle: { type: String, default: 'short' },
      hairColor: { type: String, default: '#2c1b18' },
      eyeStyle: { type: String, default: 'normal' },
      expression: { type: String, default: 'smile' },
      glasses: { type: String, default: 'none' },
      clothing: { type: String, default: 'hoodie' },
      clothingColor: { type: String, default: '#4f46e5' },
      accessory: { type: String, default: 'none' },
      bgColor: { type: String, default: '#e0e7ff' },
    },
    environmentPrefs: {
      timeOfDay: {
        type: String,
        enum: ['auto', 'morning', 'afternoon', 'sunset', 'night'],
        default: 'auto',
      },
    },
    viewedUpgrades: {
      type: [String],
      default: [],
    },
    unlockedBuildings: {
      type: [String],
      default: ['library'],
    },
    inventory: {
      type: [
        {
          itemId: { type: String, required: true },
          quantity: { type: Number, default: 1, min: 1 },
          acquiredAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    equippedCosmetics: {
      outfit: { type: String, default: null },
      avatarAccessory: { type: String, default: null },
      companionAccessory: { type: String, default: null },
      profileFrame: { type: String, default: null },
      colorTheme: { type: String, default: null },
    },
    placedDecorations: {
      type: [
        {
          id: { type: String, required: true },
          itemId: { type: String, required: true },
          zoneId: { type: String, required: true },
          x: { type: Number, required: true },
          z: { type: Number, required: true },
          rotation: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
    skillPoints: {
      type: Number,
      default: 0,
      min: 0,
    },
    unlockedSkills: {
      type: [String],
      default: [],
    },
    skills: {
      programming: { xp: { type: Number, default: 0 }, stage: { type: Number, default: 0 } },
      knowledge: { xp: { type: Number, default: 0 }, stage: { type: Number, default: 0 } },
      creativity: { xp: { type: Number, default: 0 }, stage: { type: Number, default: 0 } },
      leadership: { xp: { type: Number, default: 0 }, stage: { type: Number, default: 0 } },
      collaboration: { xp: { type: Number, default: 0 }, stage: { type: Number, default: 0 } },
      research: { xp: { type: Number, default: 0 }, stage: { type: Number, default: 0 } },
    },
    unlockedTitles: {
      type: [String],
      default: ['Novice Scholar'],
    },
    weeklyCompetitionOptIn: {
      type: Boolean,
      default: true,
    },
    bossVictories: { type: Number, default: 0, min: 0 },
    chainsCompleted: { type: Number, default: 0, min: 0 },
    missionsClaimed: { type: Number, default: 0, min: 0 },
    challengesCompleted: { type: Number, default: 0, min: 0 },

    // User Preferences
    selectedTheme: {
      type: String,
      enum: ['light', 'dark', 'system'],
      default: 'light',
    },
    soundPreferences: {
      enabled: { type: Boolean, default: true },
      volume: { type: Number, default: 0.7, min: 0, max: 1 },
    },
    notificationPreferences: {
      email: { type: Boolean, default: true },
      questReminders: { type: Boolean, default: true },
      achievements: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving when modified
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }
  // Guard against double-hashing
  if (/^\$2[aby]\$\d{2}\$/.test(this.password)) {
    return next();
  }
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password || !candidatePassword) return false;
  if (!/^\$2[aby]\$\d{2}\$/.test(this.password)) {
    return false;
  }
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

// Helper method to compute level from totalXP (every 100 XP = 1 level up)
userSchema.statics.calculateLevel = function (totalXP) {
  return Math.floor(Math.max(0, totalXP) / 100) + 1;
};

module.exports = mongoose.model('User', userSchema);
module.exports.ROLES = ROLES;
