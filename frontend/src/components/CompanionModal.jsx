import React, { useState, useEffect } from 'react';
import { X, Sparkles, Check } from 'lucide-react';
import { COMPANIONS, getCompanionStage } from '../data/companions';
import CompanionArtwork from './CompanionArtwork';
import { useAuth } from '../context/AuthContext';
import { useDialogAccessibility } from '../utils/useDialogAccessibility';

export default function CompanionModal({ isOpen, onClose, onSaved }) {
  const { user, updateProfile } = useAuth();
  const [selectedId, setSelectedId] = useState(user?.selectedCompanion || 'fox');
  const [nickname, setNickname] = useState(user?.companionNickname || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  useDialogAccessibility(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setSelectedId(user?.selectedCompanion || 'fox');
      setNickname(user?.companionNickname || '');
      setError('');
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const currentCompanion = COMPANIONS.find((c) => c.id === selectedId) || COMPANIONS[0];
  const stageInfo = getCompanionStage(user?.level || 1);

  const handleConfirm = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await updateProfile({
        selectedCompanion: selectedId,
        companionNickname: nickname.trim(),
        companionVisible: true,
      });
      if (onSaved) onSaved(`${nickname.trim() || currentCompanion.name} is now your study companion!`);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save companion selection');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-label="Choose Your Study Companion" className="relative w-full max-w-2xl bg-cq-surface border border-cq-border text-cq-text rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-cq-border">
          <div>
            <h3 className="text-lg font-extrabold text-cq-text">Choose Your Study Companion</h3>
            <p className="text-xs text-cq-muted mt-0.5">
              Your companion evolves at Levels 5, 10, and 20 as you complete quests.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close companion modal"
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

        <form onSubmit={handleConfirm} className="mt-4 space-y-5">
          {/* Companion Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {COMPANIONS.map((comp) => {
              const active = selectedId === comp.id;
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => setSelectedId(comp.id)}
                  className={`p-3 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center gap-1.5 ${
                    active
                      ? 'bg-cq-accentSoft border-indigo-500 dark:border-violet-400 ring-2 ring-indigo-500/20'
                      : 'bg-cq-secondary/60 border-cq-border hover:bg-cq-hover'
                  }`}
                >
                  <CompanionArtwork type={comp.id} level={user?.level || 1} className="w-16 h-16" />
                  <span className="text-xs font-extrabold text-cq-text">{comp.name}</span>
                  <span className="text-[10px] text-cq-muted">{comp.species}</span>
                </button>
              );
            })}
          </div>

          {/* Selected Preview & Nickname */}
          <div className="p-4 rounded-2xl bg-cq-secondary/70 border border-cq-border flex flex-col sm:flex-row items-center gap-4">
            <CompanionArtwork
              type={currentCompanion.id}
              level={user?.level || 1}
              className="w-24 h-24 shrink-0"
            />
            <div className="flex-1 min-w-0 space-y-2 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                <h4 className="text-base font-extrabold text-cq-text">{currentCompanion.name}</h4>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cq-accentSoft text-cq-accentText text-[10px] font-bold">
                  <Sparkles className="w-3 h-3" />
                  Stage {stageInfo.stage}: {stageInfo.label}
                </span>
              </div>
              <p className="text-xs text-cq-muted">{currentCompanion.personality}</p>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-cq-muted mb-1">
                  Custom Nickname (Optional)
                </label>
                <input
                  type="text"
                  maxLength={30}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder={`e.g. ${currentCompanion.name}`}
                  className="w-full sm:max-w-xs px-3 py-1.5 rounded-xl bg-cq-surface border border-cq-border text-xs text-cq-text focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-cq-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-cq-muted hover:text-cq-text cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="interactive-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 text-white text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Confirm Companion'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
