const mongoose = require('mongoose');

// XP mapping for each difficulty tier
const DIFFICULTY_XP_MAP = {
  Easy: 10,
  Medium: 25,
  Hard: 50,
};

const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ['Assignment', 'Lab', 'Club', 'Project', 'Study', 'Other'],
        message: '{VALUE} is not a supported category',
      },
      default: 'Assignment',
    },
    difficulty: {
      type: String,
      required: [true, 'Difficulty is required'],
      enum: {
        values: ['Easy', 'Medium', 'Hard'],
        message: '{VALUE} must be either Easy, Medium, or Hard',
      },
    },
    completed: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual property to get task XP reward
taskSchema.virtual('xpReward').get(function () {
  return DIFFICULTY_XP_MAP[this.difficulty] || 10;
});

// Static helper to get XP for a difficulty
taskSchema.statics.getXPForDifficulty = function (difficulty) {
  return DIFFICULTY_XP_MAP[difficulty] || 10;
};

module.exports = mongoose.model('Task', taskSchema);
module.exports.DIFFICULTY_XP_MAP = DIFFICULTY_XP_MAP;
