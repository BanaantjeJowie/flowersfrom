// Theme handling: 'light' | 'dark'. The initial attribute is set by an inline
// script in index.html (before first paint) to avoid a flash; this module keeps
// the theme-color meta tag and the toggle in sync.

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'ff-theme';

export function readStoredTheme(): Theme | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
}

export function systemTheme(): Theme {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function currentTheme(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#171315' : '#faf5ec');
}

export function setTheme(theme: Theme): void {
  applyTheme(theme);
  try { localStorage.setItem(STORAGE_KEY, theme); } catch { /* private mode */ }
}

export function initTheme(): Theme {
  const theme = readStoredTheme() ?? systemTheme();
  applyTheme(theme);
  return theme;
}
