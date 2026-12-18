import React, { useEffect, useState } from 'react';
import HowItWorksButton from '../features/guidance/HowItWorksButton';
import { Trophy, RefreshCw, Flame, Users, Sparkles } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import AvatarArtwork from './AvatarArtwork';
import ProfileFrameWrapper from './ProfileFrameWrapper';

function PodiumCrown({ rank }) {
  if (rank === 1) {
    return (
      <svg viewBox="0 0 36 28" className="w-8 h-6 -mb-1" aria-hidden="true">
        <path
          d="M3 23L6 8L13 15L18 4L23 15L30 8L33 23H3Z"
          fill="#fbbf24"
          stroke="#d97706"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="3" r="2.2" fill="#fde047" />
      </svg>
    );
  }
  return null;
}

function AvatarBadge({ student, rank }) {
  const ringClass =
    rank === 1
      ? 'ring-4 ring-amber-400/70'
      : rank === 2
      ? 'ring-4 ring-slate-300/70'
      : rank === 3
      ? 'ring-4 ring-orange-300/70'
      : '';

  return (
    <ProfileFrameWrapper frameId={student?.equippedCosmetics?.profileFrame} rounded="rounded-2xl" size="md">
      <AvatarArtwork
        config={student?.avatarConfig}
        equippedCosmetics={student?.equippedCosmetics}
        username={student?.username}
        className={`w-12 h-12 sm:w-14 sm:h-14 ${ringClass}`}
        rounded="rounded-2xl"
      />
    </ProfileFrameWrapper>
  );
}

export default function Leaderboard({ currentUserId, leaderboardData, onRefresh }) {
  const { user, updateProfile } = useAuth();
  const [scope, setScope] = useState('all'); // 'all' | 'weekly' | 'department'
  const [leaderboard, setLeaderboard] = useState(leaderboardData || []);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchLeaderboard = async (targetScope = scope) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest(`/api/leaderboard?scope=${targetScope}`);
      if (res.success) {
        setLeaderboard(res.data || []);
        setMeta(res);
      }
      if (targetScope === 'all' && onRefresh) {
        onRefresh();
      }
    } catch (err) {
      setError(err.message || 'Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard(scope);
  }, [scope]);

  const toggleOptIn = async () => {
    const next = user?.weeklyCompetitionOptIn === false;
    await updateProfile({ weeklyCompetitionOptIn: next });
    fetchLeaderboard(scope);
  };

  const podiumEntries = leaderboard.slice(0, 3);
  const podiumDisplay =
    podiumEntries.length === 3
      ? [
          { student: podiumEntries[1], rank: 2, height: 'h-24', stand: 'bg-slate-200/80 dark:bg-slate-800 border-slate-300 dark:border-slate-700' },
          { student: podiumEntries[0], rank: 1, height: 'h-32', stand: 'bg-amber-100/90 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700' },
          { student: podiumEntries[2], rank: 3, height: 'h-20', stand: 'bg-orange-100/80 dark:bg-amber-950/35 border-orange-300 dark:border-amber-800' },
        ]
      : podiumEntries.map((student, idx) => ({
          student,
          rank: idx + 1,
          height: idx === 0 ? 'h-28' : 'h-22',
          stand:
            idx === 0
              ? 'bg-amber-100/90 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700'
              : 'bg-slate-200/80 dark:bg-slate-800 border-slate-300 dark:border-slate-700',
        }));

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="cq-surface rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-cq-text">Campus Honor Podium</h2>
            <p className="text-xs text-cq-muted mt-0.5">
              {scope === 'weekly'
                ? `Weekly Competition (${meta?.weekInfo?.periodKey || 'This Week'})`
                : scope === 'department'
                ? `Department Standings (${user?.department || 'Set department in Profile'})`
                : 'All-time verified student rankings'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <HowItWorksButton topicId="leaderboard" />
          <div className="flex items-center bg-cq-secondary p-1 rounded-xl border border-cq-border">
            {[
              { id: 'all', label: 'All-Time' },
              { id: 'weekly', label: 'Weekly' },
              { id: 'department', label: 'Department' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setScope(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  scope === t.id ? 'bg-cq-surface text-cq-text shadow-xs' : 'text-cq-muted'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              playClickSound();
              fetchLeaderboard(scope);
            }}
            disabled={loading}
            aria-label="Refresh leaderboard"
            className="interactive-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-xs font-bold text-cq-text cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {scope === 'weekly' && (
        <div className="cq-surface rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-cq-muted">
            Your Weekly XP:{' '}
            <strong className="text-indigo-600 dark:text-violet-400 font-mono">
              {meta?.myWeeklyXP ?? 0} XP
            </strong>
            {meta?.myRank && <span className="ml-2 font-bold text-cq-text">(Rank #{meta.myRank})</span>}
          </div>
          <button
            type="button"
            onClick={toggleOptIn}
            className="px-3 py-1.5 rounded-xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-xs font-bold text-cq-text cursor-pointer self-start sm:self-center"
          >
            {user?.weeklyCompetitionOptIn === false ? 'Opt In to Weekly' : 'Participating in Weekly ✓'}
          </button>
        </div>
      )}

      {podiumDisplay.length > 0 && (
        <div className="cq-surface rounded-3xl p-6 pb-0 overflow-hidden">
          <div className="flex items-end justify-center gap-3 sm:gap-6 max-w-2xl mx-auto pt-4">
            {podiumDisplay.map(({ student, rank, height, stand }) => {
              const isMe = currentUserId && student._id === currentUserId;
              return (
                <div key={student._id} className="flex-1 max-w-[180px] flex flex-col items-center">
                  <PodiumCrown rank={rank} />
                  <AvatarBadge student={student} rank={rank} />
                  <div className="text-center mt-2 mb-3 w-full px-1">
                    <div className="text-xs sm:text-sm font-extrabold text-cq-text truncate">
                      {student.username}
                      {isMe && <span className="ml-1 text-[10px] text-indigo-600">(You)</span>}
                    </div>
                    <div className="text-[10px] text-cq-muted truncate">
                      {student.selectedTitle || 'Novice Scholar'}
                    </div>
                    <div className="text-[11px] font-mono font-bold text-indigo-600 dark:text-violet-400">
                      {student.totalXP || 0} XP &bull; L{student.level || 1}
                    </div>
                  </div>
                  <div
                    className={`w-full ${height} rounded-t-2xl border-t-2 border-x ${stand} flex flex-col items-center justify-center`}
                  >
                    <span className="text-2xl font-black font-mono text-cq-text">#{rank}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="cq-surface rounded-3xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-cq-border bg-cq-secondary/50 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cq-muted">
            <Users className="w-4 h-4 text-indigo-500 dark:text-violet-400" />
            <span>Standings ({leaderboard.length})</span>
          </span>
          <span className="text-[11px] text-cq-subtle">Verified MongoDB Ledger</span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-cq-muted">Updating rankings...</div>
        ) : error ? (
          <div className="py-12 text-center text-xs text-rose-600 dark:text-rose-400">{error}</div>
        ) : leaderboard.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <Trophy className="w-10 h-10 text-cq-subtle mx-auto mb-2.5" />
            <h3 className="text-sm font-bold text-cq-text">No Ranked Scholars Yet</h3>
            <p className="text-xs text-cq-muted mt-1">
              Complete quests during this period to earn XP and appear on the leaderboard.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-cq-border">
            {leaderboard.map((student, idx) => {
              const rank = student.rank || idx + 1;
              const isCurrentUser = currentUserId && student._id === currentUserId;
              return (
                <div
                  key={student._id}
                  className={`px-5 py-3.5 flex items-center justify-between gap-4 transition ${
                    isCurrentUser
                      ? 'bg-cq-accentSoft border-l-4 border-indigo-600 dark:border-violet-400'
                      : 'hover:bg-cq-hover'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-cq-secondary border border-cq-border flex items-center justify-center font-mono text-xs font-bold text-cq-text shrink-0">
                      #{rank}
                    </span>
                    <ProfileFrameWrapper frameId={student?.equippedCosmetics?.profileFrame} size="sm" showBadge={false}>
                      <AvatarArtwork
                        config={student.avatarConfig}
                        equippedCosmetics={student.equippedCosmetics}
                        username={student.username}
                        className="w-9 h-9"
                      />
                    </ProfileFrameWrapper>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-cq-text truncate">
                          {student.username}
                        </span>
                        <span className="hidden sm:inline text-[10px] px-2 py-0.5 rounded-full bg-cq-secondary text-cq-muted font-semibold">
                          {student.selectedTitle || 'Novice Scholar'}
                        </span>
                        {isCurrentUser && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 dark:bg-violet-600 text-white">
                            You
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-cq-muted flex items-center gap-2 mt-0.5">
                        <span>Level {student.level || 1}</span>
                        {student.department && (
                          <>
                            <span>&bull;</span>
                            <span>{student.department}</span>
                          </>
                        )}
                        {(student.currentStreak ?? student.streak ?? 0) > 0 && (
                          <>
                            <span>&bull;</span>
                            <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-mono">
                              <Flame className="w-3 h-3" />
                              {student.currentStreak ?? student.streak}d
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right font-mono shrink-0">
                    <div className="text-sm font-extrabold text-indigo-600 dark:text-violet-400 inline-flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      {student.totalXP || 0} XP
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
