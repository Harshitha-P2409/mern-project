import { apiRequest } from '../../utils/api';

const store = new Map();
let activeUserScope = null;

export function ensureUserScope(userId) {
  const scope = userId ? String(userId) : 'anon';
  if (activeUserScope !== scope) {
    store.clear();
    activeUserScope = scope;
  }
  return scope;
}

export function getCachedData(userId, key) {
  const scope = ensureUserScope(userId);
  return store.get(`${scope}:${key}`);
}

export function setCachedData(userId, key, value) {
  const scope = ensureUserScope(userId);
  store.set(`${scope}:${key}`, { value, ts: Date.now() });
}

export function invalidateCache(userId, prefix = '') {
  const scope = ensureUserScope(userId);
  const fullPrefix = `${scope}:${prefix}`;
  for (const k of Array.from(store.keys())) {
    if (k.startsWith(fullPrefix)) store.delete(k);
  }
}

export async function timedApiRequest(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const externalSignal = options.signal;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    return await apiRequest(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (timedOut) {
      throw new Error(`Request timed out after ${Math.round(timeoutMs / 1000)}s. Please retry.`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
    if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
  }
}
