const mongoose = require('mongoose');

const DIFFICULTY_XP_MAP = {
  Easy: 10,
  Medium: 25,
  Hard: 50,
};

const DIFFICULTY_COIN_MAP = {
  Easy: 5,
  Medium: 15,
  Hard: 30,
};

const QUEST_CATEGORIES = ['Assignment', 'Lab', 'Club', 'Project', 'Study', 'Other'];
const QUEST_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const QUEST_PRIORITIES = ['Low', 'Normal', 'Due Soon', 'Urgent'];
const QUEST_STATUSES = ['Pending', 'In Progress', 'Completed', 'Archived'];

const subtaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Subtask title is required'],
      trim: true,
      maxlength: [120, 'Subtask title cannot exceed 120 characters'],
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true }
);

const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    subject: {
      type: String,
      trim: true,
      maxlength: [100, 'Subject cannot exceed 100 characters'],
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: QUEST_CATEGORIES,
        message: '{VALUE} is not a supported category',
      },
      default: 'Assignment',
    },
    difficulty: {
      type: String,
      required: [true, 'Difficulty is required'],
      enum: {
        values: QUEST_DIFFICULTIES,
        message: '{VALUE} must be either Easy, Medium, or Hard',
      },
      default: 'Medium',
    },
    priority: {
      type: String,
      enum: {
        values: QUEST_PRIORITIES,
        message: '{VALUE} is not a valid priority',
      },
      default: 'Normal',
    },
    status: {
      type: String,
      enum: {
        values: QUEST_STATUSES,
        message: '{VALUE} is not a valid status',
      },
      default: 'Pending',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    xpReward: {
      type: Number,
      min: 0,
    },
    coinReward: {
      type: Number,
      min: 0,
    },
    subtasks: {
      type: [subtaskSchema],
      default: [],
    },
    completed: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    rewardClaimed: {
      type: Boolean,
      default: false,
    },
    rewardClaimedAt: {
      type: Date,
      default: null,
    },

    // Future-ready extension fields (assigned faculty quests, group quests, boss battles)
    questType: {
      type: String,
      enum: ['personal', 'assigned', 'group', 'boss'],
      default: 'personal',
    },
    skillCategory: {
      type: String,
      enum: ['programming', 'knowledge', 'creativity', 'leadership', 'collaboration', 'research'],
      default: 'knowledge',
    },
    bossId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BossBattle',
      default: null,
    },
    chainId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'QuestChain',
      default: null,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Keep virtual urgency alias for backward compatibility with existing frontend components
taskSchema.virtual('urgency').get(function () {
  return this.priority || 'Normal';
});

// Ensure xpReward, coinReward, status, and completed stay synchronized
taskSchema.pre('save', function (next) {
  if (this.xpReward === undefined || this.isModified('difficulty')) {
    this.xpReward = DIFFICULTY_XP_MAP[this.difficulty] || 10;
  }
  if (this.coinReward === undefined || this.isModified('difficulty')) {
    this.coinReward = DIFFICULTY_COIN_MAP[this.difficulty] || 5;
  }
  if (this.status === 'Completed' && !this.completed) {
    this.completed = true;
    if (!this.completedAt) this.completedAt = new Date();
  } else if (this.completed && this.status !== 'Completed' && this.status !== 'Archived') {
    this.status = 'Completed';
  }
  next();
});

taskSchema.statics.getXPForDifficulty = function (difficulty) {
  return DIFFICULTY_XP_MAP[difficulty] || 10;
};

taskSchema.statics.getCoinsForDifficulty = function (difficulty) {
  return DIFFICULTY_COIN_MAP[difficulty] || 5;
};

module.exports = mongoose.model('Task', taskSchema);
module.exports.DIFFICULTY_XP_MAP = DIFFICULTY_XP_MAP;
module.exports.DIFFICULTY_COIN_MAP = DIFFICULTY_COIN_MAP;
module.exports.QUEST_CATEGORIES = QUEST_CATEGORIES;
module.exports.QUEST_DIFFICULTIES = QUEST_DIFFICULTIES;
module.exports.QUEST_PRIORITIES = QUEST_PRIORITIES;
module.exports.QUEST_STATUSES = QUEST_STATUSES;
