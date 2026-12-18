import React, { useEffect, useState } from 'react';
import HowItWorksButton from '../features/guidance/HowItWorksButton';
import {
  History,
  Coins,
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';
import { apiRequest } from '../utils/api';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'earned', label: 'Earned' },
  { id: 'spent', label: 'Spent' },
  { id: 'quest', label: 'Quest Rewards' },
  { id: 'achievement', label: 'Achievement Rewards' },
  { id: 'purchase', label: 'Store Purchases' },
];

export default function CoinHistoryPage({ onNavigate, onToast }) {
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [summary, setSummary] = useState({ currentBalance: 0, totalEarned: 0, totalSpent: 0 });
  const [transactions, setTransactions] = useState([]);

  const loadHistory = async (activeFilter) => {
    setLoading(true);
    try {
      const res = await apiRequest(`/api/store/transactions?filter=${encodeURIComponent(activeFilter)}`);
      setSummary(res.summary || { currentBalance: 0, totalEarned: 0, totalSpent: 0 });
      setTransactions(res.transactions || []);
    } catch (err) {
      onToast?.(err.message || 'Failed to load coin history', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory(filter);
  }, [filter]);

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <section className="cq-surface rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 text-[11px] font-extrabold uppercase tracking-wider mb-2">
            <History className="w-3.5 h-3.5" />
            Virtual Economy Ledger
          </div>
          <h1 className="text-2xl font-extrabold text-cq-text">Coin History</h1>
          <p className="text-xs sm:text-sm text-cq-muted mt-1">
            Transparent record of every coin earned from academic progress and spent in the Campus Store.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <HowItWorksButton topicId="coin-history" />
          <button
            type="button"
            onClick={() => onNavigate?.('store')}
            className="interactive-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 text-white text-xs font-extrabold cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Campus Store</span>
          </button>
        </div>
      </section>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="cq-surface rounded-3xl p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/15 flex items-center justify-center text-amber-500">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-cq-muted">Current Balance</div>
            <div className="text-xl font-extrabold font-mono text-cq-text">{summary.currentBalance}</div>
          </div>
        </div>

        <div className="cq-surface rounded-3xl p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 flex items-center justify-center text-emerald-500">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-cq-muted">Total Earned</div>
            <div className="text-xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
              +{summary.totalEarned}
            </div>
          </div>
        </div>

        <div className="cq-surface rounded-3xl p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-rose-500/15 flex items-center justify-center text-rose-500">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-cq-muted">Total Spent</div>
            <div className="text-xl font-extrabold font-mono text-rose-600 dark:text-rose-400">
              -{summary.totalSpent}
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="cq-surface rounded-3xl p-3 flex items-center gap-1.5 overflow-x-auto">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              filter === f.id
                ? 'bg-indigo-600 dark:bg-violet-600 text-white'
                : 'bg-cq-secondary text-cq-muted hover:text-cq-text'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Transaction List */}
      <section className="cq-surface rounded-3xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-cq-muted">Loading coin history...</div>
        ) : transactions.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Coins className="w-9 h-9 text-amber-500 mx-auto" />
            <h3 className="text-sm font-extrabold text-cq-text">No transactions in this filter yet</h3>
            <p className="text-xs text-cq-muted">
              Complete quests or visit the Campus Store to see your coin activity here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-cq-border">
            {transactions.map((tx) => {
              const isEarned = tx.direction === 'earned';
              return (
                <div
                  key={tx.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-cq-hover/60 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isEarned
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isEarned ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-cq-text truncate">
                        {tx.title}
                      </div>
                      <div className="text-[11px] text-cq-muted">
                        {new Date(tx.createdAt).toLocaleString()} &bull; {tx.sourceType.replace(/_/g, ' ')}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div
                      className={`text-sm font-extrabold font-mono ${
                        isEarned
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {tx.coinsDelta >= 0 ? `+${tx.coinsDelta}` : tx.coinsDelta} Coins
                    </div>
                    {tx.xpDelta > 0 && (
                      <div className="text-[10px] font-mono text-indigo-600 dark:text-violet-400">
                        +{tx.xpDelta} XP
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
