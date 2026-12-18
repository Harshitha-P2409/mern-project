import React from 'react';
import { BarChart, ChartCard, SkillRadarChart } from './Charts';

export function SubjectsSection({ subjectsData, loading }) {
  const subjects = subjectsData?.subjects || [];
  const attendanceSubjects = subjects.filter((s) => s.totalCount > 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Subject-Wise Quest Activity"
          subtitle="Completed vs. pending quests across subjects"
          loading={loading}
          legend={
            <>
              <span className="flex items-center gap-1.5 text-[var(--cq-muted)]">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Completed
              </span>
              <span className="flex items-center gap-1.5 text-[var(--cq-muted)]">
                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" /> Pending
              </span>
            </>
          }
          empty={subjects.length === 0 ? 'No subject-tagged quests or subjects yet.' : null}
        >
          <BarChart
            data={subjects.slice(0, 8)}
            labelKey="subject"
            series={[
              { key: 'questsCompleted', label: 'Completed', color: '#10b981' },
              { key: 'questsPending', label: 'Pending', color: '#6366f1' },
            ]}
          />
        </ChartCard>

        <ChartCard
          title="Attendance by Subject (%)"
          subtitle="Current attendance percentage vs. target"
          loading={loading}
          empty={attendanceSubjects.length === 0 ? 'No attendance records logged yet.' : null}
        >
          <BarChart
            data={attendanceSubjects.slice(0, 8)}
            labelKey="subject"
            series={[
              { key: 'attendancePct', label: 'Attendance %', color: '#0ea5e9' },
              { key: 'targetPercent', label: 'Target %', color: '#94a3b8' },
            ]}
            unit="%"
          />
        </ChartCard>
      </div>

      {/* Subject Breakdown Table */}
      <div className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] overflow-x-auto">
        <h3 className="text-sm font-semibold text-[var(--cq-text)] mb-3">
          Subject Breakdown
        </h3>
        {subjects.length === 0 ? (
          <p className="text-xs text-[var(--cq-muted)]">No subjects found.</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--cq-border)] text-[var(--cq-muted)]">
                <th className="py-2 pr-4">Subject</th>
                <th className="py-2 pr-4">Completed Quests</th>
                <th className="py-2 pr-4">Pending</th>
                <th className="py-2 pr-4">Attendance</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((s) => (
                <tr key={s.subject} className="border-b border-[var(--cq-border)]/50">
                  <td className="py-2.5 pr-4 font-medium text-[var(--cq-text)] flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: s.color || '#6366f1' }}
                    />
                    {s.subject}
                  </td>
                  <td className="py-2.5 pr-4 text-[var(--cq-text)]">{s.questsCompleted}</td>
                  <td className="py-2.5 pr-4 text-[var(--cq-muted)]">{s.questsPending}</td>
                  <td className="py-2.5 pr-4 text-[var(--cq-text)]">
                    {s.attendancePct !== null ? `${s.attendancePct}% (${s.attendedCount}/${s.totalCount})` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function SkillsSection({ skillsData, loading }) {
  const branches = skillsData?.branches || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <ChartCard
        title="Six-Branch Skill Radar"
        subtitle={`Skill Points available: ${skillsData?.skillPoints ?? 0} • Unlocked nodes: ${(skillsData?.unlockedSkills || []).length}`}
        loading={loading}
        empty={branches.length === 0 ? 'No skill data available.' : null}
      >
        <SkillRadarChart branches={branches} />
      </ChartCard>

      <div className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-3">
        <h3 className="text-sm font-semibold text-[var(--cq-text)]">Branch Progression Details</h3>
        {branches.map((b) => (
          <div
            key={b.branch}
            className="p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)]"
          >
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-[var(--cq-text)]">{b.label}</span>
              <span className="text-[var(--cq-muted)]">
                Stage {b.stage} • {b.xp} XP
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--cq-surface)] overflow-hidden">
              <div
                className="h-full bg-indigo-500 rounded-full"
                style={{ width: `${Math.min(100, Math.max(4, (b.xp / 200) * 100))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
