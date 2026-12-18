import React, { useEffect, useState } from 'react';
import { RotateCcw, LogOut, Sparkles, X } from 'lucide-react';
import { apiRequest } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const DEMO_USERNAMES = new Set(['demo_student', 'demo_faculty', 'demo_admin']);

export default function DemoModeBadge({ user, onExitDemo, onDemoReset }) {
  const { setUser, setDailyBonusAvailable } = useAuth();
  const [demoEnabled, setDemoEnabled] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const isDemoUser = DEMO_USERNAMES.has(user?.username);

  useEffect(() => {
    if (!isDemoUser) return;
    apiRequest('/api/demo/status')
      .then((res) => setDemoEnabled(Boolean(res?.demoModeEnabled)))
      .catch(() => setDemoEnabled(false));
  }, [isDemoUser]);

  if (!isDemoUser || !demoEnabled) return null;

  const handleReset = async () => {
    setResetting(true);
    try {
      const res = await apiRequest('/api/demo/reset', { method: 'POST' });
      if (res?.user) {
        setUser(res.user);
        setDailyBonusAvailable(Boolean(res.dailyBonusAvailable));
      }
      setConfirmOpen(false);
      await onDemoReset?.();
    } finally {
      setResetting(false);
    }
  };

  return (
    <>
      <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-700 dark:text-amber-300 text-[11px] font-extrabold">
        <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
        <span>Demo Mode</span>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          title="Reset Demo Data"
          className="ml-1 px-1.5 py-0.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 inline-flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
        <button
          type="button"
          onClick={onExitDemo}
          title="Exit Demo"
          className="px-1.5 py-0.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-300 inline-flex items-center gap-1 cursor-pointer"
        >
          <LogOut className="w-3 h-3" />
          <span>Exit</span>
        </button>
      </div>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="cq-surface rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-cq-text">Reset Demo Environment?</h3>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="p-1.5 rounded-lg hover:bg-cq-hover text-cq-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-cq-muted leading-relaxed">
              This will restore the isolated <strong>campusquest_demo</strong> database to its clean initial state. Normal personal accounts are never affected.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={resetting}
                onClick={handleReset}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
              >
                {resetting ? 'Resetting...' : 'Confirm Reset'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
