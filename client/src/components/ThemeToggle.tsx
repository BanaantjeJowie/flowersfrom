// ThemeToggle — small ghost button cycling light ↔ dark (persisted in localStorage).

import { useState, type ReactElement } from 'react';
import { applyTheme, currentTheme, setTheme, type Theme } from '../lib/theme';

export function ThemeToggle({ className = '' }: { className?: string }): ReactElement {
  const [theme, setThemeState] = useState<Theme>(() => currentTheme());
  const next: Theme = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      className={`ff-btn ff-btn-ghost ff-theme-toggle ${className}`}
      onClick={() => { setTheme(next); setThemeState(next); applyTheme(next); }}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
    >
      <span aria-hidden="true" style={{ fontSize: 16, lineHeight: 1 }}>{theme === 'dark' ? '☀' : '☾'}</span>
    </button>
  );
}
