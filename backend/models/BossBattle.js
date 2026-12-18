const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    weight: { type: Number, default: 1, min: 1, max: 10 },
    hpDamage: { type: Number, default: 0, min: 0 },
    questId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { _id: true }
);

const bossBattleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    objective: { type: String, trim: true, maxlength: 200, default: '' },
    subject: { type: String, trim: true, maxlength: 100, default: '' },
    description: { type: String, trim: true, maxlength: 600, default: '' },
    deadline: { type: Date, default: null },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    bossCharacter: {
      type: String,
      enum: [
        'network_titan',
        'database_golem',
        'algorithm_serpent',
        'deadline_dragon',
        'compiler_colossus',
        'exam_overlord',
      ],
      default: 'network_titan',
    },
    maxHP: { type: Number, required: true, min: 10 },
    currentHP: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['Active', 'Defeated', 'Archived'],
      default: 'Active',
    },
    milestones: {
      type: [milestoneSchema],
      default: [],
    },
    bonusXP: { type: Number, default: 75, min: 0 },
    bonusCoins: { type: Number, default: 45, min: 0 },
    skillPointsReward: { type: Number, default: 2, min: 0 },
    rewardClaimed: { type: Boolean, default: false },
    defeatedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('BossBattle', bossBattleSchema);
