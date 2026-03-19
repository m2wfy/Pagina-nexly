/**
 * useTheme – a lightweight hook that manages a dark/light class on <html>
 * and persists the preference in localStorage.
 *
 * Usage:
 *   const { isDark, toggle, setDark } = useTheme();
 */
import { useState, useEffect } from 'react';

const THEME_KEY = 'nexly_theme';

function applyTheme(dark: boolean) {
  const root = document.documentElement;
  if (dark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function useTheme() {
  const [isDark, setIsDarkState] = useState<boolean>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved !== null) return saved === 'dark';
    // System preference fallback
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Apply on mount and whenever it changes
  useEffect(() => {
    applyTheme(isDark);
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggle = () => setIsDarkState((prev) => !prev);
  const setDark = (value: boolean) => setIsDarkState(value);

  return { isDark, toggle, setDark };
}

/**
 * initTheme – run once at app startup (before React renders) to prevent flash
 */
export function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const dark = saved !== null ? saved === 'dark' : prefersDark;
  applyTheme(dark);
}
