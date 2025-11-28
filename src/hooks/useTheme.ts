import { useState, useEffect, useCallback } from 'react';
import { 
  ThemeMode, 
  Theme, 
  LIGHT_THEME, 
  DARK_THEME, 
  getSystemThemePreference, 
  applyTheme 
} from '@/lib/theme';

const THEME_STORAGE_KEY = 'jabir-lab-theme';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') {
    return stored;
  }
  
  return getSystemThemePreference();
}

export function useTheme() {
  const [themeMode, setThemeMode] = useState<ThemeMode>(getInitialTheme);
  const [theme, setTheme] = useState<Theme>(
    () => themeMode === 'dark' ? DARK_THEME : LIGHT_THEME
  );

  useEffect(() => {
    const newTheme = themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;
    setTheme(newTheme);
    applyTheme(newTheme);
    
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch (e) {
      console.warn('Failed to persist theme preference:', e);
    }
  }, [themeMode]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e: MediaQueryListEvent) => {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (!stored) {
        setThemeMode(e.matches ? 'dark' : 'light');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeMode(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  const setThemeTo = useCallback((mode: ThemeMode) => {
    setThemeMode(mode);
  }, []);

  return {
    theme,
    themeMode,
    isDark: themeMode === 'dark',
    toggleTheme,
    setThemeTo,
  };
}
