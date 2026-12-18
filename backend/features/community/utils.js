const crypto = require('crypto');
const { CommunityNotification } = require('./models');

const PUBLIC_USER_FIELDS =
  'username fullName avatarConfig equippedCosmetics level selectedTitle unlockedAchievements';

function generateInviteCode(length = 6) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const bytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i += 1) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

function computeServerTimerState(timer = {}, nowMs = Date.now()) {
  const durationSeconds = Number(timer.durationSeconds || 1500);
  if (!timer.isRunning || !timer.startedAt) {
    return {
      mode: timer.mode || 'focus',
      durationSeconds,
      isRunning: false,
      remainingSeconds: Math.max(0, Number(timer.remainingOnPause ?? durationSeconds)),
      serverNowMs: nowMs,
    };
  }
  const elapsed = Math.floor((nowMs - new Date(timer.startedAt).getTime()) / 1000);
  const base = Number(timer.remainingOnPause ?? durationSeconds);
  const remainingSeconds = Math.max(0, base - Math.max(0, elapsed));
  return {
    mode: timer.mode || 'focus',
    durationSeconds,
    isRunning: remainingSeconds > 0,
    remainingSeconds,
    serverNowMs: nowMs,
  };
}

async function createNotification(userId, { type, title, message = '', targetTab = 'overview', metadata = {} }) {
  if (!userId) return null;
  try {
    return await CommunityNotification.create({
      userId,
      type,
      title,
      message,
      targetTab,
      metadata,
    });
  } catch {
    return null;
  }
}

module.exports = {
  PUBLIC_USER_FIELDS,
  generateInviteCode,
  computeServerTimerState,
  createNotification,
};
