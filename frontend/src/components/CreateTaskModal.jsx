import React, { useState, useEffect } from 'react';
import { X, Plus, Sparkles, BookOpen, FlaskConical, Users, Code, Award, Clock, Zap, AlertCircle, Save } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';
import { useDialogAccessibility } from '../utils/useDialogAccessibility';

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

const CATEGORY_SKILL_DEFAULTS = {
  Assignment: 'knowledge',
  Study: 'knowledge',
  Lab: 'programming',
  Project: 'creativity',
  Club: 'collaboration',
  Other: 'research',
};

const SKILL_OPTIONS = [
  { id: 'programming', label: 'Programming' },
  { id: 'knowledge', label: 'Knowledge' },
  { id: 'creativity', label: 'Creativity' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'collaboration', label: 'Collaboration' },
  { id: 'research', label: 'Research' },
];

export default function CreateTaskModal({ isOpen, onClose, onCreateTask, onUpdateTask, editingTask }) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [subtaskInput, setSubtaskInput] = useState('');
  const [subtasks, setSubtasks] = useState([]);
  const [category, setCategory] = useState('Assignment');
  const [skillCategory, setSkillCategory] = useState('knowledge');
  const [difficulty, setDifficulty] = useState('Medium');
  const [urgency, setUrgency] = useState('Normal');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  useDialogAccessibility(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      if (editingTask) {
        setTitle(editingTask.title || '');
        setSubject(editingTask.subject || '');
        setDescription(editingTask.description || '');
        setDueDate(editingTask.dueDate ? new Date(editingTask.dueDate).toISOString().slice(0, 10) : '');
        setSubtasks(Array.isArray(editingTask.subtasks) ? editingTask.subtasks : []);
        const cat = editingTask.category || 'Assignment';
        setCategory(cat);
        setSkillCategory(editingTask.skillCategory || CATEGORY_SKILL_DEFAULTS[cat] || 'knowledge');
        setDifficulty(editingTask.difficulty || 'Medium');
        setUrgency(editingTask.priority || editingTask.urgency || 'Normal');
      } else {
        setTitle('');
        setSubject('');
        setDescription('');
        setDueDate('');
        setSubtasks([]);
        setCategory('Assignment');
        setSkillCategory('knowledge');
        setDifficulty('Medium');
        setUrgency('Normal');
      }
      setSubtaskInput('');
      setError('');
    }
  }, [isOpen, editingTask]);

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
      const payload = {
        title: title.trim(),
        subject: subject.trim(),
        description: description.trim(),
        dueDate: dueDate || null,
        subtasks: subtasks.map((s) => ({ title: s.title, completed: Boolean(s.completed) })),
        category,
        skillCategory,
        difficulty,
        priority: urgency,
        urgency,
      };
      if (editingTask?._id && onUpdateTask) {
        await onUpdateTask(editingTask._id, payload);
      } else {
        await onCreateTask(payload);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save quest');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div role="dialog" aria-modal="true" aria-label={editingTask?._id ? 'Edit Quest' : 'Create New Quest'} className="relative w-full max-w-lg bg-cq-surface border border-cq-border text-cq-text rounded-3xl p-6 md:p-7 shadow-xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-cq-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cq-accentSoft border border-cq-border flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-cq-text">
                {editingTask?._id ? 'Edit Quest' : 'Create New Quest'}
              </h3>
              <p className="text-xs text-cq-muted">
                {editingTask?._id
                  ? 'Update quest details, difficulty, or priority'
                  : 'Post a campus assignment to earn XP & track progress'}
              </p>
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1.5">
                Subject (Optional)
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. CS301"
                className="w-full px-3.5 py-2 bg-cq-secondary border border-cq-border rounded-xl text-cq-text placeholder-cq-subtle focus:outline-none focus:border-indigo-500 text-xs transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1.5">
                Due Date (Optional)
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2 bg-cq-secondary border border-cq-border rounded-xl text-cq-text focus:outline-none focus:border-indigo-500 text-xs transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1.5">
                Notes (Optional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short details..."
                className="w-full px-3.5 py-2 bg-cq-secondary border border-cq-border rounded-xl text-cq-text placeholder-cq-subtle focus:outline-none focus:border-indigo-500 text-xs transition"
              />
            </div>
          </div>

          {/* Subtasks Builder */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1.5">
              Subtasks (Optional)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={subtaskInput}
                onChange={(e) => setSubtaskInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && subtaskInput.trim()) {
                    e.preventDefault();
                    setSubtasks((prev) => [...prev, { title: subtaskInput.trim(), completed: false }]);
                    setSubtaskInput('');
                  }
                }}
                placeholder="Add a step and press Enter..."
                className="flex-1 px-3.5 py-2 bg-cq-secondary border border-cq-border rounded-xl text-xs text-cq-text placeholder-cq-subtle focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => {
                  if (!subtaskInput.trim()) return;
                  setSubtasks((prev) => [...prev, { title: subtaskInput.trim(), completed: false }]);
                  setSubtaskInput('');
                }}
                className="px-3 py-2 rounded-xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-xs font-bold text-cq-text cursor-pointer"
              >
                Add
              </button>
            </div>
            {subtasks.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {subtasks.map((s, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cq-secondary border border-cq-border text-[11px] text-cq-text"
                  >
                    <span>{s.title}</span>
                    <button
                      type="button"
                      onClick={() => setSubtasks((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-cq-muted hover:text-rose-500 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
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
                      setSkillCategory(CATEGORY_SKILL_DEFAULTS[cat.id] || 'knowledge');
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

          {/* Skill Branch Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1.5">
              Skill Branch
            </label>
            <select
              value={skillCategory}
              onChange={(e) => setSkillCategory(e.target.value)}
              className="w-full px-3.5 py-2 bg-cq-secondary border border-cq-border rounded-xl text-xs font-semibold text-cq-text"
            >
              {SKILL_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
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
              {editingTask?._id ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>
                {submitting
                  ? editingTask?._id
                    ? 'Saving...'
                    : 'Creating...'
                  : editingTask?._id
                  ? 'Save Changes'
                  : 'Deploy Quest'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
