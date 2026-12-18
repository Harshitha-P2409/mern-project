import {
  Award,
  BookOpen,
  Building2,
  Cpu,
  FlaskConical,
  Home,
  Trees,
  Users,
} from 'lucide-react';

export const BUILDING_META = {
  academic: {
    icon: Building2,
    accentBg: 'bg-rose-500/15',
    accentText: 'text-rose-600 dark:text-rose-400',
    borderAccent: 'border-rose-500/30',
    primaryBtn: 'bg-rose-600 hover:bg-rose-700',
  },
  library: {
    icon: BookOpen,
    accentBg: 'bg-indigo-500/15',
    accentText: 'text-indigo-600 dark:text-indigo-400',
    borderAccent: 'border-indigo-500/30',
    primaryBtn: 'bg-indigo-600 hover:bg-indigo-700',
  },
  lab: {
    icon: Cpu,
    accentBg: 'bg-sky-500/15',
    accentText: 'text-sky-600 dark:text-sky-400',
    borderAccent: 'border-sky-500/30',
    primaryBtn: 'bg-sky-600 hover:bg-sky-700',
  },
  residence: {
    icon: Home,
    accentBg: 'bg-amber-500/15',
    accentText: 'text-amber-600 dark:text-amber-400',
    borderAccent: 'border-amber-500/30',
    primaryBtn: 'bg-amber-600 hover:bg-amber-700',
  },
  garden: {
    icon: Trees,
    accentBg: 'bg-emerald-500/15',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    borderAccent: 'border-emerald-500/30',
    primaryBtn: 'bg-emerald-600 hover:bg-emerald-700',
  },
  activity: {
    icon: Users,
    accentBg: 'bg-green-500/15',
    accentText: 'text-green-600 dark:text-green-400',
    borderAccent: 'border-green-500/30',
    primaryBtn: 'bg-green-600 hover:bg-green-700',
  },
  research: {
    icon: FlaskConical,
    accentBg: 'bg-violet-500/15',
    accentText: 'text-violet-600 dark:text-violet-400',
    borderAccent: 'border-violet-500/30',
    primaryBtn: 'bg-violet-600 hover:bg-violet-700',
  },
  hall_of_fame: {
    icon: Award,
    accentBg: 'bg-yellow-500/15',
    accentText: 'text-yellow-600 dark:text-yellow-400',
    borderAccent: 'border-yellow-500/30',
    primaryBtn: 'bg-amber-600 hover:bg-amber-700',
  },
};

export function getBuildingContext(building, { user, tasks = [], handlers = {} }) {
  const activeTasks = (tasks || []).filter((t) => !t.completed && t.status !== 'Archived');
  const countByCat = (cat) => activeTasks.filter((t) => t.category === cat).length;

  const {
    onNavigate,
    onNavigateWithFilter,
    onOpenCreateWithCategory,
    onOpenAvatarModal,
    onOpenCompanionModal,
    onInteractCompanion,
    onToggleDecorateMode,
  } = handlers;

  switch (building.id) {
    case 'academic': {
      const pending = countByCat('Assignment');
      const withDeadline = activeTasks.filter((t) => t.category === 'Assignment' && t.dueDate).length;
      return {
        stats: [
          { label: 'Pending Assignments', value: pending },
          { label: 'With Deadlines', value: withDeadline },
        ],
        primary: {
          label: 'Open Assignment Quests',
          run: () => onNavigateWithFilter?.('quests', { category: 'Assignment' }),
        },
        secondary: [
          { label: 'Create Assignment', run: () => onOpenCreateWithCategory?.('Assignment') },
          { label: 'View Deadlines', run: () => onNavigate?.('productivity:calendar') },
        ],
      };
    }

    case 'library': {
      const studyPending = countByCat('Study');
      return {
        stats: [
          { label: 'Study Quests', value: studyPending },
          { label: 'Level', value: user?.level || 1 },
        ],
        primary: {
          label: 'Open Focus Timer',
          run: () => onNavigate?.('productivity:focus'),
        },
        secondary: [
          { label: 'Study Quests', run: () => onNavigateWithFilter?.('quests', { category: 'Study' }) },
          { label: 'Open Notes', run: () => onNavigate?.('productivity:notes') },
        ],
      };
    }

    case 'lab': {
      const labCount = countByCat('Lab');
      const projCount = countByCat('Project');
      return {
        stats: [
          { label: 'Pending Labs', value: labCount },
          { label: 'Pending Projects', value: projCount },
        ],
        primary: {
          label: 'Open Lab Quests',
          run: () => onNavigateWithFilter?.('quests', { category: 'Lab' }),
        },
        secondary: [
          { label: 'New Lab Record', run: () => onOpenCreateWithCategory?.('Lab') },
          { label: 'New Project Task', run: () => onOpenCreateWithCategory?.('Project') },
          { label: 'Project Quests', run: () => onNavigateWithFilter?.('quests', { category: 'Project' }) },
        ],
      };
    }

    case 'residence': {
      const invCount = (user?.inventory || []).length;
      return {
        stats: [
          { label: 'Inventory Items', value: invCount },
          { label: 'Companion', value: user?.selectedCompanion || 'None' },
        ],
        primary: {
          label: 'Customise Avatar',
          run: () => onOpenAvatarModal?.(),
        },
        secondary: [
          { label: 'Open Inventory', run: () => onNavigate?.('inventory') },
          { label: 'Study Companion', run: () => onOpenCompanionModal?.() },
          { label: 'Open Profile', run: () => onNavigate?.('profile') },
        ],
      };
    }

    case 'garden': {
      const decoCount = (user?.placedDecorations || []).length;
      return {
        stats: [
          { label: 'Placed Decorations', value: decoCount },
          { label: 'Companion', value: user?.companionNickname || user?.selectedCompanion || 'Adopt one' },
        ],
        primary: {
          label: 'Manage Companion',
          run: () => onOpenCompanionModal?.(),
        },
        secondary: [
          { label: 'Interact Companion', run: () => onInteractCompanion?.() },
          { label: 'Decorate Campus', run: () => onToggleDecorateMode?.() },
          { label: 'Calm Focus Break', run: () => onNavigate?.('productivity:focus') },
        ],
      };
    }

    case 'activity': {
      const clubCount = countByCat('Club');
      return {
        stats: [
          { label: 'Club Quests', value: clubCount },
        ],
        primary: {
          label: 'Open Community',
          run: () => onNavigate?.('community'),
        },
        secondary: [
          { label: 'Study Rooms', run: () => onNavigate?.('community:rooms') },
          { label: 'Campus Events', run: () => onNavigate?.('community:events') },
          { label: 'Friends & Squads', run: () => onNavigate?.('community:friends') },
        ],
      };
    }

    case 'research': {
      const projCount = countByCat('Project');
      return {
        stats: [
          { label: 'Project Quests', value: projCount },
          { label: 'Total XP', value: user?.totalXP || 0 },
        ],
        primary: {
          label: 'Open Analytics',
          run: () => onNavigate?.('analytics'),
        },
        secondary: [
          { label: 'Study Planner', run: () => onNavigate?.('analytics:planner') },
          { label: 'Recommendations', run: () => onNavigate?.('analytics:insights') },
          { label: 'Monthly Wrapped', run: () => onNavigate?.('analytics:wrapped') },
        ],
      };
    }

    case 'hall_of_fame':
    default: {
      const achCount = (user?.unlockedAchievements || []).length;
      return {
        stats: [
          { label: 'Achievements', value: achCount },
          { label: 'Skill Points', value: user?.skillPoints || 0 },
        ],
        primary: {
          label: 'Open Leaderboard',
          run: () => onNavigate?.('leaderboard'),
        },
        secondary: [
          { label: 'Achievements & Titles', run: () => onNavigate?.('achievements') },
          { label: 'Skill Tree', run: () => onNavigate?.('skill-tree') },
          { label: 'Progression Roadmap', run: () => onNavigate?.('roadmap') },
        ],
      };
    }
  }
}
