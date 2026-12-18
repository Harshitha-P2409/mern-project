import React, { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  Calendar,
  CheckSquare,
  Flame,
  LayoutDashboard,
  Shield,
  Users,
  Video,
} from 'lucide-react';
import HowItWorksButton from '../guidance/HowItWorksButton';
import FriendsTab from './FriendsTab';
import StudyRoomsTab from './StudyRoomsTab';
import { GroupQuestsTab, SquadsTab } from './SquadsAndQuestsTab';
import { EventsTab, FeedTab } from './EventsAndFeedTab';
import { CommunityOverviewTab, NotificationsTab } from './NotificationsAndOverviewTab';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, helpId: 'community' },
  { id: 'friends', label: 'Friends', icon: Users, helpId: 'community' },
  { id: 'rooms', label: 'Study Rooms', icon: Video, helpId: 'community:rooms' },
  { id: 'squads', label: 'Squads', icon: Shield, helpId: 'community:squads' },
  { id: 'quests', label: 'Group Quests', icon: CheckSquare, helpId: 'community:quests' },
  { id: 'events', label: 'Events', icon: Calendar, helpId: 'community:events' },
  { id: 'feed', label: 'Activity Feed', icon: Flame, helpId: 'community' },
  { id: 'notifications', label: 'Notifications', icon: Bell, helpId: 'community' },
];

const VALID_TAB_IDS = new Set(TABS.map((t) => t.id));

export default function CommunityPage({
  user,
  tasks = [],
  onRefresh,
  initialTab = 'overview',
}) {
  const [activeTab, setActiveTab] = useState(
    VALID_TAB_IDS.has(initialTab) ? initialTab : 'overview'
  );
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (VALID_TAB_IDS.has(initialTab)) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const activeHelpId = TABS.find((t) => t.id === activeTab)?.helpId || 'community';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--cq-text)]">Campus Community</h1>
          <p className="text-sm text-[var(--cq-muted)]">
            Connect with friends, study together in real-time rooms, join squads, and discover campus events.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-center">
          <HowItWorksButton topicId={activeHelpId} />
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              className="px-3 py-1.5 rounded-xl bg-[var(--cq-secondary)] hover:bg-[var(--cq-hover)] border border-[var(--cq-border)] text-xs font-medium text-[var(--cq-text)] cursor-pointer"
            >
              Sync Workspace
            </button>
          )}
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl shadow-lg border text-sm font-medium ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white border-rose-500'
              : toast.type === 'success'
              ? 'bg-emerald-600 text-white border-emerald-500'
              : 'bg-[var(--cq-surface)] text-[var(--cq-text)] border-[var(--cq-border)]'
          }`}
        >
          {toast.message}
        </div>
      )}

      <nav
        aria-label="Community sections"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[var(--cq-border)]"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`interactive-btn flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[var(--cq-accentSoft)] text-[var(--cq-accentText)]'
                  : 'text-[var(--cq-muted)] hover:text-[var(--cq-text)] hover:bg-[var(--cq-hover)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div>
        {activeTab === 'overview' && (
          <CommunityOverviewTab user={user} onSelectTab={setActiveTab} />
        )}
        {activeTab === 'friends' && <FriendsTab onToast={showToast} />}
        {activeTab === 'rooms' && <StudyRoomsTab user={user} tasks={tasks} onToast={showToast} />}
        {activeTab === 'squads' && <SquadsTab user={user} onToast={showToast} />}
        {activeTab === 'quests' && (
          <GroupQuestsTab onSelectTab={setActiveTab} onToast={showToast} />
        )}
        {activeTab === 'events' && <EventsTab user={user} onToast={showToast} />}
        {activeTab === 'feed' && <FeedTab onToast={showToast} />}
        {activeTab === 'notifications' && (
          <NotificationsTab onSelectTab={setActiveTab} onToast={showToast} />
        )}
      </div>
    </div>
  );
}
