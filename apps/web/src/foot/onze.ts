// foot/onze.ts — Le Onze de départ : onze noms à trouver, six essais par poste.
import type { Rng } from '../party/draw';
import { LINEUPS, type Lineup, type Starter } from './lineups';

export const TRIES = 6;

export interface Onze {
  lineup: string;
  /** Essais par poste, dans l'ordre des lignes (gardien d'abord). */
  tries: string[][];
  /** Le joueur a demandé la réponse. */
  quit?: boolean;
}

export const lineupOf = (g: Onze): Lineup => LINEUPS.find((l) => l.id === g.lineup) ?? LINEUPS[0]!;
export const starters = (g: Onze): Starter[] => lineupOf(g).lines.flat();

export function createOnze(rng: Rng): Onze {
  return { lineup: LINEUPS[Math.floor(rng() * LINEUPS.length)]!.id, tries: Array.from({ length: 11 }, () => []) };
}

export const found = (g: Onze, post: number): boolean => g.tries[post]!.includes(starters(g)[post]!.secret);
export const closed = (g: Onze, post: number): boolean => found(g, post) || g.tries[post]!.length >= TRIES;
export const points = (g: Onze): number => g.tries.filter((_, i) => found(g, i)).length;
export const onzeOver = (g: Onze): boolean => g.quit === true || g.tries.every((_, i) => closed(g, i));

/** Un essai de la bonne longueur ; un essai répété, trop court ou sur un poste fini ne change rien. */
export function guess(g: Onze, post: number, word: string): Onze {
  if (closed(g, post) || word.length !== starters(g)[post]!.secret.length || g.tries[post]!.includes(word)) return g;
  return { ...g, tries: g.tries.map((t, i) => (i === post ? [...t, word] : t)) };
}
