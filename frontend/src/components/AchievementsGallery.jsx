import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Lock, CheckCircle2, Sparkles, Coins, Trophy } from 'lucide-react';
import { apiRequest } from '../utils/api';

const RARITY_STYLES = {
  Common: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700',
  Uncommon: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  Rare: 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800',
  Epic: 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  Legendary: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700',
};

function BadgeEmblem({ category, rarity, unlocked }) {
  const color = !unlocked
    ? '#94a3b8'
    : rarity === 'Legendary'
    ? '#f59e0b'
    : rarity === 'Epic'
    ? '#8b5cf6'
    : rarity === 'Rare'
    ? '#0ea5e9'
    : rarity === 'Uncommon'
    ? '#10b981'
    : '#4f46e5';

  return (
    <svg viewBox="0 0 56 56" className="w-12 h-12 shrink-0" aria-hidden="true">
      {category === 'Boss Battles' ? (
        <polygon points="28,4 48,14 48,34 28,52 8,34 8,14" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="2.4" />
      ) : category === 'Skills' ? (
        <polygon points="28,5 50,21 42,47 14,47 6,21" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="2.4" />
      ) : (
        <circle cx="28" cy="28" r="22" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="2.4" />
      )}
      <path
        d="M28 15L32 23L41 24.5L34.5 31L36 40L28 35.5L20 40L21.5 31L15 24.5L24 23L28 15Z"
        fill={color}
      />
    </svg>
  );
}

export default function AchievementsGallery({ user }) {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [rarityFilter, setRarityFilter] = useState('All');

  useEffect(() => {
    setLoading(true);
    apiRequest('/api/progression/achievements')
      .then((res) => {
        if (res.success) setAchievements(res.data || []);
      })
      .finally(() => setLoading(false));
  }, [user?.unlockedAchievements?.length]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(achievements.map((a) => a.category)))],
    [achievements]
  );

  const rarities = ['All', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];

  const visible = useMemo(() => {
    return achievements.filter((a) => {
      if (statusFilter === 'Unlocked' && !a.unlocked) return false;
      if (statusFilter === 'Locked' && a.unlocked) return false;
      if (categoryFilter !== 'All' && a.category !== categoryFilter) return false;
      if (rarityFilter !== 'All' && a.rarity !== rarityFilter) return false;
      return true;
    });
  }, [achievements, statusFilter, categoryFilter, rarityFilter]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const pct = achievements.length ? Math.round((unlockedCount / achievements.length) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="cq-surface rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-cq-text">Expanded Trophy Gallery</h2>
            <p className="text-xs text-cq-muted mt-0.5">
              {unlockedCount} of {achievements.length} achievements unlocked ({pct}%)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-cq-secondary p-1 rounded-xl border border-cq-border">
            {['All', 'Unlocked', 'Locked'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  statusFilter === tab ? 'bg-cq-surface text-cq-text shadow-xs' : 'text-cq-muted'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter achievements by category"
            className="px-3 py-1.5 rounded-xl bg-cq-secondary border border-cq-border text-xs font-semibold"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>

          <select
            value={rarityFilter}
            onChange={(e) => setRarityFilter(e.target.value)}
            aria-label="Filter achievements by rarity"
            className="px-3 py-1.5 rounded-xl bg-cq-secondary border border-cq-border text-xs font-semibold"
          >
            {rarities.map((r) => (
              <option key={r} value={r}>
                Rarity: {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="cq-surface rounded-2xl p-4">
        <div className="w-full h-2.5 rounded-full bg-cq-secondary overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-400 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {loading ? (
        <div className="cq-surface rounded-3xl p-10 text-center text-xs text-cq-muted">Loading achievements...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {visible.map((badge) => (
            <motion.div
              key={badge.id}
              whileHover={{ y: -2 }}
              className={`cq-surface rounded-3xl p-4 flex flex-col justify-between gap-3 ${
                badge.unlocked ? '' : 'opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <BadgeEmblem category={badge.category} rarity={badge.rarity} unlocked={badge.unlocked} />
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${RARITY_STYLES[badge.rarity] || RARITY_STYLES.Common}`}>
                  {badge.rarity}
                </span>
              </div>

              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-cq-subtle">
                  {badge.category}
                </div>
                <h3 className="text-sm font-extrabold text-cq-text mt-0.5">{badge.title}</h3>
                <p className="text-xs text-cq-muted mt-1 leading-relaxed">{badge.description}</p>
              </div>

              <div className="pt-2.5 border-t border-cq-border flex items-center justify-between text-[11px]">
                <span className="font-mono font-bold text-indigo-600 dark:text-violet-400 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-amber-500" />+{badge.xpReward}
                  <Coins className="w-3 h-3 text-amber-500 ml-0.5" />+{badge.coinReward}
                </span>
                {badge.unlocked ? (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Unlocked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-cq-muted">
                    <Lock className="w-3 h-3" />
                    Locked
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
