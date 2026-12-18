import React from 'react';
import { ArrowRight, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { BUILDING_META, getBuildingContext } from './buildingActions';

export default function BuildingDetailsPanel({
  building,
  user,
  tasks = [],
  handlers,
}) {
  if (!building) {
    return (
      <div className="cq-surface rounded-3xl p-5 text-center space-y-2">
        <p className="text-xs font-bold text-cq-text">Select a building to explore activities.</p>
        <p className="text-[11px] text-cq-muted">
          Tap any building on the 3D campus or in the Campus Directory below.
        </p>
      </div>
    );
  }

  const userLevel = user?.level || 1;
  const upgraded = userLevel >= building.unlockLevel;
  const meta = BUILDING_META[building.id] || BUILDING_META.academic;
  const Icon = meta.icon;
  const context = getBuildingContext(building, { user, tasks, handlers });
  const levelProgress = upgraded
    ? 100
    : Math.min(100, Math.round((userLevel / Math.max(1, building.unlockLevel)) * 100));

  return (
    <div className={`cq-surface rounded-3xl p-5 space-y-3.5 border ${meta.borderAccent}`}>
      {/* Header: Icon + Upgrade Status */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-10 h-10 rounded-2xl ${meta.accentBg} ${meta.accentText} flex items-center justify-center shrink-0`}
          >
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold text-cq-text truncate">{building.name}</h3>
            <p className="text-[11px] text-cq-muted truncate">{building.subtitle}</p>
          </div>
        </div>
        <span
          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 inline-flex items-center gap-1 ${
            upgraded
              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
              : 'bg-cq-accentSoft text-cq-accentText'
          }`}
        >
          {upgraded ? <CheckCircle2 className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
          {upgraded ? 'Upgraded' : `Visual L${building.unlockLevel}`}
        </span>
      </div>

      <p className="text-xs text-cq-text leading-relaxed">{building.description}</p>

      {/* Real-time stats */}
      {context.stats?.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {context.stats.map((st) => (
            <div
              key={st.label}
              className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border"
            >
              <div className="text-[10px] text-cq-muted truncate">{st.label}</div>
              <div className="text-sm font-extrabold text-cq-text truncate">{st.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Visual upgrade progress (never blocks academic access) */}
      <div className="p-2.5 rounded-xl bg-cq-secondary/80 border border-cq-border space-y-1">
        <div className="flex items-center justify-between text-[10px] text-cq-muted">
          <span className="inline-flex items-center gap-1 font-semibold">
            <Sparkles className="w-3 h-3 text-amber-500" />
            {upgraded
              ? `Visual Unlocked: ${building.upgradeLabel}`
              : `Next Visual Upgrade at Level ${building.unlockLevel}: ${building.upgradeLabel}`}
          </span>
          <span className="font-mono">{levelProgress}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-cq-surface overflow-hidden">
          <div
            className="h-full bg-indigo-500 rounded-full transition-all"
            style={{ width: `${levelProgress}%` }}
          />
        </div>
      </div>

      {/* Prominent Primary Action */}
      <button
        type="button"
        onClick={context.primary.run}
        className={`interactive-btn w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl ${meta.primaryBtn} text-white text-xs font-bold cursor-pointer`}
      >
        <span>{context.primary.label}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>

      {/* Secondary Quick Actions */}
      {context.secondary?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {context.secondary.map((act) => (
            <button
              key={act.label}
              type="button"
              onClick={act.run}
              className="px-2.5 py-1.5 rounded-xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-[11px] font-semibold text-cq-text cursor-pointer transition-colors"
            >
              {act.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
