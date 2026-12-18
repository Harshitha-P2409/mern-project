import React, { useState, useEffect } from 'react';
import { Plus, Check, X, History, Trash2 } from 'lucide-react';
import { apiRequest } from '../../utils/api';

function ProgressRing({ percentage, color = '#4f46e5', meetsTarget = true }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, percentage)) / 100) * c;
  return (
    <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
      <svg viewBox="0 0 64 64" className="w-16 h-16 -rotate-90" aria-hidden="true">
        <circle cx="32" cy="32" r={r} fill="none" strokeWidth="5" className="stroke-cq-secondary" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          stroke={meetsTarget ? color : '#e11d48'}
        />
      </svg>
      <span className="absolute text-xs font-extrabold font-mono text-cq-text">{Math.round(percentage)}%</span>
    </div>
  );
}

export default function AttendanceTab({ subjects = [], onToast }) {
  const [data, setData] = useState({ records: [], overall: { attended: 0, total: 0, percentage: 0 } });
  const [showAdd, setShowAdd] = useState(false);
  const [subjectName, setSubjectName] = useState('');
  const [targetPercent, setTargetPercent] = useState(75);
  const [attendedCount, setAttendedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [historyModal, setHistoryModal] = useState(null);

  const loadAttendance = async () => {
    try {
      const res = await apiRequest('/api/productivity/attendance');
      if (res.success && res.data) setData(res.data);
    } catch (err) {
      onToast?.(err.message || 'Failed to load attendance', 'error');
    }
  };

  useEffect(() => {
    loadAttendance();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!subjectName.trim()) return;
    try {
      await apiRequest('/api/productivity/attendance', {
        method: 'POST',
        body: JSON.stringify({
          subjectName: subjectName.trim(),
          targetPercent: Number(targetPercent),
          attendedCount: Number(attendedCount),
          totalCount: Number(totalCount),
        }),
      });
      setSubjectName('');
      setAttendedCount(0);
      setTotalCount(0);
      setShowAdd(false);
      await loadAttendance();
      onToast?.('Subject attendance added!', 'success');
    } catch (err) {
      onToast?.(err.message || 'Could not add attendance', 'error');
    }
  };

  const handleMark = async (id, status) => {
    try {
      const res = await apiRequest(`/api/productivity/attendance/${id}/mark`, {
        method: 'POST',
        body: JSON.stringify({ status }),
      });
      if (res.success) {
        await loadAttendance();
        if (historyModal?._id === id) setHistoryModal(res.data);
      }
    } catch (err) {
      onToast?.(err.message || 'Could not mark attendance', 'error');
    }
  };

  const handleToggleHistoryEntry = async (recordId, entry) => {
    const nextStatus = entry.status === 'present' ? 'absent' : 'present';
    try {
      const res = await apiRequest(`/api/productivity/attendance/${recordId}/history/${entry._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.success) {
        setHistoryModal(res.data);
        await loadAttendance();
      }
    } catch (err) {
      onToast?.(err.message || 'Could not update entry', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/api/productivity/attendance/${id}`, { method: 'DELETE' });
      await loadAttendance();
    } catch (err) {
      onToast?.(err.message || 'Could not delete record', 'error');
    }
  };

  return (
    <div className="space-y-5">
      {/* Overall Summary */}
      <div className="cq-surface rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <ProgressRing percentage={data.overall.percentage || 0} meetsTarget={(data.overall.percentage || 0) >= 75} />
          <div>
            <h3 className="text-base font-extrabold text-cq-text">Overall Weighted Attendance</h3>
            <p className="text-xs text-cq-muted mt-0.5">
              {data.overall.attended} / {data.overall.total} classes attended ({data.overall.percentage || 0}%)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Subject</span>
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="cq-surface rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3">
          <input
            type="text"
            required
            list="cq-att-subjects"
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            placeholder="Subject Name"
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs"
          />
          <datalist id="cq-att-subjects">
            {subjects.map((s) => <option key={s._id} value={s.name} />)}
          </datalist>
          <input type="number" min={0} value={attendedCount} onChange={(e) => setAttendedCount(e.target.value)} placeholder="Attended" className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs" />
          <input type="number" min={0} value={totalCount} onChange={(e) => setTotalCount(e.target.value)} placeholder="Total" className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs" />
          <div className="flex gap-2">
            <input type="number" min={1} max={100} value={targetPercent} onChange={(e) => setTargetPercent(e.target.value)} title="Target %" className="w-16 px-2 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs" />
            <button type="submit" className="flex-1 px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer">Save</button>
          </div>
        </form>
      )}

      {/* Subject Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.records.map((rec) => {
          const st = rec.stats || {};
          return (
            <div key={rec._id} className="cq-surface rounded-3xl p-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <ProgressRing percentage={st.percentage || 0} color={rec.color} meetsTarget={st.meetsTarget} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-extrabold text-cq-text truncate">{rec.subjectName}</h4>
                    <button type="button" onClick={() => handleDelete(rec._id)} aria-label={`Delete ${rec.subjectName}`} className="text-cq-muted hover:text-rose-500 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-cq-muted font-mono">
                    {rec.attendedCount} / {rec.totalCount} &bull; Target {rec.targetPercent}%
                  </p>
                  <p className={`text-[11px] font-bold mt-1 ${st.meetsTarget ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {rec.totalCount === 0
                      ? 'No classes recorded yet'
                      : st.impossible100
                      ? '100% target unreachable after absence'
                      : st.meetsTarget
                      ? `Can miss ${st.canMiss} ${st.canMiss === 1 ? 'class' : 'classes'}`
                      : `Attend next ${st.classesNeeded} ${st.classesNeeded === 1 ? 'class' : 'classes'}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-cq-border">
                <button
                  type="button"
                  onClick={() => handleMark(rec._id, 'present')}
                  className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Present</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleMark(rec._id, 'absent')}
                  className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-bold cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Absent</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryModal(rec)}
                  aria-label={`View history for ${rec.subjectName}`}
                  className="p-2 rounded-xl bg-cq-secondary hover:bg-cq-hover text-cq-muted cursor-pointer"
                >
                  <History className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* History Modal */}
      {historyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md cq-surface rounded-3xl p-6 space-y-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-cq-text">{historyModal.subjectName} History</h3>
              <button type="button" onClick={() => setHistoryModal(null)} aria-label="Close history" className="p-1.5 rounded-xl hover:bg-cq-hover cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2">
              {(historyModal.history || []).length === 0 ? (
                <p className="text-xs text-cq-muted">No attendance entries yet.</p>
              ) : (
                historyModal.history.map((h) => (
                  <div key={h._id} className="flex items-center justify-between px-3 py-2 rounded-xl bg-cq-secondary/70 text-xs">
                    <span className="font-mono text-cq-muted">{h.date}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleHistoryEntry(historyModal._id, h)}
                      className={`px-2.5 py-0.5 rounded-lg font-bold capitalize cursor-pointer ${
                        h.status === 'present' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                      }`}
                    >
                      {h.status} (tap to toggle)
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
