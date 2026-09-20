import React, { useEffect } from 'react';
import { Trash2, AlertTriangle, X, Sparkles } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';

export default function DeleteConfirmModal({
  isOpen,
  task,
  onClose,
  onConfirm,
  isDeleting = false,
}) {
  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !isDeleting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isDeleting, onClose]);

  if (!isOpen || !task) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
      onClick={() => !isDeleting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div
        className="relative w-full max-w-md bg-cq-surface border border-cq-border text-cq-text rounded-3xl p-6 shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={() => {
            playClickSound();
            onClose();
          }}
          disabled={isDeleting}
          aria-label="Close dialog"
          className="absolute top-4 right-4 text-cq-muted hover:text-cq-text p-1.5 rounded-xl hover:bg-cq-hover transition cursor-pointer disabled:opacity-50"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
            <Trash2 className="w-6 h-6" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 id="delete-modal-title" className="text-lg font-bold text-cq-text">
                Delete this quest?
              </h3>
            </div>
            <p className="text-xs text-cq-muted mt-1 leading-relaxed">
              Are you sure you want to remove this quest? This action permanently deletes the task.
            </p>
          </div>
        </div>

        {/* Quest Preview Details Box */}
        <div className="mt-4 p-3.5 rounded-2xl bg-cq-secondary border border-cq-border">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-cq-accentSoft text-cq-accentText border border-cq-border">
              {task.category || 'Quest'}
            </span>
            <span className="text-[11px] font-semibold text-cq-muted">
              {task.difficulty || 'Easy'} Tier
            </span>
            {task.completed && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                Completed
              </span>
            )}
          </div>
          <p className="text-sm font-semibold text-cq-text leading-snug break-words">
            {task.title}
          </p>
        </div>

        {/* XP Safety Guarantee Pill */}
        <div className="mt-3 flex items-center gap-2 text-[11px] text-cq-muted bg-indigo-50/50 dark:bg-indigo-950/30 p-2.5 rounded-xl border border-indigo-100/60 dark:border-indigo-900/40">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>Your earned XP and student level will remain completely safe.</span>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-cq-border">
          <button
            type="button"
            onClick={() => {
              playClickSound();
              onClose();
            }}
            disabled={isDeleting}
            className="interactive-btn px-4 py-2 text-xs font-semibold text-cq-muted hover:text-cq-text rounded-xl border border-cq-border bg-cq-secondary hover:bg-cq-hover transition cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound();
              onConfirm(task._id);
            }}
            disabled={isDeleting}
            className="interactive-btn flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-sm hover:shadow transition cursor-pointer disabled:opacity-60"
          >
            {isDeleting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Quest</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
