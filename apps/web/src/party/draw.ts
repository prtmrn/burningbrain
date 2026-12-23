// party/draw.ts — tirages sans répétition, partagés par les jeux à plusieurs.
import { fisherYatesShuffle } from '@hotbrain/engine';

export type Rng = () => number;

/** Tire `n` éléments jamais vus ; quand il n'en reste pas assez, on repart de zéro. */
export function draw<T>(pool: readonly T[], id: (x: T) => string, seen: readonly string[], n: number, rng: Rng = Math.random): { items: T[]; seen: string[] } {
  const fresh = pool.filter((x) => !seen.includes(id(x)));
  const enough = fresh.length >= n;
  const items = fisherYatesShuffle(enough ? fresh : pool, rng).slice(0, n);
  return { items, seen: [...(enough ? seen : []), ...items.map(id)] };
}

export const pick = (n: number, rng: Rng): number => Math.floor(rng() * n);
/** Ajoute des points à un joueur. */
export const add = (scores: readonly number[], i: number, n: number): number[] => scores.map((s, k) => (k === i ? s + n : s));
