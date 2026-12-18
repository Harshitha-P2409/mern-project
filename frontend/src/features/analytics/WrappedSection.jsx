import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';

const SLIDE_GRADIENTS = [
  'from-indigo-600 via-violet-600 to-purple-700',
  'from-emerald-600 via-teal-600 to-cyan-700',
  'from-amber-500 via-orange-600 to-rose-600',
  'from-sky-600 via-blue-700 to-indigo-800',
  'from-fuchsia-600 via-pink-600 to-rose-700',
  'from-teal-600 via-emerald-600 to-green-700',
  'from-violet-600 via-purple-700 to-indigo-900',
  'from-rose-600 via-red-600 to-orange-600',
  'from-slate-800 via-indigo-900 to-violet-900',
];

export default function WrappedSection({
  wrapped,
  loading,
  month,
  year,
  onChangeMonth,
  onChangeYear,
  onSelectTab,
}) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq) setReducedMotion(mq.matches);
  }, []);

  const slides = useMemo(() => {
    const w = wrapped || {};
    const mName = w.monthName || 'This Month';
    const hasActivity = (w.questsCompleted || 0) > 0 || (w.xpEarned || 0) > 0 || (w.focusHours || 0) > 0;

    return [
      {
        eyebrow: `${mName} ${w.year || year}`,
        title: 'Your CampusQuest Wrapped',
        big: w.studentName || 'Scholar',
        caption: hasActivity
          ? `Level ${w.level || 1} • Here is your genuine academic story for ${mName}.`
          : `Welcome to ${mName}! Complete quests or focus sessions to fill your recap.`,
      },
      {
        eyebrow: 'Academic Momentum',
        title: 'Quests Completed',
        big: `${w.questsCompleted ?? 0}`,
        caption:
          (w.questsCompleted || 0) > 0
            ? 'Every completed assignment, lab, and study quest moved you forward.'
            : 'No quests completed in this month yet.',
      },
      {
        eyebrow: 'Experience Gained',
        title: 'XP Earned',
        big: `${w.xpEarned ?? 0} XP`,
        caption: `Plus ${w.coinsEarned ?? 0} virtual coins earned across your academic efforts.`,
      },
      {
        eyebrow: 'Deep Work',
        title: 'Focus Hours Logged',
        big: `${w.focusHours ?? 0} hrs`,
        caption: `Across ${w.focusSessionsCount ?? 0} Focus Room sessions in ${mName}.`,
      },
      {
        eyebrow: 'Peak Rhythm',
        title: 'Most Active Day & Category',
        big: w.mostActiveDay ? w.mostActiveDay.name : '—',
        caption: w.favouriteCategory
          ? `Favourite category: ${w.favouriteCategory.name} (${w.favouriteCategory.count} quests)`
          : 'Complete quests to reveal your peak day and category.',
      },
      {
        eyebrow: 'Subject Spotlight',
        title: 'Most Active Subject',
        big: w.mostActiveSubject ? w.mostActiveSubject.name : 'General Study',
        caption: w.mostActiveSubject
          ? `${w.mostActiveSubject.count} completed quests in ${w.mostActiveSubject.name}.`
          : 'Tag quests with subjects to spotlight your top course.',
      },
      {
        eyebrow: 'Growth & Campus',
        title: 'Skills & Campus Progression',
        big: w.topSkill ? `${w.topSkill.branch.toUpperCase()} Lv.${w.topSkill.stage}` : 'Growing',
        caption: `${w.unlockedBuildingsCount ?? 1} campus building(s) unlocked • ${w.skillsDeveloped?.length ?? 0} active skill branch(es).`,
      },
      {
        eyebrow: 'Milestones',
        title: 'Bosses & Achievements',
        big: `${w.bossesDefeated?.length ?? 0} Bosses`,
        caption: `${w.achievementsUnlockedCount ?? 0} achievement(s) unlocked • Longest streak: ${w.longestStreak ?? 0}d.`,
      },
      {
        eyebrow: 'Ready for Next Month',
        title: 'Your Summary & Next Goals',
        big: `${w.questsCompleted ?? 0} Quests • ${w.xpEarned ?? 0} XP`,
        caption: 'Download your personalized summary card or set fresh goals for next month.',
        isFinal: true,
      },
    ];
  }, [wrapped, year]);

  useEffect(() => {
    if (!autoplay || reducedMotion) return undefined;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [autoplay, reducedMotion, slides.length]);

  const downloadPngCard = () => {
    const w = wrapped || {};
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 960, 540);
    grad.addColorStop(0, '#312e81');
    grad.addColorStop(0.5, '#5b21b6');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 540);

    ctx.fillStyle = '#c7d2fe';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`YOUR CAMPUSQUEST WRAPPED • ${(w.monthName || '').toUpperCase()} ${w.year || year}`, 56, 72);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText(w.studentName || 'Scholar', 56, 134);

    const stats = [
      ['Quests Completed', `${w.questsCompleted ?? 0}`],
      ['XP Earned', `${w.xpEarned ?? 0} XP`],
      ['Focus Hours', `${w.focusHours ?? 0} hrs`],
      ['Top Subject', w.mostActiveSubject?.name || 'General'],
      ['Bosses Defeated', `${w.bossesDefeated?.length ?? 0}`],
      ['Longest Streak', `${w.longestStreak ?? 0} days`],
    ];

    stats.forEach(([label, val], idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = 56 + col * 290;
      const y = 200 + row * 135;
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x, y, 265, 108);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '16px sans-serif';
      ctx.fillText(label, x + 20, y + 36);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(String(val).slice(0, 18), x + 20, y + 78);
    });

    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px sans-serif';
    ctx.fillText('Generated locally on CampusQuest 2.0 • Private Student Summary', 56, 502);

    const link = document.createElement('a');
    link.download = `campusquest-wrapped-${w.year || year}-${w.month || month}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const current = slides[slideIdx] || slides[0];
  const gradient = SLIDE_GRADIENTS[slideIdx % SLIDE_GRADIENTS.length];

  return (
    <div className={fullscreen ? 'fixed inset-0 z-50 bg-black/85 p-4 sm:p-8 flex flex-col justify-center' : 'space-y-4'}>
      {/* Controls bar */}
      <div className="p-4 rounded-2xl bg-[var(--cq-surface)] border border-[var(--cq-border)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-500" />
          <span className="text-sm font-semibold text-[var(--cq-text)]">Your CampusQuest Wrapped</span>
          <select
            value={month}
            onChange={(e) => {
              setSlideIdx(0);
              onChangeMonth(Number(e.target.value));
            }}
            className="ml-2 px-2.5 py-1 rounded-lg bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
            aria-label="Select month"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                {new Date(2026, m - 1, 1).toLocaleString('en-US', { month: 'long' })}
              </option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => {
              setSlideIdx(0);
              onChangeYear(Number(e.target.value));
            }}
            className="px-2.5 py-1 rounded-lg bg-[var(--cq-secondary)] border border-[var(--cq-border)] text-xs text-[var(--cq-text)]"
            aria-label="Select year"
          >
            {[2024, 2025, 2026, 2027].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoplay((a) => !a)}
            className="px-3 py-1.5 rounded-xl bg-[var(--cq-secondary)] text-[var(--cq-text)] text-xs font-medium flex items-center gap-1.5"
          >
            {autoplay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {autoplay ? 'Pause' : 'Autoplay'}
          </button>
          <button
            type="button"
            onClick={downloadPngCard}
            className="interactive-btn px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Download PNG
          </button>
          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            className="p-2 rounded-xl bg-[var(--cq-secondary)] text-[var(--cq-text)]"
            aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen story'}
          >
            {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Story Card */}
      <div
        className={`relative rounded-3xl bg-gradient-to-br ${gradient} text-white p-6 sm:p-10 min-h-[380px] flex flex-col justify-between shadow-xl overflow-hidden ${
          reducedMotion ? '' : 'transition-all duration-500'
        }`}
      >
        {/* Top Progress Bars */}
        <div className="grid grid-cols-9 gap-1.5">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`Slide ${idx + 1}`}
              className="h-1.5 rounded-full bg-white/25 overflow-hidden"
            >
              <div
                className={`h-full bg-white ${idx <= slideIdx ? 'w-full' : 'w-0'} ${
                  reducedMotion ? '' : 'transition-all duration-300'
                }`}
              />
            </button>
          ))}
        </div>

        {/* Center Slide Content */}
        {loading ? (
          <div className="my-auto text-center text-white/80 text-sm">Loading your monthly recap...</div>
        ) : (
          <div className="my-auto py-8 max-w-2xl space-y-3">
            <div className="text-xs uppercase tracking-widest text-white/75 font-semibold">
              {current.eyebrow}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold">{current.title}</h2>
            <div className="text-4xl sm:text-6xl font-extrabold tracking-tight py-2">
              {current.big}
            </div>
            <p className="text-sm sm:text-base text-white/90">{current.caption}</p>

            {current.isFinal && (
              <div className="pt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={downloadPngCard}
                  className="px-4 py-2 rounded-xl bg-white text-indigo-900 text-xs font-bold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Save Summary PNG
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFullscreen(false);
                    onSelectTab?.('goals');
                  }}
                  className="px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-semibold"
                >
                  Set Next-Month Goals →
                </button>
              </div>
            )}
          </div>
        )}

        {/* Bottom Prev / Next */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
            disabled={slideIdx === 0}
            className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-40 text-xs font-medium flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>
          <span className="text-xs text-white/75">
            {slideIdx + 1} / {slides.length}
          </span>
          <button
            type="button"
            onClick={() => setSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
            disabled={slideIdx === slides.length - 1}
            className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-40 text-xs font-medium flex items-center gap-1"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
