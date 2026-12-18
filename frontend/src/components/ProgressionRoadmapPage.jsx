import React, { useEffect, useState } from 'react';
import HowItWorksButton from '../features/guidance/HowItWorksButton';
import { Milestone, CheckCircle2, Lock, Sparkles, Building2, HeartHandshake, Crown } from 'lucide-react';
import { apiRequest } from '../utils/api';

export default function ProgressionRoadmapPage() {
  const [roadmap, setRoadmap] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    apiRequest('/api/progression/roadmap')
      .then((res) => {
        if (res.success && res.data) {
          setRoadmap(res.data);
          setSelected(res.data.milestones[0]);
        }
      })
      .catch(() => {});
  }, []);

  if (!roadmap) {
    return (
      <div className="max-w-5xl mx-auto cq-surface rounded-3xl p-10 text-center text-xs text-cq-muted">
        Loading Level Progression Roadmap...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="cq-surface rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Milestone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-cq-text">Level Progression Roadmap</h2>
            <p className="text-xs text-cq-muted mt-0.5">
              Currently Level {roadmap.currentLevel} ({roadmap.totalXP} XP) &bull; {100 - (roadmap.totalXP % 100)} XP to Level {roadmap.currentLevel + 1}
            </p>
          </div>
        </div>
        <HowItWorksButton topicId="roadmap" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-3">
          {roadmap.milestones.map((m) => {
            const active = selected?.level === m.level;
            return (
              <button
                key={m.level}
                type="button"
                onClick={() => setSelected(m)}
                className={`w-full cq-surface rounded-2xl p-4 text-left transition cursor-pointer flex items-center justify-between gap-4 ${
                  active ? 'ring-2 ring-indigo-500' : ''
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono text-xs font-extrabold shrink-0 ${
                      m.completed
                        ? 'bg-emerald-500 text-white'
                        : 'bg-cq-secondary text-cq-muted border border-cq-border'
                    }`}
                  >
                    L{m.level}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-cq-text truncate">
                      {m.campusUpgrade}
                    </div>
                    <div className="text-xs text-cq-muted flex items-center gap-2 flex-wrap">
                      <span className="font-mono">{m.xpRequired} XP</span>
                      {m.companionStage && <span>&bull; {m.companionStage}</span>}
                      {m.title && <span>&bull; Title: {m.title}</span>}
                    </div>
                  </div>
                </div>
                {m.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                ) : (
                  <Lock className="w-4 h-4 text-cq-subtle shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        <aside className="lg:col-span-4 cq-surface rounded-3xl p-5 space-y-4">
          {selected && (
            <>
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-cq-accentSoft text-cq-accentText text-xs font-bold">
                  Level {selected.level} Milestone
                </span>
                <span className="text-xs font-mono text-cq-muted">{selected.xpRequired} XP</span>
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-start gap-2">
                  <Building2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-cq-text block">Campus Upgrade</strong>
                    <span className="text-cq-muted">{selected.campusUpgrade}</span>
                  </div>
                </div>
                {selected.companionStage && (
                  <div className="flex items-start gap-2">
                    <HeartHandshake className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-cq-text block">Companion Evolution</strong>
                      <span className="text-cq-muted">{selected.companionStage}</span>
                    </div>
                  </div>
                )}
                {selected.title && (
                  <div className="flex items-start gap-2">
                    <Crown className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-cq-text block">Academic Title</strong>
                      <span className="text-cq-muted">{selected.title}</span>
                    </div>
                  </div>
                )}
              </div>
              <div className="pt-2 border-t border-cq-border text-xs text-cq-muted flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>
                  {selected.completed
                    ? 'Milestone achieved!'
                    : `${Math.max(0, selected.xpRequired - roadmap.totalXP)} XP remaining`}
                </span>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
