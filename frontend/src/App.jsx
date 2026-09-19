import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Leaderboard from './components/Leaderboard';
import CreateTaskModal from './components/CreateTaskModal';
import { Sparkles, Trophy, Flame, X, ShieldAlert } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  // Level-Up celebration state
  const [levelUpModal, setLevelUpModal] = useState(null); // { newLevel, xpGained }

  // 1. Initial Load: Check for user or create/seed default
  useEffect(() => {
    const initializeApp = async () => {
      setLoading(true);
      try {
        // Fetch all users to find default or create one
        const usersRes = await fetch('/api/users');
        const usersData = await usersRes.json();

        let currentUser = null;
        if (usersData.success && usersData.data && usersData.data.length > 0) {
          currentUser = usersData.data[0];
        } else {
          // Auto-seed demo data if database is empty
          const seedRes = await fetch('/api/seed', { method: 'POST' });
          const seedData = await seedRes.json();
          if (seedData.success && seedData.defaultUser) {
            currentUser = seedData.defaultUser;
          }
        }

        if (currentUser) {
          setUser(currentUser);
          await loadTasks(currentUser._id);
        }
      } catch (err) {
        console.error('Initialization error:', err);
      } finally {
        setLoading(false);
      }
    };

    initializeApp();
  }, []);

  // 2. Fetch Tasks for Current User
  const loadTasks = async (userId) => {
    try {
      const res = await fetch(`/api/tasks?userId=${userId}`);
      const data = await res.json();
      if (data.success) {
        setTasks(data.data);
      }
    } catch (err) {
      console.error('Failed to load tasks:', err);
    }
  };

  // 3. Mark Task as Complete (Triggers PATCH /api/tasks/:id/complete)
  const handleCompleteTask = async (taskId) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/complete`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to complete task');
      }

      // Update local task state
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? data.data.task : t))
      );

      // Update local user state with new totalXP and level
      if (data.data.user) {
        setUser((prev) => ({
          ...prev,
          totalXP: data.data.user.totalXP,
          level: data.data.user.level,
        }));
      }

      // Trigger Level-Up modal if leveled up!
      if (data.data.leveledUp) {
        setLevelUpModal({
          newLevel: data.data.newLevel,
          xpGained: data.data.xpGained,
        });
      }
    } catch (err) {
      console.error('Error completing task:', err);
      throw err;
    }
  };

  // 4. Create New Task (Triggers POST /api/tasks)
  const handleCreateTask = async ({ title, category, difficulty }) => {
    if (!user?._id) return;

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
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Error creating task');
    }

    setTasks((prev) => [data.data, ...prev]);
  };

  // 5. Trigger Seed Demo Data
  const handleSeedDemo = async () => {
    setIsSeeding(true);
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      const data = await res.json();
      if (data.success && data.defaultUser) {
        setUser(data.defaultUser);
        await loadTasks(data.defaultUser._id);
      }
    } catch (err) {
      console.error('Seed error:', err);
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col font-sans">
      {/* Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onSeedDemo={handleSeedDemo}
        isSeeding={isSeeding}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-28 text-slate-500">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-sm font-semibold tracking-wider uppercase">Loading CampusQuest...</p>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <Dashboard
                user={user}
                tasks={tasks}
                onCompleteTask={handleCompleteTask}
                onOpenCreateModal={() => setIsModalOpen(true)}
              />
            )}

            {activeTab === 'leaderboard' && (
              <Leaderboard currentUserId={user?._id} />
            )}
          </>
        )}
      </main>

      {/* Create Task Modal */}
      <CreateTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreateTask={handleCreateTask}
      />

      {/* Level-Up Celebration Modal */}
      {levelUpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-md bg-gradient-to-b from-purple-950 via-slate-900 to-slate-950 border-2 border-purple-500 rounded-3xl p-8 text-center shadow-[0_0_50px_rgba(168,85,247,0.4)] animate-[levelUp_0.5s_ease-out]">
            <button
              onClick={() => setLevelUpModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-amber-400 to-purple-500 p-1 shadow-lg shadow-amber-500/20 mb-4 animate-bounce">
              <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center">
                <Trophy className="w-10 h-10 text-amber-400" />
              </div>
            </div>

            <span className="inline-block px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-bold tracking-widest uppercase mb-2">
              Progression Unlocked
            </span>

            <h3 className="text-3xl font-black font-heading text-white tracking-wide">
              LEVEL UP!
            </h3>

            <p className="text-sm text-slate-300 mt-2">
              Congratulations! You reached{' '}
              <span className="text-amber-400 font-bold font-mono">
                Level {levelUpModal.newLevel}
              </span>
              !
            </p>

            <div className="my-6 py-3 px-4 rounded-xl bg-slate-900 border border-purple-500/30 flex items-center justify-around font-mono text-sm">
              <div>
                <span className="text-xs text-slate-500 block uppercase">Reward</span>
                <span className="text-emerald-400 font-bold">+{levelUpModal.xpGained} XP</span>
              </div>
              <div className="w-[1px] h-8 bg-slate-800" />
              <div>
                <span className="text-xs text-slate-500 block uppercase">New Rank</span>
                <span className="text-purple-400 font-bold">Level {levelUpModal.newLevel}</span>
              </div>
            </div>

            <button
              onClick={() => setLevelUpModal(null)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm tracking-wider uppercase transition shadow-lg shadow-purple-600/30 cursor-pointer"
            >
              Continue Questing
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        CampusQuest &copy; {new Date().getFullYear()} &mdash; Gamified Campus Task Management Portal
      </footer>
    </div>
  );
}
