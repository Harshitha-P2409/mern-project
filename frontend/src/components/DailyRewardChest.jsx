import React from 'react';
import { motion } from 'framer-motion';

export default function DailyRewardChest({ available = false, claiming = false }) {
  return (
    <motion.div
      animate={
        available && !claiming
          ? { y: [0, -3, 0] }
          : { y: 0 }
      }
      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      className="w-14 h-14 shrink-0 flex items-center justify-center"
    >
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        {/* Glow behind chest when available */}
        {available && (
          <circle cx="32" cy="34" r="26" fill="#fbbf24" fillOpacity="0.22" />
        )}
        {/* Chest Base */}
        <rect
          x="10"
          y="28"
          width="44"
          height="26"
          rx="5"
          fill={available ? '#b45309' : '#64748b'}
          stroke={available ? '#f59e0b' : '#94a3b8'}
          strokeWidth="2"
        />
        {/* Chest Lid */}
        <path
          d={available ? 'M10 28 C10 16 54 16 54 28 Z' : 'M10 28 C10 19 54 19 54 28 Z'}
          fill={available ? '#d97706' : '#475569'}
          stroke={available ? '#fbbf24' : '#94a3b8'}
          strokeWidth="2"
        />
        {/* Gold Bands */}
        <rect x="18" y="20" width="5" height="34" rx="1.5" fill={available ? '#fbbf24' : '#94a3b8'} />
        <rect x="41" y="20" width="5" height="34" rx="1.5" fill={available ? '#fbbf24' : '#94a3b8'} />
        {/* Center Lock Plate */}
        <rect x="27" y="24" width="10" height="12" rx="3" fill={available ? '#fde68a' : '#cbd5e1'} />
        <circle cx="32" cy="30" r="2" fill={available ? '#92400e' : '#475569'} />
        {/* Sparkle Stars when available */}
        {available && (
          <>
            <path d="M52 12 L53.5 15.5 L57 17 L53.5 18.5 L52 22 L50.5 18.5 L47 17 L50.5 15.5 Z" fill="#fde047" />
            <path d="M13 14 L14 16.5 L16.5 17.5 L14 18.5 L13 21 L12 18.5 L9.5 17.5 L12 16.5 Z" fill="#fde047" />
          </>
        )}
      </svg>
    </motion.div>
  );
}
