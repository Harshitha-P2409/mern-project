/**
 * Optional local-only script to create a disposable demonstration account.
 * Usage (from backend/):
 *   node scripts/createDemoUser.js --role=FACULTY --username=demo_faculty --email=faculty@demo.local --password=<YOUR_PASSWORD>
 *
 * Does NOT hardcode passwords, does NOT modify existing accounts, and is never run automatically.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const { connectDB } = require('../config/db');

function parseArgs(argv) {
  const out = {};
  for (const arg of argv.slice(2)) {
    if (arg.startsWith('--')) {
      const idx = arg.indexOf('=');
      if (idx > 2) {
        out[arg.slice(2, idx)] = arg.slice(idx + 1);
      }
    }
  }
  return out;
}

(async () => {
  const args = parseArgs(process.argv);
  const role = String(args.role || 'STUDENT').toUpperCase();
  const username = args.username;
  const email = args.email;
  const password = args.password || process.env.DEMO_USER_PASSWORD;
  const fullName = args.fullName || `Demo ${role}`;

  if (!['STUDENT', 'FACULTY', 'ADMIN'].includes(role)) {
    console.error('Invalid --role. Use STUDENT, FACULTY, or ADMIN.');
    process.exit(1);
  }
  if (!username || !email || !password) {
    console.error('Required: --username=..., --email=..., and --password=... (or DEMO_USER_PASSWORD env var)');
    process.exit(1);
  }

  await connectDB();

  const existing = await User.findOne({
    $or: [{ username }, { email: email.toLowerCase() }],
  });
  if (existing) {
    console.error(`Account already exists for username "${username}" or email "${email}". Not modified.`);
    await mongoose.disconnect();
    process.exit(1);
  }

  const user = await User.create({
    username,
    email: email.toLowerCase(),
    password,
    fullName,
    role,
  });

  console.log(`Created disposable ${user.role} account: ${user.username} (${user.email})`);
  await mongoose.disconnect();
})();
