import React, { useState, useMemo } from 'react';
import TaskCard from './TaskCard';
import TiltCard from './TiltCard';
import DeleteConfirmModal from './DeleteConfirmModal';
import { Sparkles, Plus, CheckCircle2, Flame, Shield, Filter, Search, Zap, CheckSquare, Award } from 'lucide-react';
import { playClickSound, playStreakSound } from '../utils/soundEffects';
import { triggerConfetti } from '../utils/confetti';

const CATEGORIES = ['All', 'Assignment', 'Lab', 'Club', 'Project', 'Study'];

const LEVEL_TITLES = {
  1: 'Novice Scholar',
  2: 'Junior Researcher',
  3: 'Campus Quest Leader',
  4: 'Academic Champion',
  5: 'Distinguished Dean’s Scholar',
};

export default function Dashboard({
  user,
  tasks,
  onCompleteTask,
  onDeleteTask,
  onOpenCreateModal,
  onClaimDailyBonus,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [urgencyFilter, setUrgencyFilter] = useState('All');
  const [dailyBonusClaimed, setDailyBonusClaimed] = useState(false);
  const [taskPendingDelete, setTaskPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleRequestDelete = (task) => {
    setTaskPendingDelete(task);
  };

  const handleConfirmDelete = async (taskId) => {
    setIsDeleting(true);
    try {
      if (onDeleteTask) {
        await onDeleteTask(taskId);
      }
      setTaskPendingDelete(null);
    } catch (err) {
      console.error('Delete task failed:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  // Calculations
  const totalXP = user?.totalXP || 0;
  const level = user?.level || 1;
  const streak = user?.streak || 4;

  const currentLevelXP = totalXP % 100;
  const xpNeededForNextLevel = 100 - currentLevelXP;
  const progressPercent = Math.min(Math.round((currentLevelXP / 100) * 100), 100);
  const playerTitle = LEVEL_TITLES[level] || `Distinguished Scholar Lvl ${level}`;

  // Task Collections
  const activeTasks = useMemo(() => tasks.filter((t) => !t.completed), [tasks]);
  const completedTasks = useMemo(() => tasks.filter((t) => t.completed), [tasks]);

  // Filter Tasks
  const filteredActiveTasks = useMemo(() => {
    return activeTasks.filter((t) => {
      const matchCat = selectedCategory === 'All' || t.category === selectedCategory;
      const matchSearch =
        !searchQuery.trim() ||
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchUrgency =
        urgencyFilter === 'All' ||
        (urgencyFilter === 'Urgent' && t.urgency === 'Urgent') ||
        (urgencyFilter === 'Due Soon' && (t.urgency === 'Due Soon' || t.urgency === 'Urgent'));
      return matchCat && matchSearch && matchUrgency;
    });
  }, [activeTasks, selectedCategory, searchQuery, urgencyFilter]);

  const handleClaimBonus = () => {
    if (dailyBonusClaimed) return;
    playStreakSound();
    triggerConfetti(0.5, 0.4, 50);
    setDailyBonusClaimed(true);
    if (onClaimDailyBonus) {
      onClaimDailyBonus(15);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* HERO WELCOME & LEVEL PROGRESSION SECTION (Cursor-Reactive TiltCard) */}
      <TiltCard
        maxTilt={1.2}
        className="rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-950 text-white p-6 md:p-8 shadow-sm"
      >
        {/* Subtle decorative background lights */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-80 h-80 bg-violet-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          {/* Greeting & Identity */}
          <div className="flex items-center gap-4 md:gap-5">
            <div className="relative group/avatar">
              <div className="w-18 h-18 md:w-20 md:h-20 rounded-2xl bg-gradient-to-tr from-amber-400 via-indigo-300 to-white p-[2px] shadow-md transition-transform duration-300 group-hover/avatar:scale-105">
                <div className="w-full h-full bg-slate-900 rounded-[14px] flex flex-col items-center justify-center">
                  <Shield className="w-5 h-5 text-indigo-400 mb-0.5" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                    LVL
                  </span>
                  <span className="text-xl font-extrabold text-white leading-none">
                    {level}
                  </span>
                </div>
              </div>
              <div className="absolute -bottom-1.5 -right-1.5 bg-amber-400 text-slate-950 text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-sm">
                PRO
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
                  Welcome back, {user?.username || 'Alex'}!
                </h2>
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-indigo-200 border border-white/15">
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  {playerTitle}
                </span>
              </div>
              <p className="text-xs md:text-sm text-slate-300 mt-1 max-w-xl">
                Ready to conquer today&apos;s academic quests? Turn lab reports, assignments, and study sessions into verifiable progress!
              </p>
            </div>
          </div>

          {/* Quick Level Chip */}
          <div className="hidden lg:flex flex-col items-end text-right">
            <span className="text-xs uppercase tracking-wider text-indigo-200 font-semibold">
              Current Rank
            </span>
            <span className="text-lg font-bold text-white flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" />
              Level {level} Scholar
            </span>
            <span className="text-xs text-indigo-300 mt-0.5">
              {xpNeededForNextLevel} XP to Level {level + 1}
            </span>
          </div>
        </div>

        {/* XP Progress Bar Section */}
        <div className="relative z-10 mt-6 pt-6 border-t border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2 mb-2 font-medium">
            <div className="flex items-center gap-2 text-slate-200">
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              <span>Level {level} Progress</span>
              <span className="text-indigo-300 font-bold font-mono">({progressPercent}%)</span>
              <span className="text-slate-400 text-[11px] hidden sm:inline">
                &bull; Target: Level {level + 1}
              </span>
            </div>
            <div className="text-slate-300 font-mono text-xs">
              <span className="text-white font-bold">{currentLevelXP}</span> / 100 XP
              <span className="text-slate-400 ml-1.5">
                ({xpNeededForNextLevel} XP remaining)
              </span>
            </div>
          </div>

          {/* Progress Bar Container with Milestones */}
          <div className="relative w-full h-3.5 bg-slate-950/60 rounded-full overflow-hidden p-0.5 ring-1 ring-white/20">
            {/* Milestone Markers */}
            <div className="absolute inset-0 flex justify-between px-1/4 pointer-events-none z-10">
              <div className="w-[1px] h-full bg-white/20" style={{ left: '25%', position: 'absolute' }} />
              <div className="w-[1px] h-full bg-white/20" style={{ left: '50%', position: 'absolute' }} />
              <div className="w-[1px] h-full bg-white/20" style={{ left: '75%', position: 'absolute' }} />
            </div>

            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-400 via-indigo-400 to-amber-300 transition-all duration-700 ease-out relative"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute inset-0 shimmer-bar-active rounded-full" />
            </div>
          </div>
        </div>
      </TiltCard>

      {/* 4 KEY STATISTICS CARDS (Token-Based Responsive Surfaces) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1: Total XP */}
        <TiltCard
          maxTilt={2}
          className="group rounded-2xl p-4 md:p-5 bg-cq-surface border border-cq-border shadow-xs hover:border-cq-borderHover"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-cq-muted uppercase tracking-wider block">
                Total XP
              </span>
              <span className="text-2xl md:text-3xl font-extrabold text-cq-text mt-1 font-mono block transition-transform duration-200 group-hover:scale-105">
                {totalXP}
              </span>
              <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium mt-0.5 inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                All-time earned
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 transition-transform duration-200 group-hover:rotate-6 group-hover:scale-110">
              <Sparkles className="w-6 h-6" />
            </div>
          </div>
        </TiltCard>

        {/* Stat 2: Active Quests */}
        <TiltCard
          maxTilt={2}
          className="group rounded-2xl p-4 md:p-5 bg-cq-surface border border-cq-border shadow-xs hover:border-cq-borderHover"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-cq-muted uppercase tracking-wider block">
                Active Quests
              </span>
              <span className="text-2xl md:text-3xl font-extrabold text-cq-text mt-1 font-mono block transition-transform duration-200 group-hover:scale-105">
                {activeTasks.length}
              </span>
              <span className="text-[11px] text-blue-600 dark:text-blue-400 font-medium mt-0.5 inline-flex items-center gap-1">
                <CheckSquare className="w-3 h-3 text-blue-500" />
                Tasks in progress
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-800/60 flex items-center justify-center text-blue-600 dark:text-blue-400 transition-transform duration-200 group-hover:rotate-6 group-hover:scale-110">
              <CheckSquare className="w-6 h-6" />
            </div>
          </div>
        </TiltCard>

        {/* Stat 3: Completed Quests */}
        <TiltCard
          maxTilt={2}
          className="group rounded-2xl p-4 md:p-5 bg-cq-surface border border-cq-border shadow-xs hover:border-cq-borderHover"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-cq-muted uppercase tracking-wider block">
                Completed
              </span>
              <span className="text-2xl md:text-3xl font-extrabold text-cq-text mt-1 font-mono block transition-transform duration-200 group-hover:scale-105">
                {completedTasks.length}
              </span>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                Quests cleared
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 transition-transform duration-200 group-hover:rotate-6 group-hover:scale-110">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>
        </TiltCard>

        {/* Stat 4: Daily Streak */}
        <TiltCard
          maxTilt={2}
          className="group rounded-2xl p-4 md:p-5 bg-cq-surface border border-amber-200/80 dark:border-amber-800/60 shadow-xs hover:border-amber-400"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-cq-muted uppercase tracking-wider block">
                  Daily Streak
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.2 bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 rounded font-mono">
                  1.2x XP
                </span>
              </div>
              <span className="text-2xl md:text-3xl font-extrabold text-cq-text mt-1 font-mono block transition-transform duration-200 group-hover:scale-105">
                {streak} Days
              </span>
              <button
                onClick={handleClaimBonus}
                disabled={dailyBonusClaimed}
                className={`interactive-btn mt-1 text-[11px] font-bold px-2.5 py-0.5 rounded-lg transition cursor-pointer ${
                  dailyBonusClaimed
                    ? 'bg-cq-secondary text-cq-muted'
                    : 'bg-amber-500 hover:bg-amber-600 text-white shadow-xs'
                }`}
              >
                {dailyBonusClaimed ? 'Claimed ✓' : '+15 Bonus'}
              </button>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 transition-transform duration-200 group-hover:scale-115 group-hover:-rotate-6">
              <Flame className="w-6 h-6 animate-pulse" />
            </div>
          </div>
        </TiltCard>
      </div>

      {/* QUESTS SECTION (MAIN WORKSPACE) */}
      <div className="space-y-4">
        {/* Controls: Title + Search + Create Button */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-cq-text tracking-tight">
                Active Campus Quests
              </h3>
              <span className="text-xs px-2.5 py-0.5 bg-cq-accentSoft text-cq-accentText rounded-full font-mono font-bold border border-cq-border">
                {filteredActiveTasks.length} Available
              </span>
            </div>
            <p className="text-xs text-cq-muted mt-0.5">
              Complete your daily tasks to claim XP, level up your character, and climb campus rankings.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64 group/search">
              <Search className="w-4 h-4 text-cq-muted group-focus-within/search:text-indigo-500 transition-colors absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search quests by title..."
                className="w-full pl-9 pr-3 py-2 bg-cq-secondary border border-cq-border rounded-xl text-xs text-cq-text placeholder-cq-subtle focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 shadow-xs transition"
              />
            </div>

            {/* Create Quest Button */}
            <button
              onClick={() => {
                playClickSound();
                onOpenCreateModal();
              }}
              className="interactive-btn flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm hover:shadow transition cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>New Quest</span>
            </button>
          </div>
        </div>

        {/* Category Filter Pills & Urgency Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <Filter className="w-3.5 h-3.5 text-cq-muted mr-1 shrink-0" />
            {CATEGORIES.map((cat) => {
              const count =
                cat === 'All'
                  ? activeTasks.length
                  : activeTasks.filter((t) => t.category === cat).length;

              return (
                <button
                  key={cat}
                  onClick={() => {
                    playClickSound();
                    setSelectedCategory(cat);
                  }}
                  className={`interactive-btn px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white shadow-xs font-bold'
                      : 'bg-cq-surface text-cq-muted hover:text-cq-text hover:bg-cq-hover border border-cq-border'
                  }`}
                >
                  <span>{cat}</span>
                  <span className={`text-[10px] font-mono ${selectedCategory === cat ? 'text-indigo-100' : 'text-cq-subtle'}`}>
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Urgency Filter */}
          <div className="flex items-center gap-1 text-xs shrink-0">
            <span className="text-cq-muted text-[11px] mr-1 hidden sm:inline">Filter:</span>
            {['All', 'Urgent', 'Due Soon'].map((u) => (
              <button
                key={u}
                onClick={() => setUrgencyFilter(u)}
                className={`interactive-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                  urgencyFilter === u
                    ? 'bg-cq-accentSoft text-cq-accentText border border-cq-border font-bold'
                    : 'text-cq-muted hover:text-cq-text'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        {/* Active Quest Grid */}
        {filteredActiveTasks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
            {filteredActiveTasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onComplete={onCompleteTask}
                onDelete={handleRequestDelete}
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-16 px-4 rounded-3xl border border-dashed border-cq-border bg-cq-surface/80 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3 border border-emerald-100 dark:border-emerald-800/60">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-base font-bold text-cq-text">
              {searchQuery ? 'No matching quests found' : 'All Quests Completed!'}
            </h4>
            <p className="text-xs text-cq-muted mt-1 max-w-sm mx-auto">
              {searchQuery
                ? `No tasks match "${searchQuery}". Try a different keyword or category.`
                : 'You have cleared all active quests in this category. Take a break or deploy a new quest to earn more XP!'}
            </p>
            <button
              onClick={onOpenCreateModal}
              className="interactive-btn mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create New Quest</span>
            </button>
          </div>
        )}

        {/* Completed Quests Archive */}
        {completedTasks.length > 0 && (
          <div className="pt-8 border-t border-cq-border">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-cq-muted flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Completed Quests ({completedTasks.length})
              </h4>
              <span className="text-[11px] text-cq-subtle font-mono font-medium">
                +{completedTasks.reduce((acc, t) => acc + (t.difficulty === 'Hard' ? 50 : t.difficulty === 'Medium' ? 25 : 10), 0)} XP Total Earned
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 opacity-80">
              {completedTasks.slice(0, 6).map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onComplete={onCompleteTask}
                  onDelete={handleRequestDelete}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Themed Quest Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={!!taskPendingDelete}
        task={taskPendingDelete}
        onClose={() => !isDeleting && setTaskPendingDelete(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
