// state/foot-store.ts — jeux de foot en solo : une sauvegarde par jeu, et les parties du jour finies.
import { puzzleStore, type PuzzleStore } from './puzzle-store';

const stores = new Map<string, PuzzleStore<unknown>>();
export function footStore<G>(id: string): PuzzleStore<G> {
  if (!stores.has(id)) stores.set(id, puzzleStore<unknown>(`boilingbrain:${id}:v1`));
  return stores.get(id) as PuzzleStore<G>;
}

const KEY = 'boilingbrain:foot-done:v1';
/** Jour de la dernière partie du jour finie, par jeu. */
export function footDone(): Record<string, number> {
  try {
    return (JSON.parse(window.localStorage.getItem(KEY) ?? '{}') ?? {}) as Record<string, number>;
  } catch {
    return {};
  }
}
export function markFootDone(id: string, day: number): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...footDone(), [id]: day }));
  } catch {
    /* stockage plein ou privé */
  }
}
