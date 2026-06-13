import React, { createContext, useContext, useEffect, useState } from 'react';
import { loadProgress, setTheme as saveTheme } from './storage';

type Theme = 'light' | 'dark';

interface Ctx {
  theme: Theme;
  toggle: () => void;
  setTheme: (t: Theme) => void;
}

const ThemeContext = createContext<Ctx>({ theme: 'light', toggle: () => {}, setTheme: () => {} });

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>('light');
  useEffect(() => {
    const t = loadProgress().theme;
    if (t === 'dark' || t === 'light') setThemeState(t);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);
  const toggle = () => setThemeState((prev) => {
    const next = prev === 'dark' ? 'light' : 'dark';
    saveTheme(next);
    return next;
  });
  const setTheme = (t: Theme) => {
    saveTheme(t);
    setThemeState(t);
  };
  return <ThemeContext.Provider value={{ theme, toggle, setTheme }}>{children}</ThemeContext.Provider>;
};

export function useTheme(): Ctx {
  return useContext(ThemeContext);
}
