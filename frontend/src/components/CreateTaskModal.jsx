import React, { useState } from 'react';
import { X, Plus, Sparkles, BookOpen, FlaskConical, Users, Code, Award } from 'lucide-react';

const CATEGORIES = [
  { id: 'Assignment', label: 'Assignment', icon: BookOpen },
  { id: 'Lab', label: 'Lab Work', icon: FlaskConical },
  { id: 'Club', label: 'Club Activity', icon: Users },
  { id: 'Project', label: 'Project', icon: Code },
  { id: 'Study', label: 'Study Session', icon: Award },
];

const DIFFICULTIES = [
  { id: 'Easy', label: 'Easy', xp: '+10 XP', color: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400' },
  { id: 'Medium', label: 'Medium', xp: '+25 XP', color: 'border-amber-500/40 bg-amber-500/10 text-amber-400' },
  { id: 'Hard', label: 'Hard', xp: '+50 XP', color: 'border-rose-500/40 bg-rose-500/10 text-rose-400' },
];

export default function CreateTaskModal({ isOpen, onClose, onCreateTask }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Assignment');
  const [difficulty, setDifficulty] = useState('Medium');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a task title');
      return;
    }
    setError('');
    setSubmitting(true);

    try {
      await onCreateTask({ title: title.trim(), category, difficulty });
      setTitle('');
      setCategory('Assignment');
      setDifficulty('Medium');
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create task');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-2xl glow-border">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold font-heading text-white">Create New Quest</h3>
              <p className="text-xs text-slate-400">Add a campus task to earn XP & level up</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Task Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Finish Web Dev Lab 5, Submit Machine Learning Report..."
              className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-sm transition"
            />
          </div>

          {/* Category Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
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
                    onClick={() => setCategory(cat.id)}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition ${
                      isSelected
                        ? 'bg-purple-600/20 border-purple-500 text-purple-200'
                        : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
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
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Difficulty & XP Reward
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {DIFFICULTIES.map((diff) => {
                const isSelected = difficulty === diff.id;
                return (
                  <button
                    key={diff.id}
                    type="button"
                    onClick={() => setDifficulty(diff.id)}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition ${
                      isSelected
                        ? `${diff.color} ring-2 ring-purple-500/50 scale-[1.02]`
                        : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-sm font-bold">{diff.label}</span>
                    <span className="text-xs font-mono font-semibold mt-0.5">{diff.xp}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs tracking-wider uppercase transition shadow-lg shadow-purple-600/30 disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {submitting ? 'Creating...' : 'Add Quest'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
