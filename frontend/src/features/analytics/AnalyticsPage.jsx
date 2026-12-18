import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BarChart3,
  BookOpen,
  CalendarClock,
  Compass,
  Lightbulb,
  RefreshCw,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  getCachedData,
  invalidateCache,
  setCachedData,
  timedApiRequest,
} from '../guidance/featureCache';
import HowItWorksButton from '../guidance/HowItWorksButton';
import OverviewSection from './OverviewSection';
import ActivitySection from './ActivitySection';
import { SkillsSection, SubjectsSection } from './SubjectsSkillsSection';
import InsightsSection from './InsightsSection';
import StudyPlannerSection from './StudyPlannerSection';
import GoalsSection from './GoalsSection';
import WrappedSection from './WrappedSection';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3, helpId: 'analytics' },
  { id: 'activity', label: 'Activity', icon: Activity, helpId: 'analytics' },
  { id: 'subjects', label: 'Subjects', icon: BookOpen, helpId: 'analytics' },
  { id: 'skills', label: 'Skills', icon: Compass, helpId: 'skill-tree' },
  { id: 'insights', label: 'Insights', icon: Lightbulb, helpId: 'analytics' },
  { id: 'planner', label: 'Study Planner', icon: CalendarClock, helpId: 'analytics:planner' },
  { id: 'goals', label: 'Goals', icon: Target, helpId: 'analytics' },
  { id: 'wrapped', label: 'Wrapped', icon: Sparkles, helpId: 'analytics:wrapped' },
];

const VALID_TAB_IDS = new Set(TABS.map((t) => t.id));

function todayLocalKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export default function AnalyticsPage({
  user,
  tasks = [],
  onRefresh,
  initialTab = 'overview',
}) {
  const userId = user?._id;
  const [activeTab, setActiveTab] = useState(
    VALID_TAB_IDS.has(initialTab) ? initialTab : 'overview'
  );
  const [range, setRange] = useState('30d');
  const [customStart, setCustomStart] = useState(todayLocalKey());
  const [customEnd, setCustomEnd] = useState(todayLocalKey());

  const now = new Date();
  const [wrappedMonth, setWrappedMonth] = useState(now.getMonth() + 1);
  const [wrappedYear, setWrappedYear] = useState(now.getFullYear());

  const [overview, setOverview] = useState(null);
  const [activity, setActivity] = useState(null);
  const [heatmap, setHeatmap] = useState(null);
  const [subjectsData, setSubjectsData] = useState(null);
  const [skillsData, setSkillsData] = useState(null);
  const [recommendationsData, setRecommendationsData] = useState(null);
  const [wrapped, setWrapped] = useState(null);

  const [loading, setLoading] = useState(false);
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
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const rangeQuery =
    range === 'custom'
      ? `range=custom&start=${encodeURIComponent(customStart)}&end=${encodeURIComponent(customEnd)}`
      : `range=${encodeURIComponent(range)}`;

  const fetchTab = useCallback(
    async (tab, { force = false, signal } = {}) => {
      const seq = ++reqSeqRef.current;
      setErrorMsg('');

      const cacheKey =
        tab === 'wrapped'
          ? `an:wrapped:${wrappedYear}-${wrappedMonth}`
          : `an:${tab}:${rangeQuery}`;

      if (!force) {
        const cached = getCachedData(userId, cacheKey);
        if (cached) {
          if (tab === 'overview') setOverview(cached.value);
          else if (tab === 'activity') {
            setActivity(cached.value.activity);
            setHeatmap(cached.value.heatmap);
          } else if (tab === 'subjects') setSubjectsData(cached.value);
          else if (tab === 'skills') setSkillsData(cached.value);
          else if (tab === 'insights') setRecommendationsData(cached.value);
          else if (tab === 'wrapped') setWrapped(cached.value);
          return;
        }
      }

      setLoading(true);
      try {
        if (tab === 'overview') {
          const res = await timedApiRequest(`/api/analytics/overview?${rangeQuery}`, { signal }, 10000);
          if (seq !== reqSeqRef.current) return;
          setOverview(res.data || null);
          setCachedData(userId, cacheKey, res.data || null);
        } else if (tab === 'activity') {
          const [actRes, heatRes] = await Promise.all([
            timedApiRequest(`/api/analytics/activity?${rangeQuery}`, { signal }, 10000),
            timedApiRequest('/api/analytics/heatmap', { signal }, 10000),
          ]);
          if (seq !== reqSeqRef.current) return;
          const payload = { activity: actRes.data || null, heatmap: heatRes.data || null };
          setActivity(payload.activity);
          setHeatmap(payload.heatmap);
          setCachedData(userId, cacheKey, payload);
        } else if (tab === 'subjects') {
          const res = await timedApiRequest(`/api/analytics/subjects?${rangeQuery}`, { signal }, 10000);
          if (seq !== reqSeqRef.current) return;
          setSubjectsData(res.data || null);
          setCachedData(userId, cacheKey, res.data || null);
        } else if (tab === 'skills') {
          const res = await timedApiRequest('/api/analytics/skills', { signal }, 10000);
          if (seq !== reqSeqRef.current) return;
          setSkillsData(res.data || null);
          setCachedData(userId, cacheKey, res.data || null);
        } else if (tab === 'insights') {
          const res = await timedApiRequest('/api/analytics/recommendations', { signal }, 10000);
          if (seq !== reqSeqRef.current) return;
          setRecommendationsData(res.data || null);
          setCachedData(userId, cacheKey, res.data || null);
        } else if (tab === 'wrapped') {
          const res = await timedApiRequest(
            `/api/analytics/wrapped?month=${wrappedMonth}&year=${wrappedYear}`,
            { signal },
            10000
          );
          if (seq !== reqSeqRef.current) return;
          setWrapped(res.data || null);
          setCachedData(userId, cacheKey, res.data || null);
        }
      } catch (err) {
        if (err.name === 'AbortError' || seq !== reqSeqRef.current) return;
        setErrorMsg(err.message || 'Failed to load analytics section');
      } finally {
        if (seq === reqSeqRef.current) setLoading(false);
      }
    },
    [userId, rangeQuery, wrappedMonth, wrappedYear]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchTab(activeTab, { signal: controller.signal });
    return () => controller.abort();
  }, [activeTab, fetchTab]);

  const activeHelpId = TABS.find((t) => t.id === activeTab)?.helpId || 'analytics';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--cq-text)]">
            Academic Analytics &amp; Insights
          </h1>
          <p className="text-sm text-[var(--cq-muted)]">
            {user?.username
              ? `Performance intelligence for ${user.username}`
              : 'Track your academic trends, study plans, goals, and monthly wrapped.'}
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-center">
          <HowItWorksButton topicId={activeHelpId} />
          <button
            type="button"
            onClick={() => {
              invalidateCache(userId, 'an:');
              fetchTab(activeTab, { force: true });
              onRefresh?.();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--cq-secondary)] hover:bg-[var(--cq-hover)] border border-[var(--cq-border)] text-xs font-semibold text-[var(--cq-text)] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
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
            onClick={() => fetchTab(activeTab, { force: true })}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <nav
        aria-label="Analytics sections"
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
          <OverviewSection
            overview={overview}
            loading={loading}
            range={range}
            customStart={customStart}
            customEnd={customEnd}
            onChangeRange={setRange}
            onChangeCustomStart={setCustomStart}
            onChangeCustomEnd={setCustomEnd}
            onSelectTab={setActiveTab}
          />
        )}
        {activeTab === 'activity' && (
          <ActivitySection activity={activity} heatmap={heatmap} loading={loading} />
        )}
        {activeTab === 'subjects' && (
          <SubjectsSection subjectsData={subjectsData} loading={loading} />
        )}
        {activeTab === 'skills' && (
          <SkillsSection skillsData={skillsData} loading={loading} />
        )}
        {activeTab === 'insights' && (
          <InsightsSection
            recommendationsData={recommendationsData}
            loading={loading}
            onReload={() => fetchTab('insights', { force: true })}
            onSelectTab={setActiveTab}
          />
        )}
        {activeTab === 'planner' && (
          <StudyPlannerSection tasks={tasks} onToast={showToast} />
        )}
        {activeTab === 'goals' && <GoalsSection onToast={showToast} />}
        {activeTab === 'wrapped' && (
          <WrappedSection
            wrapped={wrapped}
            loading={loading}
            month={wrappedMonth}
            year={wrappedYear}
            onChangeMonth={setWrappedMonth}
            onChangeYear={setWrappedYear}
            onSelectTab={setActiveTab}
          />
        )}
      </div>
    </div>
  );
}
