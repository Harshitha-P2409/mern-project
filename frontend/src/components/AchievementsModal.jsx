import React from 'react';
import { X, Award, Flame, Zap, Trophy, FlaskConical, Sparkles, CheckCircle2, Lock } from 'lucide-react';

export const ACHIEVEMENTS_LIST = [
  {
    id: 'first_quest',
    title: 'First Blood',
    description: 'Complete your first campus quest',
    icon: Zap,
    xpReward: 15,
    check: (user, tasks) => tasks.filter((t) => t.completed).length >= 1,
    progress: (user, tasks) => {
      const done = tasks.filter((t) => t.completed).length;
      return { current: Math.min(done, 1), target: 1 };
    },
  },
  {
    id: 'century_club',
    title: 'Century Club',
    description: 'Accumulate 100 or more total XP',
    icon: Sparkles,
    xpReward: 30,
    check: (user) => (user?.totalXP || 0) >= 100,
    progress: (user) => ({
      current: Math.min(user?.totalXP || 0, 100),
      target: 100,
      suffix: 'XP',
    }),
  },
  {
    id: 'streak_master',
    title: 'Streak Novice',
    description: 'Achieve a 3-day active quest streak',
    icon: Flame,
    xpReward: 25,
    check: (user) => (user?.currentStreak ?? user?.streak ?? 0) >= 3,
    progress: (user) => ({
      current: Math.min(user?.currentStreak ?? user?.streak ?? 0, 3),
      target: 3,
      suffix: 'days',
    }),
  },
  {
    id: 'hard_hitter',
    title: 'Boss Slayer',
    description: 'Conquer a Hard difficulty quest',
    icon: Trophy,
    xpReward: 40,
    check: (user, tasks) => tasks.some((t) => t.completed && t.difficulty === 'Hard'),
    progress: (user, tasks) => {
      const hasHard = tasks.some((t) => t.completed && t.difficulty === 'Hard');
      return { current: hasHard ? 1 : 0, target: 1 };
    },
  },
  {
    id: 'lab_specialist',
    title: 'Lab Specialist',
    description: 'Complete at least 2 Lab work quests',
    icon: FlaskConical,
    xpReward: 20,
    check: (user, tasks) => tasks.filter((t) => t.completed && t.category === 'Lab').length >= 2,
    progress: (user, tasks) => {
      const count = tasks.filter((t) => t.completed && t.category === 'Lab').length;
      return { current: Math.min(count, 2), target: 2 };
    },
  },
  {
    id: 'level_3_scholar',
    title: 'Campus Legend',
    description: 'Advance your character to Level 3 or beyond',
    icon: Award,
    xpReward: 50,
    check: (user) => (user?.level || 1) >= 3,
    progress: (user) => ({
      current: Math.min(user?.level || 1, 3),
      target: 3,
      suffix: 'LVL',
    }),
  },
];

export default function AchievementsModal({ isOpen, onClose, user, tasks }) {
  if (!isOpen) return null;

  const unlockedCount = ACHIEVEMENTS_LIST.filter((a) => a.check(user, tasks)).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-cq-surface border border-cq-border text-cq-text rounded-3xl p-6 md:p-8 shadow-xl max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-start justify-between pb-4 border-b border-cq-border">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400 shadow-2xs">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-cq-text">Student Achievements</h3>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-cq-accentSoft text-cq-accentText font-mono font-bold border border-cq-border">
                  {unlockedCount} / {ACHIEVEMENTS_LIST.length} Unlocked
                </span>
              </div>
              <p className="text-xs text-cq-muted mt-0.5">
                Hit academic milestones to claim verified student badges & honor titles
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-cq-muted hover:text-cq-text p-2 rounded-xl hover:bg-cq-hover transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="py-4 border-b border-cq-border">
          <div className="flex justify-between text-xs text-cq-muted mb-1.5 font-medium">
            <span>Overall Trophy Progress</span>
            <span className="text-amber-600 dark:text-amber-400 font-bold font-mono">
              {Math.round((unlockedCount / ACHIEVEMENTS_LIST.length) * 100)}%
            </span>
          </div>
          <div className="w-full h-2.5 bg-cq-secondary rounded-full overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-indigo-500 to-blue-500 transition-all duration-500"
              style={{ width: `${(unlockedCount / ACHIEVEMENTS_LIST.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Badges Grid */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {ACHIEVEMENTS_LIST.map((badge) => {
              const isUnlocked = badge.check(user, tasks);
              const progress = badge.progress(user, tasks);
              const Icon = badge.icon;
              const pct = Math.min(100, Math.round((progress.current / progress.target) * 100));

              return (
                <div
                  key={badge.id}
                  className={`group relative rounded-2xl p-4 transition-all duration-200 border flex items-start gap-3.5 hover:scale-[1.015] ${
                    isUnlocked
                      ? 'bg-cq-surface border-amber-200/90 dark:border-amber-800/60 shadow-2xs'
                      : 'bg-cq-secondary/50 border-cq-border opacity-75'
                  }`}
                >
                  {/* Badge Icon */}
                  <div
                    className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center border transition-transform duration-200 group-hover:scale-105 ${
                      isUnlocked
                        ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-700 shadow-2xs'
                        : 'bg-cq-secondary text-cq-muted border-cq-border'
                    }`}
                  >
                    {isUnlocked ? <Icon className="w-6 h-6" /> : <Lock className="w-5 h-5 text-cq-muted" />}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <h4 className={`text-sm font-bold truncate ${isUnlocked ? 'text-cq-text' : 'text-cq-muted'}`}>
                        {badge.title}
                      </h4>
                      {isUnlocked && (
                        <span className="shrink-0 flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> Claimed
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-cq-muted line-clamp-2 leading-relaxed mb-2">
                      {badge.description}
                    </p>

                    {/* Progress indicator */}
                    <div className="flex items-center justify-between text-[11px] font-mono text-cq-muted mb-1">
                      <span>Progress</span>
                      <span className={isUnlocked ? 'text-amber-700 dark:text-amber-400 font-bold' : 'text-cq-muted'}>
                        {progress.current} / {progress.target} {progress.suffix || ''}
                      </span>
                    </div>

                    <div className="w-full h-1.5 bg-cq-secondary rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isUnlocked ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-cq-border flex items-center justify-between">
          <div className="text-xs text-cq-muted flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Badges appear on your campus scholar profile</span>
          </div>
          <button
            onClick={onClose}
            className="interactive-btn px-5 py-2 rounded-xl bg-cq-secondary hover:bg-cq-hover text-cq-text border border-cq-border text-xs font-bold transition cursor-pointer"
          >
            Close Cabinet
          </button>
        </div>
      </div>
    </div>
  );
}
