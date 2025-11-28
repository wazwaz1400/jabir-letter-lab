export type ThemeMode = 'light' | 'dark';

export interface Theme {
  mode: ThemeMode;
  colors: {
    background: string;
    foreground: string;
    card: string;
    cardForeground: string;
    popover: string;
    popoverForeground: string;
    primary: string;
    primaryForeground: string;
    secondary: string;
    secondaryForeground: string;
    muted: string;
    mutedForeground: string;
    accent: string;
    accentForeground: string;
    destructive: string;
    destructiveForeground: string;
    border: string;
    input: string;
    ring: string;
  };
}

export const LIGHT_THEME: Theme = {
  mode: 'light',
  colors: {
    background: 'oklch(0.97 0.01 75)',
    foreground: 'oklch(0.25 0.05 55)',
    card: 'oklch(0.92 0.02 75)',
    cardForeground: 'oklch(0.25 0.05 55)',
    popover: 'oklch(0.92 0.02 75)',
    popoverForeground: 'oklch(0.25 0.05 55)',
    primary: 'oklch(0.35 0.08 60)',
    primaryForeground: 'oklch(0.99 0.005 80)',
    secondary: 'oklch(0.85 0.015 70)',
    secondaryForeground: 'oklch(0.25 0.05 55)',
    muted: 'oklch(0.82 0.015 68)',
    mutedForeground: 'oklch(0.35 0.08 60)',
    accent: 'oklch(0.65 0.15 75)',
    accentForeground: 'oklch(0.20 0.06 55)',
    destructive: 'oklch(0.55 0.22 25)',
    destructiveForeground: 'oklch(0.99 0.005 80)',
    border: 'oklch(0.82 0.015 68)',
    input: 'oklch(0.82 0.015 68)',
    ring: 'oklch(0.65 0.15 75)',
  },
};

export const DARK_THEME: Theme = {
  mode: 'dark',
  colors: {
    background: 'oklch(0.18 0.01 55)',
    foreground: 'oklch(0.95 0.005 75)',
    card: 'oklch(0.22 0.015 55)',
    cardForeground: 'oklch(0.95 0.005 75)',
    popover: 'oklch(0.22 0.015 55)',
    popoverForeground: 'oklch(0.95 0.005 75)',
    primary: 'oklch(0.70 0.12 70)',
    primaryForeground: 'oklch(0.18 0.01 55)',
    secondary: 'oklch(0.28 0.02 60)',
    secondaryForeground: 'oklch(0.95 0.005 75)',
    muted: 'oklch(0.28 0.02 60)',
    mutedForeground: 'oklch(0.65 0.08 70)',
    accent: 'oklch(0.60 0.18 75)',
    accentForeground: 'oklch(0.95 0.005 75)',
    destructive: 'oklch(0.58 0.20 25)',
    destructiveForeground: 'oklch(0.95 0.005 75)',
    border: 'oklch(0.32 0.02 60)',
    input: 'oklch(0.32 0.02 60)',
    ring: 'oklch(0.60 0.18 75)',
  },
};

export function getSystemThemePreference(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme: Theme): void {
  if (typeof document === 'undefined') return;
  
  const root = document.documentElement;
  
  Object.entries(theme.colors).forEach(([key, value]) => {
    const cssVarName = key.replace(/([A-Z])/g, '-$1').toLowerCase();
    root.style.setProperty(`--${cssVarName}`, value);
  });
  
  root.classList.remove('theme-light', 'theme-dark');
  root.classList.add(`theme-${theme.mode}`);
}
