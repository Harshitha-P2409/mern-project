const mongoose = require('mongoose');

const rewardLedgerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sourceType: {
      type: String,
      required: true,
      enum: [
        'QUEST_COMPLETED',
        'DAILY_BONUS',
        'BOSS_MILESTONE_COMPLETED',
        'BOSS_DEFEATED',
        'DAILY_MISSION',
        'WEEKLY_CHALLENGE',
        'QUEST_CHAIN_COMPLETED',
        'ACHIEVEMENT_UNLOCKED',
        'FOCUS_SESSION_COMPLETED',
        'GROUP_CONTRIBUTION_COMPLETED',
        'FACULTY_ASSIGNMENT_APPROVED',
      ],
    },
    sourceId: {
      type: String,
      required: true,
    },
    rewardKey: {
      type: String,
      required: true,
      unique: true,
    },
    xp: {
      type: Number,
      default: 0,
      min: 0,
    },
    coins: {
      type: Number,
      default: 0,
      min: 0,
    },
    skillPoints: {
      type: Number,
      default: 0,
      min: 0,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

rewardLedgerSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('RewardLedger', rewardLedgerSchema);
