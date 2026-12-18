require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const { PORT, CLIENT_ORIGINS } = require('./config/env');
const { connectDB, getDBStatus } = require('./config/db');
const { requireDatabase } = require('./middleware/dbCheck');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const taskRoutes = require('./routes/taskRoutes');
const leaderboardRoutes = require('./routes/leaderboardRoutes');
const bossRoutes = require('./routes/bossRoutes');
const skillRoutes = require('./routes/skillRoutes');
const challengeRoutes = require('./routes/challengeRoutes');
const chainRoutes = require('./routes/chainRoutes');
const progressionRoutes = require('./routes/progressionRoutes');
const storeRoutes = require('./routes/storeRoutes');
const productivityRoutes = require('./features/productivity/routes');
const analyticsRoutes = require('./features/analytics/routes');
const communityRoutes = require('./features/community/routes');
const managementRoutes = require('./features/management/routes');
const demoRoutes = require('./features/demo/routes');
const { initCommunitySocket } = require('./features/community/socket');

const app = express();

// Core Middleware
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (same-origin, Vite proxy, curl/server tools)
      if (!origin || CLIENT_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS origin not allowed: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Health & Database Connection Status
app.get('/api/health', (req, res) => {
  const db = getDBStatus();
  res.status(200).json({
    status: db.connected ? 'ok' : 'degraded',
    message: db.connected
      ? 'CampusQuest API is running smoothly'
      : 'CampusQuest API is running, but database is currently unavailable',
    db,
  });
});

// Database-backed API Routes
app.use('/api/auth', requireDatabase, authRoutes);
app.use('/api/users', requireDatabase, userRoutes);
app.use('/api/tasks', requireDatabase, taskRoutes);
app.use('/api/leaderboard', requireDatabase, leaderboardRoutes);
app.use('/api/bosses', requireDatabase, bossRoutes);
app.use('/api/skills', requireDatabase, skillRoutes);
app.use('/api/challenges', requireDatabase, challengeRoutes);
app.use('/api/chains', requireDatabase, chainRoutes);
app.use('/api/progression', requireDatabase, progressionRoutes);
app.use('/api/store', requireDatabase, storeRoutes);
app.use('/api/productivity', requireDatabase, productivityRoutes);
app.use('/api/analytics', requireDatabase, analyticsRoutes);
app.use('/api/community', requireDatabase, communityRoutes);
app.use('/api/management', requireDatabase, managementRoutes);
app.use('/api/demo', requireDatabase, demoRoutes);

// 404 Handler for unknown API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralised Error Handler
app.use(errorHandler);

// Start Server & Connect to MongoDB (shared HTTP server for Express + Socket.IO)
const httpServer = http.createServer(app);
initCommunitySocket(httpServer, { corsOrigin: CLIENT_ORIGINS });

async function startServer() {
  await connectDB();

  httpServer.listen(PORT, () => {
    console.log(`🚀 CampusQuest Server listening on http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = app;
module.exports.httpServer = httpServer;
