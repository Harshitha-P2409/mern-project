import React, { useState } from 'react';
import TaskCard from './TaskCard';
import { Sparkles, Trophy, Plus, CheckCircle2, Flame, Shield, Filter } from 'lucide-react';

export default function Dashboard({
  user,
  tasks,
  onCompleteTask,
  onOpenCreateModal,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Gamification calculations
  const totalXP = user?.totalXP || 0;
  const level = user?.level || 1;

  // Level Progression: every 100 XP = 1 level
  // e.g. 140 XP => Level 2, currentLevelXP = 40, nextLevelThreshold = 100
  const currentLevelXP = totalXP % 100;
  const xpNeededForNextLevel = 100 - currentLevelXP;
  const progressPercent = Math.min(Math.round((currentLevelXP / 100) * 100), 100);

  // Active vs Completed Tasks
  const activeTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

  // Category Filtering for active tasks
  const filteredActiveTasks =
    selectedCategory === 'All'
      ? activeTasks
      : activeTasks.filter((t) => t.category === selectedCategory);

  const categories = ['All', 'Assignment', 'Lab', 'Club', 'Project', 'Study'];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Hero Gamer Profile & XP Progression Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 border border-slate-800 p-6 md:p-8 shadow-2xl">
        {/* Glow decorative blur */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* User & Level Badge */}
          <div className="flex items-center gap-5">
            {/* Level Icon Avatar */}
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-500 to-cyan-400 p-[2px] shadow-lg shadow-purple-500/20">
                <div className="w-full h-full bg-slate-950 rounded-[14px] flex flex-col items-center justify-center">
                  <Shield className="w-6 h-6 text-purple-400 mb-0.5" />
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">LVL</span>
                  <span className="text-xl font-extrabold font-heading text-white leading-none">
                    {level}
                  </span>
                </div>
              </div>
              <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-[10px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-widest shadow">
                PRO
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl md:text-3xl font-bold font-heading text-white tracking-wide">
                  {user?.username || 'Student Adventurer'}
                </h2>
                <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  Campus Hero
                </span>
              </div>
              <p className="text-xs md:text-sm text-slate-400 mt-1">
                Complete quests to earn XP, rank up on campus, and level up your skills!
              </p>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="flex items-center gap-4 bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5">
            <div className="text-center px-3 border-r border-slate-800">
              <div className="text-xs uppercase font-semibold text-slate-400">Total XP</div>
              <div className="text-xl font-bold font-mono text-purple-400 mt-0.5">
                {totalXP}
              </div>
            </div>
            <div className="text-center px-3 border-r border-slate-800">
              <div className="text-xs uppercase font-semibold text-slate-400">Active</div>
              <div className="text-xl font-bold font-mono text-cyan-400 mt-0.5">
                {activeTasks.length}
              </div>
            </div>
            <div className="text-center px-3">
              <div className="text-xs uppercase font-semibold text-slate-400">Done</div>
              <div className="text-xl font-bold font-mono text-emerald-400 mt-0.5">
                {completedTasks.length}
              </div>
            </div>
          </div>
        </div>

        {/* XP Progress Bar Section */}
        <div className="relative z-10 mt-6 pt-6 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-xs mb-2">
            <div className="flex items-center gap-1.5 font-bold text-slate-300">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Level {level} Progression</span>
              <span className="text-purple-400 font-mono">({progressPercent}%)</span>
            </div>
            <div className="text-slate-400 font-mono">
              <span className="text-slate-200 font-bold">{currentLevelXP}</span> / 100 XP
              <span className="text-slate-500 ml-2">({xpNeededForNextLevel} XP to Level {level + 1})</span>
            </div>
          </div>

          {/* Progress bar container */}
          <div className="relative w-full h-4 bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-700 ease-out relative shadow-[0_0_12px_rgba(168,85,247,0.5)]"
              style={{ width: `${progressPercent}%` }}
            >
              {/* Highlight shine */}
              <div className="absolute inset-0 bg-white/20 rounded-full" />
            </div>
          </div>
        </div>
      </div>

      {/* Quests Section */}
      <div className="space-y-4">
        {/* Header & Category Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold font-heading text-white flex items-center gap-2">
              <span>Active Quests</span>
              <span className="text-xs px-2 py-0.5 bg-slate-800 text-purple-300 rounded-full font-mono">
                {filteredActiveTasks.length}
              </span>
            </h3>
            <p className="text-xs text-slate-400">Check tasks as you finish them to claim your XP</p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenCreateModal}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-purple-600/30 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Quest
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
          <Filter className="w-3.5 h-3.5 text-slate-500 mr-1 shrink-0" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Active Task List */}
        {filteredActiveTasks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredActiveTasks.map((task) => (
              <TaskCard key={task._id} task={task} onComplete={onCompleteTask} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-slate-800 bg-slate-900/40">
            <CheckCircle2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h4 className="text-base font-bold text-slate-300">All Quests Completed!</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              You have cleared all your active tasks in this category. Create a new quest to keep gaining XP!
            </p>
            <button
              onClick={onOpenCreateModal}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Task
            </button>
          </div>
        )}

        {/* Completed Quests Collapsible / Archive */}
        {completedTasks.length > 0 && (
          <div className="pt-8 border-t border-slate-800/80">
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Completed Quests ({completedTasks.length})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 opacity-75">
              {completedTasks.slice(0, 4).map((task) => (
                <TaskCard key={task._id} task={task} onComplete={onCompleteTask} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
