import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Clock,
  FileText,
  Flame,
  GraduationCap,
  Kanban,
  LayoutDashboard,
  RefreshCw,
} from 'lucide-react';
import {
  getCachedData,
  invalidateCache,
  setCachedData,
  timedApiRequest,
} from '../guidance/featureCache';
import HowItWorksButton from '../guidance/HowItWorksButton';
import OverviewTab from './OverviewTab';
import FocusRoomTab from './FocusRoomTab';
import CalendarTab from './CalendarTab';
import TimetableTab from './TimetableTab';
import AttendanceTab from './AttendanceTab';
import NotesTab from './NotesTab';
import KanbanTab from './KanbanTab';
import SubjectsTab from './SubjectsTab';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, helpId: 'productivity:focus' },
  { id: 'focus', label: 'Focus Room', icon: Flame, helpId: 'productivity:focus' },
  { id: 'calendar', label: 'Calendar', icon: Calendar, helpId: 'productivity:timetable' },
  { id: 'timetable', label: 'Timetable', icon: Clock, helpId: 'productivity:timetable' },
  { id: 'attendance', label: 'Attendance', icon: GraduationCap, helpId: 'productivity:attendance' },
  { id: 'notes', label: 'Notes', icon: FileText, helpId: 'productivity:notes' },
  { id: 'kanban', label: 'Kanban', icon: Kanban, helpId: 'productivity:kanban' },
  { id: 'subjects', label: 'Subjects', icon: BookOpen, helpId: 'productivity:subjects' },
];

const VALID_TAB_IDS = new Set(TABS.map((t) => t.id));

export default function ProductivityPage({
  user,
  tasks = [],
  onRefresh,
  initialTab = 'overview',
}) {
  const userId = user?._id;
  const [activeTab, setActiveTab] = useState(
    VALID_TAB_IDS.has(initialTab) ? initialTab : 'overview'
  );
  const [subjects, setSubjects] = useState(
    () => getCachedData(userId, 'prod:subjects')?.value || []
  );
  const [overview, setOverview] = useState(
    () => getCachedData(userId, 'prod:overview')?.value || null
  );
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [toast, setToast] = useState(null);
  const reqSeqRef = useRef(0);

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
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadSubjects = useCallback(
    async ({ force = false, signal } = {}) => {
      if (!force) {
        const cached = getCachedData(userId, 'prod:subjects');
        if (cached) setSubjects(cached.value);
      }
      try {
        const res = await timedApiRequest('/api/productivity/subjects', { signal }, 10000);
        const list = res.data || [];
        setSubjects(list);
        setCachedData(userId, 'prod:subjects', list);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setErrorMsg((prev) => prev || err.message || 'Failed to load subjects');
      }
    },
    [userId]
  );

  const loadOverview = useCallback(
    async ({ signal } = {}) => {
      const seq = ++reqSeqRef.current;
      const cached = getCachedData(userId, 'prod:overview');
      if (cached) {
        setOverview(cached.value);
      } else {
        setLoadingOverview(true);
      }
      setErrorMsg('');
      try {
        const res = await timedApiRequest('/api/productivity/overview', { signal }, 10000);
        if (seq !== reqSeqRef.current) return;
        setOverview(res.data || null);
        setCachedData(userId, 'prod:overview', res.data || null);
      } catch (err) {
        if (err.name === 'AbortError' || seq !== reqSeqRef.current) return;
        setErrorMsg(err.message || 'Could not load productivity overview');
      } finally {
        if (seq === reqSeqRef.current) setLoadingOverview(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadSubjects({ signal: controller.signal });
    loadOverview({ signal: controller.signal });
    return () => controller.abort();
  }, [userId, loadSubjects, loadOverview]);

  const handleReloadSubjects = useCallback(async () => {
    invalidateCache(userId, 'prod:');
    await Promise.all([loadSubjects({ force: true }), loadOverview()]);
  }, [userId, loadSubjects, loadOverview]);

  const activeHelpId = TABS.find((t) => t.id === activeTab)?.helpId || 'productivity:focus';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--cq-text)]">Academic Productivity Hub</h1>
          <p className="text-sm text-[var(--cq-muted)]">
            {user?.username
              ? `Workspace for ${user.username}`
              : 'Organize your study schedule, focus, attendance, and notes.'}
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-center">
          <HowItWorksButton topicId={activeHelpId} />
          <button
            type="button"
            onClick={() => {
              invalidateCache(userId, 'prod:');
              loadSubjects({ force: true });
              loadOverview();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--cq-secondary)] hover:bg-[var(--cq-hover)] border border-[var(--cq-border)] text-xs font-semibold text-[var(--cq-text)] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingOverview ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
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

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between gap-3 text-xs text-rose-500">
          <span className="flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {errorMsg}
          </span>
          <button
            type="button"
            onClick={() => {
              loadSubjects({ force: true });
              loadOverview();
            }}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <nav
        aria-label="Productivity sections"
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
          <OverviewTab overview={overview} tasks={tasks} onSelectTab={setActiveTab} />
        )}
        {activeTab === 'focus' && <FocusRoomTab tasks={tasks} onToast={showToast} />}
        {activeTab === 'calendar' && (
          <CalendarTab tasks={tasks} subjects={subjects} onToast={showToast} />
        )}
        {activeTab === 'timetable' && <TimetableTab subjects={subjects} onToast={showToast} />}
        {activeTab === 'attendance' && (
          <AttendanceTab subjects={subjects} onToast={showToast} />
        )}
        {activeTab === 'notes' && <NotesTab subjects={subjects} onToast={showToast} />}
        {activeTab === 'kanban' && (
          <KanbanTab tasks={tasks} onRefresh={onRefresh} onToast={showToast} />
        )}
        {activeTab === 'subjects' && (
          <SubjectsTab
            subjects={subjects}
            onReloadSubjects={handleReloadSubjects}
            onToast={showToast}
          />
        )}
      </div>
    </div>
  );
}
