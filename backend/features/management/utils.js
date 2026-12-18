const crypto = require('crypto');

function generateJoinCode(length = 6) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const bytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i += 1) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

function isValidHttpUrl(value) {
  if (!value || !String(value).trim()) return true; // optional empty URL
  try {
    const parsed = new URL(String(value).trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function buildNotificationHook(event, recipientIds = [], payload = {}) {
  return {
    event,
    recipientIds: recipientIds.map(String),
    ...payload,
  };
}

module.exports = {
  generateJoinCode,
  isValidHttpUrl,
  buildNotificationHook,
};
