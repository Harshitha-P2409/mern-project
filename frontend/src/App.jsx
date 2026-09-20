import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Leaderboard from './components/Leaderboard';
import CreateTaskModal from './components/CreateTaskModal';
import AchievementsModal from './components/AchievementsModal';
import PresenterBar from './components/PresenterBar';
import { Trophy, Sparkles, X, Shield, CheckCircle2, AlertCircle } from 'lucide-react';
import { playLevelUpSound, setSoundEnabled } from './utils/soundEffects';
import { triggerGrandCelebration } from './utils/confetti';

// Default demo student data for seamless offline/presentation resilience
const DEFAULT_USER = {
  _id: 'user_alex_quest',
  username: 'AlexQuest',
  email: 'alex@campus.edu',
  totalXP: 65,
  level: 1,
  streak: 4,
};

const DEFAULT_TASKS = [
  {
    _id: 'task_1',
    userId: 'user_alex_quest',
    title: 'Complete CS301 Database Assignment 3: Query Optimization',
    category: 'Assignment',
    difficulty: 'Hard',
    urgency: 'Urgent',
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    _id: 'task_2',
    userId: 'user_alex_quest',
    title: 'Finish OS Lab 4: Virtual Memory & Page Replacement',
    category: 'Lab',
    difficulty: 'Medium',
    urgency: 'Due Soon',
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    _id: 'task_3',
    userId: 'user_alex_quest',
    title: 'Attend Robotics Club Weekly Project Sprint',
    category: 'Club',
    difficulty: 'Easy',
    urgency: 'Normal',
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    _id: 'task_4',
    userId: 'user_alex_quest',
    title: 'Review Chapter 5 Graph Algorithms for Midterm Exam',
    category: 'Study',
    difficulty: 'Hard',
    urgency: 'Due Soon',
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    _id: 'task_5',
    userId: 'user_alex_quest',
    title: 'Submit IEEE Student Chapter Hackathon Report',
    category: 'Club',
    difficulty: 'Easy',
    urgency: 'Normal',
    completed: true,
    completedAt: new Date().toISOString(),
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

const DEFAULT_LEADERBOARD = [
  { _id: 'u_1', username: 'PixelKnight', totalXP: 340, level: 4, streak: 9, rank: 1 },
  { _id: 'u_2', username: 'CodeNinja', totalXP: 220, level: 3, streak: 6, rank: 2 },
  { _id: 'u_3', username: 'ByteWizard', totalXP: 140, level: 2, streak: 5, rank: 3 },
  { _id: 'user_alex_quest', username: 'AlexQuest', totalXP: 65, level: 1, streak: 4, rank: 4, isCurrent: true },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState(DEFAULT_USER);
  const [tasks, setTasks] = useState(DEFAULT_TASKS);
  const [leaderboardData, setLeaderboardData] = useState(DEFAULT_LEADERBOARD);
  const [loading, setLoading] = useState(true);
  const [isLiveApi, setIsLiveApi] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  // Theme State (Persisted in localStorage)
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('campusquest_theme') || 'light';
    }
    return 'light';
  });

  // Sync theme with document element
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('campusquest_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  const [levelUpModal, setLevelUpModal] = useState(null); // { newLevel, xpGained }
  const [isSeeding, setIsSeeding] = useState(false);
  // Floating Toast Notification State
  const [toast, setToast] = useState(null); // { message, type: 'success' | 'error' }

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 3200);
  };

  // 1. Dual-Mode App Initialization
  useEffect(() => {
    const initializeApp = async () => {
      setLoading(true);
      try {
        const usersRes = await fetch('/api/users');
        if (!usersRes.ok) throw new Error('API offline');

        const usersData = await usersRes.json();
        let currentUser = null;

        if (usersData.success && usersData.data && usersData.data.length > 0) {
          currentUser = { ...usersData.data[0], streak: 4 };
          setIsLiveApi(true);
        } else {
          // Auto-seed demo if empty
          const seedRes = await fetch('/api/seed', { method: 'POST' });
          const seedData = await seedRes.json();
          if (seedData.success && seedData.defaultUser) {
            currentUser = { ...seedData.defaultUser, streak: 4 };
            setIsLiveApi(true);
          }
        }

        if (currentUser) {
          setUser(currentUser);
          await loadTasksFromApi(currentUser._id);
          await loadLeaderboardFromApi();
        }
      } catch (err) {
        console.info('Running in high-performance local demo mode:', err.message);
        setIsLiveApi(false);
        const savedUser = localStorage.getItem('cq_demo_user');
        const savedTasks = localStorage.getItem('cq_demo_tasks');
        if (savedUser) setUser(JSON.parse(savedUser));
        if (savedTasks) setTasks(JSON.parse(savedTasks));
      } finally {
        setLoading(false);
      }
    };

    initializeApp();
  }, []);

  // Sync offline storage
  useEffect(() => {
    if (!isLiveApi && user) {
      localStorage.setItem('cq_demo_user', JSON.stringify(user));
    }
  }, [user, isLiveApi]);

  useEffect(() => {
    if (!isLiveApi && tasks) {
      localStorage.setItem('cq_demo_tasks', JSON.stringify(tasks));
    }
  }, [tasks, isLiveApi]);

  // Load Tasks via API
  const loadTasksFromApi = async (userId) => {
    try {
      const res = await fetch(`/api/tasks?userId=${userId}`);
      const data = await res.json();
      if (data.success) {
        setTasks(data.data);
      }
    } catch (err) {
      console.warn('Could not fetch tasks from API, using cached:', err);
    }
  };

  // Load Leaderboard via API
  const loadLeaderboardFromApi = async () => {
    try {
      const res = await fetch('/api/leaderboard');
      const data = await res.json();
      if (data.success && data.data) {
        setLeaderboardData(data.data);
      }
    } catch (err) {
      console.warn('Could not fetch leaderboard from API:', err);
    }
  };

  // 2. Mark Task as Complete (+XP & Level-Up check)
  const handleCompleteTask = async (taskId) => {
    const taskToComplete = tasks.find((t) => t._id === taskId);
    if (!taskToComplete || taskToComplete.completed) return;

    const xpGained =
      taskToComplete.difficulty === 'Hard'
        ? 50
        : taskToComplete.difficulty === 'Medium'
        ? 25
        : 10;

    if (isLiveApi) {
      try {
        const res = await fetch(`/api/tasks/${taskId}/complete`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
        });
        const data = await res.json();
        if (data.success) {
          setTasks((prev) =>
            prev.map((t) => (t._id === taskId ? data.data.task : t))
          );
          if (data.data.user) {
            setUser((prev) => ({
              ...prev,
              totalXP: data.data.user.totalXP,
              level: data.data.user.level,
            }));
          }
          if (data.data.leveledUp) {
            playLevelUpSound();
            triggerGrandCelebration();
            setLevelUpModal({
              newLevel: data.data.newLevel,
              xpGained: data.data.xpGained,
            });
          }
          loadLeaderboardFromApi();
          return;
        }
      } catch (e) {
        console.warn('API completion failed, using local handler:', e);
      }
    }

    // Local / Offline completion logic
    const newTotalXP = (user?.totalXP || 0) + xpGained;
    const oldLevel = user?.level || 1;
    const newLevel = Math.floor(newTotalXP / 100) + 1;
    const leveledUp = newLevel > oldLevel;

    setTasks((prev) =>
      prev.map((t) =>
        t._id === taskId
          ? { ...t, completed: true, completedAt: new Date().toISOString() }
          : t
      )
    );

    setUser((prev) => ({
      ...prev,
      totalXP: newTotalXP,
      level: newLevel,
    }));

    setLeaderboardData((prev) => {
      const updated = prev.map((s) =>
        s._id === user?._id || s.isCurrent
          ? { ...s, totalXP: newTotalXP, level: newLevel }
          : s
      );
      return [...updated].sort((a, b) => b.totalXP - a.totalXP);
    });

    if (leveledUp) {
      playLevelUpSound();
      triggerGrandCelebration();
      setLevelUpModal({
        newLevel,
        xpGained,
      });
    }
  };

  // 3. Delete Task (CRUD - DELETE)
  const handleDeleteTask = async (taskId) => {
    if (isLiveApi) {
      try {
        const res = await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Failed to delete quest from database');
        }
      } catch (err) {
        console.error('API delete error:', err);
        showToast(err.message || 'Failed to delete quest', 'error');
        throw err;
      }
    }

    // Immediate state removal without page reload
    setTasks((prev) => prev.filter((t) => t._id !== taskId));
    showToast('Quest deleted successfully.', 'success');
  };

  // 4. Create Task
  const handleCreateTask = async ({ title, category, difficulty, urgency }) => {
    if (isLiveApi && user?._id) {
      try {
        const res = await fetch('/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user._id,
            title,
            category,
            difficulty,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setTasks((prev) => [{ ...data.data, urgency }, ...prev]);
          return;
        }
      } catch (e) {
        console.warn('API task creation failed, using local handler:', e);
      }
    }

    const newTask = {
      _id: 'task_' + Date.now(),
      userId: user?._id || 'user_alex_quest',
      title,
      category,
      difficulty,
      urgency,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  // 5. Seed / Reset Demo
  const handleSeedDemo = async () => {
    setIsSeeding(true);
    try {
      if (isLiveApi) {
        const res = await fetch('/api/seed', { method: 'POST' });
        const data = await res.json();
        if (data.success && data.defaultUser) {
          setUser({ ...data.defaultUser, streak: 4 });
          await loadTasksFromApi(data.defaultUser._id);
          await loadLeaderboardFromApi();
          setIsSeeding(false);
          return;
        }
      }
    } catch (e) {
      console.warn('Live seed error, resetting local:', e);
    }

    setUser(DEFAULT_USER);
    setTasks(DEFAULT_TASKS);
    setLeaderboardData(DEFAULT_LEADERBOARD);
    localStorage.removeItem('cq_demo_user');
    localStorage.removeItem('cq_demo_tasks');
    setIsSeeding(false);
  };

  // 6. Presentation Controller Triggers
  const handleAddXP = (amount) => {
    const newTotalXP = (user?.totalXP || 0) + amount;
    const oldLevel = user?.level || 1;
    const newLevel = Math.floor(newTotalXP / 100) + 1;
    const leveledUp = newLevel > oldLevel;

    setUser((prev) => ({
      ...prev,
      totalXP: newTotalXP,
      level: newLevel,
    }));

    setLeaderboardData((prev) => {
      const updated = prev.map((s) =>
        s._id === user?._id || s.isCurrent
          ? { ...s, totalXP: newTotalXP, level: newLevel }
          : s
      );
      return [...updated].sort((a, b) => b.totalXP - a.totalXP);
    });

    if (leveledUp) {
      playLevelUpSound();
      triggerGrandCelebration();
      setLevelUpModal({
        newLevel,
        xpGained: amount,
      });
    }
  };

  const handleTriggerLevelUp = () => {
    const nextLevel = (user?.level || 1) + 1;
    const targetXP = (nextLevel - 1) * 100 + 15;
    setUser((prev) => ({
      ...prev,
      level: nextLevel,
      totalXP: targetXP,
    }));
    setLevelUpModal({
      newLevel: nextLevel,
      xpGained: 50,
    });
  };

  const handleIncrementStreak = () => {
    setUser((prev) => ({
      ...prev,
      streak: (prev.streak || 1) + 1,
    }));
  };

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  return (
    <div className="min-h-screen bg-ambient-pattern text-cq-text flex flex-col font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-250 relative">
      {/* Navigation Header with Theme Toggle */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onSeedDemo={handleSeedDemo}
        isSeeding={isSeeding}
        onOpenAchievements={() => setIsAchievementsOpen(true)}
        soundOn={soundOn}
        onToggleSound={handleToggleSound}
        theme={theme}
        onToggleTheme={toggleTheme}
        isLiveApi={isLiveApi}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-28 text-cq-muted">
            <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-xs font-semibold tracking-wider uppercase text-cq-muted">
              Loading CampusQuest...
            </p>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <Dashboard
                user={user}
                tasks={tasks}
                onCompleteTask={handleCompleteTask}
                onDeleteTask={handleDeleteTask}
                onOpenCreateModal={() => setIsModalOpen(true)}
                onClaimDailyBonus={(bonus) => handleAddXP(bonus)}
              />
            )}

            {activeTab === 'leaderboard' && (
              <Leaderboard
                currentUserId={user?._id}
                leaderboardData={leaderboardData}
                onRefresh={isLiveApi ? loadLeaderboardFromApi : undefined}
              />
            )}
          </>
        )}
      </main>

      {/* Create Quest Modal */}
      <CreateTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreateTask={handleCreateTask}
      />

      {/* Badges Cabinet Modal */}
      <AchievementsModal
        isOpen={isAchievementsOpen}
        onClose={() => setIsAchievementsOpen(false)}
        user={user}
        tasks={tasks}
      />

      {/* Presenter Tools */}
      <PresenterBar
        onAddXP={handleAddXP}
        onTriggerLevelUp={handleTriggerLevelUp}
        onIncrementStreak={handleIncrementStreak}
        onResetDemo={handleSeedDemo}
        onOpenAchievements={() => setIsAchievementsOpen(true)}
        soundOn={soundOn}
        onToggleSound={handleToggleSound}
      />

      {/* Floating Feedback Toast Notification */}
      {toast && (
        <aside
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 animate-fadeIn pointer-events-auto"
        >
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border backdrop-blur-md transition-all ${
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
            <span className="text-xs font-bold tracking-tight">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-cq-muted hover:text-cq-text p-1 rounded-lg hover:bg-cq-hover transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      )}

      {/* Level-Up Celebration Modal */}
      {levelUpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-md bg-cq-surface border border-cq-border text-cq-text rounded-3xl p-8 text-center shadow-2xl animate-level-up">
            <button
              onClick={() => setLevelUpModal(null)}
              className="absolute top-4 right-4 text-cq-muted hover:text-cq-text p-1.5 rounded-xl hover:bg-cq-hover transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Glowing Trophy Badge */}
            <div className="w-22 h-22 mx-auto rounded-3xl bg-gradient-to-tr from-amber-400 via-yellow-200 to-amber-100 dark:from-amber-600 dark:via-amber-500 dark:to-yellow-400 border-2 border-amber-300 dark:border-amber-500 p-1 shadow-lg shadow-amber-200/50 dark:shadow-amber-500/20 mb-4 flex items-center justify-center text-amber-700 dark:text-slate-950 animate-bounce">
              <Trophy className="w-12 h-12 text-amber-600 dark:text-slate-950" />
            </div>

            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-cq-accentSoft text-cq-accentText border border-cq-border text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Rank Advancement</span>
            </div>

            <h3 className="text-3xl font-extrabold text-cq-text tracking-tight">
              LEVEL UP!
            </h3>

            <p className="text-sm text-cq-muted mt-1">
              Outstanding dedication! You have advanced to{' '}
              <span className="text-indigo-600 dark:text-indigo-400 font-bold font-mono">
                Level {levelUpModal.newLevel}
              </span>
              !
            </p>

            <div className="my-6 py-3.5 px-4 rounded-2xl bg-cq-secondary border border-cq-border flex items-center justify-around font-mono text-sm">
              <div>
                <span className="text-[10px] text-cq-muted block uppercase tracking-wider font-sans font-semibold">
                  XP Rewarded
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold text-base">
                  +{levelUpModal.xpGained} XP
                </span>
              </div>
              <div className="w-[1px] h-8 bg-cq-border" />
              <div>
                <span className="text-[10px] text-cq-muted block uppercase tracking-wider font-sans font-semibold">
                  New Rank
                </span>
                <span className="text-indigo-600 dark:text-indigo-400 font-bold text-base">
                  Level {levelUpModal.newLevel}
                </span>
              </div>
            </div>

            <button
              onClick={() => setLevelUpModal(null)}
              className="interactive-btn w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider transition shadow-sm hover:shadow cursor-pointer"
            >
              Continue Campus Quest
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-cq-border py-6 text-center text-xs text-cq-muted flex items-center justify-center gap-1.5 transition-colors">
        <Shield className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
        <span>CampusQuest &copy; {new Date().getFullYear()} &mdash; Gamified Student Productivity & Task Portal</span>
      </footer>
    </div>
  );
}
