import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LogIn,
  UserPlus,
  AlertCircle,
  Shield,
  Sun,
  Moon,
  Database,
  Eye,
  EyeOff,
  Compass,
  Award,
  Flame,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import campusHeroImg from '../assets/campus-hero.jpg';
import campusHeroNightImg from '../assets/campus-hero-night.jpg';
import ExploreDemoSection from '../features/demo/ExploreDemoSection';

export default function AuthScreen({ isDark, onToggleTheme }) {
  const { login, register, dbConnected } = useAuth();
  const [mode, setMode] = useState('login');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register' && password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ identifier: identifier.trim(), password });
      } else {
        await register({
          username: username.trim(),
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          collegeName: collegeName.trim(),
          department: department.trim(),
          semester: semester.trim(),
        });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setShowPassword(false);
  };

  return (
    <div className="min-h-screen bg-ambient-pattern text-cq-text flex items-center justify-center p-4 sm:p-6 relative">
      {/* Theme Toggle */}
      <button
        type="button"
        onClick={onToggleTheme}
        title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        aria-label="Toggle theme"
        className="fixed top-5 right-5 z-20 p-2.5 rounded-xl bg-cq-surface hover:bg-cq-hover border border-cq-border text-cq-text shadow-sm transition cursor-pointer"
      >
        {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
      </button>

      <div className="w-full max-w-5xl rounded-3xl overflow-hidden bg-cq-surface border border-cq-border shadow-xl grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT SHOWCASE (58% on desktop): Immersive Cozy Campus Diorama */}
        <div className="lg:col-span-7 relative flex flex-col justify-between bg-slate-900 text-white min-h-[240px] lg:min-h-[580px] overflow-hidden">
          <img
            src={isDark ? campusHeroNightImg : campusHeroImg}
            alt={isDark ? 'Cozy 3D isometric miniature university campus at night' : 'Cozy 3D isometric miniature university campus'}
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-slate-950/35 pointer-events-none" />

          <div className="relative z-10 p-6 sm:p-8 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/95 dark:bg-violet-600/95 flex items-center justify-center shadow-md border border-white/25 backdrop-blur-xs">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-white drop-shadow">
              CampusQuest
            </span>
          </div>

          <div className="relative z-10 p-6 sm:p-8 space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight text-white drop-shadow">
              Your campus adventure begins here.
            </h1>
            <p className="text-xs sm:text-sm text-slate-100 leading-relaxed max-w-md drop-shadow">
              Complete quests. Grow your campus. Level up.
            </p>
          </div>
        </div>

        {/* RIGHT PANEL (42% on desktop): Auth Form */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center">
          <div className="mb-5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-cq-text">
              {mode === 'login' ? 'Sign in to your campus' : 'Create your scholar account'}
            </h2>
            <p className="text-xs text-cq-muted mt-1">
              {mode === 'login'
                ? 'Welcome back! Enter your credentials to continue your quests.'
                : 'Register as a student to start tracking quests and earning XP.'}
            </p>
          </div>

          {!dbConnected && (
            <div className="mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2">
              <Database className="w-4 h-4 shrink-0" />
              <span>Database connection unavailable. Please ensure MongoDB is reachable.</span>
            </div>
          )}

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1.5 bg-cq-secondary p-1 rounded-xl border border-cq-border mb-5">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                mode === 'login'
                  ? 'bg-cq-surface text-cq-accentText shadow-xs border border-cq-border'
                  : 'text-cq-muted hover:text-cq-text'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                mode === 'register'
                  ? 'bg-cq-surface text-cq-accentText shadow-xs border border-cq-border'
                  : 'text-cq-muted hover:text-cq-text'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Account</span>
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'register' && (
            <div className="mb-3 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-[11px] text-amber-800 dark:text-amber-300">
              Note: If you are running the local <strong>Demo Mode</strong> server, accounts registered here are stored in the resettable demo sandbox, not your personal database.
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.form
              key={mode}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              onSubmit={handleSubmit}
              className="space-y-3.5"
            >
              {mode === 'login' ? (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                      Email or Username
                    </label>
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="student@campus.edu or username"
                      className="w-full px-3.5 py-2.5 bg-cq-secondary border border-cq-border rounded-xl text-sm text-cq-text placeholder-cq-subtle focus:outline-none focus:border-indigo-500 dark:focus:border-violet-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full pl-3.5 pr-10 py-2.5 bg-cq-secondary border border-cq-border rounded-xl text-sm text-cq-text placeholder-cq-subtle focus:outline-none focus:border-indigo-500 dark:focus:border-violet-400"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-cq-muted hover:text-cq-text cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                        Username *
                      </label>
                      <input
                        type="text"
                        required
                        minLength={3}
                        maxLength={30}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g. PixelScholar"
                        className="w-full px-3.5 py-2 bg-cq-secondary border border-cq-border rounded-xl text-sm text-cq-text placeholder-cq-subtle focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your name"
                        className="w-full px-3.5 py-2 bg-cq-secondary border border-cq-border rounded-xl text-sm text-cq-text placeholder-cq-subtle focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className="w-full px-3.5 py-2 bg-cq-secondary border border-cq-border rounded-xl text-sm text-cq-text placeholder-cq-subtle focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                      Password * (min 6 chars)
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Create a strong password"
                        className="w-full pl-3.5 pr-10 py-2 bg-cq-secondary border border-cq-border rounded-xl text-sm text-cq-text placeholder-cq-subtle focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-cq-muted hover:text-cq-text cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-cq-muted mb-1">
                        College
                      </label>
                      <input
                        type="text"
                        value={collegeName}
                        onChange={(e) => setCollegeName(e.target.value)}
                        placeholder="Campus"
                        className="w-full px-3 py-2 bg-cq-secondary border border-cq-border rounded-xl text-xs text-cq-text placeholder-cq-subtle focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-cq-muted mb-1">
                        Department
                      </label>
                      <input
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        placeholder="CSE / ECE"
                        className="w-full px-3 py-2 bg-cq-secondary border border-cq-border rounded-xl text-xs text-cq-text placeholder-cq-subtle focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-cq-muted mb-1">
                        Semester
                      </label>
                      <input
                        type="text"
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                        placeholder="Sem 5"
                        className="w-full px-3 py-2 bg-cq-secondary border border-cq-border rounded-xl text-xs text-cq-text placeholder-cq-subtle focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="interactive-btn w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 dark:hover:bg-violet-500 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition disabled:opacity-50 cursor-pointer mt-2"
              >
                {submitting
                  ? mode === 'login'
                    ? 'Signing In...'
                    : 'Creating Account...'
                  : mode === 'login'
                  ? 'Sign In to CampusQuest'
                  : 'Create Student Account'}
              </button>
            </motion.form>
          </AnimatePresence>

          <ExploreDemoSection onError={setError} />

          <div className="mt-5 pt-4 border-t border-cq-border flex items-center justify-center gap-1.5 text-[11px] text-cq-muted">
            <Shield className="w-3.5 h-3.5 text-indigo-500 dark:text-violet-400" />
            <span>CampusQuest Student Portal</span>
          </div>
        </div>
      </div>
    </div>
  );
}
