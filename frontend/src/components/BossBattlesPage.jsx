import React, { useEffect, useState } from 'react';
import HowItWorksButton from '../features/guidance/HowItWorksButton';
import { motion } from 'framer-motion';
import {
  Swords,
  Plus,
  Check,
  Sparkles,
  Coins,
  Archive,
  ArchiveRestore,
  Trophy,
  Calendar,
  Pencil,
  Link2,
  X,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import CreateBossModal, { BOSS_ARTWORK_MAP } from './CreateBossModal';
import AvatarArtwork from './AvatarArtwork';
import CompanionArtwork from './CompanionArtwork';

export default function BossBattlesPage({ onCompleteQuest, onRefreshTasks, onToast }) {
  const { user } = useAuth();
  const [bosses, setBosses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('Active'); // 'Active' | 'Defeated' | 'Archived'
  const [selectedBossId, setSelectedBossId] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [completingQuestId, setCompletingQuestId] = useState(null);
  const [editBoss, setEditBoss] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', subject: '', objective: '', description: '', deadline: '' });
  const [eligibleTasks, setEligibleTasks] = useState([]);
  const [linkQuestId, setLinkQuestId] = useState('');
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const openEditModal = async (boss) => {
    setEditBoss(boss);
    setEditForm({
      name: boss.name || '',
      subject: boss.subject || '',
      objective: boss.objective || '',
      description: boss.description || '',
      deadline: boss.deadline ? new Date(boss.deadline).toISOString().slice(0, 10) : '',
    });
    setLinkQuestId('');
    setNewMilestoneTitle('');
    try {
      const res = await apiRequest('/api/tasks');
      const linkedIds = new Set((boss.milestones || []).map((m) => String(m.questId?._id || m.questId || '')));
      const available = (res.data || []).filter(
        (t) => !t.completed && t.status !== 'Archived' && !linkedIds.has(String(t._id))
      );
      setEligibleTasks(available);
    } catch {
      setEligibleTasks([]);
    }
  };

  const handleSaveBossEdit = async (e) => {
    e.preventDefault();
    if (!editBoss) return;
    setSavingEdit(true);
    try {
      const addMilestones = [];
      if (linkQuestId) addMilestones.push({ questId: linkQuestId });
      if (newMilestoneTitle.trim()) addMilestones.push({ title: newMilestoneTitle.trim() });

      const res = await apiRequest(`/api/bosses/${editBoss._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          ...editForm,
          deadline: editForm.deadline || null,
          addMilestones,
        }),
      });
      if (res.success) {
        await loadBosses();
        onRefreshTasks?.();
        setEditBoss(null);
        onToast?.('Boss battle updated!', 'success');
      }
    } catch (err) {
      onToast?.(err.message || 'Could not update boss battle', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const loadBosses = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/bosses');
      if (res.success) {
        setBosses(res.data || []);
      }
    } catch (err) {
      onToast?.(err.message || 'Failed to load boss battles', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBosses();
  }, []);

  const filtered = bosses.filter((b) => b.status === tab);
  const activeBoss =
    filtered.find((b) => b._id === selectedBossId) || filtered[0] || null;

  const handleCreateBoss = async (payload) => {
    const res = await apiRequest('/api/bosses', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.success && res.data) {
      setBosses((prev) => [res.data, ...prev]);
      setSelectedBossId(res.data._id);
      setTab('Active');
      onToast?.(res.message || 'Boss Battle started!', 'success');
      onRefreshTasks?.();
    }
  };

  const handleCompleteMilestoneQuest = async (questId) => {
    if (!questId || completingQuestId) return;
    setCompletingQuestId(questId);
    try {
      await onCompleteQuest(questId);
      await loadBosses();
    } finally {
      setCompletingQuestId(null);
    }
  };

  const handleToggleArchive = async (boss, nextStatus) => {
    try {
      await apiRequest(`/api/bosses/${boss._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      await loadBosses();
      onToast?.(nextStatus === 'Archived' ? 'Boss battle archived.' : 'Boss battle restored.', 'success');
    } catch (err) {
      onToast?.(err.message || 'Failed to update boss status', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="cq-surface rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-rose-600 dark:text-rose-400">
            <Swords className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-cq-text">Academic Boss Battles</h2>
            <p className="text-xs text-cq-muted mt-0.5">
              Defeat major exams and projects by completing real academic milestones.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <HowItWorksButton topicId="boss-battles" />
          <div className="flex items-center bg-cq-secondary p-1 rounded-xl border border-cq-border">
            {['Active', 'Defeated', 'Archived'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  tab === t ? 'bg-cq-surface text-cq-text shadow-xs' : 'text-cq-muted'
                }`}
              >
                {t} ({bosses.filter((b) => b.status === t).length})
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Boss Battle</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="cq-surface rounded-3xl p-10 text-center text-xs text-cq-muted">
          Loading Boss Battles...
        </div>
      ) : filtered.length === 0 ? (
        <div className="cq-surface rounded-3xl p-12 text-center space-y-3">
          <Swords className="w-10 h-10 text-rose-500 mx-auto" />
          <h3 className="text-base font-extrabold text-cq-text">No {tab} Boss Battles</h3>
          <p className="text-xs text-cq-muted max-w-md mx-auto">
            Turn an upcoming exam, DBMS project, or lab practical into a multi-milestone Boss Battle.
          </p>
          {tab === 'Active' && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Boss Battle</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Boss Selector List */}
          <div className="lg:col-span-4 space-y-3">
            {filtered.map((boss) => {
              const art = BOSS_ARTWORK_MAP[boss.bossCharacter] || BOSS_ARTWORK_MAP.network_titan;
              const hpPct = Math.round((boss.currentHP / boss.maxHP) * 100);
              const selected = activeBoss?._id === boss._id;

              return (
                <button
                  key={boss._id}
                  type="button"
                  onClick={() => setSelectedBossId(boss._id)}
                  className={`w-full cq-surface rounded-2xl p-3.5 text-left transition cursor-pointer flex items-center gap-3 ${
                    selected ? 'ring-2 ring-rose-500' : ''
                  }`}
                >
                  <img src={art.img} alt={boss.name} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-extrabold text-cq-text truncate">{boss.name}</div>
                    <div className="text-[11px] text-cq-muted truncate">
                      {boss.subject || boss.difficulty}
                    </div>
                    <div className="mt-1.5 w-full h-1.5 rounded-full bg-cq-secondary overflow-hidden">
                      <div
                        className={`h-full rounded-full ${boss.status === 'Defeated' ? 'bg-emerald-500' : 'bg-rose-500'}`}
                        style={{ width: `${hpPct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Battle Arena */}
          {activeBoss && (
            <div className="lg:col-span-8 cq-surface rounded-3xl overflow-hidden">
              {(() => {
                const art = BOSS_ARTWORK_MAP[activeBoss.bossCharacter] || BOSS_ARTWORK_MAP.network_titan;
                const hpPct = Math.round((activeBoss.currentHP / activeBoss.maxHP) * 100);
                const doneCount = activeBoss.milestones.filter((m) => m.completed).length;

                return (
                  <>
                    {/* Arena Banner */}
                    <div className="p-6 bg-gradient-to-br from-slate-900 via-indigo-950 to-rose-950 text-white grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                      <div className="sm:col-span-5 flex justify-center">
                        <motion.img
                          key={activeBoss._id}
                          initial={{ scale: 0.94, opacity: 0.8 }}
                          animate={{ scale: 1, opacity: 1 }}
                          src={art.img}
                          alt={activeBoss.name}
                          className="w-48 h-48 rounded-3xl object-cover shadow-2xl border-2 border-white/15"
                        />
                      </div>

                      <div className="sm:col-span-7 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-500/25 text-rose-200 border border-rose-400/30">
                            {activeBoss.difficulty} Boss
                          </span>
                          <div className="flex items-center gap-1.5">
                            {activeBoss.status === 'Active' && (
                              <button
                                type="button"
                                onClick={() => openEditModal(activeBoss)}
                                aria-label="Edit boss and link quests"
                                title="Edit boss & link quests"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>Edit / Link</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleArchive(
                                  activeBoss,
                                  activeBoss.status === 'Archived' ? 'Active' : 'Archived'
                                )
                              }
                              aria-label={activeBoss.status === 'Archived' ? 'Restore boss battle' : 'Archive boss battle'}
                              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                            >
                              {activeBoss.status === 'Archived' ? (
                                <ArchiveRestore className="w-4 h-4" />
                              ) : (
                                <Archive className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-2xl font-extrabold text-white">{activeBoss.name}</h3>
                          <p className="text-xs text-indigo-200">
                            {activeBoss.subject || art.tagline}
                            {activeBoss.deadline && (
                              <span className="ml-2 inline-flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                Due {new Date(activeBoss.deadline).toLocaleDateString()}
                              </span>
                            )}
                          </p>
                        </div>

                        {/* Animated HP Bar */}
                        <div>
                          <div className="flex justify-between text-xs font-mono mb-1">
                            <span className="font-bold text-rose-300">BOSS HP</span>
                            <span>
                              {activeBoss.currentHP} / {activeBoss.maxHP} HP
                            </span>
                          </div>
                          <div className="w-full h-3.5 rounded-full bg-black/40 overflow-hidden p-0.5 border border-white/15">
                            <motion.div
                              animate={{ width: `${hpPct}%` }}
                              transition={{ duration: 0.5 }}
                              className={`h-full rounded-full ${
                                activeBoss.currentHP === 0
                                  ? 'bg-emerald-400'
                                  : 'bg-gradient-to-r from-rose-500 to-amber-400'
                              }`}
                            />
                          </div>
                        </div>

                        {/* Player Avatar + Companion + Rewards */}
                        <div className="flex items-center justify-between pt-2">
                          <div className="flex items-center gap-2">
                            <AvatarArtwork config={user?.avatarConfig} username={user?.username} className="w-9 h-9" />
                            <CompanionArtwork
                              type={user?.selectedCompanion || 'fox'}
                              level={user?.level || 1}
                              className="w-9 h-9"
                            />
                          </div>
                          <div className="text-xs font-mono font-bold text-amber-300 flex items-center gap-2">
                            <span className="inline-flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5" />+{activeBoss.bonusXP} XP
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Coins className="w-3.5 h-3.5" />+{activeBoss.bonusCoins}c
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Victory Banner */}
                    {activeBoss.status === 'Defeated' && (
                      <div className="px-6 py-4 bg-emerald-50 dark:bg-emerald-950/50 border-b border-emerald-200 dark:border-emerald-800 flex items-center gap-3">
                        <Trophy className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <div>
                          <div className="text-sm font-extrabold text-emerald-800 dark:text-emerald-200">
                            Boss Defeated! Victory Rewards Claimed
                          </div>
                          <div className="text-xs text-emerald-700 dark:text-emerald-300">
                            Earned +{activeBoss.bonusXP} XP, +{activeBoss.bonusCoins} Coins, and +{activeBoss.skillPointsReward} Skill Points.
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Milestones Checklist */}
                    <div className="p-6 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-extrabold text-cq-text">
                          Battle Milestones ({doneCount}/{activeBoss.milestones.length})
                        </h4>
                        <span className="text-[11px] text-cq-muted">
                          Complete linked quests to deal HP damage
                        </span>
                      </div>

                      <div className="divide-y divide-cq-border">
                        {activeBoss.milestones.map((ms) => {
                          const qId = ms.questId?._id || ms.questId;
                          const isPending = completingQuestId === qId;
                          return (
                            <div key={ms._id} className="py-3 flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <button
                                  type="button"
                                  disabled={ms.completed || isPending || !qId}
                                  onClick={() => handleCompleteMilestoneQuest(qId)}
                                  aria-label={ms.completed ? `${ms.title} completed` : `Complete milestone ${ms.title}`}
                                  className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition ${
                                    ms.completed
                                      ? 'bg-emerald-500 border-emerald-500 text-white'
                                      : 'border-cq-border hover:border-rose-500 bg-cq-secondary cursor-pointer'
                                  }`}
                                >
                                  {ms.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                </button>
                                <span
                                  className={`text-sm font-semibold truncate ${
                                    ms.completed ? 'line-through text-cq-muted' : 'text-cq-text'
                                  }`}
                                >
                                  {ms.title}
                                </span>
                              </div>

                              <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400 shrink-0">
                                -{ms.hpDamage} HP
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </div>
      )}

      <CreateBossModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleCreateBoss}
      />

      {editBoss && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form onSubmit={handleSaveBossEdit} className="cq-surface rounded-3xl max-w-lg w-full p-6 space-y-3.5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-cq-text">Edit Boss &amp; Link Quests</h3>
              <button
                type="button"
                onClick={() => setEditBoss(null)}
                aria-label="Close edit boss modal"
                className="p-1.5 rounded-lg hover:bg-cq-hover text-cq-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-cq-muted block mb-1">Boss Name</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-cq-muted block mb-1">Subject</label>
                <input
                  type="text"
                  value={editForm.subject}
                  onChange={(e) => setEditForm((f) => ({ ...f, subject: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-cq-muted block mb-1">Objective</label>
                <input
                  type="text"
                  value={editForm.objective}
                  onChange={(e) => setEditForm((f) => ({ ...f, objective: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-cq-muted block mb-1">Deadline</label>
                <input
                  type="date"
                  value={editForm.deadline}
                  onChange={(e) => setEditForm((f) => ({ ...f, deadline: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-cq-border space-y-2.5">
              <div className="text-xs font-extrabold text-cq-text flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-indigo-500" />
                Add or Link Milestone Quest
              </div>
              <div>
                <label className="text-[11px] font-bold text-cq-muted block mb-1">Link Existing Incomplete Quest</label>
                <select
                  value={linkQuestId}
                  onChange={(e) => setLinkQuestId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs"
                >
                  <option value="">-- Optional: Select existing quest --</option>
                  {eligibleTasks.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.title} ({t.category} &bull; {t.difficulty})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-cq-muted block mb-1">Or Create New Milestone Quest</label>
                <input
                  type="text"
                  value={newMilestoneTitle}
                  onChange={(e) => setNewMilestoneTitle(e.target.value)}
                  placeholder="e.g. Solve previous year paper"
                  className="w-full px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditBoss(null)}
                className="px-4 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
