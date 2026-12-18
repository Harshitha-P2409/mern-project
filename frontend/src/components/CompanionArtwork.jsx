import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { getCompanionStage } from '../data/companions';

export default function CompanionArtwork({
  type = 'fox',
  level = 1,
  accessoryId = null,
  className = 'w-20 h-20',
  celebrating = false,
}) {
  const prefersReduced = useReducedMotion();
  const { stage } = getCompanionStage(level);

  const breathe = prefersReduced
    ? {}
    : {
        animate: celebrating
          ? { y: [0, -7, 0], scale: [1, 1.05, 1] }
          : { y: [0, -2.5, 0] },
        transition: {
          duration: celebrating ? 0.55 : 2.8,
          repeat: celebrating ? 2 : Infinity,
          ease: 'easeInOut',
        },
      };

  const blink = prefersReduced
    ? {}
    : {
        animate: { scaleY: [1, 1, 0.1, 1, 1] },
        transition: {
          duration: 4.5,
          times: [0, 0.92, 0.95, 0.98, 1],
          repeat: Infinity,
        },
      };

  return (
    <motion.div {...breathe} className={`inline-flex items-center justify-center select-none ${className}`}>
      <svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        {/* Stage 4 Evolution Aura */}
        {stage >= 4 && (
          <circle cx="48" cy="50" r="40" fill="#fbbf24" fillOpacity="0.16" stroke="#fbbf24" strokeOpacity="0.45" strokeDasharray="4 4" strokeWidth="1.5" />
        )}

        {/* FOX */}
        {type === 'fox' && (
          <g>
            {/* Fluffy Tail */}
            <path d="M62 66C76 64 84 52 80 42C75 45 69 51 64 58Z" fill="#ea580c" />
            <path d="M77 44C80 46 81 51 77 56C74 52 74 47 77 44Z" fill="#fff7ed" />
            {/* Body */}
            <ellipse cx="48" cy="67" rx="18" ry="15" fill="#ea580c" />
            <ellipse cx="48" cy="69" rx="10" ry="11" fill="#fff7ed" />
            {/* Ears */}
            <polygon points="28,34 24,14 40,26" fill="#c2410c" />
            <polygon points="30,30 27,18 37,26" fill="#fed7aa" />
            <polygon points="68,34 72,14 56,26" fill="#c2410c" />
            <polygon points="66,30 69,18 59,26" fill="#fed7aa" />
            {/* Head */}
            <ellipse cx="48" cy="40" rx="20" ry="17" fill="#f97316" />
            <path d="M28 42C34 40 42 46 48 55C54 46 62 40 68 42C66 52 57 57 48 57C39 57 30 52 28 42Z" fill="#fff7ed" />
            {/* Eyes */}
            <motion.g {...blink} style={{ transformOrigin: '48px 39px' }}>
              <circle cx="40" cy="39" r="3" fill="#1e293b" />
              <circle cx="56" cy="39" r="3" fill="#1e293b" />
              <circle cx="41" cy="38" r="1" fill="#ffffff" />
              <circle cx="57" cy="38" r="1" fill="#ffffff" />
            </motion.g>
            {/* Nose */}
            <ellipse cx="48" cy="46" rx="3" ry="2" fill="#1e293b" />
            {/* Stage 2+: Scholar Scarf */}
            {stage >= 2 && (
              <path d="M33 55C40 59 56 59 63 55L65 61C56 64 40 64 31 61Z" fill="#4f46e5" />
            )}
            {/* Stage 3+: Brass Monocle */}
            {stage >= 3 && (
              <circle cx="56" cy="39" r="5.5" stroke="#fbbf24" strokeWidth="1.8" fill="none" />
            )}
            {/* Stage 4: Academic Crest */}
            {stage >= 4 && (
              <path d="M40 21L48 15L56 21L52 24H44L40 21Z" fill="#fbbf24" />
            )}
          </g>
        )}

        {/* CAT */}
        {type === 'cat' && (
          <g>
            {/* Curled Tail */}
            <path d="M62 72C75 72 80 61 75 52" stroke="#6366f1" strokeWidth="6" strokeLinecap="round" fill="none" />
            {/* Body */}
            <ellipse cx="48" cy="67" rx="17" ry="15" fill="#818cf8" />
            <ellipse cx="48" cy="69" rx="9" ry="10" fill="#eef2ff" />
            {/* Ears */}
            <polygon points="29,34 27,15 41,25" fill="#6366f1" />
            <polygon points="31,31 30,19 38,26" fill="#fbcfe8" />
            <polygon points="67,34 69,15 55,25" fill="#6366f1" />
            <polygon points="65,31 66,19 58,26" fill="#fbcfe8" />
            {/* Head */}
            <ellipse cx="48" cy="40" rx="19" ry="16" fill="#818cf8" />
            {/* Cheek stripes */}
            <line x1="30" y1="41" x2="35" y2="42" stroke="#4f46e5" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="66" y1="41" x2="61" y2="42" stroke="#4f46e5" strokeWidth="1.8" strokeLinecap="round" />
            {/* Eyes */}
            <motion.g {...blink} style={{ transformOrigin: '48px 39px' }}>
              <circle cx="40" cy="39" r="3.2" fill="#0f172a" />
              <circle cx="56" cy="39" r="3.2" fill="#0f172a" />
              <circle cx="41" cy="38" r="1.1" fill="#ffffff" />
              <circle cx="57" cy="38" r="1.1" fill="#ffffff" />
            </motion.g>
            {/* Nose & Mouth */}
            <polygon points="46,44 50,44 48,46.5" fill="#f472b6" />
            <path d="M44 48Q48 51 52 48" stroke="#1e293b" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            {/* Stage 2+: Gold Bell Collar */}
            {stage >= 2 && (
              <g>
                <path d="M35 54Q48 59 61 54" stroke="#ec4899" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                <circle cx="48" cy="58" r="3" fill="#fbbf24" />
              </g>
            )}
            {/* Stage 3+: Scholar Beret */}
            {stage >= 3 && (
              <ellipse cx="51" cy="23" rx="13" ry="5" fill="#312e81" />
            )}
            {/* Stage 4: Floating Star */}
            {stage >= 4 && (
              <path d="M74 22L76 27L81 28L77 31L78 36L74 33L70 36L71 31L67 28L72 27Z" fill="#fbbf24" />
            )}
          </g>
        )}

        {/* OWL */}
        {type === 'owl' && (
          <g>
            {/* Body */}
            <ellipse cx="48" cy="60" rx="20" ry="22" fill="#0f766e" />
            <ellipse cx="48" cy="64" rx="13" ry="15" fill="#ccfbf1" />
            {/* Feather pattern */}
            <path d="M42 62Q45 65 48 62Q51 65 54 62" stroke="#14b8a6" strokeWidth="1.6" fill="none" />
            <path d="M40 69Q44 72 48 69Q52 72 56 69" stroke="#14b8a6" strokeWidth="1.6" fill="none" />
            {/* Wings */}
            <ellipse cx="28" cy="60" rx="6" ry="14" fill="#115e59" />
            <ellipse cx="68" cy="60" rx="6" ry="14" fill="#115e59" />
            {/* Ear tufts */}
            <polygon points="30,28 24,18 37,24" fill="#115e59" />
            <polygon points="66,28 72,18 59,24" fill="#115e59" />
            {/* Eye discs */}
            <circle cx="40" cy="37" r="9" fill="#f0fdfa" />
            <circle cx="56" cy="37" r="9" fill="#f0fdfa" />
            <motion.g {...blink} style={{ transformOrigin: '48px 37px' }}>
              <circle cx="40" cy="37" r="4" fill="#0f172a" />
              <circle cx="56" cy="37" r="4" fill="#0f172a" />
              <circle cx="41.5" cy="35.5" r="1.3" fill="#ffffff" />
              <circle cx="57.5" cy="35.5" r="1.3" fill="#ffffff" />
            </motion.g>
            {/* Beak */}
            <polygon points="45,41 51,41 48,47" fill="#f59e0b" />
            {/* Stage 2+: Reading Glasses */}
            {stage >= 2 && (
              <g stroke="#fbbf24" strokeWidth="1.8" fill="none">
                <circle cx="40" cy="37" r="7" />
                <circle cx="56" cy="37" r="7" />
                <line x1="47" y1="37" x2="49" y2="37" />
              </g>
            )}
            {/* Stage 3+: Graduation Cap */}
            {stage >= 3 && (
              <g>
                <polygon points="48,11 66,18 48,24 30,18" fill="#1e1b4b" />
                <rect x="38" y="21" width="20" height="4" rx="1" fill="#312e81" />
              </g>
            )}
            {/* Stage 4: Golden Scroll */}
            {stage >= 4 && (
              <rect x="66" y="48" width="12" height="5" rx="2" fill="#fde68a" stroke="#d97706" strokeWidth="1.2" />
            )}
          </g>
        )}

        {/* DRAGON */}
        {type === 'dragon' && (
          <g>
            {/* Wings */}
            <path d="M30 56L12 42L18 62Z" fill="#be123c" />
            <path d="M66 56L84 42L78 62Z" fill="#be123c" />
            {/* Tail */}
            <path d="M62 72Q78 72 82 60" stroke="#e11d48" strokeWidth="6" strokeLinecap="round" fill="none" />
            {/* Body */}
            <ellipse cx="48" cy="66" rx="17" ry="15" fill="#e11d48" />
            <ellipse cx="48" cy="68" rx="10" ry="11" fill="#ffe4e6" />
            {/* Horns */}
            <polygon points="34,26 28,12 40,22" fill="#fbbf24" />
            <polygon points="62,26 68,12 56,22" fill="#fbbf24" />
            {/* Head */}
            <ellipse cx="48" cy="39" rx="19" ry="16" fill="#f43f5e" />
            <ellipse cx="48" cy="45" rx="12" ry="7" fill="#fda4af" />
            {/* Eyes */}
            <motion.g {...blink} style={{ transformOrigin: '48px 36px' }}>
              <circle cx="40" cy="36" r="3.2" fill="#0f172a" />
              <circle cx="56" cy="36" r="3.2" fill="#0f172a" />
              <circle cx="41" cy="35" r="1.1" fill="#ffffff" />
              <circle cx="57" cy="35" r="1.1" fill="#ffffff" />
            </motion.g>
            {/* Stage 2+: Wing Runes / Belly Crest */}
            {stage >= 2 && (
              <path d="M44 62L48 58L52 62L48 66Z" fill="#fbbf24" />
            )}
            {/* Stage 3+: Royal Flame Horn */}
            {stage >= 3 && (
              <path d="M48 14L52 22H44L48 14Z" fill="#fde047" />
            )}
            {/* Stage 4: Crown */}
            {stage >= 4 && (
              <path d="M39 22L43 15L48 20L53 15L57 22Z" fill="#fbbf24" />
            )}
          </g>
        )}

        {/* ROBOT */}
        {type === 'robot' && (
          <g>
            {/* Antenna */}
            <line x1="48" y1="14" x2="48" y2="24" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
            <circle cx="48" cy="12" r="4" fill={stage >= 3 ? '#fbbf24' : '#38bdf8'} />
            {/* Body */}
            <rect x="30" y="54" width="36" height="26" rx="8" fill="#0284c7" />
            <rect x="37" y="61" width="22" height="12" rx="4" fill="#e0f2fe" />
            {/* Head */}
            <rect x="26" y="24" width="44" height="28" rx="10" fill="#0ea5e9" />
            {/* Visor */}
            <rect x="32" y="30" width="32" height="16" rx="6" fill="#0f172a" />
            <motion.g {...blink} style={{ transformOrigin: '48px 38px' }}>
              <circle cx="41" cy="38" r="3" fill="#38bdf8" />
              <circle cx="55" cy="38" r="3" fill="#38bdf8" />
            </motion.g>
            {/* Stage 2+: Chest Core */}
            {stage >= 2 && (
              <circle cx="48" cy="67" r="3.5" fill="#34d399" />
            )}
            {/* Stage 3+: Side Ear Sensors */}
            {stage >= 3 && (
              <>
                <rect x="21" y="33" width="5" height="10" rx="2" fill="#fbbf24" />
                <rect x="70" y="33" width="5" height="10" rx="2" fill="#fbbf24" />
              </>
            )}
            {/* Stage 4: Floating Drone */}
            {stage >= 4 && (
              <circle cx="78" cy="22" r="5" fill="#fbbf24" stroke="#0284c7" strokeWidth="1.5" />
            )}
          </g>
        )}

        {/* Store Companion Accessories (species-aware anchor offsets) */}
        {accessoryId && (() => {
          const anchor = {
            fox: { headY: 22, eyeY: 39, neckY: 56, bagX: 62, bagY: 61 },
            cat: { headY: 22, eyeY: 39, neckY: 56, bagX: 61, bagY: 61 },
            owl: { headY: 20, eyeY: 37, neckY: 55, bagX: 63, bagY: 60 },
            dragon: { headY: 21, eyeY: 38, neckY: 55, bagX: 62, bagY: 60 },
            robot: { headY: 22, eyeY: 38, neckY: 53, bagX: 63, bagY: 59 },
          }[type] || { headY: 22, eyeY: 39, neckY: 56, bagX: 62, bagY: 61 };

          return (
            <g>
              {accessoryId === 'comp_scholar_glasses' && (
                <g stroke="#b45309" strokeWidth="1.8" fill="rgba(255,255,255,0.18)">
                  <circle cx="40" cy={anchor.eyeY} r="5.5" />
                  <circle cx="56" cy={anchor.eyeY} r="5.5" />
                  <line x1="45.5" y1={anchor.eyeY} x2="50.5" y2={anchor.eyeY} />
                </g>
              )}
              {accessoryId === 'comp_explorer_goggles' && (
                <g>
                  <line x1="27" y1={anchor.headY + 5} x2="69" y2={anchor.headY + 5} stroke="#78350f" strokeWidth="3" />
                  <circle cx="40" cy={anchor.headY + 5} r="6" fill="#38bdf8" fillOpacity="0.65" stroke="#b45309" strokeWidth="2" />
                  <circle cx="56" cy={anchor.headY + 5} r="6" fill="#38bdf8" fillOpacity="0.65" stroke="#b45309" strokeWidth="2" />
                </g>
              )}
              {accessoryId === 'comp_mini_grad_cap' && (
                <g transform={`translate(0, ${anchor.headY - 22})`}>
                  <polygon points="48,9 68,17 48,24 28,17" fill="#1e293b" />
                  <rect x="37" y="18" width="22" height="5" rx="1.5" fill="#0f172a" />
                  <line x1="65" y1="17" x2="67" y2="27" stroke="#fbbf24" strokeWidth="1.8" />
                  <circle cx="67" cy="28" r="2" fill="#fbbf24" />
                </g>
              )}
              {accessoryId === 'comp_golden_crown' && (
                <g transform={`translate(0, ${anchor.headY - 21})`}>
                  <polygon points="36,24 38,12 44,18 48,10 52,18 58,12 60,24" fill="#fbbf24" stroke="#b45309" strokeWidth="1.2" />
                  <circle cx="48" cy="19" r="1.8" fill="#ef4444" />
                </g>
              )}
              {accessoryId === 'comp_winter_hat' && (
                <g transform={`translate(0, ${anchor.headY - 20})`}>
                  <path d="M32 24C32 11 64 11 64 24Z" fill="#0ea5e9" />
                  <rect x="30" y="21" width="36" height="5" rx="2.5" fill="#e0f2fe" />
                  <circle cx="48" cy="10" r="3.8" fill="#f8fafc" />
                </g>
              )}
              {accessoryId === 'comp_flower_garland' && (
                <g transform={`translate(0, ${anchor.headY - 20})`}>
                  <path d="M32 24Q48 18 64 24" stroke="#16a34a" strokeWidth="2.5" fill="none" />
                  <circle cx="36" cy="22" r="3" fill="#f472b6" />
                  <circle cx="44" cy="20" r="3.4" fill="#fb7185" />
                  <circle cx="52" cy="20" r="3.4" fill="#f472b6" />
                  <circle cx="60" cy="22" r="3" fill="#fbbf24" />
                </g>
              )}
              {accessoryId === 'comp_red_scarf' && (
                <g transform={`translate(0, ${anchor.neckY - 56})`}>
                  <path d="M33 54C40 59 56 59 63 54L65 60C56 64 40 64 31 60Z" fill="#dc2626" />
                  <path d="M53 58L58 72L64 70L59 57Z" fill="#b91c1c" />
                </g>
              )}
              {accessoryId === 'comp_tiny_backpack' && (
                <g transform={`translate(${anchor.bagX}, ${anchor.bagY})`}>
                  <rect x="0" y="0" width="14" height="16" rx="4" fill="#d97706" stroke="#78350f" strokeWidth="1.2" />
                  <rect x="2" y="2" width="10" height="5" rx="2" fill="#f59e0b" />
                  <rect x="3" y="9" width="8" height="4" rx="1" fill="#fef3c7" />
                </g>
              )}
            </g>
          );
        })()}
      </svg>
    </motion.div>
  );
}
