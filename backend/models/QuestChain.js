const mongoose = require('mongoose');

const stageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    questId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { _id: true }
);

const questChainSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    category: {
      type: String,
      enum: ['Assignment', 'Lab', 'Club', 'Project', 'Study', 'Other'],
      default: 'Project',
    },
    status: {
      type: String,
      enum: ['Active', 'Completed', 'Archived'],
      default: 'Active',
    },
    stages: {
      type: [stageSchema],
      default: [],
    },
    bonusXP: { type: Number, default: 60, min: 0 },
    bonusCoins: { type: Number, default: 35, min: 0 },
    skillPointsReward: { type: Number, default: 2, min: 0 },
    rewardClaimed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('QuestChain', questChainSchema);
