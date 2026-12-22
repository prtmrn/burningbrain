// ─────────────────────────────────────────────────────────────
// useVisibility.ts — signale quand la page est cachée puis revient.
// ─────────────────────────────────────────────────────────────
import { useEffect } from 'react';

export function isHidden(): boolean {
  return document.visibilityState === 'hidden';
}

export function useVisibility(handlers: {
  onHidden(nowMono: number): void;
  onVisible(nowMono: number): void;
  nowMono(): number;
}): void {
  useEffect(() => {
    const listener = (): void => {
      if (isHidden()) handlers.onHidden(handlers.nowMono());
      else handlers.onVisible(handlers.nowMono());
    };
    document.addEventListener('visibilitychange', listener);
    return () => document.removeEventListener('visibilitychange', listener);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
