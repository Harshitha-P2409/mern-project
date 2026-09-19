const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const taskRoutes = require('./routes/taskRoutes');
const leaderboardRoutes = require('./routes/leaderboardRoutes');
const userRoutes = require('./routes/userRoutes');
const User = require('./models/User');
const Task = require('./models/Task');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campusquest';
// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/tasks', taskRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/users', userRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'CampusQuest API is running smoothly' });
});

// Quick Seed Endpoint for college demo / testing
app.post('/api/seed', async (req, res) => {
  try {
    await User.deleteMany({});
    await Task.deleteMany({});

    // Create demo users
    const alice = await User.create({ username: 'PixelKnight', email: 'alice@campus.edu', password: 'password123', totalXP: 340, level: 4 });
    const bob = await User.create({ username: 'CodeNinja', email: 'bob@campus.edu', password: 'password123', totalXP: 220, level: 3 });
    const charlie = await User.create({ username: 'ByteWizard', email: 'charlie@campus.edu', password: 'password123', totalXP: 140, level: 2 });
    const student = await User.create({ username: 'AlexQuest', email: 'alex@campus.edu', password: 'password123', totalXP: 65, level: 1 });

    // Create tasks for student (Alex)
    await Task.create([
      { userId: student._id, title: 'Complete CS301 Database Assignment 3', category: 'Assignment', difficulty: 'Hard', completed: false },
      { userId: student._id, title: 'Finish OS Lab 4: Memory Paging', category: 'Lab', difficulty: 'Medium', completed: false },
      { userId: student._id, title: 'Attend Robotics Club Weekly Meeting', category: 'Club', difficulty: 'Easy', completed: false },
      { userId: student._id, title: 'Review Chapter 5 Algorithms for Midterm', category: 'Study', difficulty: 'Medium', completed: false },
      { userId: student._id, title: 'Submit IEEE Student Chapter Report', category: 'Club', difficulty: 'Easy', completed: true, completedAt: new Date() },
    ]);

    return res.status(200).json({
      success: true,
      message: 'Database seeded successfully with demo students and tasks!',
      defaultUser: student,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Connect to MongoDB & Start Server
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB successfully.');
    app.listen(PORT, () => {
      console.log(`🚀 CampusQuest Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB Connection Error:', err.message);
    process.exit(1);
  });
