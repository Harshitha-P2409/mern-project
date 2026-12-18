import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Check,
  RotateCcw,
  Pencil,
  Trash2,
  Calendar,
  Sparkles,
  Coins,
  CheckSquare,
  Square,
  BookOpen,
} from 'lucide-react';
import { useDialogAccessibility } from '../utils/useDialogAccessibility';

export default function QuestDetailsDrawer({
  quest,
  onClose,
  onComplete,
  onReopen,
  onEdit,
  onDelete,
  onToggleSubtask,
}) {
  useDialogAccessibility(Boolean(quest), onClose);

  return (
    <AnimatePresence>
      {quest && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={quest.title}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-md bg-cq-surface border-l border-cq-border text-cq-text h-full flex flex-col shadow-2xl z-10"
          >
            {/* Header */}
            <div className="p-5 border-b border-cq-border flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-cq-accentText">
                  {quest.category} &bull; {quest.difficulty}
                </div>
                <h3 className="text-lg font-extrabold text-cq-text mt-1 leading-snug">
                  {quest.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quest details"
                className="p-1.5 rounded-xl text-cq-muted hover:text-cq-text hover:bg-cq-hover cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Rewards & Status */}
              <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-2xl bg-cq-secondary border border-cq-border text-center">
                <div>
                  <span className="text-[10px] font-bold uppercase text-cq-muted block">Status</span>
                  <span className="text-xs font-extrabold text-cq-text mt-0.5 block">
                    {quest.completed ? 'Completed' : quest.status || 'Pending'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-cq-muted block">XP Reward</span>
                  <span className="text-xs font-extrabold font-mono text-indigo-600 dark:text-violet-400 inline-flex items-center gap-1 mt-0.5">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    +{quest.xpReward ?? (quest.difficulty === 'Hard' ? 50 : quest.difficulty === 'Medium' ? 25 : 10)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-cq-muted block">Coins</span>
                  <span className="text-xs font-extrabold font-mono text-amber-600 dark:text-amber-400 inline-flex items-center gap-1 mt-0.5">
                    <Coins className="w-3 h-3" />
                    +{quest.coinReward ?? (quest.difficulty === 'Hard' ? 30 : quest.difficulty === 'Medium' ? 15 : 5)}
                  </span>
                </div>
              </div>

              {/* Metadata */}
              <div className="space-y-2 text-xs">
                {quest.subject && (
                  <div className="flex items-center gap-2 text-cq-muted">
                    <BookOpen className="w-4 h-4 text-indigo-500" />
                    <span>
                      Subject: <strong className="text-cq-text">{quest.subject}</strong>
                    </span>
                  </div>
                )}
                {quest.dueDate && (
                  <div className="flex items-center gap-2 text-cq-muted">
                    <Calendar className="w-4 h-4 text-amber-500" />
                    <span>
                      Due: <strong className="text-cq-text">{new Date(quest.dueDate).toLocaleDateString()}</strong>
                    </span>
                  </div>
                )}
                <div className="text-cq-muted">
                  Priority: <strong className="text-cq-text">{quest.priority || quest.urgency || 'Normal'}</strong>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-cq-muted mb-1.5">
                  Quest Notes
                </h4>
                <p className="text-sm text-cq-text leading-relaxed bg-cq-secondary/60 p-3.5 rounded-2xl border border-cq-border">
                  {quest.description ? quest.description : 'No additional notes added for this quest.'}
                </p>
              </div>

              {/* Subtasks */}
              {Array.isArray(quest.subtasks) && quest.subtasks.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-cq-muted mb-2">
                    Subtasks ({quest.subtasks.filter((s) => s.completed).length}/{quest.subtasks.length})
                  </h4>
                  <div className="space-y-1.5">
                    {quest.subtasks.map((sub, idx) => (
                      <button
                        key={sub._id || idx}
                        type="button"
                        onClick={() => onToggleSubtask && onToggleSubtask(quest, idx)}
                        className="w-full flex items-center gap-2.5 p-2.5 rounded-xl bg-cq-secondary/70 hover:bg-cq-hover border border-cq-border text-left text-xs transition cursor-pointer"
                      >
                        {sub.completed ? (
                          <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-cq-muted shrink-0" />
                        )}
                        <span className={sub.completed ? 'line-through text-cq-muted' : 'text-cq-text font-medium'}>
                          {sub.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-cq-border flex flex-wrap items-center justify-between gap-2 bg-cq-secondary/40">
              <div className="flex items-center gap-2">
                {!quest.completed && (
                  <button
                    type="button"
                    onClick={() => {
                      onEdit(quest);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cq-surface hover:bg-cq-hover border border-cq-border text-xs font-semibold text-cq-text cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onDelete(quest);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>

              {quest.completed ? (
                <button
                  type="button"
                  onClick={() => {
                    onReopen(quest._id);
                    onClose();
                  }}
                  className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reopen Quest</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onComplete(quest._id);
                    onClose();
                  }}
                  className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Complete Quest</span>
                </button>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
