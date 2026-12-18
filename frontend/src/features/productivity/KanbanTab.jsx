import React, { useState, useMemo } from 'react';
import { Search, ArrowRight, ArrowLeft, Calendar, X } from 'lucide-react';
import { apiRequest } from '../../utils/api';

const COLUMNS = ['Pending', 'In Progress', 'Completed', 'Archived'];

export default function KanbanTab({ tasks = [], onRefresh, onToast }) {
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [draggedId, setDraggedId] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      const p = t.priority || t.urgency || 'Normal';
      if (priorityFilter !== 'All' && p !== priorityFilter) return false;
      if (q && !t.title.toLowerCase().includes(q) && !(t.subject || '').toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, search, priorityFilter]);

  const moveTask = async (task, targetStatus) => {
    const currentStatus = task.status || (task.completed ? 'Completed' : 'Pending');
    if (currentStatus === targetStatus) return;

    try {
      if (targetStatus === 'Completed') {
        await apiRequest(`/api/tasks/${task._id}/complete`, { method: 'PATCH' });
      } else if (currentStatus === 'Completed' && (targetStatus === 'Pending' || targetStatus === 'In Progress')) {
        await apiRequest(`/api/tasks/${task._id}/reopen`, { method: 'PATCH' });
        if (targetStatus === 'In Progress') {
          await apiRequest(`/api/tasks/${task._id}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: 'In Progress' }),
          });
        }
      } else {
        await apiRequest(`/api/tasks/${task._id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: targetStatus }),
        });
      }
      await onRefresh?.();
      onToast?.(`Moved "${task.title}" to ${targetStatus}`, 'success');
    } catch (err) {
      onToast?.(err.message || 'Could not move quest', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="cq-surface rounded-3xl p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-3.5 h-3.5 text-cq-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter board quests..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-cq-secondary border border-cq-border text-xs"
          />
        </div>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="px-3 py-1.5 rounded-xl bg-cq-secondary border border-cq-border text-xs font-semibold">
          {['All', 'Urgent', 'Due Soon', 'Normal', 'Low'].map((p) => (
            <option key={p} value={p}>Priority: {p}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {COLUMNS.map((col, colIdx) => {
          const colTasks = filtered.filter((t) => (t.status || (t.completed ? 'Completed' : 'Pending')) === col);
          return (
            <div
              key={col}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                const t = tasks.find((x) => x._id === draggedId);
                if (t) moveTask(t, col);
                setDraggedId(null);
              }}
              className="cq-surface rounded-3xl p-4 space-y-3 min-h-[260px]"
            >
              <div className="flex items-center justify-between pb-2 border-b border-cq-border">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-cq-text">{col}</h4>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-cq-secondary text-cq-muted">
                  {colTasks.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {colTasks.map((t) => {
                  const subTotal = (t.subtasks || []).length;
                  const subDone = (t.subtasks || []).filter((s) => s.completed).length;
                  return (
                    <div
                      key={t._id}
                      draggable
                      onDragStart={() => setDraggedId(t._id)}
                      onClick={() => setSelectedTask(t)}
                      className="p-3 rounded-2xl bg-cq-secondary/70 hover:bg-cq-hover border border-cq-border cursor-grab space-y-2"
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                        <span className="text-indigo-600 dark:text-violet-400">{t.category}</span>
                        <span className="text-cq-muted">{t.priority || t.urgency || 'Normal'}</span>
                      </div>
                      <div className="text-xs font-bold text-cq-text leading-snug">{t.title}</div>
                      <div className="flex items-center justify-between text-[10px] text-cq-muted">
                        {t.dueDate ? (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(t.dueDate).toLocaleDateString()}
                          </span>
                        ) : (
                          <span>{t.difficulty}</span>
                        )}
                        {subTotal > 0 && <span>{subDone}/{subTotal} steps</span>}
                      </div>

                      {/* Keyboard & Mobile Column Move Buttons */}
                      <div className="flex items-center justify-between pt-1.5 border-t border-cq-border" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          disabled={colIdx === 0}
                          onClick={() => moveTask(t, COLUMNS[colIdx - 1])}
                          aria-label={`Move ${t.title} left`}
                          className="p-1 rounded-lg hover:bg-cq-surface disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={colIdx === COLUMNS.length - 1}
                          onClick={() => moveTask(t, COLUMNS[colIdx + 1])}
                          aria-label={`Move ${t.title} right`}
                          className="p-1 rounded-lg hover:bg-cq-surface disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md cq-surface rounded-3xl p-6 space-y-3">
            <div className="flex items-start justify-between">
              <h3 className="text-base font-extrabold text-cq-text">{selectedTask.title}</h3>
              <button type="button" onClick={() => setSelectedTask(null)} aria-label="Close quest detail" className="p-1 rounded-lg hover:bg-cq-hover cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-cq-muted">{selectedTask.description || 'No description provided.'}</p>
            <div className="text-xs font-mono text-indigo-600 dark:text-violet-400">
              {selectedTask.category} &bull; {selectedTask.difficulty} &bull; {selectedTask.status || 'Pending'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
