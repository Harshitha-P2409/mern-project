import React from 'react';
import { Gamepad2, Trophy, LayoutDashboard, Sparkles, Database } from 'lucide-react';

export default function Navbar({
  activeTab,
  setActiveTab,
  user,
  onSeedDemo,
  isSeeding,
}) {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/30">
            <Gamepad2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-heading text-white tracking-wider flex items-center gap-1.5">
              Campus<span className="text-purple-400">Quest</span>
            </h1>
            <p className="text-[10px] text-slate-400 -mt-1 font-mono uppercase tracking-widest">
              RPG Task Portal
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeTab === 'leaderboard'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Leaderboard</span>
          </button>
        </nav>

        {/* User Pill & Demo Action */}
        <div className="flex items-center gap-3">
          {/* Quick Seed Button for demo / testing */}
          <button
            onClick={onSeedDemo}
            disabled={isSeeding}
            title="Populate sample students & tasks"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200 text-xs font-medium transition cursor-pointer"
          >
            <Database className={`w-3.5 h-3.5 ${isSeeding ? 'animate-spin' : ''}`} />
            <span>Seed Demo</span>
          </button>

          {/* User Status Chip */}
          {user && (
            <div className="flex items-center gap-2.5 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5">
              <div className="w-6 h-6 rounded-lg bg-purple-600/30 border border-purple-500/50 flex items-center justify-center text-purple-300 text-xs font-bold">
                L{user.level}
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-xs font-bold text-slate-200 leading-tight">
                  {user.username}
                </div>
                <div className="text-[10px] font-mono text-purple-400 flex items-center gap-0.5">
                  <Sparkles className="w-2.5 h-2.5" />
                  {user.totalXP} XP
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
