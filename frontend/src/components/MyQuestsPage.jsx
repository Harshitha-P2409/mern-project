import React, { useEffect, useMemo, useState } from 'react';
import HowItWorksButton from '../features/guidance/HowItWorksButton';
import {
  Search,
  Plus,
  LayoutGrid,
  List,
  BookOpen,
  FlaskConical,
  Users,
  Code,
  Award,
  Clock,
  Check,
  RotateCcw,
  Pencil,
  Trash2,
  Calendar,
  X,
  CheckCircle2,
  Archive,
  ArchiveRestore,
  Columns3,
} from 'lucide-react';
import DeleteConfirmModal from './DeleteConfirmModal';
import QuestDetailsDrawer from './QuestDetailsDrawer';
import KanbanTab from '../features/productivity/KanbanTab';
import { playClickSound, playTaskCompleteSound } from '../utils/soundEffects';
import { triggerConfetti } from '../utils/confetti';

const CATEGORIES = ['All', 'Assignment', 'Lab', 'Club', 'Project', 'Study', 'Other'];
const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];
const PRIORITIES = ['All', 'Urgent', 'Due Soon', 'Normal', 'Low'];
const STATUSES = ['Active', 'All', 'Pending', 'In Progress', 'Completed', 'Archived'];

const CATEGORY_META = {
  Assignment: { icon: BookOpen, tint: 'text-indigo-600 dark:text-violet-400 bg-indigo-50 dark:bg-violet-950/50' },
  Lab: { icon: FlaskConical, tint: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/50' },
  Club: { icon: Users, tint: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50' },
  Project: { icon: Code, tint: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/50' },
  Study: { icon: Award, tint: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50' },
  Other: { icon: Clock, tint: 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/60' },
};

const PRIORITY_WEIGHT = { Urgent: 0, 'Due Soon': 1, Normal: 2, Low: 3 };

export default function MyQuestsPage({
  tasks,
  searchQuery,
  onSearchChange,
  initialCategory = 'All',
  initialStatus = 'Active',
  onCompleteTask,
  onReopenTask,
  onArchiveTask,
  onRestoreTask,
  onDeleteTask,
  onEditTask,
  onUpdateTask,
  onOpenCreateModal,
  onRefresh,
}) {
  const [category, setCategory] = useState(initialCategory || 'All');
  const [difficulty, setDifficulty] = useState('All');
  const [priority, setPriority] = useState('All');
  const [statusFilter, setStatusFilter] = useState(initialStatus || 'Active');
  const [sortBy, setSortBy] = useState('deadline'); // 'deadline' | 'priority' | 'newest' | 'xp'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [selectedQuest, setSelectedQuest] = useState(null);
  const [questPendingDelete, setQuestPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [completingId, setCompletingId] = useState(null);

  useEffect(() => {
    if (initialCategory) {
      setCategory(initialCategory);
    }
  }, [initialCategory]);

  useEffect(() => {
    if (initialStatus) {
      setStatusFilter(initialStatus);
    }
  }, [initialStatus]);

  const activeCount = useMemo(
    () => tasks.filter((t) => !t.completed && t.status !== 'Archived').length,
    [tasks]
  );
  const completedCount = useMemo(() => tasks.filter((t) => t.completed).length, [tasks]);

  const hasFilters =
    category !== 'All' ||
    difficulty !== 'All' ||
    priority !== 'All' ||
    statusFilter !== 'Active' ||
    Boolean(searchQuery.trim());

  const clearFilters = () => {
    setCategory('All');
    setDifficulty('All');
    setPriority('All');
    setStatusFilter('Active');
    onSearchChange('');
  };

  const filteredQuests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = tasks.filter((t) => {
      if (statusFilter === 'Active' && (t.completed || t.status === 'Archived')) return false;
      if (statusFilter === 'Pending' && (t.completed || (t.status && t.status !== 'Pending'))) return false;
      if (statusFilter === 'In Progress' && t.status !== 'In Progress') return false;
      if (statusFilter === 'Completed' && !t.completed) return false;
      if (statusFilter === 'Archived' && t.status !== 'Archived') return false;

      if (category !== 'All' && t.category !== category) return false;
      if (difficulty !== 'All' && t.difficulty !== difficulty) return false;
      const p = t.priority || t.urgency || 'Normal';
      if (priority !== 'All' && p !== priority) return false;

      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !(t.subject || '').toLowerCase().includes(q) &&
        !(t.description || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'deadline') {
        if (a.dueDate && b.dueDate) return new Date(a.dueDate) - new Date(b.dueDate);
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      if (sortBy === 'priority') {
        const pa = PRIORITY_WEIGHT[a.priority || a.urgency || 'Normal'] ?? 2;
        const pb = PRIORITY_WEIGHT[b.priority || b.urgency || 'Normal'] ?? 2;
        return pa - pb;
      }
      if (sortBy === 'xp') {
        const xa = a.xpReward ?? (a.difficulty === 'Hard' ? 50 : a.difficulty === 'Medium' ? 25 : 10);
        const xb = b.xpReward ?? (b.difficulty === 'Hard' ? 50 : b.difficulty === 'Medium' ? 25 : 10);
        return xb - xa;
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [tasks, searchQuery, statusFilter, category, difficulty, priority, sortBy]);

  const handleComplete = async (e, taskId) => {
    e.stopPropagation();
    if (completingId) return;
    setCompletingId(taskId);
    try {
      await onCompleteTask(taskId);
      playTaskCompleteSound();
      triggerConfetti(0.5, 0.6, 40);
    } finally {
      setCompletingId(null);
    }
  };

  const handleConfirmDelete = async (taskId) => {
    setIsDeleting(true);
    try {
      await onDeleteTask(taskId);
      setQuestPendingDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleSubtask = async (quest, idx) => {
    const updatedSubtasks = quest.subtasks.map((s, i) =>
      i === idx ? { title: s.title, completed: !s.completed } : { title: s.title, completed: s.completed }
    );
    await onUpdateTask(quest._id, { subtasks: updatedSubtasks });
    setSelectedQuest((prev) => (prev && prev._id === quest._id ? { ...prev, subtasks: updatedSubtasks } : prev));
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      {/* Header Summary & Actions */}
      <div className="cq-surface rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-cq-text">Academic Quest Log</h2>
          <p className="text-xs text-cq-muted mt-0.5">
            <span className="font-bold text-cq-text">{activeCount}</span> active &bull;{' '}
            <span className="font-bold text-emerald-600 dark:text-emerald-400">{completedCount}</span> completed
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <HowItWorksButton topicId="quests" />
          <div className="flex items-center bg-cq-secondary p-1 rounded-xl border border-cq-border">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-1.5 rounded-lg cursor-pointer transition ${
                viewMode === 'grid' ? 'bg-cq-surface text-cq-text shadow-xs' : 'text-cq-muted'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-1.5 rounded-lg cursor-pointer transition ${
                viewMode === 'list' ? 'bg-cq-surface text-cq-text shadow-xs' : 'text-cq-muted'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('board')}
              aria-label="Board view"
              title="Kanban Board"
              className={`p-1.5 rounded-lg cursor-pointer transition ${
                viewMode === 'board' ? 'bg-cq-surface text-cq-text shadow-xs' : 'text-cq-muted'
              }`}
            >
              <Columns3 className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              playClickSound();
              onOpenCreateModal();
            }}
            className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 dark:hover:bg-violet-500 text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Quest</span>
          </button>
        </div>
      </div>

      {/* Filters & Sorting Bar */}
      <div className="cq-surface rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-cq-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search title, subject, or notes..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs text-cq-text focus:outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-medium text-cq-text cursor-pointer"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                Status: {s}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            aria-label="Filter by difficulty"
            className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-medium text-cq-text cursor-pointer"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                Difficulty: {d}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            aria-label="Filter by priority"
            className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-medium text-cq-text cursor-pointer"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                Priority: {p}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort quests"
            className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-medium text-cq-text cursor-pointer"
          >
            <option value="deadline">Sort: Nearest Deadline</option>
            <option value="priority">Sort: Priority</option>
            <option value="xp">Sort: Highest XP</option>
            <option value="newest">Sort: Newest</option>
          </select>
        </div>

        {/* Category Pills + Clear Filters */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  category === cat
                    ? 'bg-indigo-600 dark:bg-violet-600 text-white'
                    : 'bg-cq-secondary text-cq-muted hover:text-cq-text'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Quests Board, Grid, or List */}
      {viewMode === 'board' ? (
        <KanbanTab tasks={tasks} onRefresh={onRefresh} />
      ) : filteredQuests.length > 0 ? (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'
              : 'space-y-2.5'
          }
        >
          {filteredQuests.map((quest) => {
            const meta = CATEGORY_META[quest.category] || CATEGORY_META.Other;
            const Icon = meta.icon;
            const p = quest.priority || quest.urgency || 'Normal';
            const xp = quest.xpReward ?? (quest.difficulty === 'Hard' ? 50 : quest.difficulty === 'Medium' ? 25 : 10);
            const coins = quest.coinReward ?? (quest.difficulty === 'Hard' ? 30 : quest.difficulty === 'Medium' ? 15 : 5);
            const subDone = Array.isArray(quest.subtasks) ? quest.subtasks.filter((s) => s.completed).length : 0;
            const subTotal = Array.isArray(quest.subtasks) ? quest.subtasks.length : 0;

            return (
              <div
                key={quest._id}
                onClick={() => setSelectedQuest(quest)}
                className={`cq-surface rounded-2xl p-4 cursor-pointer transition hover:border-cq-borderHover ${
                  quest.completed ? 'opacity-70' : ''
                } ${viewMode === 'list' ? 'flex items-center justify-between gap-4' : 'flex flex-col justify-between gap-3'}`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    disabled={quest.completed || completingId === quest._id}
                    onClick={(e) => handleComplete(e, quest._id)}
                    aria-label={quest.completed ? 'Completed' : `Complete ${quest.title}`}
                    className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition ${
                      quest.completed
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-cq-border hover:border-emerald-500 bg-cq-secondary cursor-pointer'
                    }`}
                  >
                    {quest.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold ${meta.tint}`}>
                        <Icon className="w-3 h-3" />
                        {quest.category}
                      </span>
                      {p === 'Urgent' && !quest.completed && (
                        <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                          Urgent
                        </span>
                      )}
                    </div>

                    <h3
                      className={`text-sm font-bold leading-snug ${
                        quest.completed ? 'line-through text-cq-muted font-normal' : 'text-cq-text'
                      }`}
                    >
                      {quest.title}
                    </h3>

                    <div className="flex items-center gap-2 text-[11px] text-cq-muted mt-1 flex-wrap">
                      <span>{quest.difficulty}</span>
                      {quest.subject && (
                        <>
                          <span>&bull;</span>
                          <span className="truncate max-w-[120px]">{quest.subject}</span>
                        </>
                      )}
                      {quest.dueDate && (
                        <>
                          <span>&bull;</span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(quest.dueDate).toLocaleDateString()}
                          </span>
                        </>
                      )}
                      {subTotal > 0 && (
                        <>
                          <span>&bull;</span>
                          <span>{subDone}/{subTotal} steps</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Row */}
                <div className={`flex items-center justify-between gap-3 ${viewMode === 'grid' ? 'pt-2.5 border-t border-cq-border' : 'shrink-0'}`}>
                  <span className="text-xs font-mono font-bold text-indigo-600 dark:text-violet-400">
                    +{xp} XP &bull; <span className="text-amber-600 dark:text-amber-400">+{coins}c</span>
                  </span>

                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    {quest.status === 'Archived' ? (
                      <button
                        type="button"
                        onClick={() => onRestoreTask && onRestoreTask(quest._id)}
                        title="Restore Quest"
                        aria-label={`Restore quest: ${quest.title}`}
                        className="p-1.5 rounded-lg text-cq-muted hover:text-indigo-600 hover:bg-cq-hover cursor-pointer"
                      >
                        <ArchiveRestore className="w-3.5 h-3.5" />
                      </button>
                    ) : quest.completed ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onReopenTask(quest._id)}
                          title="Reopen Quest"
                          aria-label={`Reopen quest: ${quest.title}`}
                          className="p-1.5 rounded-lg text-cq-muted hover:text-indigo-600 hover:bg-cq-hover cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onArchiveTask && onArchiveTask(quest._id)}
                          title="Archive Quest"
                          aria-label={`Archive quest: ${quest.title}`}
                          className="p-1.5 rounded-lg text-cq-muted hover:text-amber-600 hover:bg-cq-hover cursor-pointer"
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onEditTask(quest)}
                          title="Edit Quest"
                          aria-label={`Edit quest: ${quest.title}`}
                          className="p-1.5 rounded-lg text-cq-muted hover:text-indigo-600 hover:bg-cq-hover cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onArchiveTask && onArchiveTask(quest._id)}
                          title="Archive Quest"
                          aria-label={`Archive quest: ${quest.title}`}
                          className="p-1.5 rounded-lg text-cq-muted hover:text-amber-600 hover:bg-cq-hover cursor-pointer"
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setQuestPendingDelete(quest)}
                      title="Delete Quest"
                      aria-label={`Delete quest: ${quest.title}`}
                      className="p-1.5 rounded-lg text-cq-muted hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="cq-surface rounded-3xl py-14 px-6 text-center">
          <CheckCircle2 className="w-11 h-11 text-emerald-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-cq-text">
            {hasFilters ? 'No quests match your filters' : 'No quests yet'}
          </h3>
          <p className="text-xs text-cq-muted mt-1 max-w-sm mx-auto">
            {hasFilters
              ? 'Try clearing or adjusting your search and filters.'
              : 'Deploy your first academic quest to start tracking progress and earning rewards.'}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 rounded-xl bg-cq-secondary text-xs font-bold text-cq-text cursor-pointer"
              >
                Clear Filters
              </button>
            )}
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Quest</span>
            </button>
          </div>
        </div>
      )}

      {/* Details Drawer */}
      <QuestDetailsDrawer
        quest={selectedQuest}
        onClose={() => setSelectedQuest(null)}
        onComplete={onCompleteTask}
        onReopen={onReopenTask}
        onEdit={onEditTask}
        onDelete={(q) => setQuestPendingDelete(q)}
        onToggleSubtask={handleToggleSubtask}
      />

      {/* Delete Confirmation */}
      <DeleteConfirmModal
        isOpen={!!questPendingDelete}
        task={questPendingDelete}
        onClose={() => !isDeleting && setQuestPendingDelete(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
