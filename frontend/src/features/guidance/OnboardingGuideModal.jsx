import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Plus,
  Sparkles,
  Users,
  X,
} from 'lucide-react';

const STEPS = [
  {
    title: 'Welcome to CampusQuest',
    icon: Compass,
    body: 'CampusQuest turns your semester coursework, focus sessions, and study habits into an organized academic workspace with clear progression.',
    tip: 'You can replay this Quick Guide anytime from the Dashboard.',
  },
  {
    title: 'Create Your First Academic Quest',
    icon: Plus,
    body: 'Use "+ New Quest" to add assignments, labs, projects, or study tasks with deadlines, priorities, and subtasks.',
    tip: 'Prioritize Urgent or Due Soon quests right from your Dashboard.',
    actionLabel: 'Open My Quests',
    actionTarget: 'quests',
  },
  {
    title: 'Explore Your Interactive Campus',
    icon: Compass,
    body: 'Each of the 8 buildings on the 3D Campus Map opens a real academic feature — from Focus Timer at the Library to Analytics at the Research Centre.',
    tip: 'All academic features are unlocked from Level 1; levels unlock visual campus upgrades.',
    actionLabel: 'Visit Campus Map',
    actionTarget: 'campus-map',
  },
  {
    title: 'Earn XP, Coins & Skill Points',
    icon: Sparkles,
    body: 'Completing quests, daily bonuses, boss milestones, and challenges earns XP, virtual coins for the Campus Store, and Skill Points for your 6-branch Skill Tree.',
    tip: 'Check Skill Tree & Boss Battles in the sidebar to plan long-term goals.',
    actionLabel: 'Open Skill Tree',
    actionTarget: 'skill-tree',
  },
  {
    title: 'Discover Productivity Tools',
    icon: BookOpen,
    body: 'Use the Productivity Hub for the Pomodoro Focus Room, Academic Calendar, Weekly Timetable, Attendance Tracker, Smart Notes, and Kanban Board.',
    tip: 'Add your courses in Subjects first so Timetable, Attendance, and Notes stay aligned.',
    actionLabel: 'Open Productivity',
    actionTarget: 'productivity',
  },
  {
    title: 'Join the Campus Community',
    icon: Users,
    body: 'Connect with Friends, study together in real-time Study Rooms, form Squads for Group Quests, and register for Campus Events.',
    tip: 'Create or join a Squad before starting a collaborative Group Quest.',
    actionLabel: 'Open Community',
    actionTarget: 'community',
  },
  {
    title: 'Review Analytics & Wrapped',
    icon: BarChart3,
    body: 'Track your 365-day contribution heatmap, rule-based Study Insights, Smart Daily Study Planner, and downloadable CampusQuest Wrapped.',
    tip: 'Everything uses your real persisted academic records.',
    actionLabel: 'Open Analytics',
    actionTarget: 'analytics',
  },
];

export default function OnboardingGuideModal({
  isOpen,
  onClose,
  onFinish,
  onNavigate,
}) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (!isOpen) return undefined;
    setStepIdx(0);
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
      else if (e.key === 'ArrowRight') setStepIdx((i) => Math.min(STEPS.length - 1, i + 1));
      else if (e.key === 'ArrowLeft') setStepIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const step = STEPS[stepIdx];
  const Icon = step.icon;
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === STEPS.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="CampusQuest Quick Guide"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg rounded-3xl bg-cq-surface border border-cq-border shadow-2xl p-6 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cq-accentSoft text-cq-accentText flex items-center justify-center">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-cq-muted">
                Quick Guide • Step {stepIdx + 1} of {STEPS.length}
              </div>
              <h2 className="text-base font-extrabold text-cq-text">{step.title}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Skip guide"
            className="p-1.5 rounded-xl text-cq-muted hover:text-cq-text cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress dots */}
        <div className="flex gap-1.5">
          {STEPS.map((s, i) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setStepIdx(i)}
              aria-label={`Go to step ${i + 1}`}
              className={`h-1.5 flex-1 rounded-full cursor-pointer transition-colors ${
                i <= stepIdx ? 'bg-indigo-600 dark:bg-violet-500' : 'bg-cq-secondary'
              }`}
            />
          ))}
        </div>

        {/* Content */}
        <div className="space-y-3">
          <p className="text-sm text-cq-text leading-relaxed">{step.body}</p>
          <div className="p-3 rounded-xl bg-cq-secondary border border-cq-border text-xs text-cq-muted">
            <strong className="text-cq-text">Tip:</strong> {step.tip}
          </div>
          {step.actionTarget && (
            <button
              type="button"
              onClick={() => {
                onFinish?.();
                onNavigate?.(step.actionTarget);
              }}
              className="text-xs font-bold text-cq-accentText hover:underline cursor-pointer"
            >
              {step.actionLabel} →
            </button>
          )}
        </div>

        {/* Footer controls */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-cq-border">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-2 rounded-xl text-xs font-semibold text-cq-muted hover:text-cq-text cursor-pointer"
          >
            Skip
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="px-3 py-2 rounded-xl bg-cq-secondary hover:bg-cq-hover text-xs font-semibold text-cq-text inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Previous
              </button>
            )}
            {isLast ? (
              <button
                type="button"
                onClick={onFinish}
                className="interactive-btn px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Finish
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.min(STEPS.length - 1, i + 1))}
                className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
