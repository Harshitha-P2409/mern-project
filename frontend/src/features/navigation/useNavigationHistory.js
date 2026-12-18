import { useCallback, useEffect, useRef, useState } from 'react';

export function isPageAuthorised(pageId, role = 'STUDENT') {
  const p = String(pageId || 'dashboard');
  if (p.startsWith('admin')) return role === 'ADMIN';
  if (p.startsWith('faculty')) return role === 'FACULTY' || role === 'ADMIN';
  return true;
}

export function getRoleHomePage(role = 'STUDENT') {
  if (role === 'ADMIN') return 'admin:overview';
  if (role === 'FACULTY') return 'faculty:overview';
  return 'dashboard';
}

export function useNavigationHistory({ role = 'STUDENT', onBeforeLeave } = {}) {
  const defaultPage = getRoleHomePage(role);
  const [stack, setStack] = useState([{ page: defaultPage, scrollY: 0 }]);
  const [index, setIndex] = useState(0);
  const ignorePopRef = useRef(false);

  const currentEntry = stack[index] || { page: defaultPage, scrollY: 0 };
  const activePage = isPageAuthorised(currentEntry.page, role)
    ? currentEntry.page
    : defaultPage;

  const navigate = useCallback(
    (nextPage, { replace = false } = {}) => {
      const target = isPageAuthorised(nextPage, role) ? nextPage : getRoleHomePage(role);
      onBeforeLeave?.();

      setStack((prevStack) => {
        const cur = prevStack[index];
        if (cur && cur.page === target) {
          return prevStack;
        }
        const savedCur = cur
          ? { ...cur, scrollY: typeof window !== 'undefined' ? window.scrollY : 0 }
          : { page: defaultPage, scrollY: 0 };

        if (replace) {
          const next = [...prevStack];
          next[index] = { page: target, scrollY: 0 };
          return next;
        }

        const sliced = prevStack.slice(0, index + 1);
        sliced[index] = savedCur;
        const nextStack = [...sliced, { page: target, scrollY: 0 }];
        setIndex(nextStack.length - 1);
        if (typeof window !== 'undefined') {
          window.history.pushState({ cqPage: target, cqIdx: nextStack.length - 1 }, '');
        }
        return nextStack;
      });
    },
    [index, role, defaultPage, onBeforeLeave]
  );

  const goBack = useCallback(() => {
    onBeforeLeave?.();
    if (index > 0) {
      const prevEntry = stack[index - 1];
      setIndex(index - 1);
      if (typeof window !== 'undefined') {
        requestAnimationFrame(() => window.scrollTo(0, prevEntry?.scrollY || 0));
      }
      return true;
    }
    const home = getRoleHomePage(role);
    if (activePage !== home) {
      navigate(home, { replace: true });
      return true;
    }
    return false;
  }, [index, stack, role, activePage, navigate, onBeforeLeave]);

  const goForward = useCallback(() => {
    if (index < stack.length - 1) {
      onBeforeLeave?.();
      const nextEntry = stack[index + 1];
      setIndex(index + 1);
      if (typeof window !== 'undefined') {
        requestAnimationFrame(() => window.scrollTo(0, nextEntry?.scrollY || 0));
      }
      return true;
    }
    return false;
  }, [index, stack, onBeforeLeave]);

  const clearHistory = useCallback((nextHome) => {
    const home = nextHome || getRoleHomePage(role);
    setStack([{ page: home, scrollY: 0 }]);
    setIndex(0);
  }, [role]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onPopState = (e) => {
      if (ignorePopRef.current) return;
      const targetIdx = e.state?.cqIdx;
      if (typeof targetIdx === 'number' && targetIdx >= 0 && targetIdx < stack.length) {
        onBeforeLeave?.();
        setIndex(targetIdx);
      } else if (index > 0) {
        onBeforeLeave?.();
        setIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [stack.length, index, onBeforeLeave]);

  const homePage = getRoleHomePage(role);
  const canGoBack = index > 0 || activePage !== homePage;

  return {
    activePage,
    navigate,
    goBack,
    goForward,
    canGoBack,
    clearHistory,
    setActivePage: navigate,
  };
}
