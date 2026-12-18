const jwt = require('jsonwebtoken');
const User = require('../../models/User');
const { UserAccountStatus } = require('../management/models');
const { extractToken } = require('../../middleware/auth');
const { JWT_SECRET } = require('../../config/env');
const { StudyRoom } = require('./models');
const { computeServerTimerState } = require('./utils');

const onlineUsers = new Set();

function isUserOnline(userId) {
  return onlineUsers.has(String(userId));
}

function initCommunitySocket(httpServer, { corsOrigin = '*' } = {}) {
  let Server;
  try {
    ({ Server } = require('socket.io'));
  } catch (err) {
    throw new Error(
      'socket.io is not installed in backend. Install it with: npm install socket.io'
    );
  }

  const io = new Server(httpServer, {
    cors: { origin: corsOrigin, credentials: true },
    path: '/socket.io',
  });

  const nsp = io.of('/community');

  nsp.use(async (socket, next) => {
    try {
      const rawCookie = socket.handshake.headers?.cookie || '';
      const parsedCookies = {};
      rawCookie.split(';').forEach((part) => {
        const idx = part.indexOf('=');
        if (idx > 0) {
          const k = part.slice(0, idx).trim();
          const v = decodeURIComponent(part.slice(idx + 1).trim());
          parsedCookies[k] = v;
        }
      });

      const authHeader = socket.handshake.headers?.authorization;
      const token =
        socket.handshake.auth?.token ||
        (authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null) ||
        extractToken({ headers: socket.handshake.headers, cookies: parsedCookies });

      if (!token) return next(new Error('Authentication token required'));
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await User.findById(decoded.id).select(
        'username fullName avatarConfig equippedCosmetics role'
      );
      if (!user) return next(new Error('User not found'));

      const statusDoc = await UserAccountStatus.findOne({ userId: user._id })
        .select('isActive')
        .lean();
      if (statusDoc && statusDoc.isActive === false) {
        return next(new Error('Account is deactivated'));
      }

      socket.user = user;
      return next();
    } catch (err) {
      return next(new Error('Invalid or expired socket token'));
    }
  });

  nsp.on('connection', (socket) => {
    const userId = String(socket.user._id);
    onlineUsers.add(userId);
    socket.join(`user:${userId}`);

    socket.on('room:join', async ({ code }, ack) => {
      try {
        const cleanCode = String(code || '').trim().toUpperCase();
        const room = await StudyRoom.findOne({ code: cleanCode, status: 'active' });
        if (!room) return ack?.({ ok: false, error: 'Study room not found' });

        const isParticipant = room.participants.some((p) => String(p.userId) === userId);
        if (room.isPrivate && !isParticipant && String(room.hostId) !== userId && !cleanCode) {
          return ack?.({ ok: false, error: 'Private room requires invite code' });
        }

        if (!isParticipant) {
          room.participants.push({
            userId: socket.user._id,
            username: socket.user.username,
            avatarConfig: socket.user.avatarConfig || {},
            equippedCosmetics: socket.user.equippedCosmetics || {},
            ready: false,
          });
          await room.save();
        }

        socket.join(`room:${room._id}`);
        socket.data.activeRoomId = String(room._id);

        const payload = {
          room: room.toObject(),
          timerState: computeServerTimerState(room.timer),
        };
        nsp.to(`room:${room._id}`).emit('room:state', payload);
        return ack?.({ ok: true, ...payload });
      } catch (err) {
        return ack?.({ ok: false, error: err.message });
      }
    });

    socket.on('room:ready', async ({ roomId, ready }, ack) => {
      try {
        const room = await StudyRoom.findById(roomId);
        if (!room) return ack?.({ ok: false, error: 'Room not found' });
        const p = room.participants.find((x) => String(x.userId) === userId);
        if (!p) return ack?.({ ok: false, error: 'Not a room participant' });
        p.ready = Boolean(ready);
        await room.save();
        nsp.to(`room:${room._id}`).emit('room:state', {
          room: room.toObject(),
          timerState: computeServerTimerState(room.timer),
        });
        return ack?.({ ok: true });
      } catch (err) {
        return ack?.({ ok: false, error: err.message });
      }
    });

    socket.on('room:timer', async ({ roomId, action, mode, durationSeconds }, ack) => {
      try {
        const room = await StudyRoom.findById(roomId);
        if (!room) return ack?.({ ok: false, error: 'Room not found' });
        if (String(room.hostId) !== userId) {
          return ack?.({ ok: false, error: 'Only the host can control the room timer' });
        }

        const nowMs = Date.now();
        const current = computeServerTimerState(room.timer, nowMs);

        if (action === 'start' || action === 'resume') {
          room.timer.isRunning = true;
          room.timer.startedAt = new Date(nowMs);
          room.timer.remainingOnPause = current.remainingSeconds || room.timer.durationSeconds;
        } else if (action === 'pause') {
          room.timer.isRunning = false;
          room.timer.startedAt = null;
          room.timer.remainingOnPause = current.remainingSeconds;
        } else if (action === 'reset' || action === 'configure') {
          const nextDur = Math.min(7200, Math.max(60, Number(durationSeconds) || room.timer.durationSeconds));
          room.timer.mode = mode === 'break' ? 'break' : 'focus';
          room.timer.durationSeconds = nextDur;
          room.timer.isRunning = false;
          room.timer.startedAt = null;
          room.timer.remainingOnPause = nextDur;
        }

        await room.save();
        const payload = {
          room: room.toObject(),
          timerState: computeServerTimerState(room.timer),
        };
        nsp.to(`room:${room._id}`).emit('room:state', payload);
        return ack?.({ ok: true, ...payload });
      } catch (err) {
        return ack?.({ ok: false, error: err.message });
      }
    });

    socket.on('room:reaction', async ({ roomId, reaction }, ack) => {
      try {
        const ALLOWED = ['clap', 'fire', 'coffee', 'sparkles', 'thumbsup'];
        if (!ALLOWED.includes(reaction)) return ack?.({ ok: false, error: 'Unsupported reaction' });
        const room = await StudyRoom.findById(roomId);
        if (!room) return ack?.({ ok: false, error: 'Room not found' });
        if (!room.participants.some((p) => String(p.userId) === userId)) {
          return ack?.({ ok: false, error: 'Not a room participant' });
        }
        room.reactions.push({ userId: socket.user._id, username: socket.user.username, reaction });
        if (room.reactions.length > 25) room.reactions = room.reactions.slice(-25);
        await room.save();
        nsp.to(`room:${room._id}`).emit('room:state', {
          room: room.toObject(),
          timerState: computeServerTimerState(room.timer),
        });
        return ack?.({ ok: true });
      } catch (err) {
        return ack?.({ ok: false, error: err.message });
      }
    });

    socket.on('room:leave', ({ roomId }) => {
      if (roomId) socket.leave(`room:${roomId}`);
      if (socket.data.activeRoomId === String(roomId)) socket.data.activeRoomId = null;
    });

    socket.on('disconnect', () => {
      onlineUsers.delete(userId);
    });
  });

  return io;
}

module.exports = { initCommunitySocket, isUserOnline };
