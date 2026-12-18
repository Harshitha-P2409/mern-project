import React, { useState } from 'react';
import { X, Plus, Trash2, Swords } from 'lucide-react';
import networkTitanImg from '../assets/bosses/network_titan.jpg';
import databaseGolemImg from '../assets/bosses/database_golem.jpg';
import algorithmSerpentImg from '../assets/bosses/algorithm_serpent.jpg';
import deadlineDragonImg from '../assets/bosses/deadline_dragon.jpg';
import compilerColossusImg from '../assets/bosses/compiler_colossus.jpg';
import examOverlordImg from '../assets/bosses/exam_overlord.jpg';
import { useDialogAccessibility } from '../utils/useDialogAccessibility';

export const BOSS_ARTWORK_MAP = {
  network_titan: { name: 'The Network Titan', img: networkTitanImg, tagline: 'Mechanical Guardian of Packets' },
  database_golem: { name: 'The Database Golem', img: databaseGolemImg, tagline: 'Stone Keeper of Schemas' },
  algorithm_serpent: { name: 'The Algorithm Serpent', img: algorithmSerpentImg, tagline: 'Weaver of Complexity' },
  deadline_dragon: { name: 'The Deadline Dragon', img: deadlineDragonImg, tagline: 'Warden of the Final Hour' },
  compiler_colossus: { name: 'The Compiler Colossus', img: compilerColossusImg, tagline: 'Sentinel of Syntax' },
  exam_overlord: { name: 'The Exam Overlord', img: examOverlordImg, tagline: 'Archmage of Finals' },
};

export default function CreateBossModal({ isOpen, onClose, onCreated }) {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [objective, setObjective] = useState('');
  const [deadline, setDeadline] = useState('');
  const [difficulty, setDifficulty] = useState('Hard');
  const [bossCharacter, setBossCharacter] = useState('network_titan');
  const [milestones, setMilestones] = useState([
    { title: 'Complete Module 1', weight: 1, category: 'Study' },
    { title: 'Complete Module 2', weight: 1, category: 'Study' },
    { title: 'Solve Previous Question Papers', weight: 2, category: 'Assignment' },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  useDialogAccessibility(isOpen, onClose);

  if (!isOpen) return null;

  const addMilestone = () => {
    setMilestones((prev) => [...prev, { title: '', weight: 1, category: 'Study' }]);
  };

  const updateMilestone = (idx, field, value) => {
    setMilestones((prev) => prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m)));
  };

  const removeMilestone = (idx) => {
    if (milestones.length <= 1) return;
    setMilestones((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validMilestones = milestones.filter((m) => m.title.trim());
    if (!name.trim() || validMilestones.length === 0) {
      setError('Provide a boss name and at least one milestone.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onCreated({
        name: name.trim(),
        subject: subject.trim(),
        objective: objective.trim(),
        deadline: deadline || null,
        difficulty,
        bossCharacter,
        milestones: validMilestones.map((m) => ({
          title: m.title.trim(),
          weight: Number(m.weight) || 1,
          category: m.category || 'Study',
        })),
      });
      setName('');
      setSubject('');
      setObjective('');
      onClose();
    } catch (err) {
      setError(err.message || 'Could not create boss battle');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Create Academic Boss Battle"
        className="relative w-full max-w-2xl bg-cq-surface border border-cq-border text-cq-text rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between pb-4 border-b border-cq-border">
          <div className="flex items-center gap-2.5">
            <Swords className="w-5 h-5 text-rose-500" />
            <h3 className="text-lg font-extrabold text-cq-text">Create Academic Boss Battle</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close boss modal"
            className="p-1.5 rounded-xl text-cq-muted hover:text-cq-text hover:bg-cq-hover cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Boss Character Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-2">
              Select Boss Guardian
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {Object.entries(BOSS_ARTWORK_MAP).map(([id, info]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setBossCharacter(id)}
                  className={`p-1.5 rounded-2xl border text-center transition cursor-pointer ${
                    bossCharacter === id
                      ? 'border-indigo-500 bg-cq-accentSoft ring-2 ring-indigo-500/20'
                      : 'border-cq-border bg-cq-secondary/60 hover:bg-cq-hover'
                  }`}
                >
                  <img src={info.img} alt={info.name} className="w-full h-14 object-cover rounded-xl mb-1" />
                  <span className="text-[10px] font-bold text-cq-text line-clamp-1">{info.name.replace('The ', '')}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                Boss Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. The Network Titan"
                className="w-full px-3.5 py-2 rounded-xl bg-cq-secondary border border-cq-border text-sm text-cq-text"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Computer Networks"
                className="w-full px-3.5 py-2 rounded-xl bg-cq-secondary border border-cq-border text-sm text-cq-text"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-semibold text-cq-text"
              >
                <option value="Easy">Easy (100 HP)</option>
                <option value="Medium">Medium (150 HP)</option>
                <option value="Hard">Hard (200 HP)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                Deadline
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs text-cq-text"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                Academic Objective
              </label>
              <input
                type="text"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                placeholder="Ace midterm exam"
                className="w-full px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs text-cq-text"
              />
            </div>
          </div>

          {/* Milestones (auto-linked to My Quests) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-cq-muted">
                Academic Milestones (Auto-created as Linked Quests)
              </label>
              <button
                type="button"
                onClick={addMilestone}
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-violet-400 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Milestone</span>
              </button>
            </div>

            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {milestones.map((ms, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    value={ms.title}
                    onChange={(e) => updateMilestone(idx, 'title', e.target.value)}
                    placeholder={`Milestone ${idx + 1}`}
                    className="flex-1 px-3 py-1.5 rounded-xl bg-cq-secondary border border-cq-border text-xs text-cq-text"
                  />
                  <select
                    value={ms.category}
                    onChange={(e) => updateMilestone(idx, 'category', e.target.value)}
                    aria-label="Milestone category"
                    className="px-2 py-1.5 rounded-xl bg-cq-secondary border border-cq-border text-xs"
                  >
                    <option value="Study">Study</option>
                    <option value="Assignment">Assignment</option>
                    <option value="Lab">Lab</option>
                    <option value="Project">Project</option>
                  </select>
                  <select
                    value={ms.weight}
                    onChange={(e) => updateMilestone(idx, 'weight', Number(e.target.value))}
                    aria-label="Milestone weight"
                    className="px-2 py-1.5 rounded-xl bg-cq-secondary border border-cq-border text-xs"
                  >
                    <option value={1}>1x</option>
                    <option value={2}>2x</option>
                    <option value={3}>3x</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => removeMilestone(idx)}
                    aria-label="Remove milestone"
                    className="p-1.5 rounded-lg text-cq-muted hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-cq-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-cq-muted cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="interactive-btn px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Summoning Boss...' : 'Launch Boss Battle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
