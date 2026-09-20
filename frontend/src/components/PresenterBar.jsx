import React, { useState } from 'react';
import { Sparkles, Sliders, Volume2, VolumeX, RotateCcw, ChevronUp, ChevronDown, Zap, Flame, Award } from 'lucide-react';
import { playClickSound, playLevelUpSound, playStreakSound } from '../utils/soundEffects';
import { triggerGrandCelebration } from '../utils/confetti';

export default function PresenterBar({
  onAddXP,
  onTriggerLevelUp,
  onIncrementStreak,
  onResetDemo,
  onOpenAchievements,
  soundOn,
  onToggleSound,
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleTestLevelUp = () => {
    playLevelUpSound();
    triggerGrandCelebration();
    onTriggerLevelUp();
  };

  const handleAddXP = () => {
    playClickSound();
    onAddXP(25);
  };

  const handleStreak = () => {
    playStreakSound();
    onIncrementStreak();
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <div className="relative">
        {/* Expanded Panel */}
        {isExpanded && (
          <div className="mb-2 p-3.5 rounded-2xl bg-cq-surface border border-cq-border text-cq-text shadow-xl animate-fadeIn w-64 space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-cq-border">
              <div className="flex items-center gap-1.5 text-xs font-bold text-cq-text">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Presentation Tools</span>
              </div>
              <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                Demo
              </span>
            </div>

            <p className="text-[11px] text-cq-muted leading-tight">
              One-click demonstration controls for faculty & evaluation presentations:
            </p>

            <div className="space-y-1.5 pt-1">
              <button
                onClick={handleTestLevelUp}
                className="interactive-btn w-full flex items-center justify-between px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  Trigger Level Up Demo
                </span>
                <span className="text-[10px] bg-indigo-700 px-1.5 py-0.5 rounded font-mono">Confetti</span>
              </button>

              <button
                onClick={handleAddXP}
                className="interactive-btn w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-cq-secondary hover:bg-cq-hover text-cq-accentText border border-cq-border text-xs font-semibold transition cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  +25 XP Boost
                </span>
                <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 font-bold">+25</span>
              </button>

              <button
                onClick={handleStreak}
                className="interactive-btn w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-cq-secondary hover:bg-cq-hover text-amber-800 dark:text-amber-300 border border-cq-border text-xs font-semibold transition cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  +1 Streak Day
                </span>
                <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold">+1🔥</span>
              </button>

              <button
                onClick={onOpenAchievements}
                className="interactive-btn w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-cq-secondary hover:bg-cq-hover text-cq-text border border-cq-border text-xs font-semibold transition cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                  Achievements Cabinet
                </span>
                <span className="text-[10px] text-cq-subtle">View</span>
              </button>

              <div className="flex items-center gap-2 pt-1 border-t border-cq-border">
                <button
                  onClick={onToggleSound}
                  className="interactive-btn flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-cq-secondary hover:bg-cq-hover text-cq-text border border-cq-border text-xs font-medium transition cursor-pointer"
                >
                  {soundOn ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Audio ON</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-cq-subtle" />
                      <span>Audio OFF</span>
                    </>
                  )}
                </button>

                <button
                  onClick={onResetDemo}
                  title="Reset Demo Data"
                  className="interactive-btn flex items-center justify-center p-2 rounded-lg bg-cq-secondary hover:bg-rose-50 dark:hover:bg-rose-950/40 text-cq-text hover:text-rose-600 dark:hover:text-rose-400 border border-cq-border transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toggle Pill Button */}
        <button
          onClick={() => {
            playClickSound();
            setIsExpanded(!isExpanded);
          }}
          className="interactive-btn flex items-center gap-2 px-3.5 py-2 rounded-full bg-cq-surface hover:bg-cq-hover text-cq-text border border-cq-border shadow-md text-xs font-bold transition cursor-pointer"
        >
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <Sliders className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>Presenter Tools</span>
          {isExpanded ? <ChevronDown className="w-3 h-3 text-cq-subtle" /> : <ChevronUp className="w-3 h-3 text-cq-subtle" />}
        </button>
      </div>
    </div>
  );
}
