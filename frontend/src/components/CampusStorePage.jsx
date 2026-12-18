import React, { useEffect, useMemo, useState } from 'react';
import HowItWorksButton from '../features/guidance/HowItWorksButton';
import {
  ShoppingBag,
  Coins,
  Search,
  Sparkles,
  Check,
  Eye,
  Package,
  History,
  X,
  ArrowUpDown,
  Crown,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import CosmeticPreviewArtwork, { RARITY_BADGES } from './CosmeticPreviewCard';
import AvatarArtwork from './AvatarArtwork';
import CompanionArtwork from './CompanionArtwork';
import ProfileFrameWrapper from './ProfileFrameWrapper';
import { playClickSound, playLevelUpSound } from '../utils/soundEffects';
import { triggerConfetti } from '../utils/confetti';

const RARITY_RANK = { starter: 1, common: 2, rare: 3, epic: 4, legendary: 5 };

export default function CampusStorePage({
  onNavigate,
  onToast,
  onPreviewAccent,
}) {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [coins, setCoins] = useState(user?.coins || 0);

  const [activeCategory, setActiveCategory] = useState('all');
  const [ownedFilter, setOwnedFilter] = useState('all'); // all | available | owned
  const [sortBy, setSortBy] = useState('featured'); // featured | price_asc | price_desc | rarity
  const [searchQuery, setSearchQuery] = useState('');

  const [previewItem, setPreviewItem] = useState(null);
  const [confirmItem, setConfirmItem] = useState(null);
  const [purchasing, setPurchasing] = useState(false);

  const loadCatalog = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/store/catalog');
      setItems(res.items || []);
      setCategories(res.categories || []);
      setCoins(res.coins ?? user?.coins ?? 0);
    } catch (err) {
      onToast?.(err.message || 'Failed to load Campus Store', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog();
    return () => {
      onPreviewAccent?.(null);
    };
  }, []);

  useEffect(() => {
    if (previewItem?.category === 'color_theme') {
      onPreviewAccent?.(previewItem.id);
    } else {
      onPreviewAccent?.(null);
    }
  }, [previewItem, onPreviewAccent]);

  const featuredItems = useMemo(() => items.filter((i) => i.featured), [items]);

  const filteredItems = useMemo(() => {
    let list = [...items];
    if (activeCategory !== 'all') {
      list = list.filter((i) => i.category === activeCategory);
    }
    if (ownedFilter === 'owned') {
      list = list.filter((i) => i.owned);
    } else if (ownedFilter === 'available') {
      list = list.filter((i) => !i.owned);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          i.rarity.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'price_asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rarity') {
      list.sort((a, b) => (RARITY_RANK[b.rarity] || 0) - (RARITY_RANK[a.rarity] || 0));
    } else {
      list.sort((a, b) => Number(b.featured) - Number(a.featured) || a.price - b.price);
    }
    return list;
  }, [items, activeCategory, ownedFilter, searchQuery, sortBy]);

  const handleConfirmPurchase = async () => {
    if (!confirmItem || purchasing) return;
    setPurchasing(true);
    try {
      const res = await apiRequest('/api/store/purchase', {
        method: 'POST',
        body: JSON.stringify({ itemId: confirmItem.id }),
      });
      setCoins(res.coins);
      setUser((prev) =>
        prev
          ? {
              ...prev,
              coins: res.coins,
              inventory: res.inventory,
              equippedCosmetics: res.equippedCosmetics || prev.equippedCosmetics,
            }
          : prev
      );
      setItems((prev) =>
        prev.map((it) => (it.id === confirmItem.id ? { ...it, owned: true } : it))
      );
      playLevelUpSound();
      triggerConfetti(0.5, 0.5, 40);
      onToast?.(res.message || `Purchased ${confirmItem.name}!`, 'success');
      setConfirmItem(null);
    } catch (err) {
      onToast?.(err.message || 'Purchase failed', 'error');
    } finally {
      setPurchasing(false);
    }
  };

  const handleEquipOwned = async (item) => {
    playClickSound();
    if (item.category === 'campus_decoration') {
      onNavigate?.('campus-map');
      return;
    }
    try {
      const res = await apiRequest('/api/store/equip', {
        method: 'POST',
        body: JSON.stringify({ itemId: item.id }),
      });
      setUser((prev) => (prev ? { ...prev, equippedCosmetics: res.equippedCosmetics } : prev));
      setItems((prev) =>
        prev.map((it) => {
          if (it.slot === item.slot) {
            return { ...it, equipped: it.id === item.id };
          }
          return it;
        })
      );
      onToast?.(`Equipped ${item.name}!`, 'success');
    } catch (err) {
      onToast?.(err.message || 'Could not equip item', 'error');
    }
  };

  const previewEquipped = useMemo(() => {
    const base = { ...(user?.equippedCosmetics || {}) };
    if (!previewItem) return base;
    if (previewItem.slot && previewItem.slot !== 'campusDecoration') {
      base[previewItem.slot] = previewItem.id;
    }
    return base;
  }, [user?.equippedCosmetics, previewItem]);

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Boutique Header */}
      <section className="cq-surface rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 text-[11px] font-extrabold uppercase tracking-wider mb-2">
            <ShoppingBag className="w-3.5 h-3.5" />
            Campus Boutique
          </div>
          <h1 className="text-2xl font-extrabold text-cq-text">Campus Store</h1>
          <p className="text-xs sm:text-sm text-cq-muted mt-1">
            Spend your earned virtual coins on outfits, companion gear, profile frames, 3D campus decorations, and colour themes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <HowItWorksButton topicId="store" />
          <button
            type="button"
            onClick={() => onNavigate?.('coin-history')}
            className="interactive-btn inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-300 font-extrabold text-sm cursor-pointer"
            title="View Coin History"
          >
            <Coins className="w-4 h-4 text-amber-500" />
            <span className="font-mono">{coins}</span>
            <span className="text-xs font-semibold opacity-80">Coins</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.('inventory')}
            className="interactive-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-xs font-bold text-cq-text cursor-pointer"
          >
            <Package className="w-3.5 h-3.5 text-cq-accent" />
            <span>My Inventory</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.('coin-history')}
            className="interactive-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-xs font-bold text-cq-text cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-cq-muted" />
            <span>History</span>
          </button>
        </div>
      </section>

      {/* Featured Collection */}
      {featuredItems.length > 0 && (
        <section className="cq-surface rounded-3xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-extrabold text-cq-text flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-500" />
              Featured Collection
            </h2>
            <span className="text-[11px] font-semibold text-cq-muted">
              Permanent unlocks &bull; Zero pay-to-win
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {featuredItems.slice(0, 4).map((item) => {
              const badge = RARITY_BADGES[item.rarity] || RARITY_BADGES.common;
              return (
                <div
                  key={`feat-${item.id}`}
                  className="p-3.5 rounded-2xl bg-cq-secondary/80 border border-cq-border flex items-center gap-3 hover:border-indigo-400/60 transition"
                >
                  <CosmeticPreviewArtwork item={item} user={user} size="md" />
                  <div className="min-w-0 flex-1">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${badge.cls}`}>
                      {badge.label}
                    </span>
                    <div className="text-xs font-extrabold text-cq-text truncate mt-1">{item.name}</div>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-xs font-mono font-extrabold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
                        <Coins className="w-3 h-3" /> {item.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="text-[11px] font-bold text-cq-accentText hover:underline cursor-pointer"
                      >
                        Preview
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Search, Category Tabs, Owned Filter & Sort */}
      <section className="cq-surface rounded-3xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-cq-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search outfits, companion gear, frames, decorations..."
              aria-label="Search store items"
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-medium"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-cq-secondary border border-cq-border">
              {[
                { id: 'all', label: 'All' },
                { id: 'available', label: 'Available' },
                { id: 'owned', label: 'Owned' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setOwnedFilter(opt.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    ownedFilter === opt.id
                      ? 'bg-indigo-600 dark:bg-violet-600 text-white'
                      : 'text-cq-muted hover:text-cq-text'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cq-secondary border border-cq-border">
              <ArrowUpDown className="w-3.5 h-3.5 text-cq-muted" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort store items"
                className="bg-transparent text-xs font-bold text-cq-text focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rarity">Rarity</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-indigo-600 dark:bg-violet-600 text-white'
                : 'bg-cq-secondary text-cq-muted hover:text-cq-text'
            }`}
          >
            All ({items.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                activeCategory === cat.id
                  ? 'bg-indigo-600 dark:bg-violet-600 text-white'
                  : 'bg-cq-secondary text-cq-muted hover:text-cq-text'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Main Store Grid + Live Preview Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className={`${previewItem ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="cq-surface rounded-3xl h-52 animate-pulse" />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="cq-surface rounded-3xl p-10 text-center">
              <ShoppingBag className="w-10 h-10 text-cq-muted mx-auto mb-2" />
              <h3 className="text-sm font-extrabold text-cq-text">No matching items found</h3>
              <p className="text-xs text-cq-muted mt-1">Try clearing your search or switching category filters.</p>
            </div>
          ) : (
            <div className={`grid grid-cols-1 sm:grid-cols-2 ${previewItem ? 'xl:grid-cols-3' : 'lg:grid-cols-3 xl:grid-cols-4'} gap-4`}>
              {filteredItems.map((item) => {
                const badge = RARITY_BADGES[item.rarity] || RARITY_BADGES.common;
                const canAfford = coins >= item.price;

                return (
                  <article
                    key={item.id}
                    className={`cq-surface rounded-3xl p-4 flex flex-col justify-between gap-3 transition ${
                      previewItem?.id === item.id ? 'ring-2 ring-indigo-500' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <CosmeticPreviewArtwork item={item} user={user} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${badge.cls}`}>
                            {badge.label}
                          </span>
                          {item.owned && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400">
                              <Check className="w-3 h-3" /> Owned
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-extrabold text-cq-text mt-1 leading-snug">
                          {item.name}
                        </h3>
                        <p className="text-[11px] text-cq-muted mt-1 line-clamp-2">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-cq-border flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-mono text-sm font-extrabold text-amber-600 dark:text-amber-400">
                        <Coins className="w-3.5 h-3.5" />
                        {item.price}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewItem(previewItem?.id === item.id ? null : item)}
                          aria-label={`Preview ${item.name}`}
                          className="px-2.5 py-1.5 rounded-xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-[11px] font-bold text-cq-text inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          Preview
                        </button>

                        {item.owned ? (
                          <button
                            type="button"
                            onClick={() => handleEquipOwned(item)}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer ${
                              item.equipped
                                ? 'bg-emerald-600 text-white'
                                : 'bg-cq-accentSoft text-cq-accentText hover:opacity-90'
                            }`}
                          >
                            {item.category === 'campus_decoration'
                              ? 'Place'
                              : item.equipped
                                ? 'Equipped'
                                : 'Equip'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => setConfirmItem(item)}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition ${
                              canAfford
                                ? 'bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 dark:hover:bg-violet-700 text-white cursor-pointer'
                                : 'bg-cq-secondary text-cq-muted opacity-60 cursor-not-allowed'
                            }`}
                          >
                            {canAfford ? 'Buy' : `Need ${item.price - coins}c`}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Preview Drawer/Panel (never deducts coins or mutates saved state) */}
        {previewItem && (
          <aside className="lg:col-span-4 cq-surface rounded-3xl p-5 sticky top-20 space-y-4 border-2 border-indigo-500/40">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-cq-accentText uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Live Preview
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close live preview"
                className="p-1.5 rounded-lg hover:bg-cq-hover text-cq-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-cq-secondary/80 border border-cq-border flex flex-col items-center text-center gap-3">
              {previewItem.category === 'companion_accessory' ? (
                <CompanionArtwork
                  type={user?.selectedCompanion || 'fox'}
                  level={user?.level || 1}
                  accessoryId={previewItem.id}
                  className="w-28 h-28"
                />
              ) : previewItem.category === 'campus_decoration' || previewItem.category === 'color_theme' ? (
                <CosmeticPreviewArtwork item={previewItem} user={user} size="lg" />
              ) : (
                <ProfileFrameWrapper frameId={previewEquipped.profileFrame} rounded="rounded-3xl" size="lg">
                  <AvatarArtwork
                    config={user?.avatarConfig}
                    equippedCosmetics={previewEquipped}
                    username={user?.username}
                    className="w-24 h-24"
                    rounded="rounded-3xl"
                  />
                </ProfileFrameWrapper>
              )}

              <div>
                <h3 className="text-base font-extrabold text-cq-text">{previewItem.name}</h3>
                <p className="text-xs text-cq-muted mt-1">{previewItem.description}</p>
              </div>
            </div>

            <div className="text-[11px] text-cq-muted bg-cq-secondary/50 rounded-xl p-2.5 text-center">
              Previewing only &mdash; no coins deducted and your saved appearance is untouched until you purchase and equip.
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="flex-1 py-2 rounded-xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-xs font-bold text-cq-text cursor-pointer"
              >
                Cancel Preview
              </button>
              {!previewItem.owned ? (
                <button
                  type="button"
                  disabled={coins < previewItem.price}
                  onClick={() => setConfirmItem(previewItem)}
                  className={`flex-1 py-2 rounded-xl text-xs font-extrabold ${
                    coins >= previewItem.price
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                      : 'bg-cq-secondary text-cq-muted opacity-60 cursor-not-allowed'
                  }`}
                >
                  Buy ({previewItem.price} Coins)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleEquipOwned(previewItem)}
                  className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
                >
                  {previewItem.category === 'campus_decoration' ? 'Place on Campus' : 'Equip Now'}
                </button>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Purchase Confirmation Modal */}
      {confirmItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="purchase-modal-title"
        >
          <div className="cq-surface rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 id="purchase-modal-title" className="text-lg font-extrabold text-cq-text">
                Confirm Purchase
              </h2>
              <button
                type="button"
                onClick={() => setConfirmItem(null)}
                aria-label="Close confirmation"
                className="p-1.5 rounded-lg hover:bg-cq-hover text-cq-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-cq-secondary border border-cq-border">
              <CosmeticPreviewArtwork item={confirmItem} user={user} size="md" />
              <div>
                <div className="text-sm font-extrabold text-cq-text">{confirmItem.name}</div>
                <div className="text-xs text-cq-muted mt-0.5">{confirmItem.description}</div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-cq-muted">Item Price</span>
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                  {confirmItem.price} Coins
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-cq-muted">Current Balance</span>
                <span className="font-mono font-bold text-cq-text">{coins} Coins</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-cq-border">
                <span className="font-bold text-cq-text">Balance After Purchase</span>
                <span className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                  {Math.max(0, coins - confirmItem.price)} Coins
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmItem(null)}
                className="flex-1 py-2.5 rounded-xl bg-cq-secondary hover:bg-cq-hover border border-cq-border text-xs font-bold text-cq-text cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={purchasing || coins < confirmItem.price}
                onClick={handleConfirmPurchase}
                className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 dark:hover:bg-violet-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
              >
                {purchasing ? 'Purchasing...' : 'Confirm Purchase'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
