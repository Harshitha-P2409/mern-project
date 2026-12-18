const mongoose = require('mongoose');

const challengeProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    periodType: {
      type: String,
      enum: ['daily', 'weekly'],
      required: true,
    },
    periodKey: {
      type: String,
      required: true,
    },
    missionId: {
      type: String,
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    type: { type: String, required: true },
    target: { type: Number, required: true, min: 1 },
    progress: { type: Number, default: 0, min: 0 },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    xpReward: { type: Number, default: 15, min: 0 },
    coinReward: { type: Number, default: 10, min: 0 },
    completed: { type: Boolean, default: false },
    claimed: { type: Boolean, default: false },
    claimedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

challengeProgressSchema.index(
  { userId: 1, periodType: 1, periodKey: 1, missionId: 1 },
  { unique: true }
);

module.exports = mongoose.model('ChallengeProgress', challengeProgressSchema);
