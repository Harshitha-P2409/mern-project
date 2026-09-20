import React, { useEffect, useState } from 'react';
import { Trophy, Medal, Crown, Sparkles, RefreshCw, Flame, Users } from 'lucide-react';
import TiltCard from './TiltCard';
import { playClickSound } from '../utils/soundEffects';

export default function Leaderboard({ currentUserId, leaderboardData, onRefresh }) {
  const [leaderboard, setLeaderboard] = useState(leaderboardData || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchLeaderboard = async () => {
    setLoading(true);
    setError(null);
    try {
      if (onRefresh) {
        const data = await onRefresh();
        if (data) setLeaderboard(data);
      } else {
        const res = await fetch('/api/leaderboard');
        const json = await res.json();
        if (json.success) {
          setLeaderboard(json.data);
        } else {
          setError(json.message || 'Failed to load leaderboard');
        }
      }
    } catch (err) {
      if (!leaderboard || leaderboard.length === 0) {
        setError('Using demo leaderboard rankings');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (leaderboardData && leaderboardData.length > 0) {
      setLeaderboard(leaderboardData);
    } else {
      fetchLeaderboard();
    }
  }, [leaderboardData]);

  const top1 = leaderboard[0];
  const top2 = leaderboard[1];
  const top3 = leaderboard[2];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header Banner */}
      <TiltCard
        maxTilt={1.2}
        className="rounded-3xl bg-gradient-to-r from-indigo-950 via-indigo-900 to-blue-950 text-white p-6 md:p-8 shadow-sm"
      >
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-amber-300 shadow-sm transition-transform duration-300 hover:scale-110 hover:rotate-6">
              <Trophy className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
                  Campus Leaderboard
                </h2>
                <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/30">
                  <Flame className="w-3.5 h-3.5 text-amber-400 animate-pulse" /> Active Season
                </span>
              </div>
              <p className="text-xs md:text-sm text-indigo-200 mt-0.5">
                Top student scholars ranked by all-time XP, quest consistency, and academic milestones.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              playClickSound();
              fetchLeaderboard();
            }}
            disabled={loading}
            className="interactive-btn self-start sm:self-center flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-semibold transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Ranks</span>
          </button>
        </div>
      </TiltCard>

      {/* TOP 3 PODIUM DISPLAY */}
      {leaderboard.length >= 3 && (
        <div className="pt-2 pb-4">
          <div className="text-center mb-6">
            <span className="text-xs uppercase tracking-wider text-cq-muted font-bold flex items-center justify-center gap-1.5 font-mono">
              <Crown className="w-4 h-4 text-amber-500 animate-pulse" />
              Honor Podium &mdash; Top 3 Scholars
            </span>
          </div>

          <div className="flex items-end justify-center gap-3 sm:gap-6 max-w-2xl mx-auto px-2">
            {/* Rank 2 - Silver (Left) */}
            {top2 && (
              <div className="flex-1 max-w-[170px] flex flex-col items-center group/podium transition-transform duration-200 hover:-translate-y-1">
                <div className="relative mb-2 flex flex-col items-center">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-slate-200 to-slate-100 dark:from-slate-700 dark:to-slate-800 border border-slate-300 dark:border-slate-600 p-0.5 shadow-sm flex items-center justify-center text-slate-600 dark:text-slate-300 transition-transform duration-200 group-hover/podium:scale-105">
                    <Medal className="w-7 h-7 text-slate-500 dark:text-slate-300" />
                  </div>
                </div>
                <div className="text-center w-full mb-2">
                  <p className="text-xs sm:text-sm font-bold text-cq-text truncate">
                    {top2.username}
                  </p>
                  <p className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
                    {top2.totalXP} XP
                  </p>
                </div>
                {/* Podium Stand */}
                <div className="w-full h-24 sm:h-28 rounded-t-2xl bg-gradient-to-b from-slate-200 via-slate-100 to-white dark:from-slate-700 dark:via-slate-800 dark:to-slate-900 border-t-2 border-x border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center shadow-xs">
                  <span className="text-2xl font-black text-slate-600 dark:text-slate-200 font-mono">2</span>
                  <span className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-300 tracking-wider">Silver</span>
                </div>
              </div>
            )}

            {/* Rank 1 - Gold Champion (Center, Tallest) */}
            {top1 && (
              <div className="flex-1 max-w-[190px] flex flex-col items-center -translate-y-3 group/podium transition-transform duration-200 hover:-translate-y-4">
                <div className="relative mb-2 flex flex-col items-center">
                  <Crown className="w-7 h-7 text-amber-500 -mb-1 z-10 animate-bounce" />
                  <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-amber-400 via-yellow-200 to-amber-100 dark:from-amber-600 dark:via-amber-500 dark:to-yellow-400 border-2 border-amber-400 p-0.5 shadow-md flex items-center justify-center text-amber-700 dark:text-slate-950 transition-transform duration-200 group-hover/podium:scale-105">
                    <Trophy className="w-8 h-8 text-amber-600 dark:text-slate-950" />
                  </div>
                </div>
                <div className="text-center w-full mb-2">
                  <span className="inline-flex text-[10px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/80 mb-0.5">
                    Campus Champion
                  </span>
                  <p className="text-sm sm:text-base font-extrabold text-cq-text truncate">
                    {top1.username}
                  </p>
                  <p className="text-xs font-mono text-amber-700 dark:text-amber-400 font-bold">
                    {top1.totalXP} XP
                  </p>
                </div>
                {/* Podium Stand */}
                <div className="w-full h-32 sm:h-36 rounded-t-2xl bg-gradient-to-b from-amber-200 via-amber-100 to-amber-50 dark:from-amber-800/70 dark:via-amber-950/90 dark:to-slate-900 border-t-2 border-x border-amber-300 dark:border-amber-500 flex flex-col items-center justify-center shadow-sm">
                  <span className="text-3xl font-black text-amber-700 dark:text-amber-400 font-mono">1</span>
                  <span className="text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 tracking-wider">Gold</span>
                </div>
              </div>
            )}

            {/* Rank 3 - Bronze (Right) */}
            {top3 && (
              <div className="flex-1 max-w-[170px] flex flex-col items-center group/podium transition-transform duration-200 hover:-translate-y-1">
                <div className="relative mb-2 flex flex-col items-center">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-orange-200 to-amber-100 dark:from-amber-900 dark:to-slate-800 border border-orange-300 dark:border-amber-700 p-0.5 shadow-sm flex items-center justify-center text-orange-700 dark:text-amber-400 transition-transform duration-200 group-hover/podium:scale-105">
                    <Medal className="w-7 h-7 text-amber-700 dark:text-amber-400" />
                  </div>
                </div>
                <div className="text-center w-full mb-2">
                  <p className="text-xs sm:text-sm font-bold text-cq-text truncate">
                    {top3.username}
                  </p>
                  <p className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
                    {top3.totalXP} XP
                  </p>
                </div>
                {/* Podium Stand */}
                <div className="w-full h-20 sm:h-24 rounded-t-2xl bg-gradient-to-b from-orange-200 via-orange-100 to-white dark:from-amber-950/80 dark:via-stone-900 dark:to-slate-900 border-t-2 border-x border-orange-300 dark:border-amber-700 flex flex-col items-center justify-center shadow-xs">
                  <span className="text-2xl font-black text-amber-800 dark:text-amber-400 font-mono">3</span>
                  <span className="text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 tracking-wider">Bronze</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FULL LEADERBOARD TABLE (Token-based surface & slide micro-interactions) */}
      <div className="rounded-2xl bg-cq-surface border border-cq-border shadow-sm overflow-hidden">
        <div className="p-4 px-6 border-b border-cq-border flex items-center justify-between bg-cq-secondary/50">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-bold text-cq-text">
              Campus Rankings Overview
            </h3>
          </div>
          <span className="text-xs text-cq-muted font-mono font-medium">
            {leaderboard.length} Students Listed
          </span>
        </div>

        {loading ? (
          <div className="py-16 text-center text-cq-subtle text-sm">
            <RefreshCw className="w-7 h-7 animate-spin mx-auto text-indigo-600 dark:text-indigo-400 mb-2" />
            Updating rankings...
          </div>
        ) : error ? (
          <div className="py-12 text-center text-amber-600 dark:text-amber-400 text-xs px-4">{error}</div>
        ) : leaderboard.length === 0 ? (
          <div className="py-16 text-center text-cq-subtle text-sm">
            No students found on the leaderboard yet.
          </div>
        ) : (
          <div className="divide-y divide-cq-border">
            {leaderboard.map((student, idx) => {
              const rank = idx + 1;
              const isCurrentUser = currentUserId && (student._id === currentUserId || student.isCurrent);

              return (
                <div
                  key={student._id || idx}
                  className={`group flex items-center justify-between p-4 md:px-6 transition-all duration-200 hover:translate-x-1.5 ${
                    isCurrentUser
                      ? 'bg-cq-accentSoft border-l-4 border-indigo-600 dark:border-indigo-400'
                      : 'hover:bg-cq-hover'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Rank Badge */}
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono text-xs font-bold transition-transform duration-200 group-hover:scale-105 ${
                        rank === 1
                          ? 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-700'
                          : rank === 2
                          ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600'
                          : rank === 3
                          ? 'bg-orange-100 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 border border-orange-200 dark:border-orange-800'
                          : 'bg-cq-secondary text-cq-muted border border-cq-border'
                      }`}
                    >
                      #{rank}
                    </div>

                    {/* Student Info */}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-cq-text text-sm md:text-base">
                          {student.username}
                        </span>
                        {isCurrentUser && (
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-cq-accentSoft text-cq-accentText border border-cq-border">
                            YOU
                          </span>
                        )}
                        {rank === 1 && (
                          <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300">
                            Champion
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-cq-muted mt-0.5 flex items-center gap-2">
                        <span>Level {student.level || 1} Scholar</span>
                        {student.streak && (
                          <span className="text-amber-600 dark:text-amber-400 flex items-center gap-0.5 font-mono font-medium">
                            <Flame className="w-3 h-3" /> {student.streak}d streak
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Level & XP Stats */}
                  <div className="flex items-center gap-6">
                    <div className="hidden sm:block text-right">
                      <span className="text-[10px] uppercase font-semibold text-cq-subtle block">Tier</span>
                      <span className="text-xs font-bold font-mono text-cq-muted">
                        Level {student.level || 1}
                      </span>
                    </div>

                    <div className="text-right min-w-[85px] transition-transform duration-200 group-hover:scale-105">
                      <span className="text-[10px] uppercase font-semibold text-cq-subtle block">Total XP</span>
                      <div className="text-base md:text-lg font-bold font-mono text-indigo-600 dark:text-indigo-400 flex items-center justify-end gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        {student.totalXP || 0}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
