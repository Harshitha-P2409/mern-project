import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './components/Dashboard';
import MyQuestsPage from './components/MyQuestsPage';
import CampusMapPage from './components/CampusMapPage';
import BossBattlesPage from './components/BossBattlesPage';
import SkillTreePage from './components/SkillTreePage';
import ChallengesPage from './components/ChallengesPage';
import QuestChainsPage from './components/QuestChainsPage';
import ProgressionRoadmapPage from './components/ProgressionRoadmapPage';
import CampusStorePage from './components/CampusStorePage';
import InventoryPage from './components/InventoryPage';
import CoinHistoryPage from './components/CoinHistoryPage';
import { useNavigationHistory, getRoleHomePage } from './features/navigation/useNavigationHistory';

const ProductivityPage = lazy(() => import('./features/productivity/ProductivityPage'));
const AnalyticsPage = lazy(() => import('./features/analytics/AnalyticsPage'));
const CommunityPage = lazy(() => import('./features/community/CommunityPage'));
const FacultyDashboard = lazy(() => import('./features/management/FacultyDashboard'));
const AdminDashboard = lazy(() => import('./features/management/AdminDashboard'));
const StudentAssignments = lazy(() => import('./features/management/StudentAssignments'));
import Leaderboard from './components/Leaderboard';
import AchievementsGallery from './components/AchievementsGallery';
import ProfilePage from './components/ProfilePage';
import SettingsPage from './components/SettingsPage';
import CreateTaskModal from './components/CreateTaskModal';
import CompanionModal from './components/CompanionModal';
import AvatarCustomizerModal from './components/AvatarCustomizerModal';
import AuthScreen from './components/AuthScreen';
import { Trophy, Sparkles, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { playLevelUpSound, setSoundEnabled } from './utils/soundEffects';
import { triggerGrandCelebration } from './utils/confetti';
import { triggerCelebration } from './features/visuals/CelebrationHost';
import { useAuth } from './context/AuthContext';
import { apiRequest } from './utils/api';

function PageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
      <div className="h-52 rounded-3xl bg-cq-secondary border border-cq-border" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 h-72 rounded-3xl bg-cq-secondary border border-cq-border" />
        <div className="lg:col-span-5 space-y-4">
          <div className="h-32 rounded-3xl bg-cq-secondary border border-cq-border" />
          <div className="h-36 rounded-3xl bg-cq-secondary border border-cq-border" />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const {
    user,
    setUser,
    dailyBonusAvailable,
    setDailyBonusAvailable,
    loading: authLoading,
    logout,
    updateProfile,
  } = useAuth();

  const closeTransientOverlays = useCallback(() => {
    setMobileMenuOpen(false);
    setIsModalOpen(false);
    setIsCompanionModalOpen(false);
    setIsAvatarModalOpen(false);
  }, []);

  const {
    activePage,
    navigate: setActivePage,
    goBack,
    canGoBack,
    clearHistory,
  } = useNavigationHistory({
    role: user?.role || 'STUDENT',
    onBeforeLeave: closeTransientOverlays,
  });
  const [questCategoryFilter, setQuestCategoryFilter] = useState('All');
  const [questStatusFilter, setQuestStatusFilter] = useState('Active');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('campusquest_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [tasks, setTasks] = useState([]);
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [activeBoss, setActiveBoss] = useState(null);
  const [dailyMissions, setDailyMissions] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');

  // Companion celebration state
  const [celebratingCompanion, setCelebratingCompanion] = useState(false);
  const [companionMessage, setCompanionMessage] = useState('');

  // Preferences
  const [soundOn, setSoundOn] = useState(() => {
    try {
      return localStorage.getItem('campusquest_sound') !== 'false';
    } catch {
      return true;
    }
  });

  const [reducedMotion, setReducedMotion] = useState(() => {
    try {
      return localStorage.getItem('campusquest_reduced_motion') === 'true';
    } catch {
      return false;
    }
  });

  const [themeMode, setThemeMode] = useState(() => {
    try {
      return localStorage.getItem('campusquest_theme') || 'light';
    } catch {
      return 'light';
    }
  });
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemDark);

  useEffect(() => {
    if (user?.selectedTheme && ['light', 'dark', 'system'].includes(user.selectedTheme)) {
      setThemeMode(user.selectedTheme);
    }
  }, [user?._id, user?.selectedTheme]);

  useEffect(() => {
    if (!user?._id) {
      clearHistory('dashboard');
      return;
    }
    clearHistory(getRoleHomePage(user.role));
  }, [user?._id, user?.role, clearHistory]);

  const handleThemeChange = (nextMode) => {
    setThemeMode(nextMode);
    if (user) {
      updateProfile({
        selectedTheme: nextMode,
        environmentPrefs: { timeOfDay: 'auto' },
      }).catch(() => {});
    }
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('campusquest_theme', themeMode);
    } catch {}
  }, [isDark, themeMode]);

  const [previewAccentTheme, setPreviewAccentTheme] = useState(null);
  const activeAccentTheme = previewAccentTheme || user?.equippedCosmetics?.colorTheme || '';

  useEffect(() => {
    if (activeAccentTheme) {
      document.documentElement.setAttribute('data-accent', activeAccentTheme);
    } else {
      document.documentElement.removeAttribute('data-accent');
    }
  }, [activeAccentTheme]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', reducedMotion);
    try {
      localStorage.setItem('campusquest_reduced_motion', String(reducedMotion));
    } catch {}
  }, [reducedMotion]);

  useEffect(() => {
    setSoundEnabled(soundOn);
    try {
      localStorage.setItem('campusquest_sound', String(soundOn));
    } catch {}
  }, [soundOn]);

  const toggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('campusquest_sidebar_collapsed', String(next));
      } catch {}
      return next;
    });
  };

  // Modals & Toasts
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isCompanionModalOpen, setIsCompanionModalOpen] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [levelUpModal, setLevelUpModal] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 3400);
  }, []);

  const triggerCompanionReaction = useCallback((msg) => {
    setCompanionMessage(msg);
    setCelebratingCompanion(true);
    setTimeout(() => {
      setCelebratingCompanion(false);
      setCompanionMessage('');
    }, 3500);
  }, []);

  const loadTasksFromApi = useCallback(async () => {
    const res = await apiRequest('/api/tasks');
    if (res.success) {
      setTasks(res.data || []);
    }
  }, []);

  const loadLeaderboardFromApi = useCallback(async () => {
    try {
      const res = await apiRequest('/api/leaderboard');
      if (res.success) {
        setLeaderboardData(res.data || []);
        return res.data || [];
      }
    } catch (err) {
      console.warn('Could not fetch leaderboard:', err.message);
    }
    return null;
  }, []);

  const loadDashboardExtras = useCallback(async () => {
    try {
      const [bossRes, chalRes] = await Promise.all([
        apiRequest('/api/bosses'),
        apiRequest('/api/challenges'),
      ]);
      if (bossRes?.success) {
        setActiveBoss((bossRes.data || []).find((b) => b.status === 'Active') || null);
      }
      if (chalRes?.success && chalRes.data) {
        setDailyMissions(chalRes.data.dailyMissions || []);
      }
    } catch {
      // Non-critical dashboard summary
    }
  }, []);

  const handleRefreshAll = useCallback(async () => {
    try {
      const [meRes] = await Promise.all([
        apiRequest('/api/auth/me'),
        loadTasksFromApi(),
        loadDashboardExtras(),
      ]);
      if (meRes?.user) {
        setUser(meRes.user);
      }
    } catch {
      // Keep existing state if transient error
    }
  }, [loadTasksFromApi, loadDashboardExtras, setUser]);

  useEffect(() => {
    if (!user?._id) {
      setTasks([]);
      setLeaderboardData([]);
      setActiveBoss(null);
      setDailyMissions([]);
      return;
    }

    let cancelled = false;
    const fetchUserData = async () => {
      setDataLoading(true);
      setDataError('');
      try {
        await Promise.all([loadTasksFromApi(), loadLeaderboardFromApi(), loadDashboardExtras()]);
      } catch (err) {
        if (!cancelled) {
          setDataError(err.message || 'Failed to load your quests');
          showToast(err.message || 'Failed to load quests', 'error');
        }
      } finally {
        if (!cancelled) {
          setDataLoading(false);
        }
      }
    };

    fetchUserData();
    return () => {
      cancelled = true;
    };
  }, [user?._id, loadTasksFromApi, loadLeaderboardFromApi, showToast]);

  const handleCompleteTask = async (taskId) => {
    try {
      const res = await apiRequest(`/api/tasks/${taskId}/complete`, { method: 'PATCH' });
      if (res.success && res.data) {
        const {
          task,
          user: updatedUser,
          leveledUp,
          newLevel,
          xpGained,
          coinsGained,
          newlyUnlocked,
          rewardAlreadyClaimed,
        } = res.data;

        setTasks((prev) => prev.map((t) => (t._id === taskId ? task : t)));
        if (updatedUser) setUser(updatedUser);

        if (leveledUp) {
          playLevelUpSound();
          triggerGrandCelebration();
          setLevelUpModal({ newLevel, xpGained });
          triggerCompanionReaction(`Awesome! Level ${newLevel} unlocked!`);
        } else if (newlyUnlocked && newlyUnlocked.length > 0) {
          const achBonusXP = newlyUnlocked.reduce((s, a) => s + (a.xpReward || 0), 0);
          const questXP = Math.max(0, (xpGained || 0) - achBonusXP);
          showToast(
            `Quest +${questXP} XP + ${newlyUnlocked.map((a) => a.title).join(', ')} (+${achBonusXP} XP) = +${xpGained} XP, +${coinsGained}c`,
            'success'
          );
          triggerCelebration({
            type: 'achievement',
            title: newlyUnlocked[0].title,
            subtitle: `+${xpGained} XP • +${coinsGained} Coins`,
          });
          triggerCompanionReaction(`Badge unlocked: ${newlyUnlocked[0].title}!`);
        } else if (rewardAlreadyClaimed) {
          showToast('Quest completed (rewards already claimed previously).', 'success');
        } else {
          showToast(`Quest completed! +${xpGained} XP, +${coinsGained} Coins`, 'success');
          triggerCelebration({
            type: 'xp',
            title: `+${xpGained} XP`,
            subtitle: `+${coinsGained} Coins earned`,
          });
          triggerCompanionReaction('That assignment is officially conquered!');
        }

        loadLeaderboardFromApi();
        loadDashboardExtras();
      }
    } catch (err) {
      showToast(err.message || 'Failed to complete quest', 'error');
      throw err;
    }
  };

  const handleReopenTask = async (taskId) => {
    try {
      const res = await apiRequest(`/api/tasks/${taskId}/reopen`, { method: 'PATCH' });
      if (res.success && res.data) {
        setTasks((prev) => prev.map((t) => (t._id === taskId ? res.data : t)));
        showToast('Quest reopened.', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to reopen quest', 'error');
    }
  };

  const handleCreateTask = async (payload) => {
    const res = await apiRequest('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.success && res.data) {
      setTasks((prev) => [res.data, ...prev]);
      showToast('Quest created!', 'success');
    }
  };

  const handleUpdateTask = async (taskId, payload) => {
    const res = await apiRequest(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    if (res.success && res.data) {
      setTasks((prev) => prev.map((t) => (t._id === taskId ? res.data : t)));
      showToast('Quest updated!', 'success');
    }
  };

  const handleArchiveTask = async (taskId) => {
    await handleUpdateTask(taskId, { status: 'Archived' });
  };

  const handleRestoreTask = async (taskId) => {
    await handleUpdateTask(taskId, { status: 'Pending' });
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await apiRequest(`/api/tasks/${taskId}`, { method: 'DELETE' });
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      showToast('Quest deleted.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to delete quest', 'error');
      throw err;
    }
  };

  const handleClaimDailyBonus = async () => {
    try {
      const res = await apiRequest('/api/users/daily-bonus', { method: 'POST' });
      if (res.success && res.data) {
        setUser(res.data.user);
        setDailyBonusAvailable(false);
        if (res.data.leveledUp) {
          playLevelUpSound();
          triggerGrandCelebration();
          setLevelUpModal({
            newLevel: res.data.newLevel,
            xpGained: res.data.xpGained,
          });
        } else {
          showToast(
            `Daily chest opened! +${res.data.xpGained} XP, +${res.data.coinsGained} Coins`,
            'success'
          );
          triggerCelebration({
            type: 'xp',
            title: `+${res.data.xpGained} XP Earned`,
            subtitle: `Daily chest opened (+${res.data.coinsGained} Coins)`,
          });
          triggerCompanionReaction('One step closer to your next level!');
        }
        loadLeaderboardFromApi();
        loadDashboardExtras();
      }
    } catch (err) {
      showToast(err.message || 'Could not claim daily bonus', 'error');
    }
  };

  const handleLogout = async () => {
    await logout();
    setActivePage('dashboard');
    showToast('Logged out successfully.', 'success');
  };

  const handleNavigateWithFilter = (page, filter) => {
    setQuestCategoryFilter(filter?.category || 'All');
    setQuestStatusFilter(filter?.status || 'Active');
    setActivePage(page);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-ambient-pattern text-cq-text flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-indigo-600 dark:border-violet-400 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-xs font-bold tracking-wider uppercase text-cq-muted">
          Entering CampusQuest...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
        <AuthScreen
          isDark={isDark}
          onToggleTheme={() => setThemeMode(isDark ? 'light' : 'dark')}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <div className="min-h-screen bg-ambient-pattern text-cq-text flex font-sans">
        <Sidebar
          activePage={activePage}
          onNavigate={(page) => {
            if (page === 'quests') setQuestCategoryFilter('All');
            setActivePage(page);
          }}
          user={user}
          collapsed={sidebarCollapsed}
          onToggleCollapse={toggleSidebarCollapse}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onLogout={handleLogout}
        />

        <div className="flex-1 min-w-0 flex flex-col min-h-screen">
          <TopBar
            activePage={activePage}
            user={user}
            tasks={tasks}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenCreateModal={() => {
              setEditingTask(null);
              setIsModalOpen(true);
            }}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onNavigate={setActivePage}
            canGoBack={canGoBack}
            onGoBack={goBack}
            onLogout={handleLogout}
            themeMode={themeMode}
            isDark={isDark}
            onToggleTheme={() => handleThemeChange(isDark ? 'light' : 'dark')}
            soundOn={soundOn}
            onToggleSound={() => setSoundOn((v) => !v)}
            onDemoReset={handleRefreshAll}
          />

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5">
            {dataLoading ? (
              <PageSkeleton />
            ) : dataError ? (
              <div className="max-w-lg mx-auto cq-surface rounded-3xl p-8 text-center">
                <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
                <h2 className="text-base font-extrabold text-cq-text">Unable to Load Data</h2>
                <p className="text-xs text-cq-muted mt-1 mb-4">{dataError}</p>
                <button
                  type="button"
                  onClick={loadTasksFromApi}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : (
              <div key={activePage} className="bg-cq-bg">
                  {activePage === 'dashboard' && (
                    <Dashboard
                      user={user}
                      tasks={tasks}
                      activeBoss={activeBoss}
                      dailyMissions={dailyMissions}
                      onCompleteTask={handleCompleteTask}
                      onOpenCreateModal={() => {
                        setEditingTask(null);
                        setIsModalOpen(true);
                      }}
                      onOpenCreateWithTemplate={(tpl) => {
                        setEditingTask(tpl);
                        setIsModalOpen(true);
                      }}
                      onOpenCompanionModal={() => setIsCompanionModalOpen(true)}
                      onClaimDailyBonus={handleClaimDailyBonus}
                      dailyBonusAvailable={dailyBonusAvailable}
                      onNavigate={setActivePage}
                      onNavigateWithFilter={handleNavigateWithFilter}
                      celebratingCompanion={celebratingCompanion}
                      companionMessage={companionMessage}
                      isDark={isDark}
                    />
                  )}

                  {activePage === 'quests' && (
                    <MyQuestsPage
                      tasks={tasks}
                      searchQuery={searchQuery}
                      onSearchChange={setSearchQuery}
                      initialCategory={questCategoryFilter}
                      initialStatus={questStatusFilter}
                      onCompleteTask={handleCompleteTask}
                      onReopenTask={handleReopenTask}
                      onArchiveTask={handleArchiveTask}
                      onRestoreTask={handleRestoreTask}
                      onDeleteTask={handleDeleteTask}
                      onEditTask={(task) => {
                        setEditingTask(task);
                        setIsModalOpen(true);
                      }}
                      onUpdateTask={handleUpdateTask}
                      onRefresh={handleRefreshAll}
                      onOpenCreateModal={() => {
                        setEditingTask(null);
                        setIsModalOpen(true);
                      }}
                    />
                  )}

                  {activePage === 'campus-map' && (
                    <CampusMapPage
                      user={user}
                      tasks={tasks}
                      onNavigate={setActivePage}
                      onNavigateWithFilter={handleNavigateWithFilter}
                      onOpenCreateWithCategory={(category) => {
                        setEditingTask({ category });
                        setIsModalOpen(true);
                      }}
                      onOpenAvatarModal={() => setIsAvatarModalOpen(true)}
                      onOpenCompanionModal={() => setIsCompanionModalOpen(true)}
                      onInteractCompanion={() =>
                        triggerCompanionReaction('Relaxing by the Campus Garden! Ready for a calm focus session.')
                      }
                      reducedMotion={reducedMotion}
                      isDark={isDark}
                    />
                  )}

                  {activePage === 'boss-battles' && (
                    <BossBattlesPage
                      onCompleteQuest={handleCompleteTask}
                      onRefreshTasks={loadTasksFromApi}
                      onToast={showToast}
                    />
                  )}

                  {activePage === 'skill-tree' && (
                    <SkillTreePage onToast={showToast} />
                  )}

                  {activePage === 'challenges' && (
                    <ChallengesPage onToast={showToast} />
                  )}

                  {activePage === 'quest-chains' && (
                    <QuestChainsPage
                      onCompleteQuest={handleCompleteTask}
                      onRefreshTasks={loadTasksFromApi}
                      onToast={showToast}
                    />
                  )}

                  {activePage === 'roadmap' && (
                    <ProgressionRoadmapPage />
                  )}

                  {['store', 'inventory', 'coin-history'].includes(activePage) && (
                    <div className="max-w-7xl mx-auto mb-4 flex items-center gap-1.5 p-1 rounded-2xl cq-surface w-fit">
                      {[
                        { id: 'store', label: 'Campus Store' },
                        { id: 'inventory', label: 'My Inventory' },
                        { id: 'coin-history', label: 'Coin History' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActivePage(tab.id)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                            activePage === tab.id
                              ? 'bg-indigo-600 dark:bg-violet-600 text-white'
                              : 'text-cq-muted hover:text-cq-text'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {activePage === 'store' && (
                    <CampusStorePage
                      onNavigate={setActivePage}
                      onToast={showToast}
                      onPreviewAccent={setPreviewAccentTheme}
                    />
                  )}

                  {activePage === 'inventory' && (
                    <InventoryPage
                      onNavigate={setActivePage}
                      onToast={showToast}
                    />
                  )}

                  {activePage === 'coin-history' && (
                    <CoinHistoryPage
                      onNavigate={setActivePage}
                      onToast={showToast}
                    />
                  )}

                  {String(activePage).startsWith('productivity') && (
                    <Suspense fallback={<PageSkeleton />}>
                      <ProductivityPage
                        user={user}
                        tasks={tasks}
                        onRefresh={handleRefreshAll}
                        initialTab={String(activePage).split(':')[1] || 'overview'}
                      />
                    </Suspense>
                  )}

                  {String(activePage).startsWith('analytics') && (
                    <Suspense fallback={<PageSkeleton />}>
                      <AnalyticsPage
                        user={user}
                        tasks={tasks}
                        onRefresh={handleRefreshAll}
                        initialTab={String(activePage).split(':')[1] || 'overview'}
                      />
                    </Suspense>
                  )}

                  {String(activePage).startsWith('community') && (
                    <Suspense fallback={<PageSkeleton />}>
                      <CommunityPage
                        user={user}
                        tasks={tasks}
                        onRefresh={handleRefreshAll}
                        initialTab={String(activePage).split(':')[1] || 'overview'}
                      />
                    </Suspense>
                  )}

                  {activePage === 'coursework' && (
                    <Suspense fallback={<PageSkeleton />}>
                      <StudentAssignments onRefresh={handleRefreshAll} />
                    </Suspense>
                  )}

                  {String(activePage).startsWith('faculty') &&
                    (user?.role === 'FACULTY' || user?.role === 'ADMIN') && (
                      <Suspense fallback={<PageSkeleton />}>
                        <FacultyDashboard
                          key={activePage}
                          user={user}
                          initialTab={String(activePage).split(':')[1] || 'overview'}
                        />
                      </Suspense>
                    )}

                  {String(activePage).startsWith('admin') && user?.role === 'ADMIN' && (
                    <Suspense fallback={<PageSkeleton />}>
                      <AdminDashboard
                        key={activePage}
                        user={user}
                        initialTab={String(activePage).split(':')[1] || 'overview'}
                      />
                    </Suspense>
                  )}

                  {activePage === 'achievements' && (
                    <AchievementsGallery user={user} tasks={tasks} />
                  )}

                  {activePage === 'leaderboard' && (
                    <Leaderboard
                      currentUserId={user._id}
                      leaderboardData={leaderboardData}
                      onRefresh={loadLeaderboardFromApi}
                    />
                  )}

                  {activePage === 'profile' && (
                    <ProfilePage
                      tasks={tasks}
                      onSaved={(msg) => showToast(msg, 'success')}
                      onOpenAvatarModal={() => setIsAvatarModalOpen(true)}
                      onOpenCompanionModal={() => setIsCompanionModalOpen(true)}
                    />
                  )}

                  {activePage === 'settings' && (
                    <SettingsPage
                      themeMode={themeMode}
                      onChangeThemeMode={handleThemeChange}
                      soundOn={soundOn}
                      onToggleSound={() => setSoundOn((v) => !v)}
                      reducedMotion={reducedMotion}
                      onToggleReducedMotion={() => setReducedMotion((v) => !v)}
                      onLogout={handleLogout}
                    />
                  )}
              </div>
            )}
          </main>
        </div>

        <CreateTaskModal
          isOpen={isModalOpen}
          editingTask={editingTask}
          onClose={() => {
            setIsModalOpen(false);
            setEditingTask(null);
          }}
          onCreateTask={handleCreateTask}
          onUpdateTask={handleUpdateTask}
        />

        <CompanionModal
          isOpen={isCompanionModalOpen}
          onClose={() => setIsCompanionModalOpen(false)}
          onSaved={(msg) => showToast(msg, 'success')}
        />

        <AvatarCustomizerModal
          isOpen={isAvatarModalOpen}
          onClose={() => setIsAvatarModalOpen(false)}
          onSaved={(msg) => showToast(msg, 'success')}
        />

        {toast && (
          <aside aria-live="polite" className="fixed bottom-5 right-5 z-50">
            <div
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border backdrop-blur-md ${
                toast.type === 'error'
                  ? 'bg-rose-50 dark:bg-rose-950/90 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                  : 'bg-cq-surface/95 border-cq-border text-cq-text'
              }`}
            >
              {toast.type === 'error' ? (
                <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              <span className="text-xs font-bold">{toast.message}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-cq-muted hover:text-cq-text p-1 rounded-lg cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </aside>
        )}

        {levelUpModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative w-full max-w-md bg-cq-surface border border-cq-border text-cq-text rounded-3xl p-8 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLevelUpModal(null)}
                className="absolute top-4 right-4 text-cq-muted hover:text-cq-text p-1.5 rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-20 h-20 mx-auto rounded-3xl bg-amber-100 dark:bg-amber-950/70 border-2 border-amber-300 dark:border-amber-600 flex items-center justify-center mb-4">
                <Trophy className="w-10 h-10 text-amber-600 dark:text-amber-400" />
              </div>

              <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-cq-accentSoft text-cq-accentText text-xs font-bold uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Rank Advancement</span>
              </div>

              <h3 className="text-2xl font-extrabold text-cq-text">LEVEL UP!</h3>
              <p className="text-sm text-cq-muted mt-1">
                You reached <strong className="text-indigo-600 dark:text-violet-400">Level {levelUpModal.newLevel}</strong>!
              </p>

              <div className="my-5 py-3 px-4 rounded-2xl bg-cq-secondary border border-cq-border flex items-center justify-around font-mono text-sm">
                <div>
                  <span className="text-[10px] text-cq-muted block uppercase">XP Earned</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">+{levelUpModal.xpGained} XP</span>
                </div>
                <div className="w-[1px] h-8 bg-cq-border" />
                <div>
                  <span className="text-[10px] text-cq-muted block uppercase">New Rank</span>
                  <span className="text-indigo-600 dark:text-violet-400 font-bold">Level {levelUpModal.newLevel}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setLevelUpModal(null)}
                className="interactive-btn w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 text-white font-bold text-xs uppercase tracking-wider cursor-pointer"
              >
                Continue Adventure
              </button>
            </motion.div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
