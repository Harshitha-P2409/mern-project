const mongoose = require('mongoose');
const { MONGODB_URI } = require('./env');

const dbStatus = {
  connected: false,
  readyState: 0,
  lastError: null,
  lastConnectedAt: null,
};

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

mongoose.connection.on('connected', () => {
  dbStatus.connected = true;
  dbStatus.readyState = mongoose.connection.readyState;
  dbStatus.lastError = null;
  dbStatus.lastConnectedAt = new Date().toISOString();
});

mongoose.connection.on('disconnected', () => {
  dbStatus.connected = false;
  dbStatus.readyState = mongoose.connection.readyState;
});

mongoose.connection.on('error', (err) => {
  dbStatus.connected = false;
  dbStatus.readyState = mongoose.connection.readyState;
  dbStatus.lastError = err.message;
});

async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
    });
    dbStatus.connected = true;
    dbStatus.readyState = mongoose.connection.readyState;
    dbStatus.lastError = null;
    dbStatus.lastConnectedAt = new Date().toISOString();
    console.log('✅ Connected to MongoDB successfully.');
    return true;
  } catch (err) {
    dbStatus.connected = false;
    dbStatus.readyState = mongoose.connection.readyState;
    dbStatus.lastError = err.message;
    console.error('❌ MongoDB Connection Error:', err.message);
    return false;
  }
}

function getDBStatus() {
  const readyState = mongoose.connection.readyState;
  return {
    connected: readyState === 1,
    state: READY_STATE_LABELS[readyState] || 'unknown',
    lastConnectedAt: dbStatus.lastConnectedAt,
    error: readyState === 1 ? null : dbStatus.lastError,
  };
}

module.exports = {
  connectDB,
  getDBStatus,
};
