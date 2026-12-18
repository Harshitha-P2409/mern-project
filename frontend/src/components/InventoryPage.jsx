import React, { useEffect, useMemo, useState } from 'react';
import HowItWorksButton from '../features/guidance/HowItWorksButton';
import {
  Package,
  Search,
  Check,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  MapPin,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import CosmeticPreviewArtwork, { RARITY_BADGES } from './CosmeticPreviewCard';
import { playClickSound } from '../utils/soundEffects';

const INVENTORY_TABS = [
  { id: 'all', label: 'All Items' },
  { id: 'outfit', label: 'Avatar Outfits' },
  { id: 'avatar_accessory', label: 'Avatar Accessories' },
  { id: 'companion_accessory', label: 'Companion Accessories' },
  { id: 'profile_frame', label: 'Profile Frames' },
  { id: 'campus_decoration', label: 'Campus Decorations' },
  { id: 'color_theme', label: 'Themes' },
  { id: 'equipped', label: 'Equipped' },
  { id: 'recent', label: 'Recently Acquired' },
];

export default function InventoryPage({ onNavigate, onToast }) {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [catalog, setCatalog] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [rarityFilter, setRarityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadInventory = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/store/catalog');
      setCatalog(res.items || []);
    } catch (err) {
      onToast?.(err.message || 'Failed to load inventory', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const acquiredMap = useMemo(() => {
    const map = new Map();
    (user?.inventory || []).forEach((entry) => {
      map.set(entry.itemId, entry.acquiredAt);
    });
    return map;
  }, [user?.inventory]);

  const ownedItems = useMemo(() => {
    return catalog
      .filter((item) => item.owned || acquiredMap.has(item.id))
      .map((item) => ({
        ...item,
        acquiredAt: acquiredMap.get(item.id) || null,
        equipped:
          item.slot !== 'campusDecoration' &&
          user?.equippedCosmetics?.[item.slot] === item.id,
      }));
  }, [catalog, acquiredMap, user?.equippedCosmetics]);

  const filteredItems = useMemo(() => {
    let list = [...ownedItems];
    if (activeTab === 'equipped') {
      list = list.filter((i) => i.equipped);
    } else if (activeTab === 'recent') {
      list.sort((a, b) => new Date(b.acquiredAt || 0) - new Date(a.acquiredAt || 0));
    } else if (activeTab !== 'all') {
      list = list.filter((i) => i.category === activeTab);
    }
    if (rarityFilter !== 'all') {
      list = list.filter((i) => i.rarity === rarityFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (i) => i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q)
      );
    }
    return list;
  }, [ownedItems, activeTab, rarityFilter, searchQuery]);

  const handleEquipToggle = async (item) => {
    if (item.category === 'campus_decoration') {
      onNavigate?.('campus-map');
      return;
    }
    playClickSound();
    setBusyId(item.id);
    try {
      if (item.equipped) {
        const res = await apiRequest('/api/store/unequip', {
          method: 'POST',
          body: JSON.stringify({ slot: item.slot }),
        });
        setUser((prev) => (prev ? { ...prev, equippedCosmetics: res.equippedCosmetics } : prev));
        onToast?.(`Unequipped ${item.name}`, 'info');
      } else {
        const res = await apiRequest('/api/store/equip', {
          method: 'POST',
          body: JSON.stringify({ itemId: item.id }),
        });
        setUser((prev) => (prev ? { ...prev, equippedCosmetics: res.equippedCosmetics } : prev));
        onToast?.(`Equipped ${item.name}!`, 'success');
      }
    } catch (err) {
      onToast?.(err.message || 'Action failed', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleRestoreDefaults = async () => {
    playClickSound();
    try {
      const res = await apiRequest('/api/store/restore-defaults', { method: 'POST' });
      setUser((prev) => (prev ? { ...prev, equippedCosmetics: res.equippedCosmetics } : prev));
      onToast?.('Restored default appearance', 'success');
    } catch (err) {
      onToast?.(err.message || 'Failed to restore defaults', 'error');
    }
  };

  const totalCount = catalog.length || 44;
  const completionPct = Math.round((ownedItems.length / totalCount) * 100);

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Header & Collection Progress */}
      <section className="cq-surface rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cq-accentSoft text-cq-accentText text-[11px] font-extrabold uppercase tracking-wider mb-2">
            <Package className="w-3.5 h-3.5" />
            Personal Wardrobe & Collection
          </div>
          <h1 className="text-2xl font-extrabold text-cq-text">My Inventory</h1>
          <p className="text-xs sm:text-sm text-cq-muted mt-1">
            Equip outfits, companion gear, profile frames, colour themes, or place campus decorations.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <HowItWorksButton topicId="inventory" />
          <div className="p-3 rounded-2xl bg-cq-secondary border border-cq-border min-w-[200px]">
            <div className="flex items-center justify-between text-[11px] font-bold mb-1">
              <span className="text-cq-muted">Collection Progress</span>
              <span className="font-mono text-cq-text">
                {ownedItems.length} / {totalCount} ({completionPct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-cq-surface overflow-hidden border border-cq-border">
              <div
                className="h-full bg-indigo-600 dark:bg-violet-500 transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="interactive-btn inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-xs font-bold text-cq-text cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Defaults</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.('store')}
            className="interactive-btn inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 dark:hover:bg-violet-700 text-white text-xs font-extrabold cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Visit Store</span>
          </button>
        </div>
      </section>

      {/* Filters */}
      <section className="cq-surface rounded-3xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-cq-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your owned cosmetics..."
              aria-label="Search inventory"
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs"
            />
          </div>

          <select
            value={rarityFilter}
            onChange={(e) => setRarityFilter(e.target.value)}
            aria-label="Filter by rarity"
            className="px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-bold cursor-pointer"
          >
            <option value="all">All Rarities</option>
            <option value="starter">Starter</option>
            <option value="common">Common</option>
            <option value="rare">Rare</option>
            <option value="epic">Epic</option>
            <option value="legendary">Legendary</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {INVENTORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-indigo-600 dark:bg-violet-600 text-white'
                  : 'bg-cq-secondary text-cq-muted hover:text-cq-text'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Inventory Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="cq-surface rounded-3xl h-44 animate-pulse" />
          ))}
        </div>
      ) : ownedItems.length === 0 ? (
        <div className="cq-surface rounded-3xl p-10 text-center space-y-3">
          <Sparkles className="w-10 h-10 text-amber-500 mx-auto" />
          <h2 className="text-base font-extrabold text-cq-text">Your inventory is empty</h2>
          <p className="text-xs text-cq-muted max-w-md mx-auto">
            Complete academic quests, daily missions, and boss battles to earn coins, then visit the Campus Store to unlock cosmetics!
          </p>
          <button
            type="button"
            onClick={() => onNavigate?.('store')}
            className="interactive-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 text-white text-xs font-extrabold cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Explore Campus Store</span>
          </button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="cq-surface rounded-3xl p-8 text-center">
          <p className="text-xs text-cq-muted">No owned items match the current filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((item) => {
            const badge = RARITY_BADGES[item.rarity] || RARITY_BADGES.common;
            return (
              <article
                key={item.id}
                className={`cq-surface rounded-3xl p-4 flex flex-col justify-between gap-3 ${
                  item.equipped ? 'ring-2 ring-emerald-500/70' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <CosmeticPreviewArtwork item={item} user={user} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${badge.cls}`}>
                        {badge.label}
                      </span>
                      {item.equipped && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400">
                          <Check className="w-3 h-3" /> Equipped
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-extrabold text-cq-text mt-1">{item.name}</h3>
                    <p className="text-[11px] text-cq-muted mt-1 line-clamp-2">{item.description}</p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleEquipToggle(item)}
                  className={`w-full py-2 rounded-xl text-xs font-extrabold transition cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                    item.category === 'campus_decoration'
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : item.equipped
                        ? 'bg-cq-secondary hover:bg-cq-hover border border-cq-border text-cq-text'
                        : 'bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 dark:hover:bg-violet-700 text-white'
                  }`}
                >
                  {item.category === 'campus_decoration' ? (
                    <>
                      <MapPin className="w-3.5 h-3.5" /> Place on Campus
                    </>
                  ) : item.equipped ? (
                    'Unequip'
                  ) : (
                    'Equip'
                  )}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
