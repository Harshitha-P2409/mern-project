import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, Volume2, VolumeX, Clock, CheckCircle2, Sparkles } from 'lucide-react';
import { apiRequest } from '../../utils/api';
import campusHeroImg from '../../assets/campus-hero.jpg';

const MODES = [
  { id: 'focus', label: 'Focus (25m)', minutes: 25 },
  { id: 'short_break', label: 'Short Break (5m)', minutes: 5 },
  { id: 'long_break', label: 'Long Break (15m)', minutes: 15 },
  { id: 'custom', label: 'Custom', minutes: 40 },
];

const ENVIRONMENTS = [
  { id: 'rainy_library', name: 'Rainy Library', bg: 'from-slate-900 via-indigo-950 to-slate-900', sound: 'rain' },
  { id: 'cozy_study', name: 'Cozy Study Room', bg: 'from-amber-950 via-stone-900 to-slate-950', sound: 'cafe' },
  { id: 'space_observatory', name: 'Space Observatory', bg: 'from-indigo-950 via-violet-950 to-black', sound: 'space' },
  { id: 'forest_cabin', name: 'Forest Cabin', bg: 'from-emerald-950 via-teal-950 to-slate-950', sound: 'forest' },
  { id: 'sunset_campus', name: 'Sunset Campus', bg: 'from-orange-950 via-rose-950 to-indigo-950', sound: 'chime' },
];

const TIMER_STORAGE_KEY = 'cq_focus_timer_state_v1';

export default function FocusRoomTab({ tasks = [], onToast }) {
  const [mode, setMode] = useState('focus');
  const [customMinutes, setCustomMinutes] = useState(40);
  const [environment, setEnvironment] = useState('rainy_library');
  const [linkedQuestId, setLinkedQuestId] = useState('');
  const [autoTransition, setAutoTransition] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [ambientOn, setAmbientOn] = useState(false);
  const [volume, setVolume] = useState(0.35);

  const [isRunning, setIsRunning] = useState(false);
  const [endTimestamp, setEndTimestamp] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);

  const [stats, setStats] = useState({ sessions: [], todayMinutes: 0, weeklyMinutes: 0, totalSessions: 0 });
  const containerRef = useRef(null);
  const audioRef = useRef(null);
  const completingRef = useRef(false);

  const activeDurationMinutes =
    mode === 'custom' ? Math.max(1, Math.min(240, Number(customMinutes) || 25)) : MODES.find((m) => m.id === mode)?.minutes || 25;

  const loadSessions = async () => {
    try {
      const res = await apiRequest('/api/productivity/focus-sessions');
      if (res.success && res.data) setStats(res.data);
    } catch {
      // ignore initial load error
    }
  };

  // Restore timer state from localStorage across page refreshes
  useEffect(() => {
    loadSessions();
    try {
      const saved = JSON.parse(localStorage.getItem(TIMER_STORAGE_KEY) || 'null');
      if (saved && saved.mode) {
        setMode(saved.mode);
        if (saved.customMinutes) setCustomMinutes(saved.customMinutes);
        if (saved.environment) setEnvironment(saved.environment);
        if (saved.linkedQuestId) setLinkedQuestId(saved.linkedQuestId);
        if (saved.isRunning && saved.endTimestamp) {
          const rem = Math.max(0, Math.ceil((saved.endTimestamp - Date.now()) / 1000));
          if (rem > 0) {
            setEndTimestamp(saved.endTimestamp);
            setSecondsLeft(rem);
            setIsRunning(true);
          }
        } else if (typeof saved.secondsLeft === 'number') {
          setSecondsLeft(saved.secondsLeft);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Persist timer state
  useEffect(() => {
    try {
      localStorage.setItem(
        TIMER_STORAGE_KEY,
        JSON.stringify({ mode, customMinutes, environment, linkedQuestId, isRunning, endTimestamp, secondsLeft })
      );
    } catch {
      // ignore
    }
  }, [mode, customMinutes, environment, linkedQuestId, isRunning, endTimestamp, secondsLeft]);

  // Ambient Web Audio Synthesizer
  useEffect(() => {
    if (!ambientOn) {
      if (audioRef.current) {
        audioRef.current.stop();
        audioRef.current = null;
      }
      return undefined;
    }

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return undefined;
      const ctx = new AudioCtx();
      const gain = ctx.createGain();
      gain.gain.value = volume * 0.15;
      gain.connect(ctx.destination);

      const envMeta = ENVIRONMENTS.find((e) => e.id === environment) || ENVIRONMENTS[0];
      let sourceNode;
      if (envMeta.sound === 'rain' || envMeta.sound === 'forest') {
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i += 1) {
          data[i] = (Math.random() * 2 - 1) * 0.4;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = envMeta.sound === 'rain' ? 900 : 480;
        noise.connect(filter);
        filter.connect(gain);
        noise.start();
        sourceNode = noise;
      } else {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = envMeta.sound === 'space' ? 110 : envMeta.sound === 'chime' ? 174 : 146.8;
        osc.connect(gain);
        osc.start();
        sourceNode = osc;
      }

      audioRef.current = {
        gain,
        stop: () => {
          try {
            sourceNode.stop();
            ctx.close();
          } catch {}
        },
      };
    } catch {
      // ignore audio context block
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.stop();
        audioRef.current = null;
      }
    };
  }, [ambientOn, environment]);

  useEffect(() => {
    if (audioRef.current?.gain) {
      audioRef.current.gain.gain.value = volume * 0.15;
    }
  }, [volume]);

  const handleSessionComplete = async () => {
    if (completingRef.current) return;
    completingRef.current = true;
    setIsRunning(false);
    setEndTimestamp(null);

    const quest = tasks.find((t) => t._id === linkedQuestId);
    try {
      await apiRequest('/api/productivity/focus-sessions', {
        method: 'POST',
        body: JSON.stringify({
          mode,
          durationMinutes: activeDurationMinutes,
          completedMinutes: activeDurationMinutes,
          environment,
          questId: quest?._id || null,
          questTitle: quest?.title || '',
        }),
      });
      await loadSessions();
      onToast?.(`Completed ${activeDurationMinutes}m ${mode.replace('_', ' ')} session!`, 'success');
    } catch (err) {
      onToast?.(err.message || 'Could not save focus session', 'error');
    }

    if (autoTransition) {
      const nextMode = mode === 'focus' || mode === 'custom' ? 'short_break' : 'focus';
      const nextMin = MODES.find((m) => m.id === nextMode)?.minutes || 5;
      setMode(nextMode);
      const nextEnd = Date.now() + nextMin * 60 * 1000;
      setEndTimestamp(nextEnd);
      setSecondsLeft(nextMin * 60);
      setIsRunning(true);
    } else {
      setSecondsLeft(activeDurationMinutes * 60);
    }
    completingRef.current = false;
  };

  // Timestamp-accurate ticker (resilient to tab throttling)
  useEffect(() => {
    if (!isRunning || !endTimestamp) return undefined;
    const tick = () => {
      const rem = Math.max(0, Math.ceil((endTimestamp - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem === 0) {
        handleSessionComplete();
      }
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [isRunning, endTimestamp]);

  const selectMode = (nextMode) => {
    setIsRunning(false);
    setEndTimestamp(null);
    setMode(nextMode);
    const mins =
      nextMode === 'custom'
        ? Math.max(1, Number(customMinutes) || 25)
        : MODES.find((m) => m.id === nextMode)?.minutes || 25;
    setSecondsLeft(mins * 60);
  };

  const handleStartPause = () => {
    if (isRunning) {
      const rem = endTimestamp ? Math.max(0, Math.ceil((endTimestamp - Date.now()) / 1000)) : secondsLeft;
      setSecondsLeft(rem);
      setIsRunning(false);
      setEndTimestamp(null);
    } else {
      const baseSec = secondsLeft > 0 ? secondsLeft : activeDurationMinutes * 60;
      setEndTimestamp(Date.now() + baseSec * 1000);
      setIsRunning(true);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setEndTimestamp(null);
    setSecondsLeft(activeDurationMinutes * 60);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const envObj = ENVIRONMENTS.find((e) => e.id === environment) || ENVIRONMENTS[0];
  const activeQuests = tasks.filter((t) => !t.completed && t.status !== 'Archived');

  return (
    <div ref={containerRef} className="space-y-5">
      <div className={`relative rounded-3xl overflow-hidden border border-cq-border bg-gradient-to-br ${envObj.bg} text-white p-6 sm:p-8 shadow-lg`}>
        {environment === 'sunset_campus' && (
          <img
            src={campusHeroImg}
            alt="Sunset campus backdrop"
            className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
          />
        )}

        <div className="relative z-10 space-y-6">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 bg-white/10 p-1 rounded-2xl backdrop-blur-sm">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => selectMode(m.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
                    mode === m.id ? 'bg-white text-slate-950 shadow-xs' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAmbientOn((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                aria-label="Toggle ambient sound"
              >
                {ambientOn ? <Volume2 className="w-4 h-4 text-emerald-300" /> : <VolumeX className="w-4 h-4" />}
                <span>{ambientOn ? 'Sound On' : 'Sound Off'}</span>
              </button>
              {ambientOn && (
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  aria-label="Ambient sound volume"
                  className="w-20 accent-amber-400"
                />
              )}
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Toggle fullscreen focus mode"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Center Timer */}
          <div className="text-center py-4 space-y-4">
            <div className="text-6xl sm:text-7xl font-black font-mono tracking-tight">
              {mins}:{secs}
            </div>

            {mode === 'custom' && !isRunning && (
              <div className="flex items-center justify-center gap-2">
                <label className="text-xs text-white/80">Minutes:</label>
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={customMinutes}
                  onChange={(e) => {
                    const val = Math.max(1, Math.min(240, Number(e.target.value) || 1));
                    setCustomMinutes(val);
                    setSecondsLeft(val * 60);
                  }}
                  className="w-20 px-2.5 py-1 rounded-xl bg-white/15 border border-white/20 text-xs font-bold text-white text-center"
                />
              </div>
            )}

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleStartPause}
                className="interactive-btn inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-slate-950 font-extrabold text-sm shadow-md cursor-pointer"
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset timer"
                className="p-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Environment & Quest Link */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4 border-t border-white/15">
            <div className="flex flex-wrap gap-1.5">
              {ENVIRONMENTS.map((env) => (
                <button
                  key={env.id}
                  type="button"
                  onClick={() => setEnvironment(env.id)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition ${
                    environment === env.id ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white/80 hover:bg-white/20'
                  }`}
                >
                  {env.name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <select
                value={linkedQuestId}
                onChange={(e) => setLinkedQuestId(e.target.value)}
                aria-label="Link focus session to quest"
                className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/20 text-xs text-white max-w-[220px]"
              >
                <option value="" className="text-slate-900">Link to a quest (optional)</option>
                {activeQuests.map((q) => (
                  <option key={q._id} value={q._id} className="text-slate-900">
                    {q.title}
                  </option>
                ))}
              </select>

              <label className="inline-flex items-center gap-1.5 text-xs text-white/90 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoTransition}
                  onChange={(e) => setAutoTransition(e.target.checked)}
                />
                <span>Auto-break</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Stats & Recent History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 cq-surface rounded-3xl p-5 grid grid-cols-2 gap-3 text-center">
          <div className="p-3 rounded-2xl bg-cq-secondary">
            <span className="text-[10px] font-bold uppercase text-cq-muted block">Today</span>
            <span className="text-xl font-extrabold font-mono text-indigo-600 dark:text-violet-400">
              {stats.todayMinutes}m
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-cq-secondary">
            <span className="text-[10px] font-bold uppercase text-cq-muted block">This Week</span>
            <span className="text-xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
              {stats.weeklyMinutes}m
            </span>
          </div>
        </div>

        <div className="lg:col-span-8 cq-surface rounded-3xl p-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cq-muted mb-3 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Recent Focus Sessions ({stats.totalSessions})</span>
          </h4>
          {stats.sessions.length === 0 ? (
            <p className="text-xs text-cq-muted">Complete a focus session to record your study history.</p>
          ) : (
            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {stats.sessions.slice(0, 8).map((s) => (
                <div key={s._id} className="flex items-center justify-between px-3 py-2 rounded-xl bg-cq-secondary/60 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="font-bold text-cq-text capitalize">{s.mode.replace('_', ' ')}</span>
                    {s.questTitle && <span className="text-cq-muted truncate">&bull; {s.questTitle}</span>}
                  </div>
                  <span className="font-mono font-bold text-indigo-600 dark:text-violet-400 shrink-0">
                    {s.completedMinutes}m
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
