'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useStore } from './StoreContext';

const THEME_KEY = 'qarvan_theme';

export function ThemeToggle({ className = '', showLabel = false }) {
  const { setDarkMode, darkMode } = useStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted ? darkMode : false;

  const toggle = () => {
    const next = !isDark;
    if (setDarkMode) {
      setDarkMode(next);
    } else {
      try {
        localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
        document.documentElement.dataset.theme = next ? 'dark' : 'light';
      } catch {}
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className={`kv-theme-btn ${className}`.trim()}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      {isDark ? (
        <Sun style={{ width: 16, height: 16 }} aria-hidden="true" />
      ) : (
        <Moon style={{ width: 16, height: 16 }} aria-hidden="true" />
      )}
      {showLabel ? <span>{isDark ? 'Light mode' : 'Dark mode'}</span> : null}
    </button>
  );
}

