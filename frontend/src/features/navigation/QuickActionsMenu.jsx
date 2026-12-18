import React, { useEffect, useRef, useState } from 'react';
import {
  Zap,
  Plus,
  StickyNote,
  BookOpen,
  Clock,
  Timer,
  Swords,
  GitCommitHorizontal,
  CalendarDays,
  ChevronDown,
} from 'lucide-react';

export default function QuickActionsMenu({ user, onOpenCreateQuest, onNavigate }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  if (user?.role && user.role !== 'STUDENT') {
    return null;
  }

  const actions = [
    { label: 'New Quest', icon: Plus, run: () => onOpenCreateQuest?.() },
    { label: 'New Note', icon: StickyNote, run: () => onNavigate?.('productivity:notes') },
    { label: 'Add Subject', icon: BookOpen, run: () => onNavigate?.('productivity:subjects') },
    { label: 'Add Class', icon: Clock, run: () => onNavigate?.('productivity:timetable') },
    { label: 'Start Focus Session', icon: Timer, run: () => onNavigate?.('productivity:focus') },
    { label: 'Create Boss Battle', icon: Swords, run: () => onNavigate?.('boss-battles') },
    { label: 'Create Quest Chain', icon: GitCommitHorizontal, run: () => onNavigate?.('quest-chains') },
    { label: 'Open Study Planner', icon: CalendarDays, run: () => onNavigate?.('analytics:planner') },
  ];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Quick Actions"
        className="interactive-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-xs font-bold text-cq-text cursor-pointer"
      >
        <Zap className="w-3.5 h-3.5 text-amber-500" />
        <span className="hidden lg:inline">Quick</span>
        <ChevronDown className="w-3 h-3 text-cq-muted" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-cq-surface border border-cq-border shadow-2xl py-1.5 z-50">
          <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-cq-muted border-b border-cq-border">
            Quick Actions
          </div>
          {actions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.label}
                type="button"
                onClick={() => {
                  setOpen(false);
                  act.run();
                }}
                className="w-full px-3.5 py-2 flex items-center gap-2.5 text-xs font-semibold text-cq-text hover:bg-cq-hover transition cursor-pointer text-left"
              >
                <Icon className="w-3.5 h-3.5 text-indigo-500 dark:text-violet-400 shrink-0" />
                <span>{act.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
