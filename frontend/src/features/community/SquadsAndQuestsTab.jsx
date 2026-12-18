import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Flag,
  LogOut,
  Plus,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import { apiRequest } from '../../utils/api';
import AvatarArtwork from '../../components/AvatarArtwork';

export function SquadsTab({ user, onToast }) {
  const [squads, setSquads] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#6366f1');
  const [inviteCode, setInviteCode] = useState('');
  const [newObj, setNewObj] = useState({});
  const [newMile, setNewMile] = useState({});

  const loadSquads = useCallback(async () => {
    try {
      const res = await apiRequest('/api/community/squads');
      setSquads(res.data || []);
    } catch (err) {
      onToast?.(err.message || 'Failed to load squads', 'error');
    }
  }, [onToast]);

  useEffect(() => {
    loadSquads();
  }, [loadSquads]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await apiRequest('/api/community/squads', {
        method: 'POST',
        body: JSON.stringify({ name, description, color }),
      });
      setName('');
      setDescription('');
      onToast?.('Squad created!', 'success');
      await loadSquads();
    } catch (err) {
      onToast?.(err.message || 'Failed to create squad', 'error');
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    try {
      await apiRequest('/api/community/squads/join', {
        method: 'POST',
        body: JSON.stringify({ inviteCode: inviteCode.trim() }),
      });
      setInviteCode('');
      onToast?.('Joined squad!', 'success');
      await loadSquads();
    } catch (err) {
      onToast?.(err.message || 'Failed to join squad', 'error');
    }
  };

  const handleLeave = async (squadId) => {
    try {
      await apiRequest(`/api/community/squads/${squadId}/leave`, { method: 'POST' });
      onToast?.('Left squad', 'info');
      await loadSquads();
    } catch (err) {
      onToast?.(err.message || 'Cannot leave squad', 'error');
    }
  };

  const handleRemoveMember = async (squadId, memberId) => {
    try {
      await apiRequest(`/api/community/squads/${squadId}/members/${memberId}`, { method: 'DELETE' });
      await loadSquads();
    } catch (err) {
      onToast?.(err.message || 'Failed to remove member', 'error');
    }
  };

  const handleAddObjective = async (squadId) => {
    const title = (newObj[squadId] || '').trim();
    if (!title) return;
    await apiRequest(`/api/community/squads/${squadId}/objectives`, {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
    setNewObj((p) => ({ ...p, [squadId]: '' }));
    await loadSquads();
  };

  const handleToggleObjective = async (squadId, objId) => {
    await apiRequest(`/api/community/squads/${squadId}/objectives/${objId}`, { method: 'PATCH' });
    await loadSquads();
  };

  const handleAddMilestone = async (squadId) => {
    const title = (newMile[squadId] || '').trim();
    if (!title) return;
    await apiRequest(`/api/community/squads/${squadId}/milestones`, {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
    setNewMile((p) => ({ ...p, [squadId]: '' }));
    await loadSquads();
  };

  const handleToggleMilestone = async (squadId, mileId) => {
    await apiRequest(`/api/community/squads/${squadId}/milestones/${mileId}`, { method: 'PATCH' });
    await loadSquads();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <form
          onSubmit={handleCreate}
          className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-3"
        >
          <h3 className="text-sm font-semibold text-[var(--cq-text)] flex items-center gap-2">
            <Shield className="w-4 h-4 text-indigo-500" /> Create Study Squad
          </h3>
          <div className="flex gap-2">
            <input
              type="text"
              required
              placeholder="Squad name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
            />
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-10 h-9 rounded-lg border border-[var(--cq-border)] bg-transparent"
              aria-label="Squad color"
            />
          </div>
          <input
            type="text"
            placeholder="Shared project or study focus"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
          />
          <button
            type="submit"
            className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
          >
            Create Squad
          </button>
        </form>

        <form
          onSubmit={handleJoin}
          className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-3 flex flex-col justify-between"
        >
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--cq-text)] flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-500" /> Join Squad with Invite Code
            </h3>
            <input
              type="text"
              required
              placeholder="Enter invite code"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              className="w-full px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-sm font-mono uppercase text-[var(--cq-text)]"
            />
          </div>
          <button
            type="submit"
            className="interactive-btn self-start px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
          >
            Join Squad
          </button>
        </form>
      </div>

      {/* Squad Cards */}
      {squads.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] text-center text-xs text-[var(--cq-muted)]">
          You are not part of any squads yet. Create one or join with an invitation code!
        </div>
      ) : (
        <div className="space-y-5">
          {squads.map((sq) => {
            const isOwner = String(sq.ownerId) === String(user?._id);
            const completedObjs = (sq.objectives || []).filter((o) => o.completed).length;
            const totalObjs = (sq.objectives || []).length;
            const pct = totalObjs > 0 ? Math.round((completedObjs / totalObjs) * 100) : 0;

            return (
              <div
                key={sq._id}
                className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-3.5 h-9 rounded-full"
                      style={{ backgroundColor: sq.color || '#6366f1' }}
                    />
                    <div>
                      <h3 className="text-base font-bold text-[var(--cq-text)]">{sq.name}</h3>
                      <p className="text-xs text-[var(--cq-muted)]">{sq.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(sq.inviteCode);
                        onToast?.(`Copied squad code: ${sq.inviteCode}`, 'info');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[var(--cq-secondary)] text-xs font-mono flex items-center gap-1 text-[var(--cq-text)]"
                    >
                      <Copy className="w-3 h-3" /> {sq.inviteCode}
                    </button>
                    {!isOwner && (
                      <button
                        type="button"
                        onClick={() => handleLeave(sq._id)}
                        className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-500 text-xs flex items-center gap-1"
                      >
                        <LogOut className="w-3 h-3" /> Leave
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-[var(--cq-muted)]">
                    <span>Squad Objective Progress</span>
                    <span className="font-semibold text-[var(--cq-text)]">
                      {completedObjs}/{totalObjs} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--cq-secondary)] overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                {/* Members */}
                <div className="flex flex-wrap gap-2">
                  {(sq.members || []).map((m) => (
                    <div
                      key={m.userId?._id || m.userId}
                      className="px-2.5 py-1.5 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] flex items-center gap-2 text-xs"
                    >
                      <AvatarArtwork
                        config={m.userId?.avatarConfig}
                        username={m.userId?.username || 'M'}
                        className="w-6 h-6"
                      />
                      <span className="text-[var(--cq-text)] font-medium">
                        {m.userId?.username || 'Member'}
                      </span>
                      <span className="text-[10px] text-[var(--cq-subtle)] uppercase">{m.role}</span>
                      {isOwner && m.role !== 'owner' && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(sq._id, m.userId?._id || m.userId)}
                          className="text-rose-500 hover:underline ml-1"
                          aria-label="Remove member"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Objectives & Milestone Timeline */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[var(--cq-border)]">
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[var(--cq-text)]">Shared Objectives</div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="Add objective..."
                        value={newObj[sq._id] || ''}
                        onChange={(e) => setNewObj((p) => ({ ...p, [sq._id]: e.target.value }))}
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddObjective(sq._id)}
                        className="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {(sq.objectives || []).map((o) => (
                      <button
                        key={o._id}
                        type="button"
                        onClick={() => handleToggleObjective(sq._id, o._id)}
                        className="w-full text-left p-2 rounded-lg bg-[var(--cq-secondary)] text-xs flex items-center gap-2"
                      >
                        <CheckCircle2
                          className={`w-3.5 h-3.5 ${
                            o.completed ? 'text-emerald-500' : 'text-[var(--cq-subtle)]'
                          }`}
                        />
                        <span className={o.completed ? 'line-through text-[var(--cq-muted)]' : 'text-[var(--cq-text)]'}>
                          {o.title}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[var(--cq-text)] flex items-center gap-1">
                      <Flag className="w-3.5 h-3.5 text-amber-500" /> Milestone Timeline
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="Add milestone..."
                        value={newMile[sq._id] || ''}
                        onChange={(e) => setNewMile((p) => ({ ...p, [sq._id]: e.target.value }))}
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddMilestone(sq._id)}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-600 text-white text-xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {(sq.milestones || []).map((m) => (
                      <button
                        key={m._id}
                        type="button"
                        onClick={() => handleToggleMilestone(sq._id, m._id)}
                        className="w-full text-left p-2 rounded-lg bg-[var(--cq-secondary)] text-xs flex items-center justify-between gap-2"
                      >
                        <span className={m.completed ? 'line-through text-[var(--cq-muted)]' : 'text-[var(--cq-text)]'}>
                          {m.title}
                        </span>
                        <span className="text-[10px] text-[var(--cq-subtle)]">
                          {m.completed ? 'Done' : 'Pending'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function GroupQuestsTab({ onSelectTab, onToast }) {
  const [squads, setSquads] = useState([]);
  const [quests, setQuests] = useState([]);
  const [squadId, setSquadId] = useState('');
  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState('');
  const [subtaskTitle, setSubtaskTitle] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [draftSubtasks, setDraftSubtasks] = useState([]);

  const loadData = useCallback(async () => {
    try {
      const [sqRes, qRes] = await Promise.all([
        apiRequest('/api/community/squads'),
        apiRequest('/api/community/group-quests'),
      ]);
      const sqList = sqRes.data || [];
      setSquads(sqList);
      setSquadId((prev) => prev || (sqList[0]?._id ?? ''));
      setQuests(qRes.data || []);
    } catch (err) {
      onToast?.(err.message || 'Failed to load group quests', 'error');
    }
  }, [onToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedSquad = squads.find((s) => s._id === squadId);

  const handleAddDraftSub = () => {
    if (!subtaskTitle.trim()) return;
    setDraftSubtasks((prev) => [
      ...prev,
      { title: subtaskTitle.trim(), assignedTo: assignedTo || null },
    ]);
    setSubtaskTitle('');
  };

  const handleCreateQuest = async (e) => {
    e.preventDefault();
    if (!squadId || !title.trim()) return;
    try {
      await apiRequest('/api/community/group-quests', {
        method: 'POST',
        body: JSON.stringify({
          squadId,
          title,
          deadline,
          subtasks: draftSubtasks,
        }),
      });
      setTitle('');
      setDeadline('');
      setDraftSubtasks([]);
      onToast?.('Group quest created!', 'success');
      await loadData();
    } catch (err) {
      onToast?.(err.message || 'Failed to create group quest', 'error');
    }
  };

  const handleToggleSub = async (questId, subId) => {
    try {
      await apiRequest(`/api/community/group-quests/${questId}/subtasks/${subId}`, {
        method: 'PATCH',
      });
      await loadData();
    } catch (err) {
      onToast?.(err.message || 'Permission denied or update failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreateQuest}
        className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-3"
      >
        <h3 className="text-sm font-semibold text-[var(--cq-text)]">Create Collaborative Group Quest</h3>
        {squads.length === 0 ? (
          <div className="p-4 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] space-y-3">
            <p className="text-xs text-[var(--cq-muted)]">
              Group Quests belong to a Squad so team members can be assigned subtasks. Create or join a Squad first to unlock collaborative quests.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSelectTab?.('squads')}
                className="interactive-btn px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
              >
                Create Squad
              </button>
              <button
                type="button"
                onClick={() => onSelectTab?.('squads')}
                className="px-3.5 py-2 rounded-xl bg-[var(--cq-surface)] border border-[var(--cq-border)] hover:bg-[var(--cq-hover)] text-xs font-semibold text-[var(--cq-text)] cursor-pointer"
              >
                Join Squad
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                value={squadId}
                onChange={(e) => setSquadId(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
              >
                {squads.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Group quest title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
              />
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                placeholder="Subtask title..."
                value={subtaskTitle}
                onChange={(e) => setSubtaskTitle(e.target.value)}
                className="flex-1 min-w-[180px] px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
              />
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
              >
                <option value="">Unassigned (anyone)</option>
                {(selectedSquad?.members || []).map((m) => (
                  <option key={m.userId?._id || m.userId} value={m.userId?._id || m.userId}>
                    {m.userId?.username || 'Member'}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddDraftSub}
                className="px-3 py-2 rounded-xl bg-[var(--cq-secondary)] text-xs font-medium text-[var(--cq-text)]"
              >
                + Add Subtask
              </button>
            </div>

            {draftSubtasks.length > 0 && (
              <div className="text-xs text-[var(--cq-muted)]">
                Draft subtasks: {draftSubtasks.map((s) => s.title).join(', ')}
              </div>
            )}

            <button
              type="submit"
              className="interactive-btn px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
            >
              Launch Group Quest
            </button>
          </>
        )}
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quests.map((q) => {
          const done = (q.subtasks || []).filter((s) => s.completed).length;
          const total = (q.subtasks || []).length;
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;
          return (
            <div
              key={q._id}
              className="p-5 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] space-y-3"
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-[var(--cq-text)]">{q.title}</h4>
                  <div className="text-xs text-[var(--cq-muted)]">
                    {q.deadline ? `Due ${q.deadline} • ` : ''}
                    {q.status === 'completed' ? 'Completed Project' : 'In Progress'}
                  </div>
                </div>
                <span className="text-xs font-semibold text-[var(--cq-accentText)]">{pct}%</span>
              </div>

              <div className="h-2 rounded-full bg-[var(--cq-secondary)] overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
              </div>

              <div className="space-y-1.5">
                {(q.subtasks || []).map((st) => (
                  <button
                    key={st._id}
                    type="button"
                    onClick={() => handleToggleSub(q._id, st._id)}
                    className="w-full text-left p-2 rounded-xl bg-[var(--cq-secondary)] text-xs flex items-center justify-between gap-2"
                  >
                    <span className="flex items-center gap-2">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 ${
                          st.completed ? 'text-emerald-500' : 'text-[var(--cq-subtle)]'
                        }`}
                      />
                      <span className={st.completed ? 'line-through text-[var(--cq-muted)]' : 'text-[var(--cq-text)]'}>
                        {st.title}
                      </span>
                    </span>
                    <span className="text-[11px] text-[var(--cq-subtle)]">
                      {st.assignedTo?.username || 'Anyone'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
