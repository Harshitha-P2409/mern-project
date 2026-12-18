import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Ban,
  Check,
  Search,
  UserMinus,
  UserPlus,
  X,
} from 'lucide-react';
import { apiRequest } from '../../utils/api';
import AvatarArtwork from '../../components/AvatarArtwork';

export default function FriendsTab({ onToast }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [friendsData, setFriendsData] = useState({
    accepted: [],
    incoming: [],
    outgoing: [],
    blocked: [],
  });
  const [achievementsModal, setAchievementsModal] = useState(null);

  const loadFriends = useCallback(async () => {
    try {
      const res = await apiRequest('/api/community/friends');
      setFriendsData(
        res.data || { accepted: [], incoming: [], outgoing: [], blocked: [] }
      );
    } catch (err) {
      onToast?.(err.message || 'Failed to load friends', 'error');
    }
  }, [onToast]);

  useEffect(() => {
    loadFriends();
  }, [loadFriends]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setResults([]);
      return;
    }
    try {
      const res = await apiRequest(
        `/api/community/friends/search?q=${encodeURIComponent(query.trim())}`
      );
      setResults(res.data || []);
    } catch (err) {
      onToast?.(err.message || 'Search failed', 'error');
    }
  };

  const handleSendRequest = async (recipientId) => {
    try {
      await apiRequest('/api/community/friends/request', {
        method: 'POST',
        body: JSON.stringify({ recipientId }),
      });
      onToast?.('Friend request sent!', 'success');
      await loadFriends();
    } catch (err) {
      onToast?.(err.message || 'Could not send request', 'error');
    }
  };

  const handleRespond = async (id, action) => {
    try {
      await apiRequest(`/api/community/friends/${id}/respond`, {
        method: 'POST',
        body: JSON.stringify({ action }),
      });
      onToast?.(action === 'accept' ? 'Friend added!' : 'Request rejected', 'info');
      await loadFriends();
    } catch (err) {
      onToast?.(err.message || 'Failed to respond', 'error');
    }
  };

  const handleCancel = async (id) => {
    try {
      await apiRequest(`/api/community/friends/${id}/cancel`, { method: 'DELETE' });
      await loadFriends();
    } catch (err) {
      onToast?.(err.message || 'Failed to cancel request', 'error');
    }
  };

  const handleRemove = async (id) => {
    try {
      await apiRequest(`/api/community/friends/${id}`, { method: 'DELETE' });
      onToast?.('Friend removed', 'info');
      await loadFriends();
    } catch (err) {
      onToast?.(err.message || 'Failed to remove friend', 'error');
    }
  };

  const handleBlock = async (userId) => {
    try {
      await apiRequest(`/api/community/friends/${userId}/block`, { method: 'POST' });
      onToast?.('User blocked', 'info');
      await loadFriends();
    } catch (err) {
      onToast?.(err.message || 'Failed to block user', 'error');
    }
  };

  const handleUnblock = async (userId) => {
    try {
      await apiRequest(`/api/community/friends/${userId}/block`, { method: 'DELETE' });
      onToast?.('User unblocked', 'info');
      await loadFriends();
    } catch (err) {
      onToast?.(err.message || 'Failed to unblock user', 'error');
    }
  };

  const handleViewAchievements = async (userId) => {
    try {
      const res = await apiRequest(`/api/community/friends/${userId}/achievements`);
      setAchievementsModal(res.data);
    } catch (err) {
      onToast?.(err.message || 'Cannot view achievements', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Students */}
      <form
        onSubmit={handleSearch}
        className="p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] flex flex-wrap gap-2"
      >
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[var(--cq-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search students by username..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
          />
        </div>
        <button
          type="submit"
          className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
        >
          Search
        </button>
      </form>

      {results.length > 0 && (
        <div className="p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-2">
          <h3 className="text-xs font-semibold text-[var(--cq-muted)] uppercase">Search Results</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {results.map((u) => (
              <div
                key={u._id}
                className="p-3 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <AvatarArtwork
                    config={u.avatarConfig}
                    equippedCosmetics={u.equippedCosmetics}
                    username={u.username}
                    className="w-9 h-9"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[var(--cq-text)] truncate">
                      {u.username}
                    </div>
                    <div className="text-[11px] text-[var(--cq-muted)]">
                      Lv {u.level || 1} • {u.selectedTitle || 'Scholar'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSendRequest(u._id)}
                  className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-1 shrink-0"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pending Requests */}
      {(friendsData.incoming.length > 0 || friendsData.outgoing.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {friendsData.incoming.length > 0 && (
            <div className="p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-2.5">
              <h3 className="text-xs font-semibold text-[var(--cq-text)]">
                Incoming Requests ({friendsData.incoming.length})
              </h3>
              {friendsData.incoming.map((item) => (
                <div
                  key={item.friendshipId}
                  className="p-2.5 rounded-xl bg-[var(--cq-secondary)] flex items-center justify-between gap-2"
                >
                  <span className="text-xs font-medium text-[var(--cq-text)]">
                    {item.user.username} (Lv {item.user.level || 1})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleRespond(item.friendshipId, 'accept')}
                      className="p-1.5 rounded-lg bg-emerald-600 text-white"
                      aria-label="Accept request"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRespond(item.friendshipId, 'reject')}
                      className="p-1.5 rounded-lg bg-rose-600 text-white"
                      aria-label="Reject request"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {friendsData.outgoing.length > 0 && (
            <div className="p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-2.5">
              <h3 className="text-xs font-semibold text-[var(--cq-text)]">
                Outgoing Requests ({friendsData.outgoing.length})
              </h3>
              {friendsData.outgoing.map((item) => (
                <div
                  key={item.friendshipId}
                  className="p-2.5 rounded-xl bg-[var(--cq-secondary)] flex items-center justify-between gap-2"
                >
                  <span className="text-xs font-medium text-[var(--cq-text)]">
                    {item.user.username}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCancel(item.friendshipId)}
                    className="text-xs text-rose-500 hover:underline"
                  >
                    Cancel
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Friends List */}
      <div className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-3">
        <h3 className="text-sm font-semibold text-[var(--cq-text)]">
          Friends ({friendsData.accepted.length})
        </h3>
        {friendsData.accepted.length === 0 ? (
          <p className="text-xs text-[var(--cq-muted)]">
            No friends added yet. Search by username above to connect with classmates!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {friendsData.accepted.map((item) => (
              <div
                key={item.friendshipId}
                className="p-3.5 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative">
                    <AvatarArtwork
                      config={item.user.avatarConfig}
                      equippedCosmetics={item.user.equippedCosmetics}
                      username={item.user.username}
                      className="w-10 h-10"
                    />
                    {item.user.online && (
                      <span
                        title="Online"
                        className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[var(--cq-secondary)]"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--cq-text)] truncate">
                      {item.user.username}
                    </div>
                    <div className="text-xs text-[var(--cq-muted)]">
                      Lv {item.user.level || 1} • {item.user.achievementsCount || 0} achievements
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleViewAchievements(item.user._id)}
                    className="p-1.5 rounded-lg text-[var(--cq-accentText)] hover:bg-[var(--cq-hover)]"
                    title="View shared achievements"
                    aria-label="View achievements"
                  >
                    <Award className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(item.friendshipId)}
                    className="p-1.5 rounded-lg text-[var(--cq-muted)] hover:text-rose-500"
                    title="Remove friend"
                    aria-label="Remove friend"
                  >
                    <UserMinus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBlock(item.user._id)}
                    className="p-1.5 rounded-lg text-[var(--cq-muted)] hover:text-rose-500"
                    title="Block user"
                    aria-label="Block user"
                  >
                    <Ban className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Blocked Users */}
      {friendsData.blocked.length > 0 && (
        <div className="p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-2">
          <h3 className="text-xs font-semibold text-[var(--cq-muted)]">
            Blocked Users ({friendsData.blocked.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {friendsData.blocked.map((b) => (
              <div
                key={b.friendshipId}
                className="px-3 py-1.5 rounded-xl bg-[var(--cq-secondary)] text-xs flex items-center gap-2"
              >
                <span className="text-[var(--cq-text)]">{b.user.username}</span>
                <button
                  type="button"
                  onClick={() => handleUnblock(b.user._id)}
                  className="text-[var(--cq-accentText)] hover:underline"
                >
                  Unblock
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Friend Achievements Modal */}
      {achievementsModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--cq-text)]">
                {achievementsModal.username}&apos;s Shared Achievements
              </h3>
              <button
                type="button"
                onClick={() => setAchievementsModal(null)}
                className="p-1 rounded-lg text-[var(--cq-muted)]"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[var(--cq-muted)]">
              Level {achievementsModal.level} • {achievementsModal.selectedTitle}
            </p>
            {(achievementsModal.unlockedAchievements || []).length === 0 ? (
              <p className="text-xs text-[var(--cq-muted)] py-4">No achievements unlocked yet.</p>
            ) : (
              <div className="max-h-60 overflow-y-auto space-y-1.5">
                {achievementsModal.unlockedAchievements.map((a) => (
                  <div
                    key={a.id}
                    className="p-2 rounded-xl bg-[var(--cq-secondary)] text-xs flex justify-between"
                  >
                    <span className="font-medium text-[var(--cq-text)]">{a.id}</span>
                    <span className="text-[var(--cq-subtle)]">
                      {a.unlockedAt ? new Date(a.unlockedAt).toLocaleDateString() : ''}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
