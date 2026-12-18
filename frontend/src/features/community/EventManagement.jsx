import React, { useState } from 'react';
import { CalendarPlus, XCircle, Edit3 } from 'lucide-react';
import { apiRequest } from '../../utils/api';

const CATEGORIES = [
  'Hackathons',
  'Technical workshops',
  'Seminars',
  'Coding competitions',
  'Cultural activities',
  'Sports',
  'Club activities',
  'Guest lectures',
];

export default function EventManagement({ events = [], onReload, onToast }) {
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Technical workshops');
  const [location, setLocation] = useState('Main Auditorium');
  const [eventDate, setEventDate] = useState('');
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('12:00');
  const [registrationDeadline, setRegistrationDeadline] = useState('');
  const [capacity, setCapacity] = useState(100);
  const [description, setDescription] = useState('');

  const reset = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Technical workshops');
    setLocation('Main Auditorium');
    setEventDate('');
    setStartTime('10:00');
    setEndTime('12:00');
    setRegistrationDeadline('');
    setCapacity(100);
    setDescription('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title,
        category,
        location,
        eventDate,
        startTime,
        endTime,
        registrationDeadline,
        capacity: Number(capacity) || 100,
        description,
      };
      if (editingId) {
        await apiRequest(`/api/community/events/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        onToast?.('Event updated', 'success');
      } else {
        await apiRequest('/api/community/events', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        onToast?.('Campus event published', 'success');
      }
      reset();
      await onReload?.();
    } catch (err) {
      onToast?.(err.message || 'Failed to save event', 'error');
    }
  };

  const handleCancelEvent = async (id) => {
    try {
      await apiRequest(`/api/community/events/${id}/cancel`, { method: 'POST' });
      onToast?.('Event cancelled', 'info');
      await onReload?.();
    } catch (err) {
      onToast?.(err.message || 'Failed to cancel event', 'error');
    }
  };

  return (
    <div className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-4">
      <h3 className="text-sm font-semibold text-[var(--cq-text)] flex items-center gap-2">
        <CalendarPlus className="w-4 h-4 text-indigo-500" />
        Faculty / Admin Event Management
      </h3>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <input
          type="text"
          required
          placeholder="Event title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
        />
        <input
          type="date"
          required
          value={eventDate}
          onChange={(e) => setEventDate(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
          aria-label="Event date"
        />
        <input
          type="date"
          value={registrationDeadline}
          onChange={(e) => setRegistrationDeadline(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
          aria-label="Registration deadline"
        />
        <input
          type="number"
          min={1}
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          placeholder="Capacity"
          className="px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
        />
        <textarea
          rows={2}
          placeholder="Event description..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="sm:col-span-2 lg:col-span-3 px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
        />
        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
          >
            {editingId ? 'Update Event' : 'Create Event'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={reset}
              className="px-3 py-2 rounded-xl bg-[var(--cq-secondary)] text-xs text-[var(--cq-text)]"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {events.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-[var(--cq-border)]">
          {events.map((ev) => (
            <div
              key={ev._id}
              className="p-2.5 rounded-xl bg-[var(--cq-secondary)] flex items-center justify-between gap-2 text-xs"
            >
              <span className="font-medium text-[var(--cq-text)] truncate">
                {ev.title} ({ev.eventDate}) • {ev.status}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(ev._id);
                    setTitle(ev.title);
                    setCategory(ev.category);
                    setLocation(ev.location);
                    setEventDate(ev.eventDate);
                    setCapacity(ev.capacity);
                    setDescription(ev.description || '');
                  }}
                  className="p-1.5 rounded-lg text-[var(--cq-muted)] hover:text-[var(--cq-text)]"
                  aria-label="Edit event"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                {ev.status === 'upcoming' && (
                  <button
                    type="button"
                    onClick={() => handleCancelEvent(ev._id)}
                    className="p-1.5 rounded-lg text-[var(--cq-muted)] hover:text-rose-500"
                    aria-label="Cancel event"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
