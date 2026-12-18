import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Plus,
  Flame,
  Coins,
  ArrowRight,
  Calendar,
  BookOpen,
  FlaskConical,
  Users,
  Code,
  Award,
  Clock,
  Check,
  Map,
  Swords,
  GitBranch,
} from 'lucide-react';
import campusHeroImg from '../assets/campus-hero.jpg';
import campusHeroNightImg from '../assets/campus-hero-night.jpg';
import DailyRewardChest from './DailyRewardChest';
import CompanionWidget from './CompanionWidget';
import AvatarArtwork from './AvatarArtwork';
import ProfileFrameWrapper from './ProfileFrameWrapper';
import { playClickSound, playStreakSound, playTaskCompleteSound } from '../utils/soundEffects';
import { triggerConfetti } from '../utils/confetti';
import OnboardingGuideModal from '../features/guidance/OnboardingGuideModal';
import HowItWorksButton from '../features/guidance/HowItWorksButton';

const CATEGORY_ICONS = {
  Assignment: BookOpen,
  Lab: FlaskConical,
  Club: Users,
  Project: Code,
  Study: Award,
  Other: Clock,
};

const PRIORITY_ORDER = { Urgent: 0, 'Due Soon': 1, Normal: 2, Low: 3 };

const QUEST_TEMPLATES = [
  { title: 'Complete an assignment', category: 'Assignment', difficulty: 'Medium', priority: 'Due Soon' },
  { title: 'Prepare for an exam', category: 'Study', difficulty: 'Hard', priority: 'Urgent' },
  { title: 'Finish a lab record', category: 'Lab', difficulty: 'Medium', priority: 'Normal' },
  { title: 'Attend a club event', category: 'Club', difficulty: 'Easy', priority: 'Normal' },
  { title: 'Complete a project milestone', category: 'Project', difficulty: 'Hard', priority: 'Due Soon' },
];

function toLocalDayKey(dateInput) {
  const d = new Date(dateInput);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function Dashboard({
  user,
  tasks,
  activeBoss,
  dailyMissions = [],
  onCompleteTask,
  onOpenCreateModal,
  onOpenCreateWithTemplate,
  onOpenCompanionModal,
  onClaimDailyBonus,
  dailyBonusAvailable,
  onNavigate,
  onNavigateWithFilter,
  celebratingCompanion,
  companionMessage,
  isDark = false,
}) {
  const [claimingBonus, setClaimingBonus] = useState(false);
  const [completingId, setCompletingId] = useState(null);
  const [guideOpen, setGuideOpen] = useState(false);

  const onboardingKey = user?._id ? `cq_onboarding_done_${user._id}` : null;

  useEffect(() => {
    if (!onboardingKey) return;
    try {
      if (!localStorage.getItem(onboardingKey)) {
        setGuideOpen(true);
      }
    } catch {
      // ignore storage errors
    }
  }, [onboardingKey]);

  const dismissOnboarding = () => {
    setGuideOpen(false);
    if (onboardingKey) {
      try {
        localStorage.setItem(onboardingKey, '1');
      } catch {
        // ignore
      }
    }
  };

  const totalXP = user?.totalXP || 0;
  const level = user?.level || 1;
  const coins = user?.coins ?? 0;
  const streak = user?.currentStreak ?? 0;
  const currentLevelXP = totalXP % 100;
  const xpRemaining = 100 - currentLevelXP;

  const activeTasks = useMemo(
    () => tasks.filter((t) => !t.completed && t.status !== 'Archived'),
    [tasks]
  );
  const activeQuestsCount = activeTasks.length;
  const completedTasks = useMemo(() => tasks.filter((t) => t.completed), [tasks]);

  const prioritizedQuests = useMemo(() => {
    return [...activeTasks]
      .sort((a, b) => {
        const pa = PRIORITY_ORDER[a.priority || a.urgency || 'Normal'] ?? 2;
        const pb = PRIORITY_ORDER[b.priority || b.urgency || 'Normal'] ?? 2;
        if (pa !== pb) return pa - pb;
        if (a.dueDate && b.dueDate) return new Date(a.dueDate) - new Date(b.dueDate);
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      })
      .slice(0, 5);
  }, [activeTasks]);

  const weeklyActivity = useMemo(() => {
    const days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = toLocalDayKey(d);
      const label = d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2);
      const count = completedTasks.filter(
        (t) => t.completedAt && toLocalDayKey(t.completedAt) === key
      ).length;
      days.push({ key, label, count, isToday: i === 0 });
    }
    return days;
  }, [completedTasks]);

  const weeklyCompletedTotal = weeklyActivity.reduce((sum, d) => sum + d.count, 0);
  const maxDayCount = Math.max(1, ...weeklyActivity.map((d) => d.count));

  const handleClaim = async () => {
    if (!dailyBonusAvailable || claimingBonus) return;
    setClaimingBonus(true);
    try {
      await onClaimDailyBonus();
      playStreakSound();
      triggerConfetti(0.5, 0.45, 45);
    } finally {
      setClaimingBonus(false);
    }
  };

  const greetingText = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const upcomingDeadlinesCount = useMemo(() => {
    const now = Date.now();
    return activeTasks.filter((t) => t.dueDate && new Date(t.dueDate).getTime() >= now).length;
  }, [activeTasks]);

  const whatsNextItems = useMemo(() => {
    const recs = [];
    const now = Date.now();
    const overdue = activeTasks.find((t) => t.dueDate && new Date(t.dueDate).getTime() < now);
    if (overdue) {
      recs.push({
        id: 'overdue',
        title: `Complete overdue: ${overdue.title}`,
        sub: 'Clear overdue coursework to protect your streak',
        cta: 'Open Quests',
        run: () => onNavigate('quests'),
      });
    }
    if (dailyBonusAvailable) {
      recs.push({
        id: 'bonus',
        title: 'Claim Daily Study Chest',
        sub: '+15 XP and +10 Coins ready to collect',
        cta: 'Claim',
        run: () => onClaimDailyBonus?.(),
      });
    } else if (dailyMissions.some((m) => m.completed && !m.claimed)) {
      recs.push({
        id: 'mission',
        title: 'Claim Completed Daily Mission',
        sub: 'A daily mission reward is waiting for you',
        cta: 'Claim',
        run: () => onNavigate('challenges'),
      });
    }
    if ((user?.skillPoints || 0) > 0 && recs.length < 3) {
      recs.push({
        id: 'skill',
        title: `Spend ${user.skillPoints} Skill Points`,
        sub: 'Unlock a new node in your Academic Skill Tree',
        cta: 'Skill Tree',
        run: () => onNavigate('skill-tree'),
      });
    }
    if (recs.length < 3) {
      recs.push({
        id: 'focus',
        title: 'Start a 25m Focus Session',
        sub: 'Earn focus XP & coins in the Focus Room',
        cta: 'Focus Room',
        run: () => onNavigate('productivity:focus'),
      });
    }
    return recs.slice(0, 3);
  }, [activeTasks, dailyBonusAvailable, dailyMissions, user?.skillPoints, onNavigate, onClaimDailyBonus]);

  const handleQuickComplete = async (taskId) => {
    if (completingId) return;
    setCompletingId(taskId);
    try {
      await onCompleteTask(taskId);
      playTaskCompleteSound();
      triggerConfetti(0.5, 0.6, 35);
    } finally {
      setCompletingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT COLUMN (7 cols): Campus Preview + Today's Priority Quests */}
      <div className="lg:col-span-7 space-y-5">
        {/* Personalised Campus Preview */}
        <section className="cq-surface rounded-3xl overflow-hidden">
          <div className="relative h-52 sm:h-60 w-full overflow-hidden">
            <img
              src={isDark ? campusHeroNightImg : campusHeroImg}
              alt={isDark ? 'Cozy 3D isometric university campus diorama at night' : 'Cozy 3D isometric university campus diorama'}
              className="w-full h-full object-cover object-center transition-all duration-700 hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent pointer-events-none" />
            <button
              type="button"
              onClick={() => {
                playClickSound();
                onNavigate('campus-map');
              }}
              className="interactive-btn absolute bottom-4 right-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/95 hover:bg-white text-slate-900 text-xs font-extrabold shadow-lg cursor-pointer"
            >
              <Map className="w-3.5 h-3.5 text-indigo-600" />
              <span>Explore 3D Campus</span>
            </button>
          </div>

          {/* Clean Scholar Info & Single Primary XP Progress */}
          <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <ProfileFrameWrapper frameId={user?.equippedCosmetics?.profileFrame} size="md">
                <AvatarArtwork
                  config={user?.avatarConfig}
                  equippedCosmetics={user?.equippedCosmetics}
                  username={user?.username}
                  className="w-11 h-11"
                />
              </ProfileFrameWrapper>
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-violet-400">
                  Level {level} &bull; {user?.selectedTitle || 'Novice Scholar'}
                </div>
                <h2 className="text-lg font-extrabold text-cq-text truncate">
                  {greetingText}, {user?.fullName || user?.username}
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('productivity:calendar')}
                  className="text-[11px] text-cq-muted mt-0.5 hover:text-cq-accentText hover:underline cursor-pointer text-left"
                >
                  {upcomingDeadlinesCount} upcoming {upcomingDeadlinesCount === 1 ? 'deadline' : 'deadlines'} &bull; {xpRemaining} XP to Level {level + 1}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cq-accentSoft text-cq-accentText text-xs font-bold cursor-pointer hover:opacity-90"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Quick Guide</span>
              </button>
              <HowItWorksButton topicId="dashboard" />
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="w-full sm:w-48 text-left group cursor-pointer rounded-xl p-1 -m-1 hover:bg-cq-hover transition"
                title="View Level Progression Roadmap"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-cq-muted mb-1">
                  <span className="font-bold text-cq-text group-hover:text-cq-accentText">{totalXP} XP</span>
                  <span>{xpRemaining} XP to L{level + 1}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-cq-secondary overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${currentLevelXP}%` }}
                    transition={{ duration: 0.6 }}
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-400"
                  />
                </div>
              </button>
            </div>
          </div>
          {/* Compact What's Next? Recommendations (up to 3) */}
          {whatsNextItems.length > 0 && (
            <div className="px-5 pb-4 pt-1 border-t border-cq-border/60">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-cq-muted mb-2">
                What&apos;s Next?
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {whatsNextItems.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-2.5 rounded-2xl bg-cq-secondary/80 border border-cq-border flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-bold text-cq-text line-clamp-1">{rec.title}</div>
                      <div className="text-[10px] text-cq-muted line-clamp-1 mt-0.5">{rec.sub}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound();
                        rec.run();
                      }}
                      className="self-start px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 text-white text-[10px] font-extrabold cursor-pointer"
                    >
                      {rec.cta}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Today's Priority Quests */}
        <section className="cq-surface rounded-3xl p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-extrabold text-cq-text">Today&apos;s Priority Quests</h3>
              <p className="text-xs text-cq-muted">
                Focused on urgent deadlines and upcoming coursework
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('quests')}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-violet-400 hover:underline cursor-pointer shrink-0"
            >
              <span>All Quests</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {prioritizedQuests.length > 0 ? (
            <div className="divide-y divide-cq-border">
              {prioritizedQuests.map((quest) => {
                const CatIcon = CATEGORY_ICONS[quest.category] || Clock;
                const priority = quest.priority || quest.urgency || 'Normal';
                const isUrgent = priority === 'Urgent';
                const isDueSoon = priority === 'Due Soon';
                const isCompleting = completingId === quest._id;

                return (
                  <div key={quest._id} className="py-3 first:pt-1 last:pb-1 flex items-center gap-3 group">
                    <button
                      type="button"
                      onClick={() => handleQuickComplete(quest._id)}
                      disabled={isCompleting}
                      aria-label={`Complete ${quest.title}`}
                      className="w-6 h-6 rounded-lg border-2 border-cq-border hover:border-emerald-500 bg-cq-secondary hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center justify-center transition cursor-pointer shrink-0"
                    >
                      {isCompleting && <Check className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />}
                    </button>

                    <div className="w-8 h-8 rounded-xl bg-cq-secondary border border-cq-border flex items-center justify-center text-indigo-600 dark:text-violet-400 shrink-0">
                      <CatIcon className="w-4 h-4" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-cq-text truncate">
                          {quest.title}
                        </span>
                        {isUrgent && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 shrink-0">
                            Urgent
                          </span>
                        )}
                        {isDueSoon && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 shrink-0">
                            Due Soon
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-cq-muted mt-0.5">
                        <span>{quest.subject || quest.category}</span>
                        <span>&bull;</span>
                        <span>{quest.difficulty}</span>
                        {quest.dueDate && (
                          <>
                            <span>&bull;</span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(quest.dueDate).toLocaleDateString()}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0 font-mono text-xs">
                      <div className="font-bold text-indigo-600 dark:text-violet-400">
                        +{quest.xpReward ?? (quest.difficulty === 'Hard' ? 50 : quest.difficulty === 'Medium' ? 25 : 10)} XP
                      </div>
                      <div className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
                        +{quest.coinReward ?? (quest.difficulty === 'Hard' ? 30 : quest.difficulty === 'Medium' ? 15 : 5)}c
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-cq-secondary/60 border border-dashed border-cq-border space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-extrabold text-cq-text">Start Your Academic Adventure</h4>
                  <p className="text-xs text-cq-muted mt-0.5">
                    Create a quest from scratch or pick an editable template to earn XP and grow your campus.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenCreateModal}
                  className="interactive-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 text-white text-xs font-bold shrink-0 cursor-pointer self-start"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Custom Quest</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {QUEST_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.title}
                    type="button"
                    onClick={() => onOpenCreateWithTemplate(tpl)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cq-surface hover:bg-cq-hover border border-cq-border text-xs font-semibold text-cq-text transition cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>{tpl.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Compact Academic & Community Shortcuts */}
        <section className="cq-surface rounded-3xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-cq-muted">
              Campus Quick Shortcuts
            </h3>
            <span className="text-[11px] font-mono text-cq-muted">
              {activeQuestsCount} active deadlines
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {[
              { label: "Today's Classes", sub: 'Timetable', target: 'productivity:timetable' },
              { label: 'Focus Session', sub: 'Start Timer', target: 'productivity:focus' },
              { label: 'Deadlines', sub: `${activeQuestsCount} Active`, target: 'quests' },
              { label: 'Group Quests', sub: 'Squads', target: 'community:quests' },
              { label: 'Study Insights', sub: 'Rule-Based', target: 'analytics:insights' },
            ].map((sc) => (
              <button
                key={sc.label}
                type="button"
                onClick={() => {
                  playClickSound();
                  onNavigate(sc.target);
                }}
                className="p-2.5 rounded-2xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-left transition cursor-pointer"
              >
                <div className="text-xs font-extrabold text-cq-text truncate">{sc.label}</div>
                <div className="text-[10px] text-cq-accentText font-semibold mt-0.5">{sc.sub}</div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* RIGHT COLUMN (5 cols): Companion + Compact Stats + Daily Chest + 7-Day Activity */}
      <aside className="lg:col-span-5 space-y-4">
        <CompanionWidget
          user={user}
          onOpenSelectModal={onOpenCompanionModal}
          celebrating={celebratingCompanion}
          customMessage={companionMessage}
        />

        <div className="cq-surface rounded-3xl p-3 grid grid-cols-4 gap-1.5 text-center">
          <button
            type="button"
            onClick={() => (onNavigateWithFilter ? onNavigateWithFilter('quests', { status: 'Active' }) : onNavigate('quests'))}
            className="p-2 rounded-2xl hover:bg-cq-hover transition cursor-pointer"
            title="View active quests"
          >
            <span className="text-[10px] font-bold uppercase text-cq-muted block">Active</span>
            <span className="text-base font-extrabold font-mono text-cq-text">{activeTasks.length}</span>
          </button>
          <button
            type="button"
            onClick={() => (onNavigateWithFilter ? onNavigateWithFilter('quests', { status: 'Completed' }) : onNavigate('quests'))}
            className="p-2 rounded-2xl hover:bg-cq-hover transition cursor-pointer"
            title="View completed quests"
          >
            <span className="text-[10px] font-bold uppercase text-cq-muted block">Cleared</span>
            <span className="text-base font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
              {completedTasks.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('coin-history')}
            className="p-2 rounded-2xl hover:bg-cq-hover transition cursor-pointer"
            title="View coin transaction history"
          >
            <span className="text-[10px] font-bold uppercase text-cq-muted block">Coins</span>
            <span className="text-base font-extrabold font-mono text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
              <Coins className="w-3.5 h-3.5" />
              {coins}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('skill-tree')}
            className="p-2 rounded-2xl hover:bg-cq-hover transition cursor-pointer"
            title="Open Skill Tree"
          >
            <span className="text-[10px] font-bold uppercase text-cq-muted block">Skill Pts</span>
            <span className="text-base font-extrabold font-mono text-indigo-600 dark:text-violet-400">
              {user?.skillPoints ?? 0}
            </span>
          </button>
        </div>

        {/* Compact Phase 4A Hub: Active Boss & Daily Missions */}
        <div className="cq-surface rounded-3xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => onNavigate('boss-battles')}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-cq-text hover:text-rose-600 cursor-pointer"
            >
              <Swords className="w-4 h-4 text-rose-500" />
              <span>{activeBoss ? activeBoss.name : 'Start a Boss Battle'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('skill-tree')}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-violet-400 hover:underline cursor-pointer"
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Skill Tree</span>
            </button>
          </div>
          {activeBoss && (
            <div className="w-full h-2 rounded-full bg-cq-secondary overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-400"
                style={{ width: `${Math.round((activeBoss.currentHP / activeBoss.maxHP) * 100)}%` }}
              />
            </div>
          )}
          <div className="flex items-center justify-between text-[11px] text-cq-muted pt-1 border-t border-cq-border">
            <span>
              Daily Missions: {dailyMissions.filter((m) => m.completed).length}/{dailyMissions.length || 3} ready
            </span>
            <button
              type="button"
              onClick={() => onNavigate('challenges')}
              className="font-bold text-indigo-600 dark:text-violet-400 hover:underline cursor-pointer"
            >
              View Challenges
            </button>
          </div>
        </div>

        <div className="cq-surface rounded-3xl p-5 flex items-center gap-4">
          <DailyRewardChest available={dailyBonusAvailable} claiming={claimingBonus} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-extrabold text-cq-text">Daily Study Chest</h4>
              <span className="text-[11px] font-mono font-bold text-amber-600 dark:text-amber-400">
                +15 XP &bull; +10c
              </span>
            </div>
            <p className="text-xs text-cq-muted mt-0.5">
              {dailyBonusAvailable
                ? 'Your daily check-in reward is ready.'
                : 'Claimed today. Next chest opens at 00:00 UTC.'}
            </p>
            <button
              type="button"
              onClick={handleClaim}
              disabled={!dailyBonusAvailable || claimingBonus}
              className={`interactive-btn mt-2.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${dailyBonusAvailable
                  ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-xs'
                  : 'bg-cq-secondary text-cq-muted cursor-default'
                }`}
            >
              {dailyBonusAvailable
                ? claimingBonus
                  ? 'Opening...'
                  : 'Claim Reward'
                : 'Claimed Today'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('analytics:activity')}
          className="w-full text-left cq-surface rounded-3xl p-5 hover:border-indigo-400/50 transition cursor-pointer"
          title="View Activity Heatmap & Streak Analytics"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="text-sm font-extrabold text-cq-text">7-Day Activity</h4>
              <p className="text-[11px] text-cq-muted">
                {weeklyCompletedTotal} {weeklyCompletedTotal === 1 ? 'quest' : 'quests'} completed this week
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cq-secondary text-xs font-mono font-bold text-cq-text">
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              {streak}d
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-20 pt-2">
            {weeklyActivity.map((day) => {
              const heightPct = day.count > 0 ? Math.max(24, Math.round((day.count / maxDayCount) * 100)) : 12;
              return (
                <div key={day.key} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <div
                    title={`${day.key}: ${day.count} completed`}
                    className={`w-full max-w-[26px] rounded-lg transition-all duration-300 ${day.count > 0 ? 'bg-indigo-600 dark:bg-violet-500' : 'bg-cq-secondary'
                      }`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span
                    className={`text-[10px] font-semibold ${day.isToday ? 'text-indigo-600 dark:text-violet-400 font-bold' : 'text-cq-subtle'
                      }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </button>
      </aside>

      <OnboardingGuideModal
        isOpen={guideOpen}
        onClose={dismissOnboarding}
        onFinish={dismissOnboarding}
        onNavigate={onNavigate}
      />
    </div>
  );
}
