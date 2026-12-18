import React from 'react';
import AvatarArtwork from './AvatarArtwork';
import CompanionArtwork from './CompanionArtwork';
import ProfileFrameWrapper from './ProfileFrameWrapper';
import { Sparkles, Trees, Palette } from 'lucide-react';

export const RARITY_BADGES = {
  starter: { label: 'Starter', cls: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
  common: { label: 'Common', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
  rare: { label: 'Rare', cls: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300' },
  epic: { label: 'Epic', cls: 'bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300' },
  legendary: { label: 'Legendary', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' },
};

export default function CosmeticPreviewArtwork({ item, user, size = 'md' }) {
  const dim = size === 'lg' ? 'w-24 h-24' : 'w-16 h-16';
  const rounded = size === 'lg' ? 'rounded-2xl' : 'rounded-xl';

  if (item.category === 'outfit') {
    return (
      <AvatarArtwork
        config={user?.avatarConfig}
        equippedCosmetics={{ ...(user?.equippedCosmetics || {}), outfit: item.id }}
        username={user?.username}
        className={dim}
        rounded={rounded}
      />
    );
  }

  if (item.category === 'avatar_accessory') {
    return (
      <AvatarArtwork
        config={user?.avatarConfig}
        equippedCosmetics={{ ...(user?.equippedCosmetics || {}), avatarAccessory: item.id }}
        username={user?.username}
        className={dim}
        rounded={rounded}
      />
    );
  }

  if (item.category === 'companion_accessory') {
    return (
      <div className={`${dim} ${rounded} bg-cq-secondary border border-cq-border flex items-center justify-center overflow-hidden`}>
        <CompanionArtwork
          type={user?.selectedCompanion || 'fox'}
          level={user?.level || 1}
          accessoryId={item.id}
          className={size === 'lg' ? 'w-20 h-20' : 'w-14 h-14'}
        />
      </div>
    );
  }

  if (item.category === 'profile_frame') {
    return (
      <ProfileFrameWrapper frameId={item.id} rounded={rounded} size={size === 'lg' ? 'lg' : 'md'}>
        <AvatarArtwork
          config={user?.avatarConfig}
          equippedCosmetics={user?.equippedCosmetics}
          username={user?.username}
          className={dim}
          rounded={rounded}
        />
      </ProfileFrameWrapper>
    );
  }

  if (item.category === 'color_theme') {
    return (
      <div
        className={`${dim} ${rounded} border border-white/25 shadow-inner flex flex-col items-center justify-center text-white relative overflow-hidden`}
        style={{ background: item.renderConfig?.previewGradient || 'linear-gradient(135deg, #4f46e5, #0ea5e9)' }}
      >
        <Palette className="w-6 h-6 drop-shadow" />
        <span className="text-[9px] font-extrabold uppercase tracking-wider mt-1 drop-shadow">
          Theme
        </span>
      </div>
    );
  }

  // Campus decoration architectural miniature badge
  return (
    <div
      className={`${dim} ${rounded} bg-gradient-to-br from-emerald-50 to-sky-50 dark:from-emerald-950/50 dark:to-slate-900 border border-cq-border flex flex-col items-center justify-center relative overflow-hidden`}
    >
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center shadow-sm"
        style={{ backgroundColor: item.renderConfig?.color || '#10b981' }}
      >
        <Trees className="w-4 h-4 text-white" />
      </div>
      <span className="text-[9px] font-bold text-cq-muted mt-1 inline-flex items-center gap-0.5">
        <Sparkles className="w-2.5 h-2.5 text-amber-500" /> 3D Campus
      </span>
    </div>
  );
}
