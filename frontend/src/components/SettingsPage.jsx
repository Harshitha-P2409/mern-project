import React, { useState } from 'react';
import { Sun, Moon, Monitor, Volume2, VolumeX, Sparkles, LogOut, Palette } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getAnimatedBackgroundEnabled,
  setAnimatedBackgroundEnabled,
} from '../features/visuals/visualPrefs';

export default function SettingsPage({
  themeMode,
  onChangeThemeMode,
  soundOn,
  onToggleSound,
  reducedMotion,
  onToggleReducedMotion,
  onLogout,
}) {
  const { user } = useAuth();
  const [animBg, setAnimBg] = useState(() => getAnimatedBackgroundEnabled(user?._id));

  const handleToggleAnimBg = () => {
    const next = !animBg;
    setAnimBg(next);
    setAnimatedBackgroundEnabled(next, user?._id);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="cq-surface rounded-3xl p-6 space-y-5">
        <div>
          <h2 className="text-lg font-extrabold text-cq-text">Appearance</h2>
          <p className="text-xs text-cq-muted mt-0.5">
            Choose your preferred visual theme across CampusQuest.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { id: 'light', label: 'Light Campus', desc: 'Warm ivory & daylight', icon: Sun },
            { id: 'dark', label: 'Evening Campus', desc: 'Midnight navy & violet', icon: Moon },
            { id: 'system', label: 'System Default', desc: 'Matches OS preference', icon: Monitor },
          ].map((opt) => {
            const Icon = opt.icon;
            const active = themeMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeThemeMode(opt.id)}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                  active
                    ? 'bg-cq-accentSoft border-indigo-500 dark:border-violet-400'
                    : 'bg-cq-secondary/60 border-cq-border hover:bg-cq-hover'
                }`}
              >
                <Icon
                  className={`w-5 h-5 mb-2 ${
                    active ? 'text-indigo-600 dark:text-violet-400' : 'text-cq-muted'
                  }`}
                />
                <div className="text-xs font-bold text-cq-text">{opt.label}</div>
                <div className="text-[11px] text-cq-muted mt-0.5">{opt.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="cq-surface rounded-3xl p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-cq-text">Audio &amp; Accessibility</h2>

        <div className="flex items-center justify-between gap-4 py-2 border-b border-cq-border">
          <div className="flex items-center gap-3">
            {soundOn ? (
              <Volume2 className="w-5 h-5 text-indigo-600 dark:text-violet-400" />
            ) : (
              <VolumeX className="w-5 h-5 text-cq-muted" />
            )}
            <div>
              <div className="text-sm font-bold text-cq-text">Sound Effects</div>
              <div className="text-xs text-cq-muted">
                Play gentle chimes on quest completion, streaks, and level-ups.
              </div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={soundOn}
            onClick={onToggleSound}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
              soundOn
                ? 'bg-indigo-600 dark:bg-violet-600 text-white'
                : 'bg-cq-secondary text-cq-muted border border-cq-border'
            }`}
          >
            {soundOn ? 'Enabled' : 'Muted'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <div>
              <div className="text-sm font-bold text-cq-text">Reduced Motion</div>
              <div className="text-xs text-cq-muted">
                Minimize ambient campus animations and page transitions.
              </div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={reducedMotion}
            onClick={onToggleReducedMotion}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
              reducedMotion
                ? 'bg-indigo-600 dark:bg-violet-600 text-white'
                : 'bg-cq-secondary text-cq-muted border border-cq-border'
            }`}
          >
            {reducedMotion ? 'On' : 'Off'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 py-2 border-t border-cq-border">
          <div className="flex items-center gap-3">
            <Palette className="w-5 h-5 text-indigo-500" />
            <div>
              <div className="text-sm font-bold text-cq-text">Animated Background</div>
              <div className="text-xs text-cq-muted">
                Subtle aurora, floating particles, and cursor lighting behind pages.
              </div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={animBg}
            onClick={handleToggleAnimBg}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
              animBg
                ? 'bg-indigo-600 dark:bg-violet-600 text-white'
                : 'bg-cq-secondary text-cq-muted border border-cq-border'
            }`}
          >
            {animBg ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      <div className="cq-surface rounded-3xl p-6 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-extrabold text-cq-text">Account Session</h3>
          <p className="text-xs text-cq-muted mt-0.5">
            Sign out of your authenticated CampusQuest session on this browser.
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="interactive-btn inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 text-xs font-bold cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );
}
