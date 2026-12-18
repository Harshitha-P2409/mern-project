import React, { useEffect, useState } from 'react';
import { Award, Building2, Heart, Sparkles, Trophy, X } from 'lucide-react';

const TYPE_META = {
  xp: { icon: Sparkles, accent: 'from-indigo-600 to-violet-600', label: 'XP Earned' },
  level_up: { icon: Trophy, accent: 'from-amber-500 to-orange-600', label: 'Level Up!' },
  achievement: { icon: Award, accent: 'from-emerald-500 to-teal-600', label: 'Achievement Unlocked' },
  campus_upgrade: { icon: Building2, accent: 'from-sky-500 to-indigo-600', label: 'Campus Upgrade' },
  companion_evolution: { icon: Heart, accent: 'from-pink-500 to-rose-600', label: 'Companion Evolved' },
};

/**
 * Documented integration helper for confirmed application events.
 * Usage: triggerCelebration({ type: 'achievement', title: 'Scholar!', subtitle: '+25 XP' })
 */
export function triggerCelebration(payload) {
  if (typeof window === 'undefined' || !payload) return;
  window.dispatchEvent(new CustomEvent('cq:celebration', { detail: payload }));
}

export default function CelebrationHost() {
  const [queue, setQueue] = useState([]);

  useEffect(() => {
    const onCelebrate = (e) => {
      const detail = e?.detail;
      if (!detail?.title) return;
      setQueue((prev) => [...prev, { ...detail, id: `${Date.now()}-${Math.random()}` }]);
    };
    window.addEventListener('cq:celebration', onCelebrate);
    return () => window.removeEventListener('cq:celebration', onCelebrate);
  }, []);

  const current = queue[0];

  useEffect(() => {
    if (!current) return undefined;
    const t = setTimeout(() => setQueue((prev) => prev.slice(1)), 4200);
    return () => clearTimeout(t);
  }, [current]);

  if (!current) return null;

  const meta = TYPE_META[current.type] || TYPE_META.xp;
  const Icon = meta.icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-5 right-5 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-cq-surface border border-cq-border shadow-2xl overflow-hidden"
    >
      <div className={`h-1.5 w-full bg-gradient-to-r ${meta.accent}`} />
      <div className="p-4 flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-xl bg-gradient-to-br ${meta.accent} text-white flex items-center justify-center shrink-0`}
        >
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-wider text-cq-accentText">
            {meta.label}
          </div>
          <div className="text-sm font-extrabold text-cq-text truncate">{current.title}</div>
          {current.subtitle && (
            <div className="text-xs text-cq-muted mt-0.5">{current.subtitle}</div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setQueue((prev) => prev.slice(1))}
          aria-label="Dismiss celebration"
          className="p-1 rounded-lg text-cq-muted hover:text-cq-text cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
