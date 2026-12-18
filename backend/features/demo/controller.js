const jwt = require('jsonwebtoken');
const User = require('../../models/User');
const { JWT_SECRET, JWT_EXPIRES_IN, COOKIE_NAME, IS_PRODUCTION } = require('../../config/env');
const { canClaimDailyBonus } = require('../../services/gamificationService');
const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');
const {
  DEMO_ACCOUNTS,
  isDemoEnvironmentActive,
  isDemoDatabaseUri,
  getCurrentDbName,
} = require('./demoConfig');
const { seedDemoDatabase } = require('./seedDemoData');

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: IS_PRODUCTION,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

const getDemoStatus = asyncHandler(async (req, res) => {
  const active = isDemoEnvironmentActive();
  return res.status(200).json({
    success: true,
    demoModeEnabled: active,
    databaseIsolated: active ? isDemoDatabaseUri() : false,
    databaseName: active ? getCurrentDbName() : null,
  });
});

const demoLogin = asyncHandler(async (req, res) => {
  if (!isDemoEnvironmentActive()) {
    throw new ApiError(403, 'Demo mode is only available in the isolated local demo environment.');
  }

  const requestedRole = String(req.body?.role || 'STUDENT').toUpperCase();
  const persona = DEMO_ACCOUNTS[requestedRole];
  if (!persona) {
    throw new ApiError(400, 'Invalid demo role. Choose STUDENT, FACULTY, or ADMIN.');
  }

  let user = await User.findOne({ username: persona.username });
  if (!user) {
    await seedDemoDatabase({ dropFirst: false });
    user = await User.findOne({ username: persona.username });
  }
  if (!user) {
    throw new ApiError(500, 'Demo account could not be initialized.');
  }

  const token = signToken(user);
  res.cookie(COOKIE_NAME, token, getCookieOptions());

  return res.status(200).json({
    success: true,
    demoMode: true,
    message: `Entered ${persona.role} Demo (${persona.fullName})`,
    user: user.toSafeObject(),
    dailyBonusAvailable: canClaimDailyBonus(user),
  });
});

const resetDemo = asyncHandler(async (req, res) => {
  if (!isDemoEnvironmentActive() || !isDemoDatabaseUri()) {
    throw new ApiError(
      403,
      'Demo reset rejected: database isolation check failed or demo mode is disabled.'
    );
  }

  const demoUsernames = new Set(Object.values(DEMO_ACCOUNTS).map((a) => a.username));
  if (!demoUsernames.has(req.user?.username)) {
    throw new ApiError(403, 'Only active demonstration sessions may trigger a demo reset.');
  }

  const currentRole = req.user.role || 'STUDENT';
  const result = await seedDemoDatabase({ dropFirst: true });

  const persona = DEMO_ACCOUNTS[currentRole] || DEMO_ACCOUNTS.STUDENT;
  const refreshedUser = await User.findOne({ username: persona.username });
  if (!refreshedUser) {
    throw new ApiError(500, 'Demo reset completed but user reload failed.');
  }

  const token = signToken(refreshedUser);
  res.cookie(COOKIE_NAME, token, getCookieOptions());

  return res.status(200).json({
    success: true,
    message: 'Demo environment reset to fresh state.',
    counts: result.counts,
    user: refreshedUser.toSafeObject(),
    dailyBonusAvailable: canClaimDailyBonus(refreshedUser),
  });
});

module.exports = { getDemoStatus, demoLogin, resetDemo };
