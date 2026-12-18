import React from 'react';
import {
  Award,
  CheckCircle2,
  Coins,
  Flame,
  GraduationCap,
  Swords,
  Timer,
  Zap,
  CalendarClock,
} from 'lucide-react';

const RANGES = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: 'month', label: 'Current month' },
  { id: 'semester', label: 'Current semester' },
  { id: 'custom', label: 'Custom range' },
];

export default function OverviewSection({
  overview,
  loading,
  range,
  customStart,
  customEnd,
  onChangeRange,
  onChangeCustomStart,
  onChangeCustomEnd,
  onSelectTab,
}) {
  const kpis = overview?.kpis || {};
  const deadlines = overview?.upcomingDeadlines || [];
  const skills = overview?.skills || [];

  const cards = [
    {
      label: 'Quests Completed',
      value: kpis.questsCompleted ?? 0,
      sub: `In selected range (${overview?.startDate || ''} → ${overview?.endDate || ''})`,
      icon: CheckCircle2,
      color: 'text-emerald-500',
      tab: 'activity',
    },
    {
      label: 'XP Earned',
      value: kpis.xpEarned ?? 0,
      sub: `All-time: ${kpis.totalXP ?? 0} XP (Lv ${kpis.level ?? 1})`,
      icon: Zap,
      color: 'text-indigo-500',
      tab: 'activity',
    },
    {
      label: 'Coins Earned / Spent',
      value: `+${kpis.coinsEarned ?? 0} / -${kpis.coinsSpent ?? 0}`,
      sub: `Current balance: ${kpis.currentCoins ?? 0} coins`,
      icon: Coins,
      color: 'text-amber-500',
      tab: 'wrapped',
    },
    {
      label: 'Current / Longest Streak',
      value: `${kpis.currentStreak ?? 0}d / ${kpis.longestStreak ?? 0}d`,
      sub: 'Daily academic consistency',
      icon: Flame,
      color: 'text-orange-500',
      tab: 'activity',
    },
    {
      label: 'Focus Hours',
      value: `${kpis.focusHours ?? 0}h`,
      sub: `${kpis.focusMinutes ?? 0} deep-focus minutes`,
      icon: Timer,
      color: 'text-sky-500',
      tab: 'planner',
    },
    {
      label: 'Bosses Defeated',
      value: `${kpis.bossesDefeated ?? 0}`,
      sub: `${kpis.totalBosses ?? 0} total boss battles`,
      icon: Swords,
      color: 'text-rose-500',
      tab: 'insights',
    },
    {
      label: 'Challenges Claimed',
      value: kpis.challengesCompleted ?? 0,
      sub: 'Daily & weekly missions',
      icon: Award,
      color: 'text-purple-500',
      tab: 'goals',
    },
    {
      label: 'Overall Attendance',
      value: kpis.overallAttendancePct !== null && kpis.overallAttendancePct !== undefined
        ? `${kpis.overallAttendancePct}%`
        : '—',
      sub:
        kpis.totalClasses > 0
          ? `${kpis.totalAttended}/${kpis.totalClasses} classes attended`
          : 'No attendance records yet',
      icon: GraduationCap,
      color: 'text-teal-500',
      tab: 'subjects',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Date Filter Bar */}
      <div className="p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onChangeRange(r.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                range === r.id
                  ? 'bg-[var(--cq-accentSoft)] text-[var(--cq-accentText)]'
                  : 'text-[var(--cq-muted)] hover:bg-[var(--cq-hover)]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
        {range === 'custom' && (
          <div className="flex items-center gap-2 text-xs">
            <input
              type="date"
              value={customStart}
              onChange={(e) => onChangeCustomStart(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-[var(--cq-text)]"
              aria-label="Start date"
            />
            <span className="text-[var(--cq-muted)]">to</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => onChangeCustomEnd(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-[var(--cq-text)]"
              aria-label="End date"
            />
          </div>
        )}
      </div>

      {/* KPI Grid */}
      {loading && !overview ? (
        <div className="p-8 text-center text-sm text-[var(--cq-muted)]">Loading analytics overview...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <button
                key={c.label}
                type="button"
                onClick={() => c.tab && onSelectTab?.(c.tab)}
                className="text-left p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] hover:border-[var(--cq-accent)]/50 hover:bg-[var(--cq-hover)] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-[var(--cq-muted)]">{c.label}</span>
                  <Icon className={`w-4 h-4 ${c.color}`} />
                </div>
                <div className="text-xl font-bold text-[var(--cq-text)]">{c.value}</div>
                <div className="text-xs text-[var(--cq-subtle)] mt-1">{c.sub}</div>
              </button>
            );
          })}
        </div>
      )}

      {/* Skill Summary + Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[var(--cq-text)]">Skill Progression</h3>
            <button
              type="button"
              onClick={() => onSelectTab?.('skills')}
              className="text-xs font-medium text-[var(--cq-accentText)] hover:underline"
            >
              Open Radar →
            </button>
          </div>
          <div className="space-y-3">
            {skills.map((s) => (
              <div key={s.branch} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="capitalize font-medium text-[var(--cq-text)]">{s.branch}</span>
                  <span className="text-[var(--cq-muted)]">
                    Stage {s.stage} • {s.xp} XP
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--cq-secondary)] overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full"
                    style={{ width: `${Math.min(100, Math.max(4, (s.xp / 200) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[var(--cq-text)] flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-rose-500" />
              Upcoming Deadlines
            </h3>
            <button
              type="button"
              onClick={() => onSelectTab?.('planner')}
              className="text-xs font-medium text-[var(--cq-accentText)] hover:underline"
            >
              Plan Study →
            </button>
          </div>
          {deadlines.length === 0 ? (
            <div className="text-xs text-[var(--cq-muted)] py-8 text-center">
              No upcoming deadlines on active quests.
            </div>
          ) : (
            <div className="space-y-2.5">
              {deadlines.map((t) => (
                <div
                  key={t._id}
                  className="p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--cq-text)] truncate">{t.title}</div>
                    <div className="text-xs text-[var(--cq-muted)]">
                      {t.subject || t.category} • {t.priority}
                    </div>
                  </div>
                  <span className="text-xs font-medium px-2 py-1 rounded-lg bg-[var(--cq-accentSoft)] text-[var(--cq-accentText)] shrink-0">
                    {new Date(t.dueDate).toLocaleDateString()}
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
