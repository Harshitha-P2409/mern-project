const STORAGE_KEY = 'cq_animated_bg_pref';

export function getAnimatedBackgroundEnabled(userId) {
  try {
    const key = userId ? `${STORAGE_KEY}_${userId}` : STORAGE_KEY;
    const raw = localStorage.getItem(key) ?? localStorage.getItem(STORAGE_KEY);
    if (raw !== null) return raw === '1' || raw === 'true';
  } catch {
    // ignore storage errors
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  return true;
}

export function setAnimatedBackgroundEnabled(enabled, userId) {
  try {
    const val = enabled ? '1' : '0';
    localStorage.setItem(STORAGE_KEY, val);
    if (userId) localStorage.setItem(`${STORAGE_KEY}_${userId}`, val);
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('cq:visual-prefs-changed', { detail: { animatedBackground: enabled } }));
  }
}
