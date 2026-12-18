import React, { useMemo } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Flame,
  GraduationCap,
  Kanban,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';

function getLocalTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function OverviewTab({ overview, tasks = [], onSelectTab }) {
  const todayKey = overview?.todayKey || getLocalTodayKey();
  const todayClasses = overview?.todayClasses || [];
  const upcomingEvents = overview?.upcomingEvents || [];
  const overallAttendance = overview?.overallAttendance || {
    attended: 0,
    total: 0,
    percentage: 100,
    subjectCount: 0,
  };
  const todayFocusMinutes = overview?.todayFocusMinutes || 0;
  const recentNotes = overview?.recentNotes || [];

  const pendingTasks = useMemo(
    () =>
      (tasks || [])
        .filter((t) => !t.completed && !t.isArchived)
        .sort((a, b) => {
          const da = a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
          const db = b.dueDate ? new Date(b.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
          return da - db;
        }),
    [tasks]
  );

  const upcomingTaskDeadlines = useMemo(() => {
    return pendingTasks
      .filter((t) => t.dueDate)
      .slice(0, 5)
      .map((t) => {
        const d = new Date(t.dueDate);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
          d.getDate()
        ).padStart(2, '0')}`;
        return {
          id: t._id,
          title: t.title,
          dateKey: key,
          category: t.category || 'Study',
          overdue: key < todayKey,
          source: 'quest',
        };
      });
  }, [pendingTasks, todayKey]);

  const combinedDeadlines = useMemo(() => {
    const events = upcomingEvents.map((e) => ({
      id: e._id,
      title: e.title,
      dateKey: e.date || e.dateKey || '',
      category: e.category || 'Personal',
      overdue: (e.date || e.dateKey || '') < todayKey,
      source: 'event',
    }));
    return [...events, ...upcomingTaskDeadlines]
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
      .slice(0, 6);
  }, [upcomingEvents, upcomingTaskDeadlines, todayKey]);

  return (
    <div className="space-y-6">
      {/* Top KPI summary row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onSelectTab?.('timetable')}
          className="text-left p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] hover:bg-[var(--cq-hover)] transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[var(--cq-muted)]">Today&apos;s Classes</span>
            <Clock className="w-4 h-4 text-[var(--cq-accentText)]" />
          </div>
          <div className="text-2xl font-bold text-[var(--cq-text)]">{todayClasses.length}</div>
          <div className="text-xs text-[var(--cq-subtle)] mt-1">
            {overview?.todayDay || 'Today'} schedule
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab?.('attendance')}
          className="text-left p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] hover:bg-[var(--cq-hover)] transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[var(--cq-muted)]">Overall Attendance</span>
            <GraduationCap className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-[var(--cq-text)]">
            {overallAttendance.total > 0 ? `${overallAttendance.percentage}%` : '—'}
          </div>
          <div className="text-xs text-[var(--cq-subtle)] mt-1">
            {overallAttendance.attended}/{overallAttendance.total} classes ({overallAttendance.subjectCount}{' '}
            subjects)
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab?.('focus')}
          className="text-left p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] hover:bg-[var(--cq-hover)] transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[var(--cq-muted)]">Today&apos;s Focus</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-[var(--cq-text)]">{todayFocusMinutes}m</div>
          <div className="text-xs text-[var(--cq-subtle)] mt-1">Deep study logged today</div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab?.('kanban')}
          className="text-left p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] hover:bg-[var(--cq-hover)] transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[var(--cq-muted)]">Pending Tasks</span>
            <Kanban className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold text-[var(--cq-text)]">{pendingTasks.length}</div>
          <div className="text-xs text-[var(--cq-subtle)] mt-1">Active academic quests</div>
        </button>
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Classes */}
        <div className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--cq-text)] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--cq-accentText)]" />
              Today&apos;s Classes
            </h3>
            <button
              type="button"
              onClick={() => onSelectTab?.('timetable')}
              className="text-xs font-medium text-[var(--cq-accentText)] hover:underline flex items-center gap-1"
            >
              Timetable <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {todayClasses.length === 0 ? (
            <div className="text-sm text-[var(--cq-muted)] py-6 text-center">
              No classes scheduled for {overview?.todayDay || 'today'}.
            </div>
          ) : (
            <div className="space-y-2.5">
              {todayClasses.map((slot) => (
                <div
                  key={slot._id}
                  className="p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-2.5 h-8 rounded-full shrink-0"
                      style={{ backgroundColor: slot.color || '#6366f1' }}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[var(--cq-text)] truncate">
                        {slot.subjectName}
                      </div>
                      <div className="text-xs text-[var(--cq-muted)] truncate">
                        {slot.type?.toUpperCase()} {slot.classroom ? `• ${slot.classroom}` : ''}{' '}
                        {slot.faculty ? `• ${slot.faculty}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-mono font-medium text-[var(--cq-text)] shrink-0">
                    {slot.startTime} - {slot.endTime}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Deadlines */}
        <div className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--cq-text)] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-rose-500" />
              Upcoming Deadlines &amp; Events
            </h3>
            <button
              type="button"
              onClick={() => onSelectTab?.('calendar')}
              className="text-xs font-medium text-[var(--cq-accentText)] hover:underline flex items-center gap-1"
            >
              Calendar <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {combinedDeadlines.length === 0 ? (
            <div className="text-sm text-[var(--cq-muted)] py-6 text-center">
              No upcoming deadlines or events.
            </div>
          ) : (
            <div className="space-y-2.5">
              {combinedDeadlines.map((item) => (
                <div
                  key={`${item.source}-${item.id}`}
                  className="p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--cq-text)] truncate flex items-center gap-1.5">
                      {item.overdue && <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />}
                      <span className="truncate">{item.title}</span>
                    </div>
                    <div className="text-xs text-[var(--cq-muted)] capitalize">
                      {item.source === 'quest' ? 'Quest deadline' : item.category}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-medium px-2 py-1 rounded-lg shrink-0 ${
                      item.overdue
                        ? 'bg-rose-500/15 text-rose-500'
                        : 'bg-[var(--cq-accentSoft)] text-[var(--cq-accentText)]'
                    }`}
                  >
                    {item.dateKey}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Notes */}
        <div className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--cq-text)] flex items-center gap-2">
              <FileText className="w-4 h-4 text-sky-500" />
              Recent Notes
            </h3>
            <button
              type="button"
              onClick={() => onSelectTab?.('notes')}
              className="text-xs font-medium text-[var(--cq-accentText)] hover:underline flex items-center gap-1"
            >
              Notes <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {recentNotes.length === 0 ? (
            <div className="text-sm text-[var(--cq-muted)] py-6 text-center">
              No notes created yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentNotes.map((note) => (
                <button
                  key={note._id}
                  type="button"
                  onClick={() => onSelectTab?.('notes')}
                  className="w-full text-left p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] hover:bg-[var(--cq-hover)] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[var(--cq-text)] truncate">
                      {note.title || 'Untitled note'}
                    </span>
                    <span className="text-[11px] text-[var(--cq-subtle)] shrink-0">
                      {note.subjectName || 'General'}
                    </span>
                  </div>
                  {note.content && (
                    <p className="text-xs text-[var(--cq-muted)] mt-1 line-clamp-1">{note.content}</p>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Pending Academic Tasks */}
        <div className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--cq-text)] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Pending Academic Tasks
            </h3>
            <button
              type="button"
              onClick={() => onSelectTab?.('kanban')}
              className="text-xs font-medium text-[var(--cq-accentText)] hover:underline flex items-center gap-1"
            >
              Kanban Board <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {pendingTasks.length === 0 ? (
            <div className="text-sm text-[var(--cq-muted)] py-6 text-center">
              All caught up! No pending tasks.
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingTasks.slice(0, 5).map((task) => (
                <div
                  key={task._id}
                  className="p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--cq-text)] truncate">
                      {task.title}
                    </div>
                    <div className="text-xs text-[var(--cq-muted)]">
                      {task.category || 'Study'} • {task.priority || 'medium'} priority
                    </div>
                  </div>
                  <span className="text-xs font-medium px-2 py-1 rounded-lg bg-[var(--cq-accentSoft)] text-[var(--cq-accentText)] shrink-0">
                    {task.status === 'in-progress' ? 'In Progress' : 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
