const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { UserAccountStatus } = require('../features/management/models');
const { JWT_SECRET, JWT_EXPIRES_IN, COOKIE_NAME, IS_PRODUCTION } = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { canClaimDailyBonus } = require('../services/gamificationService');

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: IS_PRODUCTION,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  };
}

const register = asyncHandler(async (req, res) => {
  const { username, email, password, fullName, collegeName, department, semester } = req.body;

  if (!username || !email || !password) {
    throw new ApiError(400, 'Username, email, and password are required');
  }

  const trimmedUsername = String(username).trim();
  const normalizedEmail = String(email).trim().toLowerCase();

  if (trimmedUsername.length < 3 || trimmedUsername.length > 30) {
    throw new ApiError(400, 'Username must be between 3 and 30 characters');
  }

  if (String(password).length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters');
  }

  const existingUser = await User.findOne({
    $or: [
      { email: normalizedEmail },
      { username: { $regex: new RegExp(`^${trimmedUsername.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } },
    ],
  });

  if (existingUser) {
    if (existingUser.email === normalizedEmail) {
      throw new ApiError(409, 'An account with this email already exists');
    }
    throw new ApiError(409, 'This username is already taken');
  }

  // Public registration always assigns STUDENT role; ignore any privileged fields in request body
  const user = await User.create({
    username: trimmedUsername,
    email: normalizedEmail,
    password: String(password),
    fullName: fullName ? String(fullName).trim() : '',
    collegeName: collegeName ? String(collegeName).trim() : '',
    department: department ? String(department).trim() : '',
    semester: semester ? String(semester).trim() : '',
    role: 'STUDENT',
  });

  const token = signToken(user);
  res.cookie(COOKIE_NAME, token, getCookieOptions());

  return res.status(201).json({
    success: true,
    message: 'Account created successfully',
    user: user.toSafeObject(),
    dailyBonusAvailable: canClaimDailyBonus(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, identifier, password } = req.body;
  const loginId = (identifier || email || '').trim();

  if (!loginId || !password) {
    throw new ApiError(400, 'Email/username and password are required');
  }

  const query = loginId.includes('@')
    ? { email: loginId.toLowerCase() }
    : { username: loginId };

  const user = await User.findOne(query).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email/username or password');
  }

  const isMatch = await user.comparePassword(String(password));
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email/username or password');
  }

  const statusDoc = await UserAccountStatus.findOne({ userId: user._id })
    .select('isActive reason')
    .lean();
  if (statusDoc && statusDoc.isActive === false) {
    throw new ApiError(
      403,
      statusDoc.reason
        ? `Your account is deactivated: ${statusDoc.reason}`
        : 'Your account has been deactivated. Please contact an administrator.'
    );
  }

  const token = signToken(user);
  res.cookie(COOKIE_NAME, token, getCookieOptions());

  return res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    user: user.toSafeObject(),
    dailyBonusAvailable: canClaimDailyBonus(user),
  });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: IS_PRODUCTION,
    path: '/',
  });

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

const getMe = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
    dailyBonusAvailable: canClaimDailyBonus(req.user),
  });
});

module.exports = {
  register,
  login,
  logout,
  getMe,
};
