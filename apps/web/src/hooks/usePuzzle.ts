// ─────────────────────────────────────────────────────────────
// usePuzzle.ts — partie du jour, ou partie libre avec ?libre=1, reprise là où
// elle en était. Partagé par Les Familles et À l'envers.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';
import { dayNumber } from '@hotbrain/engine';
import { hotbrainConfig } from '../config';
import type { Lang } from '../i18n';
import type { PuzzleSave, PuzzleStore } from '../state/puzzle-store';

interface Rules<G> {
  daily(day: number): G;
  free(): G;
  isOver(g: G): boolean;
}

export interface Puzzle<G> {
  game: G;
  free: boolean;
  day: number;
  setGame(g: G): void;
  /** Nouvelle partie libre. */
  next(): void;
}

export function usePuzzle<G>(store: PuzzleStore<G>, lang: Lang, rules: Rules<G>): Puzzle<G> | null {
  const [state, setState] = useState<{ lang: Lang; free: boolean; save: PuzzleSave<G> } | null>(null);

  // Lu seulement à l'ouverture et au changement de langue : passer minuit ne retire pas la partie en cours.
  useEffect(() => {
    const s = store.load();
    const day = dayNumber(Date.now(), hotbrainConfig);
    const free = new URLSearchParams(window.location.search).has('libre');
    const current = s.free[lang];
    setState({
      lang,
      free,
      save: {
        daily: { ...s.daily, [lang]: s.daily[lang]?.day === day ? s.daily[lang] : { day, game: rules.daily(day) } },
        free: free && (!current || rules.isOver(current)) ? { ...s.free, [lang]: rules.free() } : s.free,
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  useEffect(() => {
    if (state) store.save(state.save);
  }, [store, state]);

  if (!state || state.lang !== lang) return null;
  const { free, save } = state;
  const daily = save.daily[lang]!;
  const setFree = (g: G): void => setState({ lang, free: true, save: { ...save, free: { ...save.free, [lang]: g } } });
  return {
    game: free ? save.free[lang]! : daily.game,
    free,
    day: daily.day,
    setGame: (g) => (free ? setFree(g) : setState({ ...state, save: { ...save, daily: { ...save.daily, [lang]: { ...daily, game: g } } } })),
    next: () => {
      window.history.replaceState(null, '', `${window.location.pathname}?libre=1`);
      setFree(rules.free());
    },
  };
}
