import React, { useState, useEffect } from 'react';
import { Save, Sparkles, Coins, Flame, Award, CheckCircle2, AlertCircle, Shield, Palette, Crown, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import AvatarArtwork from './AvatarArtwork';
import CompanionArtwork from './CompanionArtwork';
import ProfileFrameWrapper from './ProfileFrameWrapper';
import { getCompanionById } from '../data/companions';

export default function ProfilePage({ tasks, onSaved, onOpenAvatarModal, onOpenCompanionModal }) {
  const { user, setUser, updateProfile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState('');
  const [bio, setBio] = useState('');
  const [titlesData, setTitlesData] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setUsername(user.username || '');
      setCollegeName(user.collegeName || '');
      setDepartment(user.department || '');
      setSemester(user.semester || '');
      setBio(user.bio || '');
    }
  }, [user]);

  useEffect(() => {
    apiRequest('/api/progression/titles')
      .then((res) => {
        if (res.success && res.data) setTitlesData(res.data.titles || []);
      })
      .catch(() => {});
  }, [user?.unlockedTitles?.length]);

  const handleSelectTitle = async (titleId) => {
    try {
      const res = await apiRequest('/api/progression/titles/select', {
        method: 'PATCH',
        body: JSON.stringify({ title: titleId }),
      });
      if (res.success && res.user) {
        setUser(res.user);
        onSaved?.(`Academic title set to "${titleId}"`);
      }
    } catch (err) {
      setError(err.message || 'Could not select title');
    }
  };

  if (!user) return null;

  const initials = (user.fullName || user.username || 'S')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const completedCount = tasks.filter((t) => t.completed).length;
  const achievementsCount = (user.unlockedAchievements || []).length;
  const companion = getCompanionById(user.selectedCompanion);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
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
      setSuccess('Profile saved to MongoDB.');
      if (onSaved) onSaved('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Summary Card */}
      <div className="lg:col-span-4 space-y-4">
        <div className="cq-surface rounded-3xl p-6 text-center">
          <div className="flex justify-center">
            <ProfileFrameWrapper frameId={user.equippedCosmetics?.profileFrame} rounded="rounded-3xl" size="lg">
              <AvatarArtwork
                config={user.avatarConfig}
                equippedCosmetics={user.equippedCosmetics}
                username={user.username}
                className="w-24 h-24"
                rounded="rounded-3xl"
              />
            </ProfileFrameWrapper>
          </div>
          <h2 className="text-lg font-extrabold text-cq-text mt-3">
            {user.fullName || user.username}
          </h2>
          <p className="text-xs text-cq-muted">@{user.username}</p>
          <div className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full bg-cq-accentSoft text-cq-accentText text-xs font-bold">
            <Shield className="w-3.5 h-3.5" />
            <span>{user.role} &bull; Level {user.level}</span>
          </div>

          {onOpenAvatarModal && (
            <div className="mt-3">
              <button
                type="button"
                onClick={onOpenAvatarModal}
                className="interactive-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-xs font-bold text-cq-text cursor-pointer"
              >
                <Palette className="w-3.5 h-3.5 text-indigo-600 dark:text-violet-400" />
                <span>Customise Avatar</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5 mt-5 pt-5 border-t border-cq-border text-left">
            <div className="p-2.5 rounded-xl bg-cq-secondary">
              <span className="text-[10px] font-bold uppercase text-cq-muted block">Total XP</span>
              <span className="text-sm font-extrabold font-mono text-indigo-600 dark:text-violet-400 inline-flex items-center gap-1 mt-0.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                {user.totalXP || 0}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-cq-secondary">
              <span className="text-[10px] font-bold uppercase text-cq-muted block">Coins</span>
              <span className="text-sm font-extrabold font-mono text-amber-600 dark:text-amber-400 inline-flex items-center gap-1 mt-0.5">
                <Coins className="w-3.5 h-3.5" />
                {user.coins ?? 0}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-cq-secondary">
              <span className="text-[10px] font-bold uppercase text-cq-muted block">Streak</span>
              <span className="text-sm font-extrabold font-mono text-rose-600 dark:text-rose-400 inline-flex items-center gap-1 mt-0.5">
                <Flame className="w-3.5 h-3.5" />
                {user.currentStreak ?? 0}d (Best {user.longestStreak ?? 0}d)
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-cq-secondary">
              <span className="text-[10px] font-bold uppercase text-cq-muted block">Badges / Quests</span>
              <span className="text-sm font-extrabold font-mono text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1 mt-0.5">
                <Award className="w-3.5 h-3.5" />
                {achievementsCount} / {completedCount}
              </span>
            </div>
          </div>
        </div>

        {/* Companion Card */}
        <div className="cq-surface rounded-3xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <CompanionArtwork
              type={companion?.id || 'fox'}
              level={user.level || 1}
              accessoryId={user.equippedCosmetics?.companionAccessory}
              className="w-12 h-12 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-cq-text truncate">
                {companion ? user.companionNickname || companion.name : 'No Companion'}
              </div>
              <div className="text-[11px] text-cq-muted truncate">
                {companion ? companion.species : 'Pick a study partner'}
              </div>
            </div>
          </div>
          {onOpenCompanionModal && (
            <button
              type="button"
              onClick={onOpenCompanionModal}
              className="px-3 py-1.5 rounded-xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-xs font-bold text-cq-text shrink-0 cursor-pointer"
            >
              {companion ? 'Change' : 'Choose'}
            </button>
          )}
        </div>
      </div>

      {/* Right Edit Form */}
      <div className="lg:col-span-8">
        <div className="cq-surface rounded-3xl p-6">
          <h3 className="text-base font-extrabold text-cq-text">Edit Scholar Details</h3>
          <p className="text-xs text-cq-muted mt-0.5">
            Update your academic identity. XP, level, coins, and streaks are managed securely by the server.
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mt-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  className="w-full px-3.5 py-2.5 bg-cq-secondary border border-cq-border rounded-xl text-sm text-cq-text focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 bg-cq-secondary border border-cq-border rounded-xl text-sm text-cq-text focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                  College
                </label>
                <input
                  type="text"
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  placeholder="University"
                  className="w-full px-3.5 py-2 bg-cq-secondary border border-cq-border rounded-xl text-xs text-cq-text focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                  Department
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Computer Science"
                  className="w-full px-3.5 py-2 bg-cq-secondary border border-cq-border rounded-xl text-xs text-cq-text focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                  Semester
                </label>
                <input
                  type="text"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  placeholder="Sem 5"
                  className="w-full px-3.5 py-2 bg-cq-secondary border border-cq-border rounded-xl text-xs text-cq-text focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cq-muted mb-1">
                Bio
              </label>
              <textarea
                rows={3}
                maxLength={300}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your study focus or semester goals..."
                className="w-full px-3.5 py-2.5 bg-cq-secondary border border-cq-border rounded-xl text-sm text-cq-text focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="interactive-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 dark:hover:bg-violet-500 text-white text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Academic Titles Selector */}
        {titlesData.length > 0 && (
          <div className="cq-surface rounded-3xl p-6 mt-5 space-y-3">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-500" />
              <h3 className="text-base font-extrabold text-cq-text">Academic Titles</h3>
            </div>
            <p className="text-xs text-cq-muted">
              Select an earned title to display on your profile, dashboard, and leaderboard.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {titlesData.map((t) => {
                const isSelected = user.selectedTitle === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={!t.unlocked}
                    onClick={() => handleSelectTitle(t.id)}
                    className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-cq-accentSoft border-indigo-500'
                        : t.unlocked
                        ? 'bg-cq-secondary/60 border-cq-border hover:bg-cq-hover cursor-pointer'
                        : 'bg-cq-secondary/30 border-cq-border opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-cq-text truncate">{t.id}</div>
                      <div className="text-[10px] text-cq-muted truncate">{t.condition}</div>
                    </div>
                    {t.unlocked ? (
                      isSelected ? (
                        <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                      ) : (
                        <span className="text-[10px] font-bold text-indigo-600 shrink-0">Equip</span>
                      )
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-cq-subtle shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
