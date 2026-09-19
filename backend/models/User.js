const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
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
    },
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
  },
  {
    timestamps: true,
  }
);

// Helper method to compute level from totalXP (every 100 XP = 1 level up)
userSchema.statics.calculateLevel = function (totalXP) {
  return Math.floor(totalXP / 100) + 1;
};

module.exports = mongoose.model('User', userSchema);
