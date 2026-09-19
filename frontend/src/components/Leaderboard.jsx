import React, { useEffect, useState } from 'react';
import { Trophy, Medal, Crown, Sparkles, User, RefreshCw, Flame } from 'lucide-react';

export default function Leaderboard({ currentUserId }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLeaderboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/leaderboard');
      const json = await res.json();
      if (json.success) {
        setLeaderboard(json.data);
      } else {
        setError(json.message || 'Failed to load leaderboard');
      }
    } catch (err) {
      setError('Error connecting to backend API');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const getRankBadge = (rank) => {
    if (rank === 1) {
      return (
        <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold shadow-md shadow-amber-500/10">
          <Crown className="w-5 h-5 text-amber-400" />
        </div>
      );
    }
    if (rank === 2) {
      return (
        <div className="w-8 h-8 rounded-xl bg-slate-300/20 border border-slate-300/40 flex items-center justify-center text-slate-200 font-bold shadow-md shadow-slate-300/10">
          <Medal className="w-5 h-5 text-slate-300" />
        </div>
      );
    }
    if (rank === 3) {
      return (
        <div className="w-8 h-8 rounded-xl bg-amber-700/20 border border-amber-700/40 flex items-center justify-center text-amber-600 font-bold">
          <Medal className="w-5 h-5 text-amber-600" />
        </div>
      );
    }
    return (
      <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 font-mono text-sm font-bold">
        #{rank}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-900/40 via-indigo-900/30 to-slate-900 border border-purple-500/20 p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-xl gold-glow">
              <Trophy className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold font-heading text-white tracking-wide flex items-center gap-2">
                Campus Leaderboard
                <Flame className="w-6 h-6 text-amber-400" />
              </h2>
              <p className="text-xs md:text-sm text-slate-400 mt-0.5">
                Top student adventurers competing for campus glory & highest XP!
              </p>
            </div>
          </div>

          <button
            onClick={fetchLeaderboard}
            disabled={loading}
            className="self-start sm:self-center flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 text-xs font-semibold transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Leaderboard Table / Card List */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-slate-500 text-sm">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-purple-400 mb-3" />
            Loading campus rankings...
          </div>
        ) : error ? (
          <div className="py-16 text-center text-rose-400 text-sm">{error}</div>
        ) : leaderboard.length === 0 ? (
          <div className="py-16 text-center text-slate-500 text-sm">
            No students found on the leaderboard yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {leaderboard.map((student) => {
              const isCurrentUser = currentUserId && student._id === currentUserId;
              return (
                <div
                  key={student._id}
                  className={`flex items-center justify-between p-4 md:px-6 transition ${
                    isCurrentUser
                      ? 'bg-purple-950/30 border-l-4 border-purple-500'
                      : 'hover:bg-slate-850/50'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Rank Badge */}
                    {getRankBadge(student.rank)}

                    {/* User info */}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-100 text-sm md:text-base">
                          {student.username}
                        </span>
                        {isCurrentUser && (
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                            YOU
                          </span>
                        )}
                        {student.rank === 1 && (
                          <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            Champion
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        Level {student.level} Scholar
                      </div>
                    </div>
                  </div>

                  {/* Level & XP Stats */}
                  <div className="flex items-center gap-6">
                    <div className="hidden sm:block text-right">
                      <div className="text-[11px] uppercase font-semibold text-slate-500">
                        Level
                      </div>
                      <div className="text-sm font-bold font-mono text-slate-200">
                        LVL {student.level}
                      </div>
                    </div>

                    <div className="text-right min-w-[80px]">
                      <div className="text-[11px] uppercase font-semibold text-slate-500">
                        Total XP
                      </div>
                      <div className="text-base md:text-lg font-bold font-mono text-purple-400 flex items-center justify-end gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                        {student.totalXP}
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
