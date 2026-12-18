import React from 'react';

export const PROFILE_FRAME_STYLES = {
  frame_emerald_leaves: {
    name: 'Emerald Leaves',
    gradient: 'linear-gradient(135deg, #10b981, #059669, #34d399)',
    glow: '0 0 12px rgba(16, 185, 129, 0.35)',
    badge: '🌿',
    animate: false,
  },
  frame_crystal_blue: {
    name: 'Crystal Blue',
    gradient: 'linear-gradient(135deg, #06b6d4, #3b82f6, #60a5fa)',
    glow: '0 0 12px rgba(59, 130, 246, 0.35)',
    badge: '💎',
    animate: false,
  },
  frame_cherry_blossoms: {
    name: 'Cherry Blossoms',
    gradient: 'linear-gradient(135deg, #f472b6, #fb7185, #fbcfe8)',
    glow: '0 0 14px rgba(244, 114, 182, 0.4)',
    badge: '🌸',
    animate: false,
  },
  frame_golden_scholar: {
    name: 'Golden Scholar',
    gradient: 'linear-gradient(135deg, #f59e0b, #eab308, #fde047)',
    glow: '0 0 14px rgba(245, 158, 11, 0.42)',
    badge: '🏅',
    animate: false,
  },
  frame_midnight_stars: {
    name: 'Midnight Stars',
    gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6, #1e1b4b)',
    glow: '0 0 16px rgba(139, 92, 246, 0.45)',
    badge: '✨',
    animate: true,
  },
  frame_legendary_crown: {
    name: 'Legendary Crown',
    gradient: 'linear-gradient(135deg, #fbbf24, #f97316, #ec4899, #fbbf24)',
    glow: '0 0 18px rgba(251, 191, 36, 0.55)',
    badge: '👑',
    animate: true,
  },
};

export default function ProfileFrameWrapper({
  frameId,
  children,
  rounded = 'rounded-xl',
  showBadge = true,
  size = 'md',
}) {
  const frame = frameId ? PROFILE_FRAME_STYLES[frameId] : null;
  if (!frame) return children;

  const pad = size === 'sm' ? 'p-[2px]' : size === 'lg' ? 'p-[3.5px]' : 'p-[2.5px]';

  return (
    <div
      className={`relative inline-flex shrink-0 ${rounded} ${pad} ${frame.animate ? 'cq-frame-shimmer' : ''}`}
      style={{
        background: frame.gradient,
        boxShadow: frame.glow,
      }}
      title={frame.name}
    >
      <div className={`${rounded} overflow-hidden bg-cq-surface`}>{children}</div>
      {showBadge && size !== 'sm' && (
        <span
          aria-hidden="true"
          className="absolute -bottom-1 -right-1 text-[11px] leading-none bg-cq-surface rounded-full p-0.5 shadow border border-cq-border select-none"
        >
          {frame.badge}
        </span>
      )}
    </div>
  );
}
