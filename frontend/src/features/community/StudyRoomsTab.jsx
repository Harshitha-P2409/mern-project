import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  LogOut,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { apiRequest } from '../../utils/api';
import AvatarArtwork from '../../components/AvatarArtwork';
import campusHeroImg from '../../assets/campus-hero.jpg';

const ENVIRONMENTS = {
  cozy_library: { label: 'Cozy Library', grad: 'from-amber-900/90 via-stone-900/90 to-slate-950/95' },
  rainy_cafe: { label: 'Rainy Café', grad: 'from-slate-800/90 via-indigo-950/90 to-zinc-950/95' },
  night_observatory: { label: 'Night Observatory', grad: 'from-indigo-950/95 via-violet-950/90 to-slate-950/95' },
  forest_cabin: { label: 'Forest Study Cabin', grad: 'from-emerald-950/95 via-teal-950/90 to-stone-950/95' },
};

const REACTIONS = [
  { id: 'clap', label: '👏 Clap' },
  { id: 'fire', label: '🔥 Focus' },
  { id: 'coffee', label: '☕ Break' },
  { id: 'sparkles', label: '✨ Great' },
  { id: 'thumbsup', label: '👍 Ready' },
];

export default function StudyRoomsTab({ user, onToast }) {
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [joinCode, setJoinCode] = useState('');
  const [name, setName] = useState('');
  const [objective, setObjective] = useState('');
  const [environment, setEnvironment] = useState('cozy_library');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [displaySeconds, setDisplaySeconds] = useState(1500);
  const [ambientOn, setAmbientOn] = useState(false);

  const socketRef = useRef(null);
  const audioCtxRef = useRef(null);

  const loadRooms = useCallback(async () => {
    try {
      const res = await apiRequest('/api/community/rooms');
      const list = res.data || [];
      setRooms(list);
      if (activeRoom) {
        const updated = list.find((r) => r._id === activeRoom._id);
        if (updated) setActiveRoom(updated);
      }
    } catch {
      // ignore
    }
  }, [activeRoom?._id]);

  useEffect(() => {
    loadRooms();
  }, []);

  // Optional Socket.IO real-time sync when socket.io-client is installed
  useEffect(() => {
    if (!activeRoom?._id) return undefined;
    let mounted = true;
    (async () => {
      try {
        const socketPkg = 'socket.io-client';
        const mod = await import(/* @vite-ignore */ socketPkg);
        if (!mounted || !mod?.io) return;
        const token = localStorage.getItem('campusquest_token') || localStorage.getItem('token');
        const sock = mod.io('/community', { auth: { token }, transports: ['websocket', 'polling'] });
        socketRef.current = sock;
        sock.emit('room:join', { code: activeRoom.code }, (ack) => {
          if (mounted && ack?.ok && ack.room) {
            setActiveRoom({ ...ack.room, timerState: ack.timerState });
          }
        });
        sock.on('room:state', ({ room, timerState }) => {
          if (mounted && room?._id === activeRoom._id) {
            setActiveRoom({ ...room, timerState });
          }
        });
      } catch {
        // Fallback polling when socket.io-client is not yet installed
      }
    })();
    const poll = setInterval(loadRooms, 5000);
    return () => {
      mounted = false;
      clearInterval(poll);
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [activeRoom?._id]);

  // Server-authoritative countdown ticker
  useEffect(() => {
    if (!activeRoom?.timerState) return undefined;
    const baseRem = activeRoom.timerState.remainingSeconds ?? 0;
    const capturedAt = Date.now();
    setDisplaySeconds(baseRem);

    if (!activeRoom.timerState.isRunning) return undefined;
    const id = setInterval(() => {
      const elapsed = Math.floor((Date.now() - capturedAt) / 1000);
      setDisplaySeconds(Math.max(0, baseRem - elapsed));
    }, 500);
    return () => clearInterval(id);
  }, [activeRoom?.timerState]);

  // Optional gentle ambient noise
  useEffect(() => {
    if (!ambientOn) {
      audioCtxRef.current?.close().catch(() => {});
      audioCtxRef.current = null;
      return undefined;
    }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 174;
      gain.gain.value = 0.025;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      audioCtxRef.current = ctx;
    } catch {
      // ignore audio restrictions
    }
    return () => {
      audioCtxRef.current?.close().catch(() => {});
      audioCtxRef.current = null;
    };
  }, [ambientOn]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const res = await apiRequest('/api/community/rooms', {
        method: 'POST',
        body: JSON.stringify({ name, objective, environment, durationMinutes: Number(durationMinutes) }),
      });
      setActiveRoom(res.data);
      setName('');
      setObjective('');
      onToast?.(`Room created! Invite code: ${res.data.code}`, 'success');
      await loadRooms();
    } catch (err) {
      onToast?.(err.message || 'Failed to create room', 'error');
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    try {
      const res = await apiRequest('/api/community/rooms/join', {
        method: 'POST',
        body: JSON.stringify({ code: joinCode.trim() }),
      });
      setActiveRoom(res.data);
      setJoinCode('');
      onToast?.(`Joined ${res.data.name}`, 'success');
      await loadRooms();
    } catch (err) {
      onToast?.(err.message || 'Failed to join room', 'error');
    }
  };

  const handleTimer = async (action, mode) => {
    if (!activeRoom) return;
    try {
      const res = await apiRequest(`/api/community/rooms/${activeRoom._id}/timer`, {
        method: 'POST',
        body: JSON.stringify({
          action,
          mode,
          durationSeconds: mode === 'break' ? 300 : Number(durationMinutes) * 60,
        }),
      });
      setActiveRoom(res.data);
    } catch (err) {
      onToast?.(err.message || 'Timer update failed', 'error');
    }
  };

  const handleReady = async () => {
    if (!activeRoom) return;
    try {
      const res = await apiRequest(`/api/community/rooms/${activeRoom._id}/ready`, { method: 'POST' });
      setActiveRoom(res.data);
    } catch (err) {
      onToast?.(err.message || 'Failed to toggle ready', 'error');
    }
  };

  const handleReaction = async (reaction) => {
    if (!activeRoom) return;
    try {
      const res = await apiRequest(`/api/community/rooms/${activeRoom._id}/reactions`, {
        method: 'POST',
        body: JSON.stringify({ reaction }),
      });
      setActiveRoom(res.data);
    } catch {
      // ignore
    }
  };

  const handleCompleteSession = async () => {
    if (!activeRoom) return;
    try {
      const res = await apiRequest(`/api/community/rooms/${activeRoom._id}/complete`, { method: 'POST' });
      setActiveRoom(res.data);
      onToast?.('Session completion recorded!', 'success');
    } catch (err) {
      onToast?.(err.message || 'Failed to log completion', 'error');
    }
  };

  const handleLeave = async () => {
    if (!activeRoom) return;
    await apiRequest(`/api/community/rooms/${activeRoom._id}/leave`, { method: 'POST' }).catch(() => {});
    setActiveRoom(null);
    await loadRooms();
  };

  const isHost = activeRoom && String(activeRoom.hostId) === String(user?._id);
  const mins = String(Math.floor(displaySeconds / 60)).padStart(2, '0');
  const secs = String(displaySeconds % 60).padStart(2, '0');
  const envStyle = ENVIRONMENTS[activeRoom?.environment] || ENVIRONMENTS.cozy_library;

  return (
    <div className="space-y-6">
      {!activeRoom ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <form
              onSubmit={handleCreate}
              className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-3"
            >
              <h3 className="text-sm font-semibold text-[var(--cq-text)] flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-500" /> Create Multiplayer Study Room
              </h3>
              <input
                type="text"
                required
                placeholder="Room name (e.g. Finals Prep Lounge)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
              />
              <input
                type="text"
                placeholder="Shared study objective"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={environment}
                  onChange={(e) => setEnvironment(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
                >
                  {Object.entries(ENVIRONMENTS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={5}
                  max={120}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
                />
              </div>
              <button
                type="submit"
                className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
              >
                Create Private Room
              </button>
            </form>

            <form
              onSubmit={handleJoin}
              className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[var(--cq-text)] flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-500" /> Join by Invite Code
                </h3>
                <p className="text-xs text-[var(--cq-muted)]">
                  Enter a 6-character private invitation code shared by a classmate or squad host.
                </p>
                <input
                  type="text"
                  required
                  placeholder="e.g. A7K9P2"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-sm font-mono uppercase text-[var(--cq-text)]"
                />
              </div>
              <button
                type="submit"
                className="interactive-btn self-start px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
              >
                Join Study Room
              </button>
            </form>
          </div>

          {rooms.length > 0 && (
            <div className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-3">
              <h3 className="text-sm font-semibold text-[var(--cq-text)]">Your Study Rooms</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {rooms.map((r) => (
                  <button
                    key={r._id}
                    type="button"
                    onClick={() => setActiveRoom(r)}
                    className="text-left p-3.5 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] hover:bg-[var(--cq-hover)]"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold text-[var(--cq-text)]">{r.name}</span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--cq-accentSoft)] text-[var(--cq-accentText)]">
                        {r.code}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--cq-muted)] mt-1">
                      {ENVIRONMENTS[r.environment]?.label} • {r.participants?.length || 0} participants • {r.status}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        /* Active Immersive Study Room */
        <div className="relative rounded-3xl overflow-hidden border border-[var(--cq-border)] text-white">
          <img
            src={campusHeroImg}
            alt={envStyle.label}
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div className={`relative bg-gradient-to-br ${envStyle.grad} p-6 space-y-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-wider text-white/75">{envStyle.label}</div>
                <h2 className="text-xl font-bold">{activeRoom.name}</h2>
                <p className="text-xs text-white/80">{activeRoom.objective}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(activeRoom.code);
                    onToast?.(`Copied invite code: ${activeRoom.code}`, 'info');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-mono flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" /> {activeRoom.code}
                </button>
                <button
                  type="button"
                  onClick={() => setAmbientOn((a) => !a)}
                  className="p-2 rounded-xl bg-white/15 hover:bg-white/25"
                  aria-label="Toggle ambient sound"
                >
                  {ambientOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleLeave}
                  className="px-3 py-1.5 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-xs font-semibold flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" /> Leave
                </button>
              </div>
            </div>

            {/* Server-authoritative timer */}
            <div className="text-center py-4 space-y-3">
              <div className="text-xs uppercase tracking-widest text-white/75">
                {activeRoom.timerState?.mode === 'break' ? 'Shared Break' : 'Synchronised Focus'}
              </div>
              <div className="text-6xl font-extrabold font-mono tracking-tight">
                {mins}:{secs}
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {isHost && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        handleTimer(activeRoom.timerState?.isRunning ? 'pause' : 'start')
                      }
                      className="px-4 py-2 rounded-xl bg-white text-slate-900 text-xs font-bold flex items-center gap-1.5"
                    >
                      {activeRoom.timerState?.isRunning ? (
                        <>
                          <Pause className="w-3.5 h-3.5" /> Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" /> Start
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTimer('configure', 'break')}
                      className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold"
                    >
                      5m Break
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTimer('reset', 'focus')}
                      className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={handleReady}
                  className="px-3 py-2 rounded-xl bg-emerald-500/85 hover:bg-emerald-500 text-xs font-semibold"
                >
                  Toggle Ready
                </button>
                <button
                  type="button"
                  onClick={handleCompleteSession}
                  className="px-3 py-2 rounded-xl bg-indigo-500/85 hover:bg-indigo-500 text-xs font-semibold flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Mark Complete
                </button>
              </div>
            </div>

            {/* Virtual Study Table */}
            <div className="p-4 rounded-2xl bg-black/30 backdrop-blur-sm space-y-3">
              <div className="text-xs font-semibold text-white/80">
                Virtual Study Table ({activeRoom.participants?.length || 0})
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(activeRoom.participants || []).map((p) => (
                  <div
                    key={p.userId}
                    className="p-3 rounded-xl bg-white/10 flex flex-col items-center text-center gap-1.5"
                  >
                    <AvatarArtwork
                      config={p.avatarConfig}
                      equippedCosmetics={p.equippedCosmetics}
                      username={p.username}
                      className="w-11 h-11"
                    />
                    <div className="text-xs font-semibold truncate w-full">{p.username}</div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full ${
                        p.ready ? 'bg-emerald-500/30 text-emerald-200' : 'bg-white/15 text-white/75'
                      }`}
                    >
                      {p.ready ? 'Ready' : 'Joining'} • {p.completedCount || 0} done
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Predefined Supportive Reactions */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {REACTIONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleReaction(r.id)}
                    className="px-2.5 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-xs"
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <div className="text-xs text-white/80">
                {(activeRoom.reactions || []).slice(-3).map((rx, i) => (
                  <span key={i} className="ml-2">
                    {rx.username}: {rx.reaction}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
