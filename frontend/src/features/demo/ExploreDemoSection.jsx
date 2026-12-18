import React, { useEffect, useState } from 'react';
import { GraduationCap, Shield, UserCheck, Sparkles } from 'lucide-react';
import { apiRequest } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const DEMO_ROLES = [
  {
    role: 'STUDENT',
    label: 'Student Demo',
    sub: '5th Sem CSE • Lvl 10',
    icon: GraduationCap,
    cls: 'hover:border-indigo-400 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/30',
  },
  {
    role: 'FACULTY',
    label: 'Faculty Demo',
    sub: 'Classrooms & Review',
    icon: UserCheck,
    cls: 'hover:border-emerald-400 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/30',
  },
  {
    role: 'ADMIN',
    label: 'Administrator Demo',
    sub: 'Platform Control',
    icon: Shield,
    cls: 'hover:border-amber-400 hover:bg-amber-50/70 dark:hover:bg-amber-950/30',
  },
];

export default function ExploreDemoSection({ onError }) {
  const { setUser, setDailyBonusAvailable } = useAuth();
  const [demoEnabled, setDemoEnabled] = useState(false);
  const [loadingRole, setLoadingRole] = useState(null);

  useEffect(() => {
    let mounted = true;
    apiRequest('/api/demo/status')
      .then((res) => {
        if (mounted && res?.demoModeEnabled) {
          setDemoEnabled(true);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  if (!demoEnabled) return null;

  const handleDemoLogin = async (role) => {
    setLoadingRole(role);
    onError?.('');
    try {
      const res = await apiRequest('/api/demo/login', {
        method: 'POST',
        body: JSON.stringify({ role }),
      });
      if (res?.user) {
        setUser(res.user);
        setDailyBonusAvailable(Boolean(res.dailyBonusAvailable));
      }
    } catch (err) {
      onError?.(err.message || 'Could not start demo session.');
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <div className="mt-5 pt-4 border-t border-cq-border space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-cq-accentText">
          <Sparkles className="w-3.5 h-3.5" />
          Explore Demo
        </span>
        <span className="text-[10px] font-semibold text-cq-muted">
          Isolated local sandbox
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {DEMO_ROLES.map((item) => {
          const Icon = item.icon;
          const busy = loadingRole === item.role;
          return (
            <button
              key={item.role}
              type="button"
              disabled={Boolean(loadingRole)}
              onClick={() => handleDemoLogin(item.role)}
              className={`p-2.5 rounded-xl bg-cq-secondary border border-cq-border text-left transition cursor-pointer disabled:opacity-60 ${item.cls}`}
            >
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-cq-text">
                <Icon className="w-3.5 h-3.5 text-cq-accent shrink-0" />
                <span className="truncate">{busy ? 'Entering...' : item.label}</span>
              </div>
              <div className="text-[10px] text-cq-muted mt-0.5 truncate">{item.sub}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
