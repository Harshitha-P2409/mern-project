import React, { useCallback, useEffect, useState } from 'react';
import { Bell, Calendar, CheckCheck, Shield, Users, Video, ArrowRight, RefreshCw } from 'lucide-react';
import {
  getCachedData,
  setCachedData,
  timedApiRequest,
} from '../guidance/featureCache';

export function NotificationsTab({ onSelectTab, onToast }) {
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async ({ signal } = {}) => {
    setError('');
    try {
      const res = await timedApiRequest('/api/community/notifications', { signal }, 10000);
      setItems(res.data?.items || []);
      setUnreadCount(res.data?.unreadCount || 0);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Failed to load notifications');
      onToast?.(err.message || 'Failed to load notifications', 'error');
    }
  }, [onToast]);

  useEffect(() => {
    const controller = new AbortController();
    loadNotifications({ signal: controller.signal });
    return () => controller.abort();
  }, [loadNotifications]);

  const handleMarkRead = async (n) => {
    if (!n.read) {
      await timedApiRequest(`/api/community/notifications/${n._id}/read`, { method: 'PATCH' });
      await loadNotifications();
    }
    if (n.targetTab) onSelectTab?.(n.targetTab);
  };

  const handleMarkAll = async () => {
    await timedApiRequest('/api/community/notifications/read-all', { method: 'POST' });
    onToast?.('All notifications marked as read', 'info');
    await loadNotifications();
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--cq-text)]">
          <Bell className="w-4 h-4 text-indigo-500" />
          Notification Centre ({unreadCount} unread)
        </div>
        <div className="flex items-center gap-3">
          {error && (
            <button
              type="button"
              onClick={() => loadNotifications()}
              className="text-xs font-semibold text-rose-500 hover:underline"
            >
              Retry
            </button>
          )}
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAll}
              className="text-xs font-medium text-[var(--cq-accentText)] hover:underline flex items-center gap-1"
            >
              <CheckCheck className="w-3.5 h-3.5" /> Mark all as read
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] text-center text-xs text-[var(--cq-muted)] space-y-2">
          <p className="font-semibold text-[var(--cq-text)]">You&apos;re all caught up!</p>
          <p>Friend requests, squad invites, and group quest updates appear here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((n) => (
            <button
              key={n._id}
              type="button"
              onClick={() => handleMarkRead(n)}
              className={`w-full text-left p-4 rounded-2xl border flex items-center justify-between gap-3 transition-colors ${
                n.read
                  ? 'bg-[var(--cq-surface)] border-[var(--cq-border)] opacity-75'
                  : 'bg-[var(--cq-accentSoft)]/35 border-indigo-500/30'
              }`}
            >
              <div>
                <div className="text-sm font-semibold text-[var(--cq-text)]">{n.title}</div>
                <div className="text-xs text-[var(--cq-muted)] mt-0.5">{n.message}</div>
              </div>
              <span className="text-xs font-medium text-[var(--cq-accentText)] shrink-0 flex items-center gap-1">
                Open <ArrowRight className="w-3 h-3" />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function CommunityOverviewTab({ user, onSelectTab }) {
  const userId = user?._id;
  const [summary, setSummary] = useState(
    () =>
      getCachedData(userId, 'com:overview')?.value || {
        friendsCount: 0,
        roomsCount: 0,
        squadsCount: 0,
        eventsCount: 0,
      }
  );
  const [refreshing, setRefreshing] = useState(false);

  const loadSummary = useCallback(
    async ({ signal } = {}) => {
      setRefreshing(true);
      try {
        const [fRes, rRes, sRes, eRes] = await Promise.all([
          timedApiRequest('/api/community/friends', { signal }, 10000).catch(() => null),
          timedApiRequest('/api/community/rooms', { signal }, 10000).catch(() => null),
          timedApiRequest('/api/community/squads', { signal }, 10000).catch(() => null),
          timedApiRequest('/api/community/events', { signal }, 10000).catch(() => null),
        ]);
        const next = {
          friendsCount: fRes?.data?.accepted?.length ?? summary.friendsCount,
          roomsCount: rRes ? (rRes.data || []).filter((r) => r.status === 'active').length : summary.roomsCount,
          squadsCount: sRes ? (sRes.data || []).length : summary.squadsCount,
          eventsCount: eRes ? (eRes.data || []).filter((e) => e.status === 'upcoming').length : summary.eventsCount,
        };
        setSummary(next);
        setCachedData(userId, 'com:overview', next);
      } finally {
        setRefreshing(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadSummary({ signal: controller.signal });
    return () => controller.abort();
  }, [loadSummary]);

  const cards = [
    { tab: 'friends', label: 'Friends', value: summary.friendsCount, icon: Users, color: 'text-indigo-500' },
    { tab: 'rooms', label: 'Active Study Rooms', value: summary.roomsCount, icon: Video, color: 'text-emerald-500' },
    { tab: 'squads', label: 'My Squads', value: summary.squadsCount, icon: Shield, color: 'text-amber-500' },
    { tab: 'events', label: 'Upcoming Events', value: summary.eventsCount, icon: Calendar, color: 'text-rose-500' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => loadSummary()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--cq-muted)] hover:text-[var(--cq-text)] cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh counts
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.tab}
              type="button"
              onClick={() => onSelectTab?.(c.tab)}
              className="text-left p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] hover:bg-[var(--cq-hover)] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[var(--cq-muted)]">{c.label}</span>
                <Icon className={`w-4 h-4 ${c.color}`} />
              </div>
              <div className="text-2xl font-bold text-[var(--cq-text)]">{c.value}</div>
              <div className="text-xs text-[var(--cq-accentText)] mt-1 flex items-center gap-1">
                Explore <ArrowRight className="w-3 h-3" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
