import React, { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Target, Trash2, Edit3 } from 'lucide-react';
import { apiRequest } from '../../utils/api';

const METRIC_OPTIONS = [
  { value: 'quests_completed', label: 'Quests Completed', defaultUnit: 'quests' },
  { value: 'focus_hours', label: 'Focus Hours', defaultUnit: 'hours' },
  { value: 'attendance_percent', label: 'Overall Attendance %', defaultUnit: '%' },
  { value: 'boss_milestones', label: 'Boss Milestones', defaultUnit: 'milestones' },
  { value: 'skill_branch', label: 'Skill Branch Stage', defaultUnit: 'stage' },
  { value: 'custom', label: 'Custom Goal', defaultUnit: 'units' },
];

export default function GoalsSection({ onToast }) {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('active');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [title, setTitle] = useState('');
  const [metricType, setMetricType] = useState('quests_completed');
  const [targetValue, setTargetValue] = useState(20);
  const [currentValue, setCurrentValue] = useState(0);
  const [unit, setUnit] = useState('quests');
  const [skillBranch, setSkillBranch] = useState('programming');
  const [targetDate, setTargetDate] = useState('');

  const loadGoals = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/analytics/goals');
      setGoals(res.data || []);
    } catch (err) {
      onToast?.(err.message || 'Failed to load goals', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoals();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setMetricType('quests_completed');
    setTargetValue(20);
    setCurrentValue(0);
    setUnit('quests');
    setSkillBranch('programming');
    setTargetDate('');
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const payload = {
        title: title.trim(),
        metricType,
        targetValue: Number(targetValue) || 1,
        currentValue: Number(currentValue) || 0,
        unit,
        skillBranch: metricType === 'skill_branch' ? skillBranch : '',
        targetDate,
      };
      if (editingId) {
        await apiRequest(`/api/analytics/goals/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        onToast?.('Goal updated', 'success');
      } else {
        await apiRequest('/api/analytics/goals', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        onToast?.('Goal created', 'success');
      }
      resetForm();
      await loadGoals();
    } catch (err) {
      onToast?.(err.message || 'Failed to save goal', 'error');
    }
  };

  const handleEdit = (g) => {
    setEditingId(g._id);
    setTitle(g.title);
    setMetricType(g.metricType);
    setTargetValue(g.targetValue);
    setCurrentValue(g.currentValue || 0);
    setUnit(g.unit || 'units');
    setSkillBranch(g.skillBranch || 'programming');
    setTargetDate(g.targetDate || '');
    setShowForm(true);
  };

  const handleToggleComplete = async (g) => {
    try {
      const nextStatus = g.status === 'completed' ? 'active' : 'completed';
      await apiRequest(`/api/analytics/goals/${g._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      await loadGoals();
    } catch (err) {
      onToast?.(err.message || 'Failed to update status', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/api/analytics/goals/${id}`, { method: 'DELETE' });
      setGoals((prev) => prev.filter((g) => g._id !== id));
      onToast?.('Goal deleted', 'info');
    } catch (err) {
      onToast?.(err.message || 'Failed to delete goal', 'error');
    }
  };

  const visible = goals.filter((g) => (filter === 'all' ? true : g.status === filter));

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {['active', 'completed', 'all'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize ${
                filter === f
                  ? 'bg-[var(--cq-accentSoft)] text-[var(--cq-accentText)]'
                  : 'text-[var(--cq-muted)] hover:bg-[var(--cq-hover)]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="interactive-btn px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          New Goal
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-4"
        >
          <h3 className="text-sm font-semibold text-[var(--cq-text)]">
            {editingId ? 'Edit Academic Goal' : 'Create Academic Goal'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <label className="block text-xs sm:col-span-2 lg:col-span-1">
              <span className="text-[var(--cq-muted)]">Goal Title</span>
              <input
                type="text"
                required
                placeholder="e.g. Complete 20 quests this month"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-[var(--cq-text)]"
              />
            </label>
            <label className="block text-xs">
              <span className="text-[var(--cq-muted)]">Auto-Track Metric</span>
              <select
                value={metricType}
                onChange={(e) => {
                  const val = e.target.value;
                  setMetricType(val);
                  const found = METRIC_OPTIONS.find((m) => m.value === val);
                  if (found) setUnit(found.defaultUnit);
                }}
                className="mt-1 w-full px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-[var(--cq-text)]"
              >
                {METRIC_OPTIONS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs">
              <span className="text-[var(--cq-muted)]">Target ({unit})</span>
              <input
                type="number"
                min={1}
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-[var(--cq-text)]"
              />
            </label>
            {metricType === 'custom' && (
              <label className="block text-xs">
                <span className="text-[var(--cq-muted)]">Current Progress</span>
                <input
                  type="number"
                  min={0}
                  value={currentValue}
                  onChange={(e) => setCurrentValue(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-[var(--cq-text)]"
                />
              </label>
            )}
            {metricType === 'skill_branch' && (
              <label className="block text-xs">
                <span className="text-[var(--cq-muted)]">Skill Branch</span>
                <select
                  value={skillBranch}
                  onChange={(e) => setSkillBranch(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-[var(--cq-text)]"
                >
                  {['programming', 'knowledge', 'creativity', 'leadership', 'collaboration', 'research'].map(
                    (b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    )
                  )}
                </select>
              </label>
            )}
            <label className="block text-xs">
              <span className="text-[var(--cq-muted)]">Target Date</span>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-[var(--cq-text)]"
              />
            </label>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
            >
              {editingId ? 'Save Changes' : 'Create Goal'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-xl bg-[var(--cq-secondary)] text-[var(--cq-text)] text-xs font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="p-8 text-center text-sm text-[var(--cq-muted)]">Loading goals...</div>
      ) : visible.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] text-center text-sm text-[var(--cq-muted)]">
          No {filter === 'all' ? '' : filter} goals yet. Create one to track your academic milestones!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visible.map((g) => (
            <div
              key={g._id}
              className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Target
                    className={`w-4 h-4 shrink-0 ${
                      g.status === 'completed' ? 'text-emerald-500' : 'text-indigo-500'
                    }`}
                  />
                  <h3 className="text-sm font-semibold text-[var(--cq-text)] truncate">{g.title}</h3>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleComplete(g)}
                    className={`p-1.5 rounded-lg ${
                      g.status === 'completed'
                        ? 'text-emerald-500 bg-emerald-500/10'
                        : 'text-[var(--cq-muted)] hover:text-emerald-500'
                    }`}
                    title="Toggle completed"
                    aria-label="Toggle completed"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(g)}
                    className="p-1.5 rounded-lg text-[var(--cq-muted)] hover:text-[var(--cq-text)]"
                    aria-label="Edit goal"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(g._id)}
                    className="p-1.5 rounded-lg text-[var(--cq-muted)] hover:text-rose-500"
                    aria-label="Delete goal"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-[var(--cq-muted)]">
                  <span>
                    {g.computedValue ?? g.currentValue ?? 0} / {g.targetValue} {g.unit}
                  </span>
                  <span className="font-semibold text-[var(--cq-text)]">
                    {g.progressPercent ?? 0}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--cq-secondary)] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      g.status === 'completed' || (g.progressPercent ?? 0) >= 100
                        ? 'bg-emerald-500'
                        : 'bg-indigo-500'
                    }`}
                    style={{ width: `${Math.min(100, g.progressPercent ?? 0)}%` }}
                  />
                </div>
              </div>

              {g.targetDate && (
                <div className="text-[11px] text-[var(--cq-subtle)]">
                  Target date: {g.targetDate}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
