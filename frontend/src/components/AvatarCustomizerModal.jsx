import React, { useState, useEffect } from 'react';
import { X, Shuffle, RotateCcw, Save } from 'lucide-react';
import AvatarArtwork, { DEFAULT_AVATAR_CONFIG } from './AvatarArtwork';
import { useAuth } from '../context/AuthContext';
import { useDialogAccessibility } from '../utils/useDialogAccessibility';

const SKIN_TONES = ['#fde0c4', '#f1c27d', '#e0ac69', '#c68642', '#8d5524'];
const HAIR_STYLES = ['short', 'wavy', 'bun', 'curly', 'bob', 'spiky'];
const HAIR_COLORS = ['#2c1b18', '#4a3728', '#b45309', '#d97706', '#dc2626', '#4f46e5'];
const EYE_STYLES = ['normal', 'happy', 'wink'];
const EXPRESSIONS = ['smile', 'grin', 'calm'];
const GLASSES = ['none', 'round', 'square', 'sunglasses'];
const CLOTHING = ['hoodie', 'jacket', 'tee'];
const CLOTHING_COLORS = ['#4f46e5', '#0d9488', '#e11d48', '#d97706', '#334155', '#7c3aed'];
const ACCESSORIES = ['none', 'headphones', 'cap', 'headband'];
const BG_COLORS = ['#e0e7ff', '#fef3c7', '#d1fae5', '#ffe4e6', '#e0f2fe', '#ede9fe'];

const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

export default function AvatarCustomizerModal({ isOpen, onClose, onSaved }) {
  const { user, updateProfile } = useAuth();
  const [config, setConfig] = useState(DEFAULT_AVATAR_CONFIG);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  useDialogAccessibility(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setConfig({ ...DEFAULT_AVATAR_CONFIG, ...(user?.avatarConfig || {}) });
      setError('');
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleRandomize = () => {
    setConfig({
      skinTone: pickRandom(SKIN_TONES),
      hairStyle: pickRandom(HAIR_STYLES),
      hairColor: pickRandom(HAIR_COLORS),
      eyeStyle: pickRandom(EYE_STYLES),
      expression: pickRandom(EXPRESSIONS),
      glasses: pickRandom(GLASSES),
      clothing: pickRandom(CLOTHING),
      clothingColor: pickRandom(CLOTHING_COLORS),
      accessory: pickRandom(ACCESSORIES),
      bgColor: pickRandom(BG_COLORS),
    });
  };

  const handleReset = () => setConfig(DEFAULT_AVATAR_CONFIG);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      await updateProfile({ avatarConfig: config });
      if (onSaved) onSaved('Avatar customisation saved!');
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save avatar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-label="Customise Scholar Avatar" className="relative w-full max-w-2xl bg-cq-surface border border-cq-border text-cq-text rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-cq-border">
          <div>
            <h3 className="text-lg font-extrabold text-cq-text">Customise Scholar Avatar</h3>
            <p className="text-xs text-cq-muted mt-0.5">
              Personalise your look across your profile, sidebar, and leaderboard.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close avatar customiser"
            className="p-1.5 rounded-xl text-cq-muted hover:text-cq-text hover:bg-cq-hover cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Live Preview */}
          <div className="md:col-span-4 flex flex-col items-center gap-3 p-4 rounded-2xl bg-cq-secondary/70 border border-cq-border">
            <AvatarArtwork config={config} username={user?.username} className="w-32 h-32" rounded="rounded-3xl" />
            <div className="flex items-center gap-2 w-full">
              <button
                type="button"
                onClick={handleRandomize}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-cq-surface hover:bg-cq-hover border border-cq-border text-xs font-bold cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Randomise</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                title="Reset to default"
                aria-label="Reset avatar"
                className="p-2 rounded-xl bg-cq-surface hover:bg-cq-hover border border-cq-border text-cq-muted hover:text-cq-text cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Options Grid */}
          <div className="md:col-span-8 space-y-3.5 text-xs">
            {/* Skin Tone & Background */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="font-bold uppercase tracking-wider text-[10px] text-cq-muted block mb-1.5">
                  Skin Tone
                </span>
                <div className="flex gap-1.5 flex-wrap">
                  {SKIN_TONES.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setConfig((p) => ({ ...p, skinTone: color }))}
                      className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                        config.skinTone === color ? 'border-indigo-600 scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                      aria-label={`Skin tone ${color}`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <span className="font-bold uppercase tracking-wider text-[10px] text-cq-muted block mb-1.5">
                  Backdrop
                </span>
                <div className="flex gap-1.5 flex-wrap">
                  {BG_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setConfig((p) => ({ ...p, bgColor: color }))}
                      className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                        config.bgColor === color ? 'border-indigo-600 scale-110' : 'border-slate-300'
                      }`}
                      style={{ backgroundColor: color }}
                      aria-label={`Background ${color}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Hair Style & Color */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold uppercase tracking-wider text-[10px] text-cq-muted block mb-1">
                  Hairstyle
                </label>
                <select
                  value={config.hairStyle}
                  onChange={(e) => setConfig((p) => ({ ...p, hairStyle: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-semibold capitalize"
                >
                  {HAIR_STYLES.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <span className="font-bold uppercase tracking-wider text-[10px] text-cq-muted block mb-1.5">
                  Hair Colour
                </span>
                <div className="flex gap-1.5 flex-wrap">
                  {HAIR_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setConfig((p) => ({ ...p, hairColor: color }))}
                      className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                        config.hairColor === color ? 'border-indigo-600 scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Eyes, Expression, Glasses */}
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="font-bold uppercase tracking-wider text-[10px] text-cq-muted block mb-1">
                  Eyes
                </label>
                <select
                  value={config.eyeStyle}
                  onChange={(e) => setConfig((p) => ({ ...p, eyeStyle: e.target.value }))}
                  className="w-full px-2.5 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-semibold capitalize"
                >
                  {EYE_STYLES.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold uppercase tracking-wider text-[10px] text-cq-muted block mb-1">
                  Expression
                </label>
                <select
                  value={config.expression}
                  onChange={(e) => setConfig((p) => ({ ...p, expression: e.target.value }))}
                  className="w-full px-2.5 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-semibold capitalize"
                >
                  {EXPRESSIONS.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold uppercase tracking-wider text-[10px] text-cq-muted block mb-1">
                  Glasses
                </label>
                <select
                  value={config.glasses}
                  onChange={(e) => setConfig((p) => ({ ...p, glasses: e.target.value }))}
                  className="w-full px-2.5 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-semibold capitalize"
                >
                  {GLASSES.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Clothing & Accessories */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="font-bold uppercase tracking-wider text-[10px] text-cq-muted block mb-1">
                  Outfit
                </label>
                <select
                  value={config.clothing}
                  onChange={(e) => setConfig((p) => ({ ...p, clothing: e.target.value }))}
                  className="w-full px-2.5 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-semibold capitalize"
                >
                  {CLOTHING.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold uppercase tracking-wider text-[10px] text-cq-muted block mb-1">
                  Accessory
                </label>
                <select
                  value={config.accessory}
                  onChange={(e) => setConfig((p) => ({ ...p, accessory: e.target.value }))}
                  className="w-full px-2.5 py-2 rounded-xl bg-cq-secondary border border-cq-border text-xs font-semibold capitalize"
                >
                  {ACCESSORIES.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <span className="font-bold uppercase tracking-wider text-[10px] text-cq-muted block mb-1.5">
                  Outfit Colour
                </span>
                <div className="flex gap-1.5 flex-wrap">
                  {CLOTHING_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setConfig((p) => ({ ...p, clothingColor: color }))}
                      className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                        config.clothingColor === color ? 'border-indigo-600 scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-cq-border flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-cq-muted hover:text-cq-text cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="interactive-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-violet-600 text-white text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Avatar'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
