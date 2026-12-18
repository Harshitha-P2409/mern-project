import React, { useState } from 'react';
import { Check, Sparkles, BookOpen, FlaskConical, Users, Code, Award, Clock, Trash2, Calendar, AlertTriangle, Pencil, RotateCcw } from 'lucide-react';
import TiltCard from './TiltCard';
import { playTaskCompleteSound } from '../utils/soundEffects';
import { triggerConfetti } from '../utils/confetti';

const CATEGORY_META = {
  Assignment: { icon: BookOpen, color: 'text-indigo-700 dark:text-indigo-300', bg: 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200/80 dark:border-indigo-800/60' },
  Lab: { icon: FlaskConical, color: 'text-teal-700 dark:text-teal-300', bg: 'bg-teal-50 dark:bg-teal-950/60 border-teal-200/80 dark:border-teal-800/60' },
  Club: { icon: Users, color: 'text-emerald-700 dark:text-emerald-300', bg: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/80 dark:border-emerald-800/60' },
  Project: { icon: Code, color: 'text-purple-700 dark:text-purple-300', bg: 'bg-purple-50 dark:bg-purple-950/60 border-purple-200/80 dark:border-purple-800/60' },
  Study: { icon: Award, color: 'text-amber-700 dark:text-amber-300', bg: 'bg-amber-50 dark:bg-amber-950/60 border-amber-200/80 dark:border-amber-800/60' },
  Other: { icon: Clock, color: 'text-slate-700 dark:text-slate-300', bg: 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/60' },
};

const DIFFICULTY_STYLES = {
  Easy: {
    badge: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60',
    xp: '+10 XP',
  },
  Medium: {
    badge: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60',
    xp: '+25 XP',
  },
  Hard: {
    badge: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60',
    xp: '+50 XP',
  },
};

export default function TaskCard({ task, onComplete, onDelete, onEdit, onReopen }) {
  const [isPending, setIsPending] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const [showXpFloat, setShowXpFloat] = useState(false);

  const diffStyle = DIFFICULTY_STYLES[task.difficulty] || DIFFICULTY_STYLES.Easy;
  const catMeta = CATEGORY_META[task.category] || CATEGORY_META.Other;
  const CategoryIcon = catMeta.icon;
  const priorityLabel = task.priority || task.urgency;

  const handleCheckboxClick = async (e) => {
    e.stopPropagation();
    if (task.completed || isPending) return;
    setIsPending(true);
    setJustCompleted(true);
    setShowXpFloat(true);

    playTaskCompleteSound();
    triggerConfetti(0.5, 0.6, 45);

    try {
      await onComplete(task._id);
    } catch (err) {
      setJustCompleted(false);
      setShowXpFloat(false);
    } finally {
      setIsPending(false);
      setTimeout(() => setShowXpFloat(false), 1500);
    }
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(task);
    }
  };

  const isDone = task.completed || justCompleted;

  return (
    <TiltCard
      maxTilt={1.8}
      className={`group rounded-2xl p-4 md:p-5 border transition-all duration-200 ${
        isDone
          ? 'bg-cq-secondary/30 border-cq-border/60 opacity-60'
          : 'bg-cq-surface border-cq-border hover:border-cq-borderHover shadow-xs'
      } ${justCompleted ? 'ring-2 ring-emerald-400 animate-complete-pop' : ''}`}
    >
      {/* Floating XP Gain Badge on Complete */}
      {showXpFloat && (
        <div className="absolute right-6 -top-3 z-30 pointer-events-none animate-float-up flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600 text-white font-bold text-xs shadow-md">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          {diffStyle.xp} Earned!
        </div>
      )}

      <div className="flex items-start gap-3.5">
        {/* Checkbox Button with press micro-animation */}
        <button
          type="button"
          onClick={handleCheckboxClick}
          disabled={task.completed || isPending}
          title={isDone ? 'Quest Completed' : 'Complete Quest'}
          aria-label={task.completed ? 'Task completed' : 'Mark task as complete'}
          className={`mt-0.5 relative flex items-center justify-center w-6 h-6 rounded-lg border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 active:scale-90 ${
            isDone
              ? 'bg-emerald-500 border-emerald-500 text-white shadow-xs'
              : 'border-cq-border hover:border-indigo-500 bg-cq-secondary hover:bg-cq-accentSoft cursor-pointer'
          } ${isPending ? 'animate-pulse' : ''}`}
        >
          {isDone && (
            <Check className="w-4 h-4 stroke-[3] animate-[completePop_0.25s_ease-out]" />
          )}
        </button>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          {/* Metadata Badges */}
          <div className="flex items-center gap-2 flex-wrap mb-1.5">
            {/* Category Badge */}
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-lg border transition-transform duration-200 group-hover:scale-102 ${catMeta.bg} ${catMeta.color}`}
            >
              <CategoryIcon className="w-3 h-3" />
              {task.category}
            </span>

            {/* Difficulty Badge */}
            <span
              className={`inline-flex items-center px-2 py-0.5 text-xs font-bold rounded-lg border transition-transform duration-200 group-hover:scale-102 ${diffStyle.badge}`}
            >
              {task.difficulty}
            </span>

            {/* XP Reward Badge - Glows on hover */}
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-bold rounded-lg bg-cq-accentSoft text-cq-accentText border border-cq-border transition-all duration-200 group-hover:border-amber-400 group-hover:bg-amber-50 dark:group-hover:bg-amber-950/40 group-hover:text-amber-700 dark:group-hover:text-amber-300">
              <Sparkles className="w-3 h-3 text-amber-500 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
              {diffStyle.xp}
            </span>

            {/* Urgency / Priority Badge */}
            {priorityLabel && priorityLabel !== 'Normal' && !isDone && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-lg border ${
                  priorityLabel === 'Urgent'
                    ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60 animate-pulse'
                    : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
                }`}
              >
                <AlertTriangle className="w-2.5 h-2.5" />
                {priorityLabel}
              </span>
            )}
          </div>

          {/* Title */}
          <h4
            className={`text-sm md:text-base font-semibold leading-snug transition-colors ${
              isDone
                ? 'line-through text-cq-muted font-normal'
                : 'text-cq-text group-hover:text-indigo-600 dark:group-hover:text-indigo-400'
            }`}
          >
            {task.title}
          </h4>

          {(task.subject || task.description) && (
            <p className="text-xs text-cq-muted mt-1 line-clamp-2">
              {task.subject && <span className="font-semibold text-cq-accentText mr-1.5">[{task.subject}]</span>}
              {task.description}
            </p>
          )}

          {/* Completion Timestamp */}
          {task.completedAt && (
            <p className="text-[11px] text-cq-subtle mt-1 flex items-center gap-1 font-medium">
              <Calendar className="w-3 h-3" />
              Completed on {new Date(task.completedAt).toLocaleDateString()}
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1 shrink-0">
          {isDone && onReopen && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onReopen(task._id);
              }}
              title="Reopen Quest"
              aria-label={`Reopen quest: ${task.title}`}
              className="interactive-btn text-cq-muted/70 hover:text-indigo-600 dark:hover:text-indigo-400 p-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}

          {!isDone && onEdit && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(task);
              }}
              title="Edit Quest"
              aria-label={`Edit quest: ${task.title}`}
              className="interactive-btn text-cq-muted/70 hover:text-indigo-600 dark:hover:text-indigo-400 p-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/40 opacity-75 group-hover:opacity-100 transition-all cursor-pointer"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={handleDeleteClick}
              title="Delete Quest"
              aria-label={`Delete quest: ${task.title}`}
              className="interactive-btn text-cq-muted/70 hover:text-rose-600 dark:hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 opacity-75 group-hover:opacity-100 hover:-translate-y-0.5 transition-all cursor-pointer active:scale-90"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </TiltCard>
  );
}
