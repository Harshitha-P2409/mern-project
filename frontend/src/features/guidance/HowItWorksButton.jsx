import React, { useEffect, useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { HELP_TOPICS } from './helpContent';

export default function HowItWorksButton({ topicId, label = 'How it works' }) {
  const [open, setOpen] = useState(false);
  const topic = HELP_TOPICS[topicId];

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!topic) return null;

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-xs font-semibold text-cq-muted hover:text-cq-text cursor-pointer transition-colors"
      >
        <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
        <span>{label}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={`${topic.title} guide`}
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-cq-surface border border-cq-border shadow-2xl p-5 space-y-3 text-left"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-indigo-500 shrink-0" />
                <h3 className="text-sm font-extrabold text-cq-text">{topic.title} — How it works</h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close help"
                className="p-1 rounded-lg text-cq-muted hover:text-cq-text cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-cq-text leading-relaxed">{topic.summary}</p>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-cq-secondary border border-cq-border">
                <span className="font-bold text-cq-accentText">What to click first: </span>
                <span className="text-cq-text">{topic.firstStep}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-cq-secondary border border-cq-border">
                <span className="font-bold text-cq-text">Prerequisites: </span>
                <span className="text-cq-muted">{topic.prerequisites}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-cq-secondary border border-cq-border">
                <span className="font-bold text-cq-text">Rewards &amp; Progress: </span>
                <span className="text-cq-muted">{topic.rewards}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-cq-secondary border border-cq-border">
                <span className="font-bold text-cq-text">When completed: </span>
                <span className="text-cq-muted">{topic.onComplete}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
