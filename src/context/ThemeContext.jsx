import { useState, useEffect } from 'react';
import {
  ThemeContext,
  THEME_STORAGE_KEY,
  readInitialTheme,
  applyDocumentTheme,
} from './themeStore';

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const initial = readInitialTheme();
    applyDocumentTheme(initial);
    return initial;
  });

  useEffect(() => {
    applyDocumentTheme(theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, isDark: theme === 'dark' }}>
      {children}
    </ThemeContext.Provider>
  );
}
