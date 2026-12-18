import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, AlertTriangle, Clock } from 'lucide-react';
import { apiRequest } from '../../utils/api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const JS_DAY_MAP = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function toMinutes(t) {
  const [h, m] = String(t || '00:00').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export default function TimetableTab({ subjects = [], onToast }) {
  const [slots, setSlots] = useState([]);
  const [mobileDay, setMobileDay] = useState(() => JS_DAY_MAP[new Date().getDay()]);
  const [showAdd, setShowAdd] = useState(false);

  const [dayOfWeek, setDayOfWeek] = useState('Monday');
  const [subjectName, setSubjectName] = useState('');
  const [faculty, setFaculty] = useState('');
  const [classroom, setClassroom] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [type, setType] = useState('Lecture');
  const [color, setColor] = useState('#4f46e5');

  const loadSlots = async () => {
    try {
      const res = await apiRequest('/api/productivity/timetable');
      if (res.success) setSlots(res.data || []);
    } catch (err) {
      onToast?.(err.message || 'Failed to load timetable', 'error');
    }
  };

  useEffect(() => {
    loadSlots();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!subjectName.trim()) return;
    try {
      const res = await apiRequest('/api/productivity/timetable', {
        method: 'POST',
        body: JSON.stringify({ dayOfWeek, subjectName: subjectName.trim(), faculty, classroom, startTime, endTime, type, color }),
      });
      if (res.success) {
        await loadSlots();
        setSubjectName('');
        setShowAdd(false);
        if (res.conflicts?.length) {
          onToast?.(`Class added, but overlaps with: ${res.conflicts.join(', ')}`, 'error');
        } else {
          onToast?.('Class added to timetable!', 'success');
        }
      }
    } catch (err) {
      onToast?.(err.message || 'Could not add class', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/api/productivity/timetable/${id}`, { method: 'DELETE' });
      setSlots((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      onToast?.(err.message || 'Could not delete slot', 'error');
    }
  };

  const now = new Date();
  const todayName = JS_DAY_MAP[now.getDay()];
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const { currentClass, nextClass } = useMemo(() => {
    const todaySlots = slots
      .filter((s) => s.dayOfWeek === todayName && s.type !== 'Break')
      .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));
    const curr = todaySlots.find((s) => toMinutes(s.startTime) <= nowMin && nowMin < toMinutes(s.endTime)) || null;
    const next = todaySlots.find((s) => toMinutes(s.startTime) > nowMin) || null;
    return { currentClass: curr, nextClass: next };
  }, [slots, todayName, nowMin]);

  return (
    <div className="space-y-5">
      {/* Top Status & Add Button */}
      <div className="cq-surface rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold">
            <Clock className="w-3.5 h-3.5" />
            Now: {currentClass ? `${currentClass.subjectName} (${currentClass.classroom || 'TBA'})` : 'Free'}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cq-secondary text-cq-text font-semibold">
            Next: {nextClass ? `${nextClass.subjectName} at ${nextClass.startTime}` : 'None today'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Class</span>
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="cq-surface rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select value={dayOfWeek} onChange={(e) => setDayOfWeek(e.target.value)} className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs">
            {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <input
            type="text"
            required
            list="cq-subject-options"
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            placeholder="Subject Name"
            className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs"
          />
          <datalist id="cq-subject-options">
            {subjects.map((s) => <option key={s._id} value={s.name} />)}
          </datalist>
          <input type="text" value={faculty} onChange={(e) => setFaculty(e.target.value)} placeholder="Faculty" className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs" />
          <input type="text" value={classroom} onChange={(e) => setClassroom(e.target.value)} placeholder="Room (e.g. B-204)" className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs" />
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs" />
          <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs" />
          <select value={type} onChange={(e) => setType(e.target.value)} className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs">
            <option value="Lecture">Lecture</option>
            <option value="Lab">Lab</option>
            <option value="Break">Break</option>
          </select>
          <div className="flex items-center gap-2">
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Class color" className="w-10 h-9 rounded-lg cursor-pointer" />
            <button type="submit" className="flex-1 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer">
              Save
            </button>
          </div>
        </form>
      )}

      {/* Mobile Day Selector */}
      <div className="flex md:hidden gap-1.5 overflow-x-auto pb-1">
        {DAYS.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setMobileDay(d)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${
              mobileDay === d ? 'bg-indigo-600 text-white' : 'bg-cq-surface border border-cq-border text-cq-muted'
            }`}
          >
            {d.slice(0, 3)}
          </button>
        ))}
      </div>

      {/* Desktop 7-Column Grid / Mobile Single Day */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
        {DAYS.map((day) => {
          const daySlots = slots
            .filter((s) => s.dayOfWeek === day)
            .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));

          return (
            <div
              key={day}
              className={`cq-surface rounded-2xl p-3 space-y-2.5 ${day !== mobileDay ? 'hidden md:block' : ''}`}
            >
              <div className={`text-xs font-extrabold pb-1.5 border-b border-cq-border ${day === todayName ? 'text-indigo-600 dark:text-violet-400' : 'text-cq-text'}`}>
                {day}
              </div>
              {daySlots.length === 0 ? (
                <p className="text-[11px] text-cq-subtle py-2">No classes</p>
              ) : (
                daySlots.map((slot) => {
                  const isCurrent = currentClass?._id === slot._id;
                  return (
                    <div
                      key={slot._id}
                      className={`p-2.5 rounded-xl border-l-4 bg-cq-secondary/70 space-y-1 ${isCurrent ? 'ring-2 ring-emerald-500' : ''}`}
                      style={{ borderLeftColor: slot.color || '#4f46e5' }}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span className="text-[10px] font-mono font-bold text-cq-muted">
                          {slot.startTime}–{slot.endTime}
                        </span>
                        <button type="button" onClick={() => handleDelete(slot._id)} aria-label={`Delete ${slot.subjectName}`} className="text-cq-muted hover:text-rose-500 cursor-pointer">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="text-xs font-bold text-cq-text leading-tight">{slot.subjectName}</div>
                      <div className="text-[10px] text-cq-muted">
                        {slot.type} {slot.classroom ? `• ${slot.classroom}` : ''}
                      </div>
                      {slot.hasConflict && (
                        <div className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Conflict</span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
