import React, { useState } from 'react';
import { Check, Sparkles, BookOpen, FlaskConical, Users, Code, Award, Clock } from 'lucide-react';

const CATEGORY_ICONS = {
  Assignment: BookOpen,
  Lab: FlaskConical,
  Club: Users,
  Project: Code,
  Study: Award,
  Other: Clock,
};

const DIFFICULTY_STYLES = {
  Easy: {
    badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    xp: '+10 XP',
    color: 'text-emerald-400',
  },
  Medium: {
    badge: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    xp: '+25 XP',
    color: 'text-amber-400',
  },
  Hard: {
    badge: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    xp: '+50 XP',
    color: 'text-rose-400',
  },
};

export default function TaskCard({ task, onComplete }) {
  const [isPending, setIsPending] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);

  const diffStyle = DIFFICULTY_STYLES[task.difficulty] || DIFFICULTY_STYLES.Easy;
  const CategoryIcon = CATEGORY_ICONS[task.category] || Clock;

  const handleCheckboxClick = async () => {
    if (task.completed || isPending) return;
    setIsPending(true);
    setJustCompleted(true);

    try {
      await onComplete(task._id);
    } catch (err) {
      setJustCompleted(false);
    } finally {
      setIsPending(false);
    }
  };

  const isDone = task.completed || justCompleted;

  return (
    <div
      className={`relative group rounded-xl p-4 transition-all duration-300 border ${
        isDone
          ? 'bg-slate-900/40 border-slate-800/80 opacity-60'
          : 'bg-slate-900/90 hover:bg-slate-850 border-slate-800 hover:border-purple-500/40 shadow-lg hover:shadow-purple-500/10 hover:-translate-y-0.5'
      } ${justCompleted ? 'scale-[0.98] ring-2 ring-emerald-500/40' : ''}`}
    >
      <div className="flex items-start gap-3.5">
        {/* Animated Checkbox */}
        <button
          type="button"
          onClick={handleCheckboxClick}
          disabled={task.completed || isPending}
          aria-label={task.completed ? 'Task completed' : 'Mark task as complete'}
          className={`mt-0.5 relative flex items-center justify-center w-6 h-6 rounded-lg border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500/50 ${
            isDone
              ? 'bg-emerald-500 border-emerald-500 text-slate-950 scale-105'
              : 'border-slate-600 hover:border-purple-400 bg-slate-800/80 hover:bg-purple-950/40 cursor-pointer'
          } ${isPending ? 'animate-pulse' : ''}`}
        >
          {isDone && (
            <Check className="w-4 h-4 stroke-[3] animate-[completePop_0.4s_ease-out]" />
          )}
        </button>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1.5">
            {/* Category Pill */}
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-md bg-slate-800 text-slate-300 border border-slate-700">
              <CategoryIcon className="w-3 h-3 text-purple-400" />
              {task.category}
            </span>

            {/* Difficulty Pill */}
            <span
              className={`inline-flex items-center px-2 py-0.5 text-xs font-bold rounded-md border ${diffStyle.badge}`}
            >
              {task.difficulty}
            </span>

            {/* XP Badge */}
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 text-xs font-bold rounded-md bg-purple-500/15 text-purple-300 border border-purple-500/30">
              <Sparkles className="w-3 h-3 text-purple-400" />
              {diffStyle.xp}
            </span>
          </div>

          {/* Title */}
          <h4
            className={`text-sm md:text-base font-semibold leading-snug transition-all ${
              isDone
                ? 'line-through text-slate-500 decoration-slate-600'
                : 'text-slate-100 group-hover:text-purple-200'
            }`}
          >
            {task.title}
          </h4>

          {/* Completion Timestamp */}
          {task.completedAt && (
            <p className="text-xs text-slate-500 mt-1">
              Completed on {new Date(task.completedAt).toLocaleDateString()}
            </p>
          )}
        </div>

        {/* XP Gain Floating Notification on click */}
        {justCompleted && (
          <div className="absolute right-4 top-2 text-emerald-400 font-bold text-xs tracking-wider animate-bounce flex items-center gap-1 bg-emerald-950/80 px-2 py-1 rounded border border-emerald-500/40">
            <Sparkles className="w-3 h-3" />
            {diffStyle.xp}
          </div>
        )}
      </div>
    </div>
  );
}
