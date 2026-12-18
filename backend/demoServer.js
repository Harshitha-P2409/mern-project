/**
 * Dedicated Isolated Local Demo Server for CampusQuest 2.0.
 * Forces DEMO_MODE=true and points MONGODB_URI to the isolated `campusquest_demo` database
 * without modifying .env or touching the normal personal/production database.
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { rewriteUriToDemoDb } = require('./features/demo/demoConfig');

process.env.DEMO_MODE = 'true';
process.env.NODE_ENV = 'development';
process.env.MONGODB_URI = rewriteUriToDemoDb(process.env.MONGODB_URI);
process.env.PORT = process.env.DEMO_PORT || '5000';

const app = require('./server');
const { connectDB } = require('./config/db');
const User = require('./models/User');
const { seedDemoDatabase } = require('./features/demo/seedDemoData');

async function startDemoServer() {
  await connectDB();

  const existingDemo = await User.findOne({ username: 'demo_student' }).select('_id').lean();
  if (!existingDemo) {
    console.log('🌱 Initializing isolated campusquest_demo database...');
    const res = await seedDemoDatabase({ dropFirst: false });
    console.log('✅ Demo database seeded:', res.counts);
  } else {
    console.log('✅ Using existing isolated campusquest_demo database.');
  }

  app.httpServer.listen(process.env.PORT, () => {
    console.log(`🎓 CampusQuest DEMO Server listening on http://localhost:${process.env.PORT}`);
  });
}

startDemoServer().catch((err) => {
  console.error('❌ Demo server startup failed:', err);
  process.exit(1);
});
