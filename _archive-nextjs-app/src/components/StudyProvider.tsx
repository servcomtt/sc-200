'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { course } from '@/content';
import { emptyState, loadState, saveState } from '@/lib/storage';
import type { StudyState } from '@/lib/types';

interface StudyContextValue {
  state: StudyState;
  /** False until saved state has been read from the browser. */
  ready: boolean;
  /** False if the browser refused the last save (storage full or disabled). */
  saved: boolean;
  update: (fn: (s: StudyState) => StudyState) => void;
  replace: (s: StudyState) => void;
}

const StudyContext = createContext<StudyContextValue | null>(null);

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StudyState>(() => emptyState(course.contentVersion));
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(true);
  const loaded = useRef(false);

  useEffect(() => {
    // Reading browser storage has to happen after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(loadState(course.contentVersion));
    loaded.current = true;
    setReady(true);
  }, []);

  useEffect(() => {
    if (!loaded.current || !ready) return;
    setSaved(saveState(state));
  }, [state, ready]);

  useEffect(() => {
    const root = document.documentElement;
    const { theme, textSize, focusMode } = state.prefs;
    if (theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);
    root.setAttribute('data-text', textSize);
    root.setAttribute('data-focus', focusMode ? 'on' : 'off');
  }, [state.prefs]);

  const update = useCallback((fn: (s: StudyState) => StudyState) => setState((s) => fn(s)), []);
  const replace = useCallback((s: StudyState) => setState(s), []);
  const value = useMemo(() => ({ state, ready, saved, update, replace }), [state, ready, saved, update, replace]);

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy(): StudyContextValue {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used inside StudyProvider');
  return ctx;
}
