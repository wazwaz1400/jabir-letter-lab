import { useState, useEffect, useCallback } from 'react';

export type UIMode = 'learning' | 'research';

const STORAGE_KEY = 'jabir-ui-mode';
const DEFAULT_MODE: UIMode = 'learning';

export function useUIMode() {
  const [mode, setModeState] = useState<UIMode>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'learning' || stored === 'research') {
        return stored;
      }
    } catch (error) {
      console.warn('Failed to load UI mode from localStorage:', error);
    }
    return DEFAULT_MODE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch (error) {
      console.warn('Failed to save UI mode to localStorage:', error);
    }
  }, [mode]);

  const setMode = useCallback((newMode: UIMode) => {
    setModeState(newMode);
  }, []);

  const toggleMode = useCallback(() => {
    setModeState(prev => prev === 'learning' ? 'research' : 'learning');
  }, []);

  return {
    mode,
    setMode,
    toggleMode,
    isLearning: mode === 'learning',
    isResearch: mode === 'research',
  };
}
