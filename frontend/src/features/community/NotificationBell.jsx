import React, { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { apiRequest } from '../../utils/api';

export default function NotificationBell({ onNavigate }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await apiRequest('/api/community/notifications');
      setItems(res.data?.items || []);
      setUnreadCount(res.data?.unreadCount || 0);
    } catch {
      // ignore silently if community routes not mounted yet
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 30000);
    return () => clearInterval(timer);
  }, [loadNotifications]);

  const handleMarkRead = async (item) => {
    try {
      if (!item.read) {
        await apiRequest(`/api/community/notifications/${item._id}/read`, { method: 'PATCH' });
        setItems((prev) => prev.map((x) => (x._id === item._id ? { ...x, read: true } : x)));
        setUnreadCount((c) => Math.max(0, c - 1));
      }
      setOpen(false);
      onNavigate?.(item.targetTab || 'notifications');
    } catch {
      // ignore
    }
  };

  const handleMarkAll = async () => {
    try {
      await apiRequest('/api/community/notifications/read-all', { method: 'POST' });
      setItems((prev) => prev.map((x) => ({ ...x, read: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          if (!open) loadNotifications();
        }}
        className="relative p-2 rounded-xl bg-[var(--cq-secondary)] hover:bg-[var(--cq-hover)] text-[var(--cq-text)] transition-colors"
        aria-label={`Notifications (${unreadCount} unread)`}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] shadow-xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--cq-border)] flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--cq-text)]">
              Notifications ({unreadCount})
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                className="text-[11px] font-medium text-[var(--cq-accentText)] hover:underline flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-[var(--cq-border)]/50">
            {items.length === 0 ? (
              <div className="p-4 text-xs text-[var(--cq-muted)] text-center">No notifications yet.</div>
            ) : (
              items.slice(0, 10).map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => handleMarkRead(item)}
                  className={`w-full text-left px-4 py-2.5 hover:bg-[var(--cq-hover)] transition-colors ${
                    item.read ? 'opacity-70' : 'bg-[var(--cq-accentSoft)]/30'
                  }`}
                >
                  <div className="text-xs font-semibold text-[var(--cq-text)]">{item.title}</div>
                  <div className="text-[11px] text-[var(--cq-muted)] line-clamp-2 mt-0.5">
                    {item.message}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
