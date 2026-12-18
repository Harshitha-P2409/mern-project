import React, { useState, useEffect } from 'react';
import { X, User, Save, AlertCircle, CheckCircle2, Coins, Flame, Sparkles, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProfileModal({ isOpen, onClose, onSaved }) {
  const { user, updateProfile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (user && isOpen) {
      setFullName(user.fullName || '');
      setUsername(user.username || '');
      setCollegeName(user.collegeName || '');
      setDepartment(user.department || '');
      setSemester(user.semester || '');
      setBio(user.bio || '');
      setError('');
      setSavedMsg('');
    }
  }, [user, isOpen]);

  if (!isOpen || !user) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSavedMsg('');
    setSaving(true);

    try {
      await updateProfile({
        fullName: fullName.trim(),
        username: username.trim(),
        collegeName: collegeName.trim(),
        department: department.trim(),
        semester: semester.trim(),
        bio: bio.trim(),
      });
      setSavedMsg('Profile updated!');
      if (onSaved) onSaved('Profile updated successfully.');
      setTimeout(() => {
        onClose();
      }, 600);
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-cq-surface border border-cq-border text-cq-text rounded-3xl p-6 md:p-7 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-cq-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cq-accentSoft border border-cq-border flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-cq-text">Scholar Profile</h3>
              <p className="text-xs text-cq-muted flex items-center gap-1.5">
                <Shield className="w-3 h-3 text-indigo-500" />
                <span>{user.email}</span>
                <span>&bull;</span>
                <span className="font-semibold text-cq-accentText">{user.role}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-cq-muted hover:text-cq-text p-1.5 rounded-xl hover:bg-cq-hover transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Read-only Gamification Summary */}
        <div className="mt-4 grid grid-cols-3 gap-2.5 p-3 rounded-2xl bg-cq-secondary border border-cq-border text-center">
          <div>
            <span className="text-[10px] uppercase font-bold text-cq-muted block">Level / XP</span>
            <span className="text-xs font-extrabold font-mono text-indigo-600 dark:text-indigo-400 flex items-center justify-center gap-1 mt-0.5">
              <Sparkles className="w-3 h-3 text-amber-500" />
              L{user.level} ({user.totalXP} XP)
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-cq-muted block">Coins</span>
            <span className="text-xs font-extrabold font-mono text-amber-600 dark:text-amber-400 flex items-center justify-center gap-1 mt-0.5">
              <Coins className="w-3 h-3" />
              {user.coins ?? 0}
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-cq-muted block">Streak</span>
            <span className="text-xs font-extrabold font-mono text-orange-600 dark:text-orange-400 flex items-center justify-center gap-1 mt-0.5">
              <Flame className="w-3 h-3" />
              {user.currentStreak ?? 0}d (Best {user.longestStreak ?? 0}d)
            </span>
          </div>
        </div>

        {error && (
          <div className="mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {savedMsg && (
          <div className="mt-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{savedMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                Username
              </label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={30}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3.5 py-2 bg-cq-secondary border border-cq-border rounded-xl text-sm text-cq-text focus:outline-none focus:border-indigo-500"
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
                placeholder="Your full name"
                className="w-full px-3.5 py-2 bg-cq-secondary border border-cq-border rounded-xl text-sm text-cq-text focus:outline-none focus:border-indigo-500"
              />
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
                placeholder="University"
                className="w-full px-3 py-2 bg-cq-secondary border border-cq-border rounded-xl text-xs text-cq-text focus:outline-none focus:border-indigo-500"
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
                placeholder="Department"
                className="w-full px-3 py-2 bg-cq-secondary border border-cq-border rounded-xl text-xs text-cq-text focus:outline-none focus:border-indigo-500"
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
                placeholder="Semester"
                className="w-full px-3 py-2 bg-cq-secondary border border-cq-border rounded-xl text-xs text-cq-text focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
              Bio
            </label>
            <textarea
              rows={2}
              maxLength={300}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell fellow scholars about your academic goals..."
              className="w-full px-3.5 py-2 bg-cq-secondary border border-cq-border rounded-xl text-sm text-cq-text focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-cq-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-cq-muted hover:text-cq-text rounded-xl hover:bg-cq-hover transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="interactive-btn flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
