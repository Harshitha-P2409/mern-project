import React, { useState } from 'react';
import { Lightbulb, RefreshCw, Info, ArrowRight } from 'lucide-react';

const PRIORITY_BADGE = {
  high: 'bg-rose-500/15 text-rose-500 border-rose-500/30',
  medium: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
  low: 'bg-sky-500/15 text-sky-500 border-sky-500/30',
};

export default function InsightsSection({
  recommendationsData,
  loading,
  onReload,
  onSelectTab,
}) {
  const [filter, setFilter] = useState('all');
  const items = recommendationsData?.recommendations || [];
  const filtered = filter === 'all' ? items : items.filter((r) => r.priority === filter);

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          <div>
            <h2 className="text-sm font-semibold text-[var(--cq-text)]">
              Explainable Study Recommendations
            </h2>
            <p className="text-xs text-[var(--cq-muted)]">
              Deterministic rule-based engine ({recommendationsData?.engine || 'deterministic-rules-v1'}) • No external AI APIs required
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {['all', 'high', 'medium', 'low'].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setFilter(p)}
              className={`px-2.5 py-1 rounded-lg text-xs capitalize font-medium ${
                filter === p
                  ? 'bg-[var(--cq-accentSoft)] text-[var(--cq-accentText)]'
                  : 'text-[var(--cq-muted)] hover:bg-[var(--cq-hover)]'
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            onClick={onReload}
            className="p-2 rounded-lg bg-[var(--cq-secondary)] hover:bg-[var(--cq-hover)] text-[var(--cq-text)]"
            aria-label="Refresh recommendations"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-[var(--cq-muted)]">
          Analysing your academic records...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] text-center text-sm text-[var(--cq-muted)]">
          No recommendations match this filter right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((rec) => (
            <div
              key={rec.id}
              className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full border ${
                      PRIORITY_BADGE[rec.priority] || PRIORITY_BADGE.low
                    }`}
                  >
                    {rec.priority} priority
                  </span>
                  <span className="text-[11px] text-[var(--cq-subtle)] capitalize">
                    {rec.type?.replace('_', ' ')}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-[var(--cq-text)]">{rec.title}</h3>
                <p className="text-xs text-[var(--cq-muted)]">{rec.summary}</p>
                <div className="p-2.5 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)] flex items-start gap-2">
                  <Info className="w-3.5 h-3.5 text-[var(--cq-accentText)] shrink-0 mt-0.5" />
                  <span>
                    <strong>Why:</strong> {rec.reason}
                  </span>
                </div>
              </div>

              {rec.targetTab && (
                <button
                  type="button"
                  onClick={() => onSelectTab?.(rec.targetTab)}
                  className="self-start text-xs font-medium text-[var(--cq-accentText)] hover:underline flex items-center gap-1"
                >
                  {rec.actionLabel || 'Open'} <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
