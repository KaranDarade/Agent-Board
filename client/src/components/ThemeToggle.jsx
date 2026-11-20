import React, { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle({ theme: propTheme, onToggle: propOnToggle }) {
  // Determine current active theme from props, DOM, or localStorage
  const getActiveTheme = () => {
    if (propTheme) return propTheme;
    if (typeof window !== 'undefined') {
      if (document.documentElement.classList.contains('dark')) return 'dark';
      return localStorage.getItem('theme') || 'dark';
    }
    return 'dark';
  };

  const [currentTheme, setCurrentTheme] = useState(getActiveTheme);

  // Keep state in sync if propTheme changes
  useEffect(() => {
    if (propTheme) {
      setCurrentTheme(propTheme);
    }
  }, [propTheme]);

  // Synchronize across components via custom event and storage listener
  useEffect(() => {
    const handleSync = (e) => {
      const next = e.detail?.theme || localStorage.getItem('theme') || (document.documentElement.classList.contains('dark') ? 'dark' : 'light');
      setCurrentTheme(next);
    };

    window.addEventListener('agent-board-theme-change', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('agent-board-theme-change', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const handleToggle = (e) => {
    e?.preventDefault();
    e?.stopPropagation();

    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setCurrentTheme(nextTheme);

    // Apply directly to HTML document
    if (typeof document !== 'undefined') {
      if (nextTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('theme', nextTheme);
    }

    // Broadcast change to any other theme toggles on the page
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('agent-board-theme-change', { detail: { theme: nextTheme } }));
    }

    // Call prop onToggle if supplied
    if (propOnToggle) {
      propOnToggle(nextTheme);
    }
  };

  const isDark = currentTheme === 'dark';

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="relative p-2 rounded-xl border transition-all duration-200 flex items-center justify-center bg-ivory-100 dark:bg-obsidian-900 border-gold-500/20 hover:border-gold-500/50 text-gold-600 dark:text-gold-400 shadow-sm cursor-pointer select-none"
      title={isDark ? "Switch to Light theme" : "Switch to Dark theme"}
      aria-label="Toggle theme"
    >
      {isDark ? (
        <Sun className="w-4 h-4 transition-transform duration-200 hover:rotate-45" />
      ) : (
        <Moon className="w-4 h-4 transition-transform duration-200 hover:-rotate-12" />
      )}
    </button>
  );
}
