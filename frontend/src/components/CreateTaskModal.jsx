import React, { useState } from 'react';
import { X, Plus, Sparkles, BookOpen, FlaskConical, Users, Code, Award, Clock, Zap, AlertCircle } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';

const CATEGORIES = [
  { id: 'Assignment', label: 'Assignment', icon: BookOpen },
  { id: 'Lab', label: 'Lab Work', icon: FlaskConical },
  { id: 'Club', label: 'Club Activity', icon: Users },
  { id: 'Project', label: 'Project', icon: Code },
  { id: 'Study', label: 'Study Session', icon: Award },
  { id: 'Other', label: 'General Quest', icon: Clock },
];

const DIFFICULTIES = [
  { id: 'Easy', label: 'Easy', xp: '+10 XP', color: 'border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300' },
  { id: 'Medium', label: 'Medium', xp: '+25 XP', color: 'border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300' },
  { id: 'Hard', label: 'Hard', xp: '+50 XP', color: 'border-rose-400 dark:border-rose-600 bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300' },
];

const QUICK_TEMPLATES = [
  { title: 'Finish AI Lab 4: Neural Net Models', category: 'Lab', difficulty: 'Hard', urgency: 'Urgent' },
  { title: 'Study Algorithms for Midterm Exam', category: 'Study', difficulty: 'Hard', urgency: 'Due Soon' },
  { title: 'Submit Web Dev Sprint Project Demo', category: 'Project', difficulty: 'Medium', urgency: 'Due Soon' },
  { title: 'Attend Robotics Club Hackathon Briefing', category: 'Club', difficulty: 'Easy', urgency: 'Normal' },
];

export default function CreateTaskModal({ isOpen, onClose, onCreateTask }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Assignment');
  const [difficulty, setDifficulty] = useState('Medium');
  const [urgency, setUrgency] = useState('Normal');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const applyTemplate = (tpl) => {
    playClickSound();
    setTitle(tpl.title);
    setCategory(tpl.category);
    setDifficulty(tpl.difficulty);
    setUrgency(tpl.urgency);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a task title');
      return;
    }
    setError('');
    setSubmitting(true);

    try {
      await onCreateTask({
        title: title.trim(),
        category,
        difficulty,
        urgency,
      });
      setTitle('');
      setCategory('Assignment');
      setDifficulty('Medium');
      setUrgency('Normal');
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create task');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-cq-surface border border-cq-border text-cq-text rounded-3xl p-6 md:p-7 shadow-xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-cq-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cq-accentSoft border border-cq-border flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-cq-text">Create New Quest</h3>
              <p className="text-xs text-cq-muted">Post a campus assignment to earn XP & track progress</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-cq-muted hover:text-cq-text p-1.5 rounded-xl hover:bg-cq-hover transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Demo Templates */}
        <div className="mt-4 p-3 rounded-2xl bg-cq-secondary border border-cq-border">
          <div className="flex items-center gap-1.5 text-xs font-bold text-cq-accentText mb-2">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>1-Click Preset Templates</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TEMPLATES.map((tpl, i) => (
              <button
                key={i}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="interactive-btn text-[11px] font-medium px-2.5 py-1 rounded-lg bg-cq-surface hover:bg-cq-hover text-cq-text border border-cq-border transition text-left cursor-pointer shadow-2xs"
              >
                + {tpl.title.split(':')[0]}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1.5">
              Task Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Finish Web Dev Lab 5, Submit Machine Learning Report..."
              className="w-full px-4 py-2.5 bg-cq-secondary border border-cq-border rounded-xl text-cq-text placeholder-cq-subtle focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-sm transition"
            />
          </div>

          {/* Category Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1.5">
              Category
            </label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setCategory(cat.id);
                    }}
                    className={`interactive-btn flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      isSelected
                        ? 'bg-cq-accentSoft border-indigo-500 text-cq-accentText font-bold'
                        : 'bg-cq-secondary border-cq-border text-cq-muted hover:bg-cq-hover hover:text-cq-text'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1.5">
              Difficulty & XP Reward
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {DIFFICULTIES.map((diff) => {
                const isSelected = difficulty === diff.id;
                return (
                  <button
                    key={diff.id}
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setDifficulty(diff.id);
                    }}
                    className={`interactive-btn flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition cursor-pointer ${
                      isSelected
                        ? `${diff.color} ring-2 ring-indigo-500/30 font-bold shadow-xs`
                        : 'bg-cq-secondary border-cq-border text-cq-muted hover:bg-cq-hover'
                    }`}
                  >
                    <span className="text-xs font-bold">{diff.label}</span>
                    <span className="text-[11px] font-mono font-semibold mt-0.5">{diff.xp}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Urgency Level */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1.5">
              Urgency / Due Status
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'Normal', label: 'Normal' },
                { id: 'Due Soon', label: 'Due Soon (2d)' },
                { id: 'Urgent', label: 'Urgent (Today!)' },
              ].map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setUrgency(u.id);
                  }}
                  className={`interactive-btn py-1.5 px-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    urgency === u.id
                      ? 'bg-cq-accentSoft border-indigo-500 text-cq-accentText font-bold'
                      : 'bg-cq-secondary border-cq-border text-cq-muted hover:bg-cq-hover'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-cq-border">
            <button
              type="button"
              onClick={onClose}
              className="interactive-btn px-4 py-2 text-xs font-semibold text-cq-muted hover:text-cq-text rounded-xl hover:bg-cq-hover transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="interactive-btn flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm hover:shadow transition disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{submitting ? 'Creating...' : 'Deploy Quest'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
