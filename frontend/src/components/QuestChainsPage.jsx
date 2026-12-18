import React, { useEffect, useState } from 'react';
import HowItWorksButton from '../features/guidance/HowItWorksButton';
import { GitCommitHorizontal, Plus, Check, Sparkles, Coins, Archive, ArchiveRestore, ArrowUp, ArrowDown, Pencil } from 'lucide-react';
import { apiRequest } from '../utils/api';

const CHAIN_TEMPLATES = [
  {
    title: 'Prepare for Semester Examination',
    category: 'Study',
    stages: ['Organise syllabus & notes', 'Revise core chapters', 'Solve past papers', 'Final mock review'],
  },
  {
    title: 'Complete a Mini-Project',
    category: 'Project',
    stages: ['Define requirements', 'Design database', 'Build backend', 'Implement frontend', 'Integration testing'],
  },
  {
    title: 'Prepare a Lab Record',
    category: 'Lab',
    stages: ['Verify experiment outputs', 'Write observations', 'Format record & submit'],
  },
  {
    title: 'Learn a Programming Language',
    category: 'Lab',
    stages: ['Master syntax & types', 'Solve 10 practice problems', 'Build a small CLI app'],
  },
  {
    title: 'Prepare for Technical Interview',
    category: 'Study',
    stages: ['Review Data Structures', 'Practice system design', 'Complete 2 mock interviews'],
  },
];

export default function QuestChainsPage({ onCompleteQuest, onRefreshTasks, onToast }) {
  const [chains, setChains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Project');
  const [stagesText, setStagesText] = useState('Stage 1\nStage 2\nStage 3');
  const [submitting, setSubmitting] = useState(false);

  const loadChains = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/chains');
      if (res.success) setChains(res.data || []);
    } catch (err) {
      onToast?.(err.message || 'Failed to load quest chains', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChains();
  }, []);

  const applyTemplate = (tpl) => {
    setTitle(tpl.title);
    setCategory(tpl.category);
    setStagesText(tpl.stages.join('\n'));
    setShowCreate(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const stageLines = stagesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!title.trim() || stageLines.length === 0) return;

    setSubmitting(true);
    try {
      const res = await apiRequest('/api/chains', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          category,
          stages: stageLines.map((s) => ({ title: s })),
        }),
      });
      if (res.success && res.data) {
        setChains((prev) => [res.data, ...prev]);
        setShowCreate(false);
        setTitle('');
        onToast?.('Quest chain created!', 'success');
        onRefreshTasks?.();
      }
    } catch (err) {
      onToast?.(err.message || 'Could not create quest chain', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteStage = async (questId) => {
    if (!questId) return;
    await onCompleteQuest(questId);
    await loadChains();
  };

  const handleArchiveToggle = async (chain) => {
    const next = chain.status === 'Archived' ? 'Active' : 'Archived';
    await apiRequest(`/api/chains/${chain._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    await loadChains();
  };

  const handleRenameStage = async (chain, stage) => {
    const nextTitle = window.prompt('Rename stage:', stage.title);
    if (!nextTitle || !nextTitle.trim() || nextTitle.trim() === stage.title) return;
    try {
      const stages = chain.stages.map((s) => ({
        _id: s._id,
        title: s._id === stage._id ? nextTitle.trim() : s.title,
      }));
      await apiRequest(`/api/chains/${chain._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ stages }),
      });
      await loadChains();
      onToast?.('Stage updated', 'success');
    } catch (err) {
      onToast?.(err.message || 'Could not rename stage', 'error');
    }
  };

  const handleMoveStage = async (chain, idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= chain.stages.length) return;
    if (chain.stages[idx].completed || chain.stages[targetIdx].completed) return;
    const reordered = [...chain.stages];
    [reordered[idx], reordered[targetIdx]] = [reordered[targetIdx], reordered[idx]];
    try {
      await apiRequest(`/api/chains/${chain._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          stages: reordered.map((s) => ({ _id: s._id, title: s.title })),
        }),
      });
      await loadChains();
    } catch (err) {
      onToast?.(err.message || 'Could not reorder stage', 'error');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="cq-surface rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-violet-950/50 border border-indigo-200 dark:border-violet-800 flex items-center justify-center text-indigo-600 dark:text-violet-400">
            <GitCommitHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-cq-text">Multi-Stage Quest Chains</h2>
            <p className="text-xs text-cq-muted mt-0.5">
              Connect sequential academic milestones into a visual roadmap with completion rewards.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <HowItWorksButton topicId="quest-chains" />
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="interactive-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Quest Chain</span>
          </button>
        </div>
      </div>

      {/* Starter Templates */}
      <div className="cq-surface rounded-2xl p-4">
        <div className="text-xs font-bold uppercase tracking-wider text-cq-muted mb-2">
          Editable Starter Templates
        </div>
        <div className="flex flex-wrap gap-2">
          {CHAIN_TEMPLATES.map((tpl) => (
            <button
              key={tpl.title}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className="px-3 py-1.5 rounded-xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-xs font-semibold text-cq-text cursor-pointer"
            >
              + {tpl.title}
            </button>
          ))}
        </div>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="cq-surface rounded-3xl p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Chain Title (e.g. Build a MERN Application)"
              className="sm:col-span-2 px-3.5 py-2 rounded-xl bg-cq-secondary border border-cq-border text-sm text-cq-text"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-semibold text-cq-text"
            >
              <option value="Project">Project</option>
              <option value="Study">Study</option>
              <option value="Lab">Lab</option>
              <option value="Assignment">Assignment</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-cq-muted mb-1">
              Stages (one per line)
            </label>
            <textarea
              rows={4}
              value={stagesText}
              onChange={(e) => setStagesText(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs text-cq-text"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-xs text-cq-muted cursor-pointer">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
            >
              {submitting ? 'Creating...' : 'Create Chain'}
            </button>
          </div>
        </form>
      )}

      {/* Chains Roadmap */}
      {loading ? (
        <div className="cq-surface rounded-3xl p-10 text-center text-xs text-cq-muted">Loading Quest Chains...</div>
      ) : chains.length === 0 ? (
        <div className="cq-surface rounded-3xl p-10 text-center text-xs text-cq-muted">
          No quest chains yet. Use a starter template above or create your own!
        </div>
      ) : (
        <div className="space-y-4">
          {chains.map((chain) => {
            const doneCount = chain.stages.filter((s) => s.completed).length;
            const currentIdx = chain.stages.findIndex((s) => !s.completed);
            return (
              <div key={chain._id} className="cq-surface rounded-3xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-extrabold text-cq-text">{chain.title}</h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cq-accentSoft text-cq-accentText">
                        {chain.status}
                      </span>
                    </div>
                    <p className="text-xs text-cq-muted mt-0.5">
                      {doneCount}/{chain.stages.length} stages completed &bull;{' '}
                      <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                        +{chain.bonusXP} XP, +{chain.bonusCoins}c, +{chain.skillPointsReward} SP
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleArchiveToggle(chain)}
                    aria-label={chain.status === 'Archived' ? 'Restore chain' : 'Archive chain'}
                    className="p-1.5 rounded-lg text-cq-muted hover:text-cq-text hover:bg-cq-hover cursor-pointer"
                  >
                    {chain.status === 'Archived' ? <ArchiveRestore className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
                  </button>
                </div>

                {/* Visual Horizontal / Wrapping Stage Timeline */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {chain.stages.map((st, idx) => {
                    const isCurrent = idx === currentIdx;
                    const qId = st.questId?._id || st.questId;
                    return (
                      <div
                        key={st._id}
                        className={`p-3 rounded-2xl border flex items-center justify-between gap-2.5 ${
                          st.completed
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                            : isCurrent
                            ? 'bg-cq-accentSoft border-indigo-400'
                            : 'bg-cq-secondary/60 border-cq-border'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-6 h-6 rounded-full bg-cq-surface border border-cq-border text-[11px] font-bold flex items-center justify-center shrink-0">
                            {st.completed ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : idx + 1}
                          </span>
                          <span className={`text-xs font-semibold truncate ${st.completed ? 'line-through text-cq-muted' : 'text-cq-text'}`}>
                            {st.title}
                          </span>
                          {isCurrent && (
                            <span className="px-1.5 py-0.5 rounded-md bg-indigo-600 text-white text-[9px] font-bold uppercase tracking-wider shrink-0">
                              Next
                            </span>
                          )}
                        </div>
                        {!st.completed && qId && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleMoveStage(chain, idx, -1)}
                              disabled={idx === 0 || chain.stages[idx - 1]?.completed}
                              aria-label="Move stage up"
                              className="p-1 rounded-lg hover:bg-cq-hover text-cq-muted disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveStage(chain, idx, 1)}
                              disabled={idx === chain.stages.length - 1 || chain.stages[idx + 1]?.completed}
                              aria-label="Move stage down"
                              className="p-1 rounded-lg hover:bg-cq-hover text-cq-muted disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRenameStage(chain, st)}
                              aria-label="Edit stage title"
                              className="p-1 rounded-lg hover:bg-cq-hover text-cq-muted cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCompleteStage(qId)}
                              className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold cursor-pointer"
                            >
                              Done
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
