import React, { useEffect, useState, useMemo } from 'react';
import HowItWorksButton from '../features/guidance/HowItWorksButton';
import { triggerCelebration } from '../features/visuals/CelebrationHost';
import { motion } from 'framer-motion';
import {
  Code,
  BookOpen,
  Palette,
  Crown,
  Users,
  Microscope,
  Lock,
  Check,
  Sparkles,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import AvatarArtwork from './AvatarArtwork';

const BRANCH_ICONS = {
  programming: Code,
  knowledge: BookOpen,
  creativity: Palette,
  leadership: Crown,
  collaboration: Users,
  research: Microscope,
};

export default function SkillTreePage({ onToast }) {
  const { user, setUser } = useAuth();
  const [skillData, setSkillData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState(null);
  const [unlocking, setUnlocking] = useState(false);

  const loadSkills = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/skills');
      if (res.success && res.data) {
        setSkillData(res.data);
        if (!selectedNode && res.data.nodes?.length) {
          setSelectedNode(res.data.nodes[0]);
        }
      }
    } catch (err) {
      onToast?.(err.message || 'Failed to load skill tree', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSkills();
  }, []);

  const unlockedSet = useMemo(
    () => new Set(skillData?.unlockedSkills || []),
    [skillData?.unlockedSkills]
  );

  const handleUnlock = async (nodeId) => {
    setUnlocking(true);
    try {
      const res = await apiRequest('/api/skills/unlock', {
        method: 'POST',
        body: JSON.stringify({ nodeId }),
      });
      if (res.success && res.data) {
        setUser(res.data.user);
        triggerCelebration({ type: 'achievement', title: 'Skill Node Unlocked!', subtitle: `Unlocked ${nodeId}` });
        setSkillData((prev) => ({
          ...prev,
          skillPoints: res.data.user.skillPoints,
          unlockedSkills: res.data.user.unlockedSkills,
          skills: res.data.user.skills,
        }));
        onToast?.(res.message || 'Skill unlocked!', 'success');
      }
    } catch (err) {
      onToast?.(err.message || 'Could not unlock skill node', 'error');
    } finally {
      setUnlocking(false);
    }
  };

  if (loading || !skillData) {
    return (
      <div className="max-w-6xl mx-auto cq-surface rounded-3xl p-10 text-center text-xs text-cq-muted">
        Loading Academic Skill Tree...
      </div>
    );
  }

  const { branches, nodes, skillPoints } = skillData;

  const getNodeState = (node) => {
    if (unlockedSet.has(node.id)) return 'unlocked';
    const prereqMet = !node.prerequisiteId || unlockedSet.has(node.prerequisiteId);
    if (prereqMet && skillPoints >= node.requiredPoints) return 'available';
    return 'locked';
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="cq-surface rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-cq-text">Academic Skill Tree</h2>
          <p className="text-xs text-cq-muted mt-0.5">
            Earn Skill Points by completing quests and boss battles across 6 academic branches.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap self-start sm:self-center">
          <HowItWorksButton topicId="skill-tree" />
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-cq-accentSoft border border-indigo-200 dark:border-violet-800 text-cq-accentText font-mono text-sm font-extrabold">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>{skillPoints} Skill Points Available</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Interactive Radial / Branching Tree Canvas */}
        <div className="xl:col-span-8 cq-surface rounded-3xl p-5 overflow-x-auto">
          {/* Desktop Radial SVG + Node Map */}
          <div className="hidden md:block relative w-full min-w-[640px] h-[560px]">
            <svg viewBox="0 0 700 560" className="w-full h-full">
              {/* Connecting lines from center (350, 280) to 6 branches x 5 stages */}
              {branches.map((branch, bIdx) => {
                const angle = (bIdx * Math.PI * 2) / 6 - Math.PI / 2;
                const branchNodes = nodes.filter((n) => n.branch === branch.id).sort((a, b) => a.stage - b.stage);
                return branchNodes.map((node, sIdx) => {
                  const rPrev = sIdx === 0 ? 40 : 56 + (sIdx - 1) * 38;
                  const rCurr = 56 + sIdx * 38;
                  const x1 = 350 + Math.cos(angle) * rPrev;
                  const y1 = 280 + Math.sin(angle) * rPrev;
                  const x2 = 350 + Math.cos(angle) * rCurr;
                  const y2 = 280 + Math.sin(angle) * rCurr;
                  const unlocked = unlockedSet.has(node.id);
                  return (
                    <line
                      key={`line-${node.id}`}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={unlocked ? branch.color : '#cbd5e1'}
                      strokeOpacity={unlocked ? 0.95 : 0.45}
                      strokeWidth={unlocked ? 3.5 : 2}
                      strokeDasharray={unlocked ? undefined : '4 4'}
                    />
                  );
                });
              })}
            </svg>

            {/* Central Student Avatar */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              style={{ left: '50%', top: '50%' }}
            >
              <AvatarArtwork
                config={user?.avatarConfig}
                username={user?.username}
                className="w-16 h-16 ring-4 ring-indigo-500/30"
                rounded="rounded-2xl"
              />
            </div>

            {/* Branch Labels & 30 Interactive Nodes */}
            {branches.map((branch, bIdx) => {
              const angle = (bIdx * Math.PI * 2) / 6 - Math.PI / 2;
              const Icon = BRANCH_ICONS[branch.id] || Code;
              const branchNodes = nodes.filter((n) => n.branch === branch.id).sort((a, b) => a.stage - b.stage);
              const labelX = 50 + (Math.cos(angle) * 296 * 100) / 700;
              const labelY = 50 + (Math.sin(angle) * 256 * 100) / 560;

              return (
                <React.Fragment key={branch.id}>
                  <div
                    className="absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white shadow-xs pointer-events-none whitespace-nowrap"
                    style={{ left: `${labelX}%`, top: `${labelY}%`, backgroundColor: branch.color }}
                  >
                    {branch.name}
                  </div>

                  {branchNodes.map((node, sIdx) => {
                    const r = 56 + sIdx * 38;
                    const leftPct = 50 + (Math.cos(angle) * r * 100) / 700;
                    const topPct = 50 + (Math.sin(angle) * r * 100) / 560;
                    const state = getNodeState(node);
                    const isSelected = selectedNode?.id === node.id;

                    return (
                      <motion.button
                        key={node.id}
                        type="button"
                        whileHover={{ scale: 1.15 }}
                        onClick={() => setSelectedNode(node)}
                        aria-label={`${node.name} (${state})`}
                        title={`${node.name} — ${node.requiredPoints} SP`}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full border-2 flex items-center justify-center transition cursor-pointer shadow-sm ${
                          isSelected ? 'ring-4 ring-amber-400/60' : ''
                        }`}
                        style={{
                          left: `${leftPct}%`,
                          top: `${topPct}%`,
                          backgroundColor:
                            state === 'unlocked'
                              ? branch.color
                              : state === 'available'
                              ? '#ffffff'
                              : '#e2e8f0',
                          borderColor: state === 'locked' ? '#94a3b8' : branch.color,
                          color: state === 'unlocked' ? '#ffffff' : branch.color,
                        }}
                      >
                        {state === 'unlocked' ? (
                          <Check className="w-4 h-4 stroke-[3]" />
                        ) : state === 'available' ? (
                          <Icon className="w-4 h-4" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-slate-500" />
                        )}
                      </motion.button>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </div>

          {/* Mobile Branch List Layout */}
          <div className="md:hidden space-y-4">
            {branches.map((branch) => {
              const Icon = BRANCH_ICONS[branch.id] || Code;
              const branchNodes = nodes.filter((n) => n.branch === branch.id);
              return (
                <div key={branch.id} className="p-3.5 rounded-2xl bg-cq-secondary/60 border border-cq-border space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white" style={{ backgroundColor: branch.color }}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-sm font-extrabold text-cq-text">{branch.name}</span>
                  </div>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {branchNodes.map((node) => {
                      const state = getNodeState(node);
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => setSelectedNode(node)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border shrink-0 cursor-pointer ${
                            selectedNode?.id === node.id ? 'ring-2 ring-amber-400' : ''
                          } ${
                            state === 'unlocked'
                              ? 'text-white border-transparent'
                              : 'bg-cq-surface text-cq-text border-cq-border'
                          }`}
                          style={state === 'unlocked' ? { backgroundColor: branch.color } : undefined}
                        >
                          {node.stageLabel} ({node.requiredPoints} SP)
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Node Inspector */}
        <aside className="xl:col-span-4 cq-surface rounded-3xl p-5 space-y-4">
          {selectedNode ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-cq-accentSoft text-cq-accentText">
                  Stage {selectedNode.stage} &bull; {selectedNode.stageLabel}
                </span>
                <span className="text-xs font-mono font-bold text-cq-muted">
                  Cost: {selectedNode.requiredPoints} SP
                </span>
              </div>

              <div>
                <h3 className="text-lg font-extrabold text-cq-text">{selectedNode.name}</h3>
                <p className="text-xs text-cq-muted mt-1 leading-relaxed">{selectedNode.description}</p>
              </div>

              {selectedNode.rewardTitle && (
                <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs">
                  <span className="font-bold text-amber-800 dark:text-amber-300">
                    Title Milestone: {selectedNode.rewardTitle}
                  </span>
                </div>
              )}

              {getNodeState(selectedNode) === 'unlocked' ? (
                <div className="py-2.5 px-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold text-center">
                  Skill Unlocked
                </div>
              ) : getNodeState(selectedNode) === 'available' ? (
                <button
                  type="button"
                  disabled={unlocking}
                  onClick={() => handleUnlock(selectedNode.id)}
                  className="interactive-btn w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {unlocking ? 'Unlocking...' : `Unlock Node (${selectedNode.requiredPoints} SP)`}
                </button>
              ) : (
                <div className="py-2.5 px-4 rounded-xl bg-cq-secondary text-cq-muted text-xs font-semibold text-center space-y-1">
                  {selectedNode.prerequisiteId && !unlockedSet.has(selectedNode.prerequisiteId) && (
                    <div>
                      Requires:{' '}
                      <span className="font-bold text-cq-text">
                        {nodes.find((n) => n.id === selectedNode.prerequisiteId)?.name || 'Previous stage'}
                      </span>
                    </div>
                  )}
                  {skillPoints < selectedNode.requiredPoints && (
                    <div>
                      Need {selectedNode.requiredPoints - skillPoints} more Skill{' '}
                      {selectedNode.requiredPoints - skillPoints === 1 ? 'Point' : 'Points'} (have {skillPoints}/{selectedNode.requiredPoints} SP)
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-cq-muted">Select any skill node to inspect or unlock it.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
