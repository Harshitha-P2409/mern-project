import React, { useEffect, useRef, useState } from 'react';
import { getAnimatedBackgroundEnabled } from './visualPrefs';

const PARTICLES = [
  { top: '14%', left: '12%', size: 6, delay: '0s' },
  { top: '24%', left: '78%', size: 8, delay: '2s' },
  { top: '42%', left: '22%', size: 5, delay: '4s' },
  { top: '58%', left: '86%', size: 7, delay: '1s' },
  { top: '72%', left: '34%', size: 6, delay: '3s' },
  { top: '18%', left: '48%', size: 5, delay: '5s' },
  { top: '65%', left: '65%', size: 8, delay: '2.5s' },
];

export default function AmbientBackground() {
  const rootRef = useRef(null);
  const [enabled, setEnabled] = useState(() => getAnimatedBackgroundEnabled());
  const [hidden, setHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden
  );

  useEffect(() => {
    const onPref = (e) => {
      if (e?.detail?.animatedBackground !== undefined) {
        setEnabled(Boolean(e.detail.animatedBackground));
      } else {
        setEnabled(getAnimatedBackgroundEnabled());
      }
    };
    const onVis = () => setHidden(document.hidden);
    window.addEventListener('cq:visual-prefs-changed', onPref);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('cq:visual-prefs-changed', onPref);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  useEffect(() => {
    if (!enabled || hidden) return undefined;
    const onMove = (e) => {
      if (!rootRef.current) return;
      const x = `${Math.round((e.clientX / Math.max(1, window.innerWidth)) * 100)}%`;
      const y = `${Math.round((e.clientY / Math.max(1, window.innerHeight)) * 100)}%`;
      rootRef.current.style.setProperty('--cq-mx', x);
      rootRef.current.style.setProperty('--cq-my', y);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [enabled, hidden]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={`cq-ambient-root ${!enabled || hidden ? 'cq-ambient-paused' : ''}`}
    >
      <div className="cq-ambient-gradient" />
      {enabled && <div className="cq-cursor-glow" />}

      {enabled &&
        PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="cq-ambient-particle"
            style={{
              top: p.top,
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDelay: p.delay,
            }}
          />
        ))}

      {/* Subtle original campus silhouette near the bottom */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 w-full h-24 sm:h-32 opacity-[0.07] dark:opacity-[0.12] text-indigo-900 dark:text-indigo-300"
      >
        <path
          fill="currentColor"
          d="M0,160 L0,120 L80,120 L80,95 L130,75 L180,95 L180,120 L280,120 L280,82 L315,82 L315,52 L335,34 L355,52 L355,82 L390,82 L390,120 L540,120 L540,98 L610,98 L610,120 L740,120 L740,70 L785,48 L830,70 L830,120 L980,120 L980,88 L1045,88 L1045,120 L1180,120 L1180,76 L1225,58 L1270,76 L1270,120 L1440,120 L1440,160 Z"
        />
      </svg>
    </div>
  );
}
