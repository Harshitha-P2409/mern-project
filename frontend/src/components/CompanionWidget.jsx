import React, { useState } from 'react';
import { Sparkles, EyeOff, Eye, Settings2 } from 'lucide-react';
import { getCompanionById, getCompanionStage } from '../data/companions';
import CompanionArtwork from './CompanionArtwork';
import { useAuth } from '../context/AuthContext';

export default function CompanionWidget({
  user,
  onOpenSelectModal,
  celebrating = false,
  customMessage = '',
}) {
  const { updateProfile } = useAuth();
  const [msgIndex, setMsgIndex] = useState(0);

  const companion = getCompanionById(user?.selectedCompanion);
  const stageInfo = getCompanionStage(user?.level || 1);
  const isVisible = user?.companionVisible !== false;

  const toggleVisibility = async (nextVisible) => {
    try {
      await updateProfile({ companionVisible: nextVisible });
    } catch {
      // ignore transient error
    }
  };

  if (!isVisible && companion) {
    return (
      <div className="cq-surface rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3">
        <span className="text-xs text-cq-muted">
          {user?.companionNickname || companion.name} is resting
        </span>
        <button
          type="button"
          onClick={() => toggleVisibility(true)}
          className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-violet-400 hover:underline cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Show Companion</span>
        </button>
      </div>
    );
  }

  // Non-blocking introduction for users who haven't chosen a companion yet
  if (!companion) {
    return (
      <div className="cq-surface rounded-3xl p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <CompanionArtwork type="fox" level={1} className="w-12 h-12 shrink-0" />
          <div>
            <h4 className="text-xs font-extrabold text-cq-text">Adopt a Study Companion</h4>
            <p className="text-[11px] text-cq-muted">
              Pick a Fox, Cat, Owl, Dragon, or Bit-Bot to evolve alongside your studies.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenSelectModal}
          className="interactive-btn px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 text-white text-xs font-bold shrink-0 cursor-pointer"
        >
          Choose
        </button>
      </div>
    );
  }

  const displayName = user?.companionNickname || companion.name;
  const activeMessage = customMessage || companion.messages[msgIndex % companion.messages.length];

  return (
    <div className="cq-surface rounded-3xl p-4 flex items-center gap-3.5">
      <button
        type="button"
        onClick={() => setMsgIndex((i) => (i + 1) % companion.messages.length)}
        title="Click to interact with your companion"
        className="shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-2xl"
      >
        <CompanionArtwork
          type={companion.id}
          level={user?.level || 1}
          accessoryId={user?.equippedCosmetics?.companionAccessory}
          celebrating={celebrating}
          className="w-16 h-16"
        />
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <h4 className="text-sm font-extrabold text-cq-text truncate">{displayName}</h4>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-cq-accentSoft text-cq-accentText text-[10px] font-bold shrink-0">
              <Sparkles className="w-2.5 h-2.5" />
              {stageInfo.label}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onOpenSelectModal}
              title="Change companion"
              aria-label="Change companion"
              className="p-1 rounded-lg text-cq-muted hover:text-cq-text hover:bg-cq-hover cursor-pointer"
            >
              <Settings2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => toggleVisibility(false)}
              title="Minimize companion"
              aria-label="Minimize companion"
              className="p-1 rounded-lg text-cq-muted hover:text-cq-text hover:bg-cq-hover cursor-pointer"
            >
              <EyeOff className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <p className="text-xs text-cq-muted mt-1 leading-snug">
          &ldquo;{activeMessage}&rdquo;
        </p>
      </div>
    </div>
  );
}
