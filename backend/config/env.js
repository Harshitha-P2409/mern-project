const crypto = require('crypto');

const NODE_ENV = process.env.NODE_ENV || 'development';
const PORT = parseInt(process.env.PORT, 10) || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  'mongodb://127.0.0.1:27017/campusquest';

let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  if (NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable is required in production.');
  }
  // Ephemeral fallback for local development when JWT_SECRET is not yet configured in .env
  jwtSecret = crypto.randomBytes(32).toString('hex');
  console.warn(
    '⚠️  JWT_SECRET is not set in .env. Using an ephemeral development secret (sessions will reset on server restart).'
  );
}

const baseOrigins = (process.env.CLIENT_URL || 'http://localhost:3000,http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter((origin) => origin && origin !== '*');

const devExtraOrigins =
  NODE_ENV !== 'production' && process.env.DEV_EXTRA_ORIGINS
    ? process.env.DEV_EXTRA_ORIGINS.split(',')
        .map((origin) => origin.trim())
        .filter((origin) => origin && origin !== '*')
    : [];

const CLIENT_ORIGINS = Array.from(new Set([...baseOrigins, ...devExtraOrigins]));

module.exports = {
  NODE_ENV,
  PORT,
  MONGODB_URI,
  JWT_SECRET: jwtSecret,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  COOKIE_NAME: process.env.COOKIE_NAME || 'cq_token',
  CLIENT_ORIGINS,
  IS_PRODUCTION: NODE_ENV === 'production',
};
