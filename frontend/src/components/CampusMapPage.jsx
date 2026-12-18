import React, { Suspense, lazy, useState, useMemo, useRef, useEffect } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  Clock,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Compass,
  Tag,
  Trees,
  RotateCw,
  Trash2,
  Plus,
} from 'lucide-react';
import { CAMPUS_BUILDINGS } from '../data/campusBuildings';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import { CAMPUS_ZONES } from './campus3d/CampusDecorations3D';
import BuildingDetailsPanel from '../features/campusInteractions/BuildingDetailsPanel';
import { getBuildingContext } from '../features/campusInteractions/buildingActions';
import HowItWorksButton from '../features/guidance/HowItWorksButton';
import { triggerCelebration } from '../features/visuals/CelebrationHost';

const Campus3DScene = lazy(() => import('./campus3d/Campus3DScene'));

const TIME_OPTIONS = [
  { id: 'auto', label: 'Auto', icon: Clock },
  { id: 'morning', label: 'Morning', icon: Sunrise },
  { id: 'afternoon', label: 'Afternoon', icon: Sun },
  { id: 'sunset', label: 'Sunset', icon: Sunset },
  { id: 'night', label: 'Night', icon: Moon },
];

export default function CampusMapPage({
  user,
  tasks = [],
  onNavigate,
  onNavigateWithFilter,
  onOpenCreateWithCategory,
  onOpenAvatarModal,
  onOpenCompanionModal,
  onInteractCompanion,
  reducedMotion = false,
  isDark = false,
}) {
  const { setUser, updateProfile } = useAuth();
  const containerRef = useRef(null);
  const detailsPanelRef = useRef(null);
  const pointerDownRef = useRef(null);
  const wasDraggingRef = useRef(false);
  const [selectedBuilding, setSelectedBuilding] = useState(CAMPUS_BUILDINGS[0]);
  const [directoryOpen, setDirectoryOpen] = useState(true);
  const [focusTarget, setFocusTarget] = useState(null);
  const [showAllLabels, setShowAllLabels] = useState(false);
  const [zoomCommand, setZoomCommand] = useState(null);
  const [resetTrigger, setResetTrigger] = useState(0);
  const [decorateMode, setDecorateMode] = useState(false);
  const [selectedZoneId, setSelectedZoneId] = useState(CAMPUS_ZONES[0].id);
  const [ownedDecorations, setOwnedDecorations] = useState([]);
  const [decoFeedback, setDecoFeedback] = useState('');

  const placedDecorations = user?.placedDecorations || [];

  useEffect(() => {
    if (!decorateMode) return;
    apiRequest('/api/store/catalog')
      .then((res) => {
        const owned = (res.items || []).filter(
          (i) => i.category === 'campus_decoration' && i.owned
        );
        setOwnedDecorations(owned);
      })
      .catch(() => {});
  }, [decorateMode, user?.inventory]);

  const handlePlaceDecoration = async (itemId) => {
    try {
      setDecoFeedback('');
      const res = await apiRequest('/api/store/decorations', {
        method: 'POST',
        body: JSON.stringify({ itemId, zoneId: selectedZoneId, rotation: 0 }),
      });
      setUser((prev) => (prev ? { ...prev, placedDecorations: res.placedDecorations } : prev));
      setDecoFeedback(res.message || 'Placed decoration!');
    } catch (err) {
      setDecoFeedback(err.message || 'Could not place decoration');
    }
  };

  const handleRotateDecoration = async (placement) => {
    try {
      const nextRot = ((placement.rotation || 0) + 45) % 360;
      const res = await apiRequest(`/api/store/decorations/${placement.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ rotation: nextRot }),
      });
      setUser((prev) => (prev ? { ...prev, placedDecorations: res.placedDecorations } : prev));
    } catch (err) {
      setDecoFeedback(err.message || 'Could not rotate decoration');
    }
  };

  const handleRemoveDecoration = async (placementId) => {
    try {
      const res = await apiRequest(`/api/store/decorations/${placementId}`, {
        method: 'DELETE',
      });
      setUser((prev) => (prev ? { ...prev, placedDecorations: res.placedDecorations } : prev));
      setDecoFeedback(res.message || 'Decoration removed');
    } catch (err) {
      setDecoFeedback(err.message || 'Could not remove decoration');
    }
  };

  const interactionHandlers = useMemo(
    () => ({
      onNavigate,
      onNavigateWithFilter,
      onOpenCreateWithCategory,
      onOpenAvatarModal,
      onOpenCompanionModal,
      onInteractCompanion,
      onToggleDecorateMode: () => setDecorateMode((v) => !v),
    }),
    [
      onNavigate,
      onNavigateWithFilter,
      onOpenCreateWithCategory,
      onOpenAvatarModal,
      onOpenCompanionModal,
      onInteractCompanion,
    ]
  );

  const handleSelectBuilding = (building) => {
    if (wasDraggingRef.current) {
      wasDraggingRef.current = false;
      return;
    }
    if (selectedBuilding?.id === building.id) {
      const ctx = getBuildingContext(building, { user, tasks, handlers: interactionHandlers });
      ctx.primary?.run?.();
      return;
    }
    setSelectedBuilding(building);
    setFocusTarget(building.focusTarget);
    if (typeof window !== 'undefined' && window.innerWidth < 1280) {
      detailsPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };
  const [isFullscreen, setIsFullscreen] = useState(false);

  const savedTimePref = user?.environmentPrefs?.timeOfDay || 'auto';
  const [timePref, setTimePref] = useState(savedTimePref);

  useEffect(() => {
    setTimePref(user?.environmentPrefs?.timeOfDay || 'auto');
  }, [user?.environmentPrefs?.timeOfDay]);

  const effectiveTimeOfDay = useMemo(() => {
    return timePref === 'auto' ? (isDark ? 'night' : 'afternoon') : timePref;
  }, [timePref, isDark]);

  const userLevel = user?.level || 1;
  const viewedUpgrades = useMemo(() => new Set(user?.viewedUpgrades || []), [user?.viewedUpgrades]);

  // Detect any newly earned campus upgrade not yet acknowledged
  const newlyEarnedUpgrade = useMemo(() => {
    return CAMPUS_BUILDINGS.find(
      (b) => b.unlockLevel > 1 && userLevel >= b.unlockLevel && !viewedUpgrades.has(b.id)
    );
  }, [userLevel, viewedUpgrades]);

  const handleAcknowledgeUpgrade = async (buildingId) => {
    const next = Array.from(new Set([...(user?.viewedUpgrades || []), buildingId]));
    const building = CAMPUS_BUILDINGS.find((b) => b.id === buildingId);
    if (building) {
      triggerCelebration({
        type: 'upgrade',
        title: `${building.name} Upgraded!`,
        subtitle: `Unlocked at Level ${building.unlockLevel}`,
      });
    }
    try {
      await updateProfile({ viewedUpgrades: next });
    } catch {
      // Ignore transient error
    }
  };

  const handleChangeTimePref = async (nextPref) => {
    setTimePref(nextPref);
    try {
      await updateProfile({ environmentPrefs: { timeOfDay: nextPref } });
    } catch {
      // Keep local preference active even if network fails
    }
  };

  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleBuildingAction = (building) => {
    if (building.questFilter && onNavigateWithFilter) {
      onNavigateWithFilter(building.targetPage, building.questFilter);
    } else {
      onNavigate(building.targetPage);
    }
  };

  return (
    <div ref={containerRef} className="max-w-7xl mx-auto space-y-4">
      {/* Newly Earned Upgrade Banner (persisted once acknowledged) */}
      {newlyEarnedUpgrade && (
        <div className="cq-surface rounded-2xl p-4 border-amber-300 dark:border-amber-700 bg-amber-50/90 dark:bg-amber-950/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <div className="text-xs font-extrabold text-cq-text">
                Campus Upgrade Unlocked: {newlyEarnedUpgrade.name}
              </div>
              <div className="text-[11px] text-cq-muted">
                Reached Level {newlyEarnedUpgrade.unlockLevel} &mdash; {newlyEarnedUpgrade.upgradeLabel} is now complete!
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleAcknowledgeUpgrade(newlyEarnedUpgrade.id)}
            className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer self-start sm:self-center"
          >
            Celebrate &amp; Dismiss
          </button>
        </div>
      )}

      {/* Main 3D Map + Side Building Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* 3D Viewport */}
        <div
          onPointerDown={(e) => {
            pointerDownRef.current = { x: e.clientX, y: e.clientY };
            wasDraggingRef.current = false;
          }}
          onPointerMove={(e) => {
            if (!pointerDownRef.current) return;
            const dx = e.clientX - pointerDownRef.current.x;
            const dy = e.clientY - pointerDownRef.current.y;
            if (Math.hypot(dx, dy) > 6) wasDraggingRef.current = true;
          }}
          onPointerUp={() => {
            pointerDownRef.current = null;
          }}
          className="xl:col-span-9 relative rounded-3xl overflow-hidden border border-cq-border cq-surface h-[440px] sm:h-[520px] lg:h-[620px]"
        >
          <div className="pointer-events-none absolute bottom-3 left-3 z-10 hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cq-surface/85 backdrop-blur-md border border-cq-border text-[11px] font-medium text-cq-text shadow-sm">
            <span>Select a building to explore activities. Click a selected building again to open it.</span>
          </div>
          <div className="absolute bottom-3 right-3 z-10">
            <HowItWorksButton topicId="campus-map" />
          </div>
          <Suspense
            fallback={
              <div className="w-full h-full flex flex-col items-center justify-center bg-cq-secondary">
                <Compass className="w-8 h-8 text-indigo-500 animate-spin mb-2" />
                <span className="text-xs font-bold text-cq-muted">Loading 3D University Campus...</span>
              </div>
            }
          >
            <Campus3DScene
              userLevel={userLevel}
              timeOfDay={effectiveTimeOfDay}
              selectedBuilding={selectedBuilding}
              focusTarget={focusTarget}
              showAllLabels={showAllLabels}
              onSelectBuilding={handleSelectBuilding}
              zoomCommand={zoomCommand}
              resetTrigger={resetTrigger}
              reducedMotion={reducedMotion}
              placedDecorations={placedDecorations}
              decorateMode={decorateMode}
              selectedZoneId={selectedZoneId}
              onSelectZone={(zid) => setSelectedZoneId(zid)}
            />
          </Suspense>

          {/* Top-left Time-of-Day Selector */}
          <div className="absolute top-3 left-3 z-10 flex items-center gap-1 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex-wrap">
            {TIME_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = timePref === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-label={opt.label}
                  title={opt.label}
                  onClick={() => handleChangeTimePref(opt.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    active
                      ? 'bg-indigo-600 dark:bg-violet-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span className="hidden sm:inline">
                    {opt.id === 'auto' ? `Auto (${isDark ? 'Night' : 'Day'})` : opt.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Top-right Camera & Label Controls */}
          <div className="absolute top-14 sm:top-3 right-3 z-10 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDecorateMode((v) => !v)}
              title="Decorate Campus"
              aria-label="Decorate Campus"
              className={`px-2.5 py-2 rounded-xl border shadow-sm text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition ${
                decorateMode
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-white/90 dark:bg-slate-900/90 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-white'
              }`}
            >
              <Trees className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Decorate</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAllLabels((v) => !v)}
              title={showAllLabels ? 'Hide Building Labels' : 'Show All Labels'}
              aria-label="Toggle Building Labels"
              className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold shadow-sm inline-flex items-center gap-1 cursor-pointer transition ${
                showAllLabels
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white/90 dark:bg-slate-900/90 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-white'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Labels</span>
            </button>
            <button
              type="button"
              onClick={() => setZoomCommand({ delta: 5, ts: Date.now() })}
              title="Zoom In"
              aria-label="Zoom In"
              className="p-2 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 shadow-sm hover:bg-white cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoomCommand({ delta: -5, ts: Date.now() })}
              title="Zoom Out"
              aria-label="Zoom Out"
              className="p-2 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 shadow-sm hover:bg-white cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setFocusTarget(null);
                setResetTrigger((n) => n + 1);
              }}
              title="Reset Camera"
              aria-label="Reset Camera"
              className="p-2 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 shadow-sm hover:bg-white cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleToggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              aria-label="Toggle Fullscreen"
              className="p-2 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 shadow-sm hover:bg-white cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Building Inspector & Accessible Directory (or Decorate Campus Panel) */}
        <aside className="xl:col-span-3 space-y-4">
          {decorateMode && (
            <div className="cq-surface rounded-3xl p-4 space-y-3 border-2 border-emerald-500/40">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5">
                  <Trees className="w-4 h-4" /> Decorate Campus
                </span>
                <button
                  type="button"
                  onClick={() => setDecorateMode(false)}
                  className="text-[11px] font-bold text-cq-muted hover:text-cq-text cursor-pointer"
                >
                  Done
                </button>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-cq-muted block mb-1">
                  Selected Campus Zone
                </label>
                <select
                  value={selectedZoneId}
                  onChange={(e) => setSelectedZoneId(e.target.value)}
                  aria-label="Select campus placement zone"
                  className="w-full px-2.5 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-bold"
                >
                  {CAMPUS_ZONES.map((z) => {
                    const occupied = placedDecorations.some((d) => d.zoneId === z.id);
                    return (
                      <option key={z.id} value={z.id}>
                        {z.name} {occupied ? '(Occupied)' : '(Open)'}
                      </option>
                    );
                  })}
                </select>
              </div>

              {(() => {
                const activePlacement = placedDecorations.find((d) => d.zoneId === selectedZoneId);
                if (activePlacement) {
                  return (
                    <div className="p-3 rounded-2xl bg-cq-secondary border border-cq-border space-y-2">
                      <div className="text-xs font-extrabold text-cq-text">
                        Placed: {activePlacement.itemId.replace('deco_', '').replace(/_/g, ' ')}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleRotateDecoration(activePlacement)}
                          className="flex-1 py-1.5 rounded-xl bg-cq-surface border border-cq-border text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <RotateCw className="w-3 h-3" /> Rotate
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveDecoration(activePlacement.id)}
                          className="flex-1 py-1.5 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> Remove
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold text-cq-muted">
                      Owned Decorations ({ownedDecorations.length})
                    </div>
                    {ownedDecorations.length === 0 ? (
                      <div className="p-3 rounded-2xl bg-cq-secondary text-[11px] text-cq-muted space-y-2">
                        <p>You don&apos;t own any campus decorations yet.</p>
                        <button
                          type="button"
                          onClick={() => onNavigate?.('store')}
                          className="w-full py-1.5 rounded-xl bg-indigo-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Browse Store
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                        {ownedDecorations.map((deco) => (
                          <button
                            key={deco.id}
                            type="button"
                            onClick={() => handlePlaceDecoration(deco.id)}
                            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-xs font-bold text-cq-text cursor-pointer"
                          >
                            <span className="truncate">{deco.name}</span>
                            <Plus className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {decoFeedback && (
                <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  {decoFeedback}
                </div>
              )}
            </div>
          )}

          <div ref={detailsPanelRef}>
            <BuildingDetailsPanel
              building={selectedBuilding}
              user={user}
              tasks={tasks}
              handlers={interactionHandlers}
            />
          </div>

          {/* Accessible Building Navigation List */}
          <div className="cq-surface rounded-3xl p-4">
            <button
              type="button"
              onClick={() => setDirectoryOpen((v) => !v)}
              className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-cq-subtle px-1 cursor-pointer"
            >
              <span>Campus Directory ({CAMPUS_BUILDINGS.length})</span>
              <span className="text-[10px] font-mono">{directoryOpen ? 'Hide' : 'Show'}</span>
            </button>
            {directoryOpen && (
              <div className="space-y-1 max-h-64 overflow-y-auto pr-1 mt-2.5">
                {CAMPUS_BUILDINGS.map((b) => {
                  const active = selectedBuilding?.id === b.id;
                  const upgraded = userLevel >= b.unlockLevel;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleSelectBuilding(b)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition cursor-pointer ${
                        active
                          ? 'bg-cq-accentSoft text-cq-accentText font-bold'
                          : 'hover:bg-cq-hover text-cq-text font-medium'
                      }`}
                    >
                      <span className="truncate">{b.name}</span>
                      {upgraded ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      ) : (
                        <span className="text-[10px] font-mono text-cq-muted shrink-0">
                          L{b.unlockLevel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
