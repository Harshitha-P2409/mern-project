import React from 'react';
import {
  BarChart,
  ChartCard,
  ContributionHeatmap,
  DonutChart,
  LineAreaChart,
} from './Charts';

export default function ActivitySection({ activity, heatmap, loading }) {
  const daily = activity?.dailySeries || [];
  const weekly = activity?.weeklySeries || [];
  const xpArea = activity?.xpAreaSeries || [];
  const difficulty = activity?.difficultyDistribution || [];
  const bossStats = activity?.bossStats || {};

  return (
    <div className="space-y-6">
      <ContributionHeatmap
        days={heatmap?.days || []}
        currentStreak={heatmap?.currentStreak || 0}
        longestStreak={heatmap?.longestStreak || 0}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Daily Productivity (Quests Completed)"
          subtitle="Completed quests per local calendar day"
          loading={loading}
          empty={daily.length === 0 ? 'No daily activity in this date range.' : null}
        >
          <LineAreaChart data={daily} valueKey="quests" color="#10b981" unit=" quests" />
        </ChartCard>

        <ChartCard
          title="Weekly Quest Completion"
          subtitle="Aggregated quests completed per 7-day bucket"
          loading={loading}
          empty={weekly.length === 0 ? 'No weekly completion data.' : null}
        >
          <BarChart
            data={weekly}
            series={[{ key: 'quests', label: 'Quests', color: '#6366f1' }]}
            unit=" quests"
          />
        </ChartCard>

        <ChartCard
          title="XP Progression"
          subtitle="Cumulative XP earned across the selected period"
          loading={loading}
          empty={xpArea.length === 0 ? 'No XP records in this range.' : null}
        >
          <LineAreaChart data={xpArea} valueKey="cumulativeXP" color="#8b5cf6" area unit=" XP" />
        </ChartCard>

        <ChartCard
          title="Focus Time Trends"
          subtitle="Deep-focus minutes logged per day"
          loading={loading}
          empty={daily.length === 0 ? 'No focus sessions logged yet.' : null}
        >
          <LineAreaChart data={daily} valueKey="focusMinutes" color="#0ea5e9" area unit="m" />
        </ChartCard>

        <ChartCard
          title="Earned vs. Spent Coins"
          subtitle="Weekly virtual coin inflows and store purchases"
          loading={loading}
          legend={
            <>
              <span className="flex items-center gap-1.5 text-[var(--cq-muted)]">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" /> Earned
              </span>
              <span className="flex items-center gap-1.5 text-[var(--cq-muted)]">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" /> Spent
              </span>
            </>
          }
          empty={weekly.length === 0 ? 'No coin transactions in this range.' : null}
        >
          <BarChart
            data={weekly}
            series={[
              { key: 'coinsEarned', label: 'Earned', color: '#f59e0b' },
              { key: 'coinsSpent', label: 'Spent', color: '#ef4444' },
            ]}
            unit=" coins"
          />
        </ChartCard>

        <ChartCard
          title="Quest Difficulty Distribution"
          subtitle="Completed quests grouped by difficulty"
          loading={loading}
          empty={
            difficulty.every((d) => d.value === 0)
              ? 'Complete quests to view difficulty breakdown.'
              : null
          }
        >
          <DonutChart items={difficulty} />
        </ChartCard>
      </div>

      {/* Boss Battle Statistics */}
      <div className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)]">
        <h3 className="text-sm font-semibold text-[var(--cq-text)] mb-3">
          Boss Battle Completion Statistics
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Total Bosses', val: bossStats.total ?? 0 },
            { label: 'Active', val: bossStats.active ?? 0 },
            { label: 'Defeated', val: bossStats.defeated ?? 0 },
            { label: 'Milestones Done', val: bossStats.milestonesCompleted ?? 0 },
            { label: 'Total Milestones', val: bossStats.milestonesTotal ?? 0 },
          ].map((item) => (
            <div
              key={item.label}
              className="p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)]"
            >
              <div className="text-xs text-[var(--cq-muted)]">{item.label}</div>
              <div className="text-lg font-bold text-[var(--cq-text)] mt-0.5">{item.val}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
