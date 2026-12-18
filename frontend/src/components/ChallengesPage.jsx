import React, { useEffect, useState } from 'react';
import HowItWorksButton from '../features/guidance/HowItWorksButton';
import { triggerCelebration } from '../features/visuals/CelebrationHost';
import { Flame, Calendar, Sparkles, Coins, CheckCircle2, Clock } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { playStreakSound } from '../utils/soundEffects';
import { triggerConfetti } from '../utils/confetti';

export default function ChallengesPage({ onToast }) {
  const { setUser } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState(null);

  const loadChallenges = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/challenges');
      if (res.success && res.data) {
        setData(res.data);
      }
    } catch (err) {
      onToast?.(err.message || 'Failed to load challenges', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChallenges();
  }, []);

  const handleClaim = async (id) => {
    setClaimingId(id);
    try {
      const res = await apiRequest(`/api/challenges/${id}/claim`, { method: 'POST' });
      if (res.success && res.data) {
        setUser(res.data.user);
        playStreakSound();
        triggerConfetti(0.5, 0.5, 45);
        triggerCelebration({ type: 'xp', title: 'Challenge Claimed!', subtitle: res.message });
        onToast?.(res.message, 'success');
        await loadChallenges();
      }
    } catch (err) {
      onToast?.(err.message || 'Could not claim reward', 'error');
    } finally {
      setClaimingId(null);
    }
  };

  if (loading || !data) {
    return (
      <div className="max-w-6xl mx-auto cq-surface rounded-3xl p-10 text-center text-xs text-cq-muted">
        Loading Daily Missions &amp; Weekly Challenges...
      </div>
    );
  }

  const { dailyMissions, weeklyChallenges, history, dailyResetAt, weekInfo } = data;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Daily Missions */}
      <section className="cq-surface rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-cq-text">Daily Missions</h2>
              <p className="text-xs text-cq-muted">
                Optional daily objectives that refresh automatically with your quest activity.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <HowItWorksButton topicId="challenges" />
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-cq-muted bg-cq-secondary px-3 py-1.5 rounded-xl">
              <Clock className="w-3.5 h-3.5" />
              Resets {new Date(dailyResetAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (local)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {dailyMissions.map((m) => {
            const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
            return (
              <div key={m._id} className="p-4 rounded-2xl bg-cq-secondary/60 border border-cq-border flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-cq-text">{m.title}</h3>
                    <span className="text-[11px] font-mono font-bold text-indigo-600 dark:text-violet-400">
                      {m.progress}/{m.target}
                    </span>
                  </div>
                  <p className="text-xs text-cq-muted mt-1">{m.description}</p>
                </div>

                <div className="space-y-2.5">
                  <div className="w-full h-2 rounded-full bg-cq-surface overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        m.completed ? 'bg-emerald-500' : 'bg-indigo-600 dark:bg-violet-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3" />+{m.xpReward} XP
                      <Coins className="w-3 h-3 ml-1" />+{m.coinReward}c
                    </span>

                    {m.claimed ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Claimed
                      </span>
                    ) : m.completed ? (
                      <button
                        type="button"
                        disabled={claimingId === m._id}
                        onClick={() => handleClaim(m._id)}
                        className="interactive-btn px-3 py-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold cursor-pointer"
                      >
                        {claimingId === m._id ? 'Claiming...' : 'Claim'}
                      </button>
                    ) : (
                      <span className="text-[11px] text-cq-subtle font-semibold">In Progress</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Weekly Challenges */}
      <section className="cq-surface rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-violet-950/50 border border-indigo-200 dark:border-violet-800 flex items-center justify-center text-indigo-600 dark:text-violet-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-cq-text">Weekly Challenges</h2>
              <p className="text-xs text-cq-muted">
                Week {weekInfo.periodKey} &bull; {new Date(weekInfo.startDate).toLocaleDateString()} &ndash;{' '}
                {new Date(weekInfo.endDate).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {weeklyChallenges.map((c) => {
            const pct = Math.min(100, Math.round((c.progress / c.target) * 100));
            return (
              <div key={c._id} className="p-4 rounded-2xl bg-cq-secondary/60 border border-cq-border space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-cq-text">{c.title}</h3>
                    <p className="text-xs text-cq-muted mt-0.5">{c.description}</p>
                  </div>
                  <span className="text-xs font-mono font-bold text-indigo-600 dark:text-violet-400 shrink-0">
                    {c.progress}/{c.target}
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-cq-surface overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      c.completed ? 'bg-emerald-500' : 'bg-indigo-600 dark:bg-violet-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
                    +{c.xpReward} XP &bull; +{c.coinReward} Coins
                  </span>
                  {c.claimed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      Completed
                    </span>
                  ) : c.completed ? (
                    <button
                      type="button"
                      disabled={claimingId === c._id}
                      onClick={() => handleClaim(c._id)}
                      className="interactive-btn px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold cursor-pointer"
                    >
                      {claimingId === c._id ? 'Claiming...' : 'Claim Reward'}
                    </button>
                  ) : (
                    <span className="text-xs text-cq-subtle font-semibold">{pct}%</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Previous Completed Challenge History */}
      {history && history.length > 0 && (
        <section className="cq-surface rounded-3xl p-5">
          <h3 className="text-sm font-extrabold text-cq-text mb-3">Recent Claimed Challenges</h3>
          <div className="divide-y divide-cq-border">
            {history.map((h) => (
              <div key={h._id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-cq-text">{h.title}</span>
                  <span className="text-cq-muted ml-2">({h.periodKey})</span>
                </div>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  +{h.xpReward} XP &bull; +{h.coinReward}c
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
