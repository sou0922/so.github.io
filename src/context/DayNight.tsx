import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
export type TimeOfDay = 'day' | 'night';
const Context = createContext<{ mode: TimeOfDay; toggleMode: () => void } | null>(null);
export function DayNightProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<TimeOfDay>(() => {
    try { return localStorage.getItem('portfolio-mode') === 'night' ? 'night' : 'day'; } catch { return 'day'; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = mode;
    const paper = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', paper);
    try { localStorage.setItem('portfolio-mode', mode); } catch { /* Storage is optional. */ }
  }, [mode]);
  return <Context.Provider value={{ mode, toggleMode: () => setMode(value => value === 'day' ? 'night' : 'day') }}>{children}</Context.Provider>;
}
export function useDayNight() {
  const context = useContext(Context);
  if (!context) throw new Error('DayNightProvider is required.');
  return context;
}
