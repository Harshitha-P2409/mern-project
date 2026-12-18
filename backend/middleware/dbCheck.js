const mongoose = require('mongoose');

function requireDatabase(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      code: 'DB_UNAVAILABLE',
      message: 'Database connection is currently unavailable. Please try again shortly.',
    });
  }
  return next();
}

module.exports = { requireDatabase };
