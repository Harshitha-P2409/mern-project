export const COMPANIONS = [
  {
    id: 'fox',
    name: 'Rusty Fox',
    species: 'Scholar Fox',
    personality: 'Clever, curious, and always ready to map out your next study sprint.',
    accent: '#ea580c',
    softBg: 'bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800',
    messages: [
      "Ready for today's quest?",
      'One step closer to your next level!',
      'That assignment is officially conquered!',
      'Take a break whenever you need one.',
    ],
  },
  {
    id: 'cat',
    name: 'Mochi Cat',
    species: 'Library Cat',
    personality: 'Calm, observant, and loves quiet late-night reading sessions.',
    accent: '#6366f1',
    softBg: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800',
    messages: [
      'A cozy desk makes every quest easier.',
      'One step closer to your next level!',
      'That assignment is officially conquered!',
      'Take a break whenever you need one.',
    ],
  },
  {
    id: 'owl',
    name: 'Archimedes Owl',
    species: 'Observatory Owl',
    personality: 'Wise, methodical, and thrives on streaks and deep focus.',
    accent: '#0d9488',
    softBg: 'bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800',
    messages: [
      "Ready for today's quest?",
      'Steady progress beats cramming every time.',
      'That assignment is officially conquered!',
      'Take a break whenever you need one.',
    ],
  },
  {
    id: 'dragon',
    name: 'Emberling',
    species: 'Pocket Dragon',
    personality: 'Energetic, brave, and cheers loudest when you tackle Hard quests.',
    accent: '#e11d48',
    softBg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800',
    messages: [
      'Let’s turn up the heat on today’s quests!',
      'One step closer to your next level!',
      'That assignment is officially conquered!',
      'Take a break whenever you need one.',
    ],
  },
  {
    id: 'robot',
    name: 'Bit-Bot',
    species: 'Lab Automaton',
    personality: 'Organized, upbeat, and tracks every milestone with precision.',
    accent: '#0284c7',
    softBg: 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800',
    messages: [
      "Ready for today's quest?",
      'Systems optimal. One step closer to your next level!',
      'Quest logged. That assignment is officially conquered!',
      'Remember to hydrate and take a break whenever you need one.',
    ],
  },
];

export function getCompanionStage(level = 1) {
  if (level >= 20) return { stage: 4, label: 'Fully Evolved', minLevel: 20 };
  if (level >= 10) return { stage: 3, label: 'Advanced', minLevel: 10 };
  if (level >= 5) return { stage: 2, label: 'Growing', minLevel: 5 };
  return { stage: 1, label: 'Young', minLevel: 1 };
}

export function getCompanionById(id) {
  return COMPANIONS.find((c) => c.id === id) || null;
}
