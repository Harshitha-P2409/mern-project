import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function CampusIllustration({ className = '', parallax = { x: 0, y: 0 }, compact = false }) {
  const prefersReduced = useReducedMotion();

  const cloudAnim = (duration, range) =>
    prefersReduced
      ? {}
      : {
          animate: { x: [0, range, 0] },
          transition: { duration, repeat: Infinity, ease: 'easeInOut' },
        };

  const swayAnim = (duration, angle = 1.6) =>
    prefersReduced
      ? {}
      : {
          animate: { rotate: [-angle, angle, -angle] },
          transition: { duration, repeat: Infinity, ease: 'easeInOut' },
        };

  return (
    <div className={`relative overflow-hidden select-none ${className}`}>
      <svg
        viewBox="0 0 920 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          {/* Day & Night Sky Gradients */}
          <linearGradient id="cqSkyDay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#dbeafe" />
            <stop offset="55%" stopColor="#eff6ff" />
            <stop offset="100%" stopColor="#fef3c7" stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id="cqSkyNight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="55%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#312e81" />
          </linearGradient>

          {/* Ground & Hill Gradients */}
          <linearGradient id="cqHillFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a5b4fc" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#c7d2fe" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="cqHillMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#a7f3d0" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id="cqLawnDay" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="50%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
          <linearGradient id="cqLawnNight" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#134e4a" />
            <stop offset="50%" stopColor="#065f46" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>

          {/* Building Facades */}
          <linearGradient id="cqWallLight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="100%" stopColor="#fde68a" stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id="cqRoofIndigo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#312e81" />
          </linearGradient>
          <linearGradient id="cqRoofCopper" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0d9488" />
            <stop offset="100%" stopColor="#115e59" />
          </linearGradient>
          <radialGradient id="cqLampGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde047" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* SKY BACKDROP */}
        <rect width="920" height="420" className="fill-[url(#cqSkyDay)] dark:fill-[url(#cqSkyNight)]" />

        {/* NIGHT STARS & MOON (Dark Mode) */}
        <g className="opacity-0 dark:opacity-100 transition-opacity duration-500">
          <circle cx="110" cy="52" r="1.5" fill="#e2e8f0" />
          <circle cx="190" cy="82" r="1.2" fill="#cbd5e1" />
          <circle cx="290" cy="40" r="1.8" fill="#fef08a" />
          <circle cx="430" cy="65" r="1.2" fill="#e2e8f0" />
          <circle cx="560" cy="36" r="1.5" fill="#e2e8f0" />
          <circle cx="670" cy="74" r="1.2" fill="#cbd5e1" />
          <circle cx="840" cy="48" r="1.5" fill="#fef08a" />
          {/* Crescent Moon */}
          <circle cx="785" cy="72" r="24" fill="#fef08a" fillOpacity="0.16" />
          <path
            d="M788 54a18 18 0 1 0 14 29 14 14 0 1 1-14-29z"
            fill="#fde68a"
          />
        </g>

        {/* SUN HALO (Light Mode) */}
        <g className="opacity-100 dark:opacity-0 transition-opacity duration-500">
          <circle cx="785" cy="78" r="44" fill="#fde68a" fillOpacity="0.45" />
          <circle cx="785" cy="78" r="24" fill="#fbbf24" fillOpacity="0.85" />
        </g>

        {/* DRIFTING CLOUDS */}
        <motion.g
          {...cloudAnim(22, 28)}
          style={{ transform: `translate(${parallax.x * 0.25}px, ${parallax.y * 0.2}px)` }}
        >
          <g className="fill-white/85 dark:fill-indigo-300/15">
            <ellipse cx="165" cy="78" rx="42" ry="16" />
            <ellipse cx="192" cy="72" rx="28" ry="18" />
            <ellipse cx="142" cy="80" rx="24" ry="13" />
          </g>
        </motion.g>

        <motion.g
          {...cloudAnim(28, -24)}
          style={{ transform: `translate(${parallax.x * 0.2}px, ${parallax.y * 0.15}px)` }}
        >
          <g className="fill-white/80 dark:fill-indigo-300/12">
            <ellipse cx="520" cy="64" rx="48" ry="15" />
            <ellipse cx="548" cy="58" rx="30" ry="17" />
            <ellipse cx="496" cy="66" rx="24" ry="12" />
          </g>
        </motion.g>

        {/* DISTANT ROLLING HILLS */}
        <g style={{ transform: `translate(${parallax.x * 0.35}px, ${parallax.y * 0.25}px)` }}>
          <path
            d="M0 245 Q180 185 380 230 T740 215 T920 235 L920 420 L0 420 Z"
            className="fill-indigo-200/55 dark:fill-indigo-950/65"
          />
          <path
            d="M0 270 Q210 220 440 262 T820 245 L920 260 L920 420 L0 420 Z"
            className="fill-emerald-200/60 dark:fill-slate-900/80"
          />
        </g>

        {/* ELEVATED CAMPUS QUAD BASE */}
        <g style={{ transform: `translate(${parallax.x * 0.55}px, ${parallax.y * 0.35}px)` }}>
          {/* Main Lawn */}
          <path
            d="M-20 310 Q240 265 480 285 T940 295 L940 430 L-20 430 Z"
            className="fill-[url(#cqLawnDay)] dark:fill-[url(#cqLawnNight)]"
          />

          {/* Isometric-Inspired Stone Courtyard & Pathways */}
          <path
            d="M120 345 L460 282 L795 342 L460 412 Z"
            className="fill-amber-100 dark:fill-slate-800 stroke-amber-200/90 dark:stroke-slate-700"
            strokeWidth="2"
          />
          <path
            d="M205 346 L460 298 L715 344 L460 395 Z"
            className="fill-amber-50 dark:fill-slate-700/80"
          />
          {/* Central Fountain / Compass Medallion */}
          <ellipse
            cx="460"
            cy="346"
            rx="48"
            ry="20"
            className="fill-sky-200 dark:fill-sky-900/80 stroke-amber-200 dark:stroke-slate-600"
            strokeWidth="3"
          />
          <ellipse cx="460" cy="346" rx="22" ry="9" className="fill-sky-400/60 dark:fill-sky-500/40" />
          <path d="M460 326 V344" className="stroke-white/80" strokeWidth="2.5" strokeLinecap="round" />

          {/* Connecting Stone Walkways */}
          <path
            d="M245 318 L185 335 L210 342 L270 325 Z"
            className="fill-amber-100/90 dark:fill-slate-700"
          />
          <path
            d="M655 315 L725 335 L700 343 L630 322 Z"
            className="fill-amber-100/90 dark:fill-slate-700"
          />
        </g>

        {/* CAMPUS BUILDINGS LAYER */}
        <g style={{ transform: `translate(${parallax.x * 0.75}px, ${parallax.y * 0.45}px)` }}>
          {/* LEFT BUILDING: INNOVATION / SCIENCE HALL */}
          <g transform="translate(115, 195)">
            {/* Shadow */}
            <ellipse cx="88" cy="128" rx="92" ry="18" className="fill-emerald-950/15 dark:fill-black/35" />
            {/* Main Wing */}
            <rect
              x="16"
              y="46"
              width="144"
              height="78"
              rx="4"
              className="fill-stone-100 dark:fill-slate-800 stroke-stone-300 dark:stroke-slate-700"
              strokeWidth="1.5"
            />
            {/* Side Depth */}
            <polygon
              points="160,46 184,56 184,124 160,124"
              className="fill-stone-200 dark:fill-slate-900"
            />
            {/* Roof */}
            <polygon
              points="8,48 88,12 168,48"
              className="fill-[url(#cqRoofCopper)]"
            />
            <polygon
              points="88,12 168,48 188,58 106,22"
              className="fill-teal-900/90"
            />
            {/* Windows (lit warmly in dark mode) */}
            {[32, 62, 108, 134].map((wx) => (
              <g key={wx}>
                <rect
                  x={wx}
                  y="62"
                  width="16"
                  height="20"
                  rx="3"
                  className="fill-sky-200 dark:fill-amber-300/85"
                />
                <rect
                  x={wx}
                  y="90"
                  width="16"
                  height="18"
                  rx="2"
                  className="fill-sky-200 dark:fill-amber-300/75"
                />
              </g>
            ))}
            {/* Arched Entrance */}
            <path d="M80 124 V98 a8 8 0 0 1 16 0 V124 Z" className="fill-amber-900 dark:fill-amber-500/80" />
          </g>

          {/* CENTER-LEFT: GRAND CLOCK TOWER */}
          <g transform="translate(362, 108)">
            {/* Ground Shadow */}
            <ellipse cx="96" cy="196" rx="76" ry="16" className="fill-emerald-950/18 dark:fill-black/40" />
            {/* Base Hall */}
            <rect
              x="28"
              y="120"
              width="136"
              height="74"
              rx="4"
              className="fill-amber-50 dark:fill-slate-800 stroke-amber-200 dark:stroke-slate-700"
              strokeWidth="1.5"
            />
            {/* Tower Shaft */}
            <rect
              x="64"
              y="42"
              width="64"
              height="152"
              rx="4"
              className="fill-white dark:fill-slate-700 stroke-amber-200 dark:stroke-slate-600"
              strokeWidth="1.5"
            />
            {/* Tower Spire Roof */}
            <polygon points="56,44 96,4 136,44" className="fill-[url(#cqRoofIndigo)]" />
            <line x1="96" y1="-4" x2="96" y2="8" className="stroke-amber-400" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="96" cy="-5" r="3" className="fill-amber-400" />
            {/* Side Wing Roofs */}
            <polygon points="22,122 64,96 64,122" className="fill-indigo-600 dark:fill-indigo-800" />
            <polygon points="128,96 170,122 128,122" className="fill-indigo-700 dark:fill-indigo-900" />
            {/* Clock Face */}
            <circle cx="96" cy="72" r="16" className="fill-amber-50 dark:fill-slate-900 stroke-indigo-500 dark:stroke-amber-400" strokeWidth="2.5" />
            <line x1="96" y1="72" x2="96" y2="62" className="stroke-slate-700 dark:stroke-amber-300" strokeWidth="2" strokeLinecap="round" />
            <line x1="96" y1="72" x2="104" y2="75" className="stroke-indigo-600 dark:stroke-amber-200" strokeWidth="2" strokeLinecap="round" />
            {/* Tower Arched Windows */}
            <path d="M86 122 V104 a10 10 0 0 1 20 0 V122 Z" className="fill-sky-200 dark:fill-amber-300/90" />
            <path d="M84 194 V156 a12 12 0 0 1 24 0 V194 Z" className="fill-indigo-900 dark:fill-amber-400/80" />
            {/* Wing Windows */}
            <rect x="40" y="138" width="14" height="22" rx="3" className="fill-sky-200 dark:fill-amber-300/80" />
            <rect x="138" y="138" width="14" height="22" rx="3" className="fill-sky-200 dark:fill-amber-300/80" />
          </g>

          {/* RIGHT BUILDING: SCHOLAR'S LIBRARY */}
          <g transform="translate(612, 184)">
            <ellipse cx="96" cy="134" rx="98" ry="18" className="fill-emerald-950/15 dark:fill-black/35" />
            {/* Main Library Structure */}
            <rect
              x="16"
              y="48"
              width="156"
              height="82"
              rx="4"
              className="fill-amber-50 dark:fill-slate-800 stroke-amber-200 dark:stroke-slate-700"
              strokeWidth="1.5"
            />
            {/* Pediment / Columns */}
            <polygon points="8,50 94,14 180,50" className="fill-[url(#cqRoofIndigo)]" />
            <rect x="24" y="48" width="140" height="8" className="fill-amber-100 dark:fill-slate-700" />
            {[34, 62, 124, 150].map((cx) => (
              <rect key={cx} x={cx} y="56" width="8" height="74" className="fill-white/90 dark:fill-slate-600" />
            ))}
            {/* Tall Library Windows */}
            <path d="M78 108 V74 a16 16 0 0 1 32 0 V108 Z" className="fill-sky-200 dark:fill-amber-300/85" />
            {/* Entrance Steps */}
            <rect x="70" y="122" width="48" height="8" rx="2" className="fill-amber-200 dark:fill-slate-600" />
          </g>
        </g>

        {/* TREES, GARDENS & LAMP POSTS */}
        <g style={{ transform: `translate(${parallax.x * 0.9}px, ${parallax.y * 0.5}px)` }}>
          {/* Left Tree */}
          <g transform="translate(76, 260)">
            <rect x="16" y="42" width="8" height="28" rx="3" className="fill-amber-900 dark:fill-amber-950" />
            <motion.g {...swayAnim(6.5, 1.5)} style={{ transformOrigin: '20px 44px' }}>
              <circle cx="20" cy="26" r="24" className="fill-emerald-500 dark:fill-emerald-700" />
              <circle cx="8" cy="34" r="16" className="fill-emerald-400 dark:fill-emerald-600" />
              <circle cx="32" cy="34" r="16" className="fill-emerald-600 dark:fill-emerald-800" />
            </motion.g>
          </g>

          {/* Mid-Left Tree */}
          <g transform="translate(310, 268)">
            <rect x="13" y="34" width="6" height="22" rx="2" className="fill-amber-900 dark:fill-amber-950" />
            <motion.g {...swayAnim(7.2, 1.4)} style={{ transformOrigin: '16px 36px' }}>
              <circle cx="16" cy="20" r="19" className="fill-teal-500 dark:fill-teal-700" />
              <circle cx="26" cy="25" r="13" className="fill-emerald-500 dark:fill-emerald-600" />
            </motion.g>
          </g>

          {/* Mid-Right Tree */}
          <g transform="translate(566, 262)">
            <rect x="14" y="36" width="6" height="24" rx="2" className="fill-amber-900 dark:fill-amber-950" />
            <motion.g {...swayAnim(5.8, 1.8)} style={{ transformOrigin: '17px 38px' }}>
              <circle cx="17" cy="21" r="20" className="fill-emerald-500 dark:fill-emerald-700" />
              <circle cx="7" cy="27" r="13" className="fill-emerald-400 dark:fill-emerald-600" />
            </motion.g>
          </g>

          {/* Rightmost Tree */}
          <g transform="translate(822, 268)">
            <rect x="15" y="38" width="7" height="26" rx="3" className="fill-amber-900 dark:fill-amber-950" />
            <motion.g {...swayAnim(6.8, 1.5)} style={{ transformOrigin: '18px 40px' }}>
              <circle cx="18" cy="22" r="22" className="fill-emerald-600 dark:fill-emerald-800" />
              <circle cx="29" cy="29" r="14" className="fill-teal-500 dark:fill-teal-700" />
            </motion.g>
          </g>

          {/* Decorative Lamp Posts */}
          {!compact &&
            [
              { x: 295, y: 318 },
              { x: 615, y: 318 },
            ].map((lamp, idx) => (
              <g key={idx} transform={`translate(${lamp.x}, ${lamp.y})`}>
                <circle
                  cx="0"
                  cy="0"
                  r="22"
                  fill="url(#cqLampGlow)"
                  className="opacity-20 dark:opacity-90 transition-opacity duration-500"
                />
                <rect x="-1.5" y="2" width="3" height="28" rx="1.5" className="fill-slate-700 dark:fill-slate-400" />
                <circle cx="0" cy="0" r="4" className="fill-amber-300 dark:fill-amber-200" />
              </g>
            ))}

          {/* Small Garden Bushes */}
          <ellipse cx="360" cy="368" rx="22" ry="8" className="fill-emerald-600/80 dark:fill-emerald-800" />
          <ellipse cx="560" cy="368" rx="22" ry="8" className="fill-emerald-600/80 dark:fill-emerald-800" />
          <circle cx="352" cy="365" r="2.5" className="fill-rose-400" />
          <circle cx="366" cy="366" r="2.5" className="fill-amber-300" />
          <circle cx="554" cy="365" r="2.5" className="fill-rose-400" />
          <circle cx="568" cy="366" r="2.5" className="fill-sky-300" />
        </g>
      </svg>
    </div>
  );
}
