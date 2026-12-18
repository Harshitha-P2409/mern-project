import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ScrollText,
  Map,
  Swords,
  GitCommitHorizontal,
  GitBranch,
  Flame,
  Award,
  Trophy,
  Milestone,
  UserCircle,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  ShoppingBag,
  Package,
  History,
  Timer,
  CalendarDays,
  Clock,
  CheckSquare,
  StickyNote,
  Columns3,
  BookOpen,
  Users,
  Radio,
  Shield,
  PartyPopper,
  Activity,
  BarChart3,
  Lightbulb,
  Target,
  Sparkles,
  Compass,
  GraduationCap,
  ClipboardCheck,
  Building2,
} from 'lucide-react';
import AvatarArtwork from './AvatarArtwork';
import ProfileFrameWrapper from './ProfileFrameWrapper';

const STUDENT_NAV_GROUPS = [
  {
    label: 'MAIN',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'quests', label: 'My Quests', icon: ScrollText },
      { id: 'coursework', label: 'My Coursework', icon: GraduationCap },
      { id: 'campus-map', label: 'Campus Map', icon: Map },
    ],
  },
  {
    label: 'PRODUCTIVITY',
    items: [
      { id: 'productivity:overview', label: 'Productivity Hub', icon: Compass, matchPrefix: 'productivity' },
    ],
  },
  {
    label: 'PROGRESSION',
    items: [
      { id: 'skill-tree', label: 'Skill Tree', icon: GitBranch },
      { id: 'boss-battles', label: 'Boss Battles', icon: Swords },
      { id: 'challenges', label: 'Challenges', icon: Flame },
      { id: 'quest-chains', label: 'Quest Chains', icon: GitCommitHorizontal },
      { id: 'achievements', label: 'Achievements', icon: Award },
      { id: 'roadmap', label: 'Roadmap', icon: Milestone },
      { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    ],
  },
  {
    label: 'COMMUNITY',
    items: [
      { id: 'community:overview', label: 'Community Hub', icon: Users, matchPrefix: 'community' },
    ],
  },
  {
    label: 'REWARDS',
    items: [
      { id: 'store', label: 'Campus Store', icon: ShoppingBag, matchIds: ['store', 'inventory', 'coin-history'] },
    ],
  },
  {
    label: 'INSIGHTS',
    items: [
      { id: 'analytics:overview', label: 'Analytics & Wrapped', icon: BarChart3, matchPrefix: 'analytics' },
    ],
  },
  {
    label: 'PERSONAL',
    items: [
      { id: 'profile', label: 'Profile', icon: UserCircle },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

const FACULTY_NAV_GROUP = {
  label: 'FACULTY PORTAL',
  items: [
    { id: 'faculty:overview', label: 'Faculty Dashboard', icon: LayoutDashboard },
    { id: 'faculty:classrooms', label: 'Classrooms', icon: GraduationCap },
    { id: 'faculty:assignments', label: 'Assignments', icon: BookOpen },
    { id: 'faculty:submissions', label: 'Submissions', icon: ClipboardCheck },
    { id: 'faculty:students', label: 'Students', icon: Users },
    { id: 'faculty:analytics', label: 'Academic Analytics', icon: BarChart3 },
    { id: 'faculty:events', label: 'Campus Events', icon: PartyPopper },
  ],
};

const ADMIN_NAV_GROUP = {
  label: 'ADMINISTRATION',
  items: [
    { id: 'admin:overview', label: 'Admin Dashboard', icon: Shield },
    { id: 'admin:users', label: 'User Management', icon: Users },
    { id: 'admin:departments', label: 'Departments', icon: Building2 },
    { id: 'admin:academics', label: 'Academic Semesters', icon: GraduationCap },
    { id: 'admin:events', label: 'Campus Events', icon: PartyPopper },
    { id: 'admin:analytics', label: 'Platform Analytics', icon: BarChart3 },
    { id: 'admin:audit', label: 'Activity History', icon: Activity },
  ],
};

const PERSONAL_NAV_GROUP = {
  label: 'PERSONAL',
  items: [
    { id: 'profile', label: 'Profile', icon: UserCircle },
    { id: 'settings', label: 'Settings', icon: Settings },
  ],
};

function CampusLogoMark() {
  return (
    <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 shrink-0" aria-hidden="true">
      <rect width="36" height="36" rx="10" className="fill-indigo-600 dark:fill-violet-600" />
      <path d="M18 7L8 12.5L18 18L28 12.5L18 7Z" fill="#ffffff" />
      <path d="M11 16.5V23.5C11 25.5 14.2 27.5 18 27.5C21.8 27.5 25 25.5 25 23.5V16.5L18 20.3L11 16.5Z" fill="#fde68a" />
    </svg>
  );
}

export default function Sidebar({
  activePage,
  onNavigate,
  user,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onLogout,
}) {
  const totalXP = user?.totalXP || 0;
  const level = user?.level || 1;
  const levelXP = totalXP % 100;

  const [openGroups, setOpenGroups] = useState({
    MAIN: true,
    PRODUCTIVITY: true,
    PROGRESSION: true,
    COMMUNITY: true,
    REWARDS: true,
    INSIGHTS: true,
    PERSONAL: true,
    'FACULTY PORTAL': true,
    ADMINISTRATION: true,
  });

  const roleGroups =
    user?.role === 'ADMIN'
      ? [ADMIN_NAV_GROUP, FACULTY_NAV_GROUP, PERSONAL_NAV_GROUP]
      : user?.role === 'FACULTY'
      ? [FACULTY_NAV_GROUP, PERSONAL_NAV_GROUP]
      : STUDENT_NAV_GROUPS;

  const toggleGroup = (label) => {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const renderContent = (isMobile = false) => {
    const isCompact = collapsed && !isMobile;

    return (
      <div className="flex flex-col h-full max-h-screen bg-cq-surface border-r border-cq-border text-cq-text select-none overflow-hidden">
        <div className={`h-16 px-3.5 flex items-center ${isCompact ? 'justify-center' : 'justify-between'} border-b border-cq-border shrink-0`}>
          <button
            type="button"
            onClick={() => {
              onNavigate('dashboard');
              if (isMobile) onCloseMobile();
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl"
          >
            <CampusLogoMark />
            {!isCompact && (
              <span className="text-base font-extrabold tracking-tight text-cq-text">
                Campus<span className="text-indigo-600 dark:text-violet-400">Quest</span>
              </span>
            )}
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="p-1.5 rounded-lg text-cq-muted hover:text-cq-text hover:bg-cq-hover cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            !isCompact && (
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                className="p-1.5 rounded-lg text-cq-muted hover:text-cq-text hover:bg-cq-hover transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {isCompact && (
          <div className="px-2 pt-2 flex justify-center shrink-0">
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="p-1.5 rounded-lg text-cq-muted hover:text-cq-text hover:bg-cq-hover transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Student Identity Card */}
        <div className={`px-3 py-2.5 border-b border-cq-border shrink-0 ${isCompact ? 'flex justify-center' : ''}`}>
          {isCompact ? (
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              title={`${user?.username} • Level ${level}`}
              className="relative cursor-pointer"
            >
              <ProfileFrameWrapper frameId={user?.equippedCosmetics?.profileFrame} size="sm" showBadge={false}>
                <AvatarArtwork
                  config={user?.avatarConfig}
                  equippedCosmetics={user?.equippedCosmetics}
                  username={user?.username}
                  className="w-9 h-9"
                />
              </ProfileFrameWrapper>
              <span className="absolute -bottom-1 -right-1 px-1 text-[9px] font-extrabold rounded bg-amber-400 text-slate-950">
                L{level}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onNavigate('profile');
                if (isMobile) onCloseMobile();
              }}
              className="w-full p-2 rounded-2xl bg-cq-secondary/75 hover:bg-cq-hover border border-cq-border transition text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="relative shrink-0">
                  <ProfileFrameWrapper frameId={user?.equippedCosmetics?.profileFrame} size="sm" showBadge={false}>
                <AvatarArtwork
                  config={user?.avatarConfig}
                  equippedCosmetics={user?.equippedCosmetics}
                  username={user?.username}
                  className="w-9 h-9"
                />
              </ProfileFrameWrapper>
                  <span className="absolute -bottom-1 -right-1 px-1.5 text-[9px] font-extrabold rounded-full bg-amber-400 text-slate-950">
                    L{level}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-cq-text truncate">
                    {user?.fullName || user?.username}
                  </div>
                  <div className="text-[10px] font-mono text-cq-muted truncate">
                    {user?.selectedTitle || 'Novice Scholar'} &bull; {levelXP}/100 XP
                  </div>
                </div>
              </div>
            </button>
          )}
        </div>

        {/* Scrollable Navigation Groups */}
        <nav className="flex-1 min-h-0 overflow-y-auto px-2.5 py-2.5 space-y-2" aria-label="Primary navigation">
          {roleGroups.map((group) => {
            const isItemActive = (item) =>
              activePage === item.id ||
              (item.matchPrefix && String(activePage).startsWith(item.matchPrefix)) ||
              (item.matchIds && item.matchIds.includes(activePage));
            const hasActive = group.items.some(isItemActive);
            const isExpanded = isCompact || hasActive || openGroups[group.label] !== false;

            return (
              <div key={group.label}>
                {!isCompact && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.label)}
                    className="w-full flex items-center justify-between px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase text-cq-subtle hover:text-cq-text cursor-pointer"
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`w-3 h-3 transition-transform ${isExpanded ? '' : '-rotate-90'}`}
                    />
                  </button>
                )}
                {isExpanded && (
                  <div className="space-y-0.5 mt-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = isItemActive(item);

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onNavigate(item.id);
                            if (isMobile) onCloseMobile();
                          }}
                          title={isCompact ? item.label : undefined}
                          aria-current={isActive ? 'page' : undefined}
                          className={`relative w-full flex items-center ${
                            isCompact ? 'justify-center px-2 py-2' : 'justify-start gap-2.5 px-2.5 py-1.5'
                          } rounded-xl text-xs font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                            isActive
                              ? 'bg-cq-accentSoft text-cq-accentText font-bold'
                              : 'text-cq-muted hover:text-cq-text hover:bg-cq-hover'
                          }`}
                        >
                          {isActive && (
                            <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-indigo-600 dark:bg-violet-400" />
                          )}
                          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-600 dark:text-violet-400' : ''}`} />
                          {!isCompact && <span className="truncate">{item.label}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Pinned Logout Footer (always accessible on desktop & mobile) */}
        <div className="p-2.5 border-t border-cq-border shrink-0 bg-cq-surface">
          <button
            type="button"
            onClick={() => {
              if (isMobile) onCloseMobile();
              onLogout();
            }}
            title={isCompact ? 'Log Out' : undefined}
            className={`w-full flex items-center ${
              isCompact ? 'justify-center px-2 py-2' : 'gap-2.5 px-3 py-2'
            } rounded-xl text-xs font-semibold text-cq-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isCompact && <span>Log Out</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 228 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="hidden lg:block shrink-0 h-screen sticky top-0 z-30"
      >
        {renderContent(false)}
      </motion.aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -250 }}
              animate={{ x: 0 }}
              exit={{ x: -250 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-60 max-w-[80vw] h-[100dvh] z-10"
            >
              {renderContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
