import React from 'react';
import { Gamepad2, Trophy, LayoutDashboard, Sparkles, LogOut, Award, Volume2, VolumeX, Sun, Moon, Coins } from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';

export default function Navbar({
  activeTab,
  setActiveTab,
  user,
  onOpenAchievements,
  onOpenProfile,
  onLogout,
  soundOn,
  onToggleSound,
  theme,
  onToggleTheme,
  dbConnected,
}) {
  return (
    <header className="sticky top-0 z-40 bg-cq-surface/95 backdrop-blur-md border-b border-cq-border text-cq-text transition-colors duration-250">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div
          className="flex items-center gap-3 group cursor-pointer"
          onClick={() => setActiveTab('dashboard')}
        >
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-blue-500 flex items-center justify-center text-white shadow-sm transition-transform duration-200 group-hover:scale-105 group-hover:rotate-3">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-[var(--surface)] animate-pulse" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold text-cq-text tracking-tight">
                Campus<span className="text-indigo-600 dark:text-indigo-400">Quest</span>
              </span>
              <span className="hidden md:inline-flex items-center text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cq-accentSoft text-cq-accentText border border-cq-border">
                Student Portal
              </span>
            </div>
            <div className="text-[11px] text-cq-muted -mt-0.5 flex items-center gap-1.5 font-medium">
              <span>Academic Quest Hub</span>
              <span className="opacity-40">&bull;</span>
              <span className={dbConnected ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-amber-600 dark:text-amber-400 font-semibold'}>
                {dbConnected ? '● Connected' : '● DB Offline'}
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation with Micro-Interactions */}
        <nav className="flex items-center gap-1 bg-cq-secondary/90 p-1 rounded-xl border border-cq-border">
          <button
            onClick={() => {
              playClickSound();
              setActiveTab('dashboard');
            }}
            className={`group flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-cq-surface text-cq-accentText shadow-xs border border-cq-border font-bold'
                : 'text-cq-muted hover:text-cq-text hover:bg-cq-hover'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 transition-transform group-hover:-translate-y-0.5" />
            <span>Quests</span>
          </button>

          <button
            onClick={() => {
              playClickSound();
              setActiveTab('leaderboard');
            }}
            className={`group flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'leaderboard'
                ? 'bg-cq-surface text-cq-accentText shadow-xs border border-cq-border font-bold'
                : 'text-cq-muted hover:text-cq-text hover:bg-cq-hover'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-500 transition-transform group-hover:-translate-y-0.5 group-hover:rotate-6" />
            <span>Leaderboard</span>
          </button>

          <button
            onClick={() => {
              playClickSound();
              onOpenAchievements();
            }}
            className="group flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-cq-muted hover:text-cq-text hover:bg-cq-hover transition-all cursor-pointer"
          >
            <Award className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 transition-transform group-hover:-translate-y-0.5" />
            <span className="hidden sm:inline">Badges</span>
          </button>
        </nav>

        {/* Right Actions & Student Status */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* THEME TOGGLE (Sun / Moon) */}
          <button
            onClick={() => {
              playClickSound();
              onToggleTheme();
            }}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="interactive-btn p-2 rounded-xl bg-cq-surface hover:bg-cq-hover border border-cq-border text-cq-text hover:text-cq-accent shadow-xs transition-colors cursor-pointer"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400 transition-transform duration-300 rotate-0 hover:rotate-45" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600 transition-transform duration-300 rotate-0 hover:-rotate-12" />
            )}
          </button>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            title={soundOn ? 'Mute Game Sounds' : 'Unmute Game Sounds'}
            className="interactive-btn p-2 rounded-xl bg-cq-surface hover:bg-cq-hover border border-cq-border text-cq-text hover:text-cq-accent shadow-xs transition-colors cursor-pointer"
          >
            {soundOn ? (
              <Volume2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-cq-subtle" />
            )}
          </button>

          {/* Student Profile Chip (Clickable to edit profile) */}
          {user && (
            <button
              type="button"
              onClick={() => {
                playClickSound();
                if (onOpenProfile) onOpenProfile();
              }}
              title="View & Edit Scholar Profile"
              className="flex items-center gap-2.5 bg-cq-surface hover:bg-cq-hover border border-cq-border rounded-xl px-3 py-1.5 shadow-xs transition-all hover:scale-[1.02] cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                L{user.level || 1}
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-xs font-bold text-cq-text leading-tight">
                  {user.username}
                </div>
                <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-2 font-mono">
                  <span className="flex items-center gap-0.5">
                    <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                    {user.totalXP || 0} XP
                  </span>
                  <span className="flex items-center gap-0.5 text-amber-600 dark:text-amber-400">
                    <Coins className="w-2.5 h-2.5" />
                    {user.coins ?? 0}
                  </span>
                </div>
              </div>
            </button>
          )}

          {/* Logout Button */}
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              title="Log Out"
              aria-label="Log Out"
              className="interactive-btn p-2 rounded-xl bg-cq-surface hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-cq-border text-cq-muted hover:text-rose-600 dark:hover:text-rose-400 shadow-xs transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
