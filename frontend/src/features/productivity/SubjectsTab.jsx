import React, { useState } from 'react';
import { Plus, Trash2, BookOpen } from 'lucide-react';
import { apiRequest } from '../../utils/api';

export default function SubjectsTab({ subjects = [], onReloadSubjects, onToast }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [semester, setSemester] = useState('');
  const [faculty, setFaculty] = useState('');
  const [color, setColor] = useState('#4f46e5');
  const [attendanceTarget, setAttendanceTarget] = useState(75);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await apiRequest('/api/productivity/subjects', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          code: code.trim(),
          semester: semester.trim(),
          faculty: faculty.trim(),
          color,
          attendanceTarget: Number(attendanceTarget),
        }),
      });
      setName('');
      setCode('');
      setSemester('');
      setFaculty('');
      await onReloadSubjects?.();
      onToast?.('Subject added!', 'success');
    } catch (err) {
      onToast?.(err.message || 'Could not add subject', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/api/productivity/subjects/${id}`, { method: 'DELETE' });
      await onReloadSubjects?.();
    } catch (err) {
      onToast?.(err.message || 'Could not delete subject', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleAdd} className="cq-surface rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-6 gap-3">
        <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Subject Name *" className="sm:col-span-2 px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs" />
        <input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code (CS301)" className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs" />
        <input type="text" value={semester} onChange={(e) => setSemester(e.target.value)} placeholder="Semester" className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs" />
        <input type="text" value={faculty} onChange={(e) => setFaculty(e.target.value)} placeholder="Faculty" className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs" />
        <div className="flex items-center gap-2">
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Subject color" className="w-9 h-9 rounded-lg cursor-pointer" />
          <input type="number" min={1} max={100} value={attendanceTarget} onChange={(e) => setAttendanceTarget(e.target.value)} title="Attendance Target %" className="w-14 px-2 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs" />
          <button type="submit" className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer">
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.map((sub) => (
          <div key={sub._id} className="cq-surface rounded-2xl p-4 border-l-4 flex items-start justify-between gap-3" style={{ borderLeftColor: sub.color }}>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" style={{ color: sub.color }} />
                <h4 className="text-sm font-extrabold text-cq-text">{sub.name}</h4>
              </div>
              <p className="text-xs text-cq-muted">
                {[sub.code, sub.semester, sub.faculty].filter(Boolean).join(' • ') || 'No extra metadata'}
              </p>
              <span className="inline-block text-[10px] font-mono font-bold text-indigo-600 dark:text-violet-400">
                Attendance Target: {sub.attendanceTarget}%
              </span>
            </div>
            <button type="button" onClick={() => handleDelete(sub._id)} aria-label={`Delete ${sub.name}`} className="text-cq-muted hover:text-rose-500 cursor-pointer">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
