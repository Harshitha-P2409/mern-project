import React, { useEffect, useState } from 'react';
import { Calendar, Clock, RefreshCw, Save, Trash2, Sparkles } from 'lucide-react';
import { apiRequest } from '../../utils/api';

export default function StudyPlannerSection({ onToast }) {
  const [availableMinutes, setAvailableMinutes] = useState(120);
  const [startTime, setStartTime] = useState('17:00');
  const [focusDuration, setFocusDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [prioritySubjectsText, setPrioritySubjectsText] = useState('');
  const [plan, setPlan] = useState(null);
  const [savedPlans, setSavedPlans] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadSavedPlans = async () => {
    try {
      const res = await apiRequest('/api/analytics/study-planner');
      setSavedPlans(res.data || []);
    } catch {
      // ignore initial load error
    }
  };

  useEffect(() => {
    loadSavedPlans();
  }, []);

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    setGenerating(true);
    try {
      const prioritySubjects = prioritySubjectsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await apiRequest('/api/analytics/study-planner/generate', {
        method: 'POST',
        body: JSON.stringify({
          availableMinutes: Number(availableMinutes),
          startTime,
          focusDuration: Number(focusDuration),
          breakDuration: Number(breakDuration),
          prioritySubjects,
        }),
      });
      setPlan(res.data);
    } catch (err) {
      onToast?.(err.message || 'Failed to generate study plan', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleRemoveBlock = (idx) => {
    if (!plan) return;
    const nextBlocks = plan.blocks.filter((_, i) => i !== idx);
    const totalStudyMinutes = nextBlocks
      .filter((b) => b.type === 'focus')
      .reduce((a, b) => a + Number(b.durationMinutes || 0), 0);
    setPlan({ ...plan, blocks: nextBlocks, totalStudyMinutes });
  };

  const handleSavePlan = async () => {
    if (!plan) return;
    setSaving(true);
    try {
      await apiRequest('/api/analytics/study-planner', {
        method: 'POST',
        body: JSON.stringify(plan),
      });
      onToast?.('Study plan saved!', 'success');
      await loadSavedPlans();
    } catch (err) {
      onToast?.(err.message || 'Failed to save study plan', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSaved = async (id) => {
    try {
      await apiRequest(`/api/analytics/study-planner/${id}`, { method: 'DELETE' });
      setSavedPlans((prev) => prev.filter((p) => p._id !== id));
      onToast?.('Saved plan deleted', 'info');
    } catch (err) {
      onToast?.(err.message || 'Failed to delete plan', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleGenerate}
        className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[var(--cq-text)] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              Smart Daily Study Planner
            </h2>
            <p className="text-xs text-[var(--cq-muted)]">
              Schedules incomplete quests by deadline, priority, difficulty &amp; timetable availability without modifying quests.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <label className="block text-xs">
            <span className="text-[var(--cq-muted)]">Available Time (min)</span>
            <input
              type="number"
              min={15}
              max={720}
              value={availableMinutes}
              onChange={(e) => setAvailableMinutes(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-[var(--cq-text)]"
            />
          </label>
          <label className="block text-xs">
            <span className="text-[var(--cq-muted)]">Start Time</span>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-[var(--cq-text)]"
            />
          </label>
          <label className="block text-xs">
            <span className="text-[var(--cq-muted)]">Focus Block (min)</span>
            <input
              type="number"
              min={10}
              max={120}
              value={focusDuration}
              onChange={(e) => setFocusDuration(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-[var(--cq-text)]"
            />
          </label>
          <label className="block text-xs">
            <span className="text-[var(--cq-muted)]">Break (min)</span>
            <input
              type="number"
              min={0}
              max={60}
              value={breakDuration}
              onChange={(e) => setBreakDuration(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-[var(--cq-text)]"
            />
          </label>
          <label className="block text-xs">
            <span className="text-[var(--cq-muted)]">Priority Subjects (comma-sep)</span>
            <input
              type="text"
              placeholder="e.g. OS, Networks"
              value={prioritySubjectsText}
              onChange={(e) => setPrioritySubjectsText(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-[var(--cq-text)]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={generating}
            className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
            {plan ? 'Regenerate Plan' : 'Generate Plan'}
          </button>
          {plan && (
            <button
              type="button"
              onClick={handleSavePlan}
              disabled={saving}
              className="interactive-btn px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-2"
            >
              <Save className="w-3.5 h-3.5" />
              Save Plan
            </button>
          )}
        </div>
      </form>

      {plan && (
        <div className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--cq-text)]">
              Suggested Schedule ({plan.dateKey})
            </h3>
            <span className="text-xs text-[var(--cq-muted)]">
              Study time: <strong className="text-[var(--cq-text)]">{plan.totalStudyMinutes}m</strong> /{' '}
              {plan.availableMinutes}m budget
            </span>
          </div>

          {plan.blocks.length === 0 ? (
            <p className="text-xs text-[var(--cq-muted)] py-4">
              No blocks fit within the selected window without timetable conflicts.
            </p>
          ) : (
            <div className="space-y-2">
              {plan.blocks.map((b, idx) => (
                <div
                  key={`${b.startTime}-${idx}`}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                    b.type === 'break'
                      ? 'bg-emerald-500/5 border-emerald-500/20'
                      : 'bg-[var(--cq-secondary)] border-[var(--cq-border)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-mono text-[var(--cq-accentText)]">
                      <Clock className="w-3.5 h-3.5" />
                      {b.startTime} – {b.endTime} ({b.durationMinutes}m)
                    </div>
                    <div className="text-sm font-medium text-[var(--cq-text)] truncate mt-0.5">
                      {b.title}
                    </div>
                    <div className="text-xs text-[var(--cq-muted)] truncate">
                      {b.subject ? `${b.subject} • ` : ''}
                      {b.reason}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveBlock(idx)}
                    className="p-1.5 rounded-lg text-[var(--cq-muted)] hover:text-rose-500 hover:bg-[var(--cq-hover)]"
                    aria-label="Remove block"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Saved Plans */}
      <div className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-3">
        <h3 className="text-sm font-semibold text-[var(--cq-text)] flex items-center gap-2">
          <Calendar className="w-4 h-4 text-indigo-500" />
          Saved Study Plans
        </h3>
        {savedPlans.length === 0 ? (
          <p className="text-xs text-[var(--cq-muted)]">No saved study plans yet.</p>
        ) : (
          <div className="space-y-2.5">
            {savedPlans.map((sp) => (
              <div
                key={sp._id}
                className="p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-medium text-[var(--cq-text)]">
                    {sp.dateKey} • {sp.totalStudyMinutes}m focus ({sp.blocks?.length || 0} blocks)
                  </div>
                  <div className="text-xs text-[var(--cq-muted)]">
                    Starts {sp.startTime} • Budget {sp.availableMinutes}m
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPlan(sp)}
                    className="text-xs font-medium text-[var(--cq-accentText)] hover:underline"
                  >
                    Load
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSaved(sp._id)}
                    className="p-1.5 rounded-lg text-[var(--cq-muted)] hover:text-rose-500"
                    aria-label="Delete saved plan"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
