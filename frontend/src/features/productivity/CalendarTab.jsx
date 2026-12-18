import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalIcon, Trash2, Bell, X } from 'lucide-react';
import { apiRequest } from '../../utils/api';

function toLocalKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const CAT_COLORS = {
  Exam: '#e11d48',
  Assignment: '#4f46e5',
  Project: '#7c3aed',
  Personal: '#059669',
  Class: '#0284c7',
};

export default function CalendarTab({ tasks = [], subjects = [], onToast }) {
  const [events, setEvents] = useState([]);
  const [viewMode, setViewMode] = useState('month'); // 'month' | 'week'
  const [cursor, setCursor] = useState(() => new Date());
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Exam');
  const [date, setDate] = useState(() => toLocalKey(new Date()));
  const [startTime, setStartTime] = useState('09:00');
  const [reminderMinutes, setReminderMinutes] = useState(30);
  const [description, setDescription] = useState('');

  const loadEvents = async () => {
    try {
      const res = await apiRequest('/api/productivity/calendar-events');
      if (res.success) setEvents(res.data || []);
    } catch (err) {
      onToast?.(err.message || 'Failed to load calendar events', 'error');
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const todayKey = toLocalKey(new Date());

  // Merge personal events + existing quest deadlines
  const allItems = useMemo(() => {
    const questItems = tasks
      .filter((t) => t.dueDate && t.status !== 'Archived')
      .map((t) => ({
        _id: `quest_${t._id}`,
        isQuest: true,
        title: t.title,
        category: t.category === 'Project' ? 'Project' : 'Assignment',
        date: toLocalKey(t.dueDate),
        startTime: '23:59',
        completed: t.completed,
        description: t.description || `Quest (${t.difficulty})`,
        color: t.completed ? '#10b981' : CAT_COLORS.Assignment,
      }));

    const personalItems = events.map((e) => ({
      ...e,
      isQuest: false,
      color: e.color || CAT_COLORS[e.category] || '#4f46e5',
    }));

    return [...personalItems, ...questItems];
  }, [events, tasks]);

  const upcomingItems = useMemo(() => {
    return [...allItems]
      .filter((i) => !i.completed)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 6);
  }, [allItems]);

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const res = await apiRequest('/api/productivity/calendar-events', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          category,
          date,
          startTime,
          reminderMinutes: Number(reminderMinutes),
          description: description.trim(),
          color: CAT_COLORS[category] || '#4f46e5',
        }),
      });
      if (res.success) {
        setEvents((prev) => [...prev, res.data]);
        setTitle('');
        setDescription('');
        setShowAdd(false);
        onToast?.('Calendar event added!', 'success');
      }
    } catch (err) {
      onToast?.(err.message || 'Could not save event', 'error');
    }
  };

  const handleDeleteEvent = async (id) => {
    try {
      await apiRequest(`/api/productivity/calendar-events/${id}`, { method: 'DELETE' });
      setEvents((prev) => prev.filter((ev) => ev._id !== id));
      setSelectedEvent(null);
      onToast?.('Event deleted.', 'success');
    } catch (err) {
      onToast?.(err.message || 'Could not delete event', 'error');
    }
  };

  // Build calendar cells
  const cells = useMemo(() => {
    if (viewMode === 'week') {
      const start = new Date(cursor);
      const day = start.getDay();
      const diff = day === 0 ? -6 : 1 - day;
      start.setDate(start.getDate() + diff);
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return { date: d, key: toLocalKey(d), inMonth: true };
      });
    }

    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const startOffset = first.getDay() === 0 ? 6 : first.getDay() - 1;
    const gridStart = new Date(first);
    gridStart.setDate(first.getDate() - startOffset);

    return Array.from({ length: 35 }, (_, i) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      return {
        date: d,
        key: toLocalKey(d),
        inMonth: d.getMonth() === cursor.getMonth(),
      };
    });
  }, [cursor, viewMode]);

  const shiftPeriod = (dir) => {
    const next = new Date(cursor);
    if (viewMode === 'week') next.setDate(next.getDate() + dir * 7);
    else next.setMonth(next.getMonth() + dir);
    setCursor(next);
  };

  return (
    <div className="space-y-5">
      {/* Header Controls */}
      <div className="cq-surface rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => shiftPeriod(-1)} aria-label="Previous period" className="p-2 rounded-xl bg-cq-secondary hover:bg-cq-hover cursor-pointer">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h3 className="text-base font-extrabold text-cq-text min-w-[150px] text-center">
            {cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
          </h3>
          <button type="button" onClick={() => shiftPeriod(1)} aria-label="Next period" className="p-2 rounded-xl bg-cq-secondary hover:bg-cq-hover cursor-pointer">
            <ChevronRight className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => setCursor(new Date())} className="px-3 py-1.5 rounded-xl bg-cq-secondary hover:bg-cq-hover text-xs font-bold cursor-pointer">
            Today
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-cq-secondary p-1 rounded-xl border border-cq-border">
            {['month', 'week'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={`px-3 py-1 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                  viewMode === m ? 'bg-cq-surface text-cq-text shadow-xs' : 'text-cq-muted'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="interactive-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={handleSaveEvent} className="cq-surface rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-6 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Event title (e.g. DBMS Midterm Exam)"
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs"
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs">
            {Object.keys(CAT_COLORS).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs" />
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs" />
          <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer">
            Save
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Calendar Grid */}
        <div className="xl:col-span-9 cq-surface rounded-3xl p-4 overflow-x-auto">
          <div className="grid grid-cols-7 gap-1.5 min-w-[560px]">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d} className="text-[11px] font-bold uppercase text-cq-muted text-center py-1">
                {d}
              </div>
            ))}
            {cells.map((cell) => {
              const dayEvents = allItems.filter((i) => i.date === cell.key);
              const isToday = cell.key === todayKey;
              return (
                <div
                  key={cell.key}
                  className={`min-h-[84px] p-1.5 rounded-xl border text-left ${
                    isToday
                      ? 'border-indigo-500 bg-cq-accentSoft/40'
                      : cell.inMonth
                      ? 'border-cq-border bg-cq-surface'
                      : 'border-cq-border/40 bg-cq-secondary/40 opacity-60'
                  }`}
                >
                  <div className={`text-[11px] font-bold mb-1 ${isToday ? 'text-indigo-600 dark:text-violet-400' : 'text-cq-muted'}`}>
                    {cell.date.getDate()}
                  </div>
                  <div className="space-y-1">
                    {dayEvents.slice(0, 3).map((ev) => (
                      <button
                        key={ev._id}
                        type="button"
                        onClick={() => setSelectedEvent(ev)}
                        className="w-full text-left px-1.5 py-0.5 rounded text-[10px] font-bold text-white truncate cursor-pointer"
                        style={{ backgroundColor: ev.color }}
                      >
                        {ev.title}
                      </button>
                    ))}
                    {dayEvents.length > 3 && (
                      <div className="text-[9px] font-bold text-cq-muted">+{dayEvents.length - 3} more</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming & Overdue Sidebar */}
        <div className="xl:col-span-3 cq-surface rounded-3xl p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cq-muted flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5 text-amber-500" />
            <span>Upcoming &amp; Deadlines</span>
          </h4>
          {upcomingItems.length === 0 ? (
            <p className="text-xs text-cq-muted">No upcoming events or deadlines.</p>
          ) : (
            <div className="space-y-2">
              {upcomingItems.map((ev) => {
                const overdue = ev.date < todayKey && !ev.completed;
                return (
                  <button
                    key={ev._id}
                    type="button"
                    onClick={() => setSelectedEvent(ev)}
                    className="w-full text-left p-2.5 rounded-2xl bg-cq-secondary/60 hover:bg-cq-hover border border-cq-border cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase" style={{ color: ev.color }}>
                        {ev.category}
                      </span>
                      <span className={`text-[10px] font-mono ${overdue ? 'text-rose-600 font-bold' : 'text-cq-muted'}`}>
                        {overdue ? 'Overdue' : ev.date}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-cq-text truncate mt-0.5">{ev.title}</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md cq-surface rounded-3xl p-6 space-y-3 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: selectedEvent.color }}>
                  {selectedEvent.category}
                </span>
                <h3 className="text-base font-extrabold text-cq-text mt-2">{selectedEvent.title}</h3>
              </div>
              <button type="button" onClick={() => setSelectedEvent(null)} aria-label="Close event details" className="p-1.5 rounded-xl hover:bg-cq-hover cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-cq-muted">
              Date: <strong className="text-cq-text">{selectedEvent.date}</strong> at <strong className="text-cq-text">{selectedEvent.startTime}</strong>
            </p>
            {selectedEvent.description && <p className="text-xs text-cq-text">{selectedEvent.description}</p>}
            {!selectedEvent.isQuest && (
              <div className="pt-3 border-t border-cq-border flex justify-end">
                <button
                  type="button"
                  onClick={() => handleDeleteEvent(selectedEvent._id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 text-xs font-bold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Event</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
