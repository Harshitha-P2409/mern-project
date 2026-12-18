import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  Plus,
  Sparkles,
  Coins,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronRight,
  ArrowLeft,
  UserCircle,
  Settings,
  LogOut,
} from 'lucide-react';
import { playClickSound } from '../utils/soundEffects';
import AvatarArtwork from './AvatarArtwork';
import ProfileFrameWrapper from './ProfileFrameWrapper';
import NotificationBell from '../features/community/NotificationBell';
import DemoModeBadge from '../features/demo/DemoModeBadge';
import GlobalSearch from '../features/navigation/GlobalSearch';
import QuickActionsMenu from '../features/navigation/QuickActionsMenu';

const PAGE_TITLES = {
  dashboard: { title: 'Campus Overview', breadcrumb: 'Academic / Dashboard' },
  quests: { title: 'My Quests', breadcrumb: 'Academic / Quest Log' },
  'quest-chains': { title: 'Quest Chains', breadcrumb: 'Academic / Multi-Stage Chains' },
  'boss-battles': { title: 'Boss Battles', breadcrumb: 'Academic / Boss Battles' },
  'campus-map': { title: 'Interactive Campus', breadcrumb: 'Academic / 3D Campus Map' },
  'skill-tree': { title: 'Skill Tree', breadcrumb: 'Progression / Skill Tree' },
  challenges: { title: 'Daily & Weekly Challenges', breadcrumb: 'Progression / Challenges' },
  achievements: { title: 'Trophy Gallery', breadcrumb: 'Progression / Achievements' },
  leaderboard: { title: 'Campus Leaderboard', breadcrumb: 'Progression / Rankings' },
  roadmap: { title: 'Level Roadmap', breadcrumb: 'Progression / Roadmap' },
  store: { title: 'Campus Store', breadcrumb: 'Progression / Campus Store' },
  inventory: { title: 'My Inventory', breadcrumb: 'Progression / Inventory' },
  'coin-history': { title: 'Coin History', breadcrumb: 'Progression / Coin History' },
  productivity: { title: 'Academic Productivity', breadcrumb: 'Productivity / Workspace' },
  analytics: { title: 'Analytics & Wrapped', breadcrumb: 'Analytics / Insights' },
  community: { title: 'Campus Community', breadcrumb: 'Community / Social Hub' },
  coursework: { title: 'My Coursework', breadcrumb: 'Academic / Classrooms & Assignments' },
  faculty: { title: 'Faculty Portal', breadcrumb: 'Faculty / Management' },
  admin: { title: 'Administration Portal', breadcrumb: 'Admin / Platform Control' },
  profile: { title: 'Scholar Profile', breadcrumb: 'Personal / Profile' },
  settings: { title: 'Preferences & Settings', breadcrumb: 'Personal / Settings' },
};

export default function TopBar({
  activePage,
  user,
  tasks = [],
  searchQuery,
  onSearchChange,
  onOpenCreateModal,
  onOpenMobileMenu,
  onNavigate,
  canGoBack = false,
  onGoBack,
  onLogout,
  themeMode,
  isDark,
  onToggleTheme,
  soundOn,
  onToggleSound,
  onDemoReset,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const basePage = String(activePage || 'dashboard').split(':')[0];
  const pageInfo = PAGE_TITLES[activePage] || PAGE_TITLES[basePage] || PAGE_TITLES.dashboard;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = (user?.fullName || user?.username || 'S')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 h-16 bg-cq-surface/90 backdrop-blur-md border-b border-cq-border px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile Menu + Back Button + Clickable Breadcrumb & Title */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-cq-text cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        {canGoBack && (
          <button
            type="button"
            onClick={() => {
              playClickSound();
              onGoBack?.();
            }}
            aria-label="Go back"
            title="Back"
            className="interactive-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-xs font-bold text-cq-text cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back</span>
          </button>
        )}

        <div className="min-w-0">
          <div className="hidden sm:flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-cq-subtle">
            <button
              type="button"
              onClick={() => onNavigate?.(user?.role === 'ADMIN' ? 'admin:overview' : user?.role === 'FACULTY' ? 'faculty:overview' : 'dashboard')}
              className="hover:text-cq-text cursor-pointer"
            >
              {user?.role === 'ADMIN' ? 'Admin' : user?.role === 'FACULTY' ? 'Faculty' : 'Home'}
            </button>
            {(activePage === 'inventory' || activePage === 'coin-history') && (
              <>
                <ChevronRight className="w-2.5 h-2.5" />
                <button
                  type="button"
                  onClick={() => onNavigate?.('store')}
                  className="hover:text-cq-text cursor-pointer"
                >
                  Campus Store
                </button>
              </>
            )}
            {String(activePage).includes(':') && activePage !== 'admin:overview' && activePage !== 'faculty:overview' && (
              <>
                <ChevronRight className="w-2.5 h-2.5" />
                <button
                  type="button"
                  onClick={() => onNavigate?.(`${basePage}:overview`)}
                  className="hover:text-cq-text cursor-pointer"
                >
                  {basePage}
                </button>
              </>
            )}
            <ChevronRight className="w-2.5 h-2.5" />
            <span className="text-cq-muted truncate">{pageInfo.title}</span>
          </div>
          <h1 className="text-base sm:text-lg font-extrabold text-cq-text truncate">
            {pageInfo.title}
          </h1>
        </div>
      </div>

      {/* Center: Global Search */}
      <GlobalSearch
        user={user}
        tasks={tasks}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onNavigate={onNavigate}
      />

      {/* Right: Demo Mode, Quick Actions, Quick Create, XP & Coins, Theme, Sound, Profile Dropdown */}
      <div className="flex items-center gap-2 shrink-0">
        <DemoModeBadge user={user} onExitDemo={onLogout} onDemoReset={onDemoReset} />
        <QuickActionsMenu
          user={user}
          onOpenCreateQuest={onOpenCreateModal}
          onNavigate={onNavigate}
        />
        <button
          type="button"
          onClick={() => {
            playClickSound();
            onOpenCreateModal();
          }}
          className="interactive-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 dark:hover:bg-violet-500 text-white text-xs font-bold shadow-xs cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">New Quest</span>
        </button>

        {/* Compact XP & Clickable Coin Pills */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-cq-secondary border border-cq-border text-xs font-mono font-bold">
          <span className="flex items-center gap-1 text-indigo-600 dark:text-violet-300" title="Total XP">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            {user?.totalXP || 0}
          </span>
          <span className="text-cq-border">|</span>
          <button
            type="button"
            onClick={() => {
              playClickSound();
              onNavigate?.('store');
            }}
            className="flex items-center gap-1 text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
            title="Open Campus Store"
            aria-label="Open Campus Store"
          >
            <Coins className="w-3.5 h-3.5" />
            {user?.coins ?? 0}
          </button>
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={() => {
            playClickSound();
            onToggleTheme();
          }}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle theme"
          className="interactive-btn p-2 rounded-xl bg-cq-surface hover:bg-cq-hover border border-cq-border text-cq-text cursor-pointer"
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-600" />
          )}
        </button>

        {/* Sound Toggle */}
        <button
          type="button"
          onClick={onToggleSound}
          title={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
          aria-label="Toggle sound effects"
          className="interactive-btn hidden sm:flex p-2 rounded-xl bg-cq-surface hover:bg-cq-hover border border-cq-border text-cq-text cursor-pointer"
        >
          {soundOn ? (
            <Volume2 className="w-4 h-4 text-indigo-600 dark:text-violet-400" />
          ) : (
            <VolumeX className="w-4 h-4 text-cq-subtle" />
          )}
        </button>

        {/* Community & Management Notification Bell */}
        <NotificationBell
          onNavigate={(tab) => {
            if (!tab) return onNavigate?.('community:notifications');
            if (tab === 'coursework' || tab.startsWith('faculty:') || tab.startsWith('admin:')) {
              return onNavigate?.(tab);
            }
            return onNavigate?.(`community:${tab}`);
          }}
        />

        {/* Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((v) => !v)}
            aria-expanded={dropdownOpen}
            className="flex items-center gap-1.5 p-1 pr-2 rounded-xl bg-cq-surface hover:bg-cq-hover border border-cq-border transition cursor-pointer"
          >
            <ProfileFrameWrapper frameId={user?.equippedCosmetics?.profileFrame} rounded="rounded-lg" size="sm" showBadge={false}>
              <AvatarArtwork
                config={user?.avatarConfig}
                equippedCosmetics={user?.equippedCosmetics}
                username={user?.username}
                className="w-7 h-7"
                rounded="rounded-lg"
              />
            </ProfileFrameWrapper>
            <ChevronDown className="w-3.5 h-3.5 text-cq-muted hidden sm:block" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-cq-surface border border-cq-border shadow-xl py-1.5 z-50">
              <div className="px-3 py-2 border-b border-cq-border">
                <div className="text-xs font-bold text-cq-text truncate">
                  {user?.fullName || user?.username}
                </div>
                <div className="text-[11px] text-cq-muted truncate">
                  Level {user?.level || 1} &bull; {themeMode} theme
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  onNavigate('profile');
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-cq-text hover:bg-cq-hover cursor-pointer"
              >
                <UserCircle className="w-3.5 h-3.5 text-indigo-500" />
                <span>Scholar Profile</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  onNavigate('settings');
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-cq-text hover:bg-cq-hover cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-cq-muted" />
                <span>Settings</span>
              </button>
              <div className="my-1 border-t border-cq-border" />
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
