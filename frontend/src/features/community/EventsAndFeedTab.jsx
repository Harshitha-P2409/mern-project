import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Flame, MapPin, Search, Users } from 'lucide-react';
import { apiRequest } from '../../utils/api';
import EventManagement from './EventManagement';
import AvatarArtwork from '../../components/AvatarArtwork';

const EVENT_CATEGORIES = [
  'All',
  'Hackathons',
  'Technical workshops',
  'Seminars',
  'Coding competitions',
  'Cultural activities',
  'Sports',
  'Club activities',
  'Guest lectures',
];

export function EventsTab({ user, onToast }) {
  const [events, setEvents] = useState([]);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState('discover'); // discover | registered | history

  const loadEvents = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (category !== 'All') params.set('category', category);
      if (query.trim()) params.set('q', query.trim());
      const res = await apiRequest(`/api/community/events?${params.toString()}`);
      setEvents(res.data || []);
    } catch (err) {
      onToast?.(err.message || 'Failed to load events', 'error');
    }
  }, [category, query, onToast]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleRegister = async (id) => {
    try {
      await apiRequest(`/api/community/events/${id}/register`, { method: 'POST' });
      onToast?.('Registered for event!', 'success');
      await loadEvents();
    } catch (err) {
      onToast?.(err.message || 'Registration failed', 'error');
    }
  };

  const handleCancel = async (id) => {
    try {
      await apiRequest(`/api/community/events/${id}/register`, { method: 'DELETE' });
      onToast?.('Registration cancelled', 'info');
      await loadEvents();
    } catch (err) {
      onToast?.(err.message || 'Cancellation failed', 'error');
    }
  };

  const todayKey = new Date().toISOString().slice(0, 10);
  const filtered = events.filter((ev) => {
    if (viewMode === 'registered') return ev.isRegistered;
    if (viewMode === 'history') return ev.eventDate < todayKey || ev.status !== 'upcoming';
    return ev.status === 'upcoming' && ev.eventDate >= todayKey;
  });

  const canManage = user?.role === 'FACULTY' || user?.role === 'ADMIN';

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {[
              { id: 'discover', label: 'Upcoming Events' },
              { id: 'registered', label: 'My Registered' },
              { id: 'history', label: 'Event History' },
            ].map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setViewMode(v.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium ${
                  viewMode === v.id
                    ? 'bg-[var(--cq-accentSoft)] text-[var(--cq-accentText)]'
                    : 'text-[var(--cq-muted)] hover:bg-[var(--cq-hover)]'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-[var(--cq-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search events..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {EVENT_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                category === c
                  ? 'bg-indigo-600 text-white'
                  : 'bg-[var(--cq-secondary)] text-[var(--cq-muted)] hover:text-[var(--cq-text)]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {canManage && <EventManagement events={events} onReload={loadEvents} onToast={onToast} />}

      {filtered.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] text-center text-xs text-[var(--cq-muted)]">
          No campus events in this view right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((ev) => (
            <div
              key={ev._id}
              className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--cq-accentSoft)] text-[var(--cq-accentText)]">
                    {ev.category}
                  </span>
                  <span className="text-[11px] text-[var(--cq-subtle)] uppercase">{ev.status}</span>
                </div>
                <h3 className="text-base font-bold text-[var(--cq-text)]">{ev.title}</h3>
                {ev.description && <p className="text-xs text-[var(--cq-muted)]">{ev.description}</p>}
                <div className="flex flex-wrap gap-3 text-xs text-[var(--cq-muted)] pt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {ev.eventDate} ({ev.startTime})
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {ev.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {ev.registeredCount}/{ev.capacity}
                  </span>
                </div>
              </div>

              {ev.status === 'upcoming' && (
                <div>
                  {ev.isRegistered ? (
                    <button
                      type="button"
                      onClick={() => handleCancel(ev._id)}
                      className="px-3.5 py-2 rounded-xl bg-rose-500/15 text-rose-500 text-xs font-semibold"
                    >
                      Cancel Registration
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={ev.registeredCount >= ev.capacity}
                      onClick={() => handleRegister(ev._id)}
                      className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold"
                    >
                      {ev.registeredCount >= ev.capacity ? 'Full' : 'Register'}
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function FeedTab({ onToast }) {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('milestone');
  const [visibility, setVisibility] = useState('friends');

  const loadFeed = useCallback(async () => {
    try {
      const res = await apiRequest('/api/community/feed');
      setPosts(res.data || []);
    } catch (err) {
      onToast?.(err.message || 'Failed to load activity feed', 'error');
    }
  }, [onToast]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const handleShare = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await apiRequest('/api/community/feed', {
        method: 'POST',
        body: JSON.stringify({ title, description, type, visibility }),
      });
      setTitle('');
      setDescription('');
      onToast?.('Shared to activity feed!', 'success');
      await loadFeed();
    } catch (err) {
      onToast?.(err.message || 'Failed to publish post', 'error');
    }
  };

  const handleReact = async (postId, rx) => {
    try {
      await apiRequest(`/api/community/feed/${postId}/react`, {
        method: 'POST',
        body: JSON.stringify({ type: rx }),
      });
      await loadFeed();
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleShare}
        className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-3"
      >
        <h3 className="text-sm font-semibold text-[var(--cq-text)] flex items-center gap-2">
          <Flame className="w-4 h-4 text-amber-500" /> Share an Academic Milestone (Opt-in)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            required
            placeholder="Milestone or achievement title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
          />
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
          >
            <option value="friends">Friends Only</option>
            <option value="squad">Squads Only</option>
            <option value="public">Campus Public</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
          >
            <option value="milestone">Academic Milestone</option>
            <option value="achievement">Achievement Unlock</option>
            <option value="boss_victory">Boss Victory</option>
            <option value="squad_project">Squad Project</option>
            <option value="event">Campus Event</option>
          </select>
          <input
            type="text"
            placeholder="Optional short note..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
          />
          <button
            type="submit"
            className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
          >
            Share
          </button>
        </div>
      </form>

      {posts.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] text-center text-xs text-[var(--cq-muted)]">
          No shared feed activity yet.
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((p) => (
            <div
              key={p._id}
              className="p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <AvatarArtwork
                    config={p.userId?.avatarConfig}
                    username={p.userId?.username || 'S'}
                    className="w-8 h-8"
                  />
                  <div>
                    <div className="text-xs font-semibold text-[var(--cq-text)]">
                      {p.userId?.username || 'Scholar'}
                    </div>
                    <div className="text-[11px] text-[var(--cq-subtle)] capitalize">
                      {p.type?.replace('_', ' ')} • {p.visibility}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] text-[var(--cq-subtle)]">
                  {new Date(p.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="text-sm font-semibold text-[var(--cq-text)]">{p.title}</div>
              {p.description && <p className="text-xs text-[var(--cq-muted)]">{p.description}</p>}
              <div className="flex items-center gap-2 pt-1">
                {[
                  { id: 'clap', label: '👏' },
                  { id: 'fire', label: '🔥' },
                  { id: 'star', label: '⭐' },
                  { id: 'rocket', label: '🚀' },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleReact(p._id, r.id)}
                    className="px-2 py-1 rounded-lg bg-[var(--cq-secondary)] hover:bg-[var(--cq-hover)] text-xs"
                  >
                    {r.label}{' '}
                    {(p.reactions || []).filter((x) => x.type === r.id).length || ''}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
