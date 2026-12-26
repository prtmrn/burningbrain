// foot/plusmoins.ts — Plus ou moins (pur) : deux joueurs, lequel est le plus âgé, ou a connu le plus de clubs ? Une erreur arrête la série.
import type { Rng } from '../party/draw';
import type { Db, Player } from './db';
import { one, playedClubs, stars } from './rounds';

/** Personne n'ira au bout. */
const DUELS = 40;

export interface Duel {
  ask: 'age' | 'clubs';
  pair: [number, number];
  answer: 0 | 1;
}
export interface Game {
  duels: Duel[];
  /** Duel en cours, donc aussi nombre de bonnes réponses. */
  at: number;
  choice: number | null;
  over: boolean;
}

/** Ce qu'on compare : l'année de naissance, ou le nombre de clubs. */
export const value = (p: Player, ask: Duel['ask']): number => (ask === 'age' ? p.born : playedClubs(p).length);

export function createGame(db: Db, rng: Rng): Game {
  const used = new Set<number>();
  const duels: Duel[] = [];
  while (duels.length < DUELS) {
    const n = duels.length;
    // De plus en plus serré, avec des joueurs de moins en moins connus. Deux clubs d'écart au moins : il peut en manquer un à la base.
    const known = stars(db, 100 + n * 10).filter((p) => !used.has(p.id));
    const ask = rng() < 0.5 ? 'age' : 'clubs';
    const gap = ask === 'age' ? Math.max(1, 6 - n) : Math.max(2, 5 - Math.floor(n / 3));
    const a = one(known, rng)!;
    const b = one(known.filter((p) => Math.abs(value(p, ask) - value(a, ask)) >= gap && Math.abs(p.born - a.born) <= 15), rng);
    if (!b) continue;
    used.add(a.id).add(b.id);
    const first = ask === 'age' ? a.born < b.born : value(a, ask) > value(b, ask);
    duels.push({ ask, pair: [a.id, b.id], answer: first ? 0 : 1 });
  }
  return { duels, at: 0, choice: null, over: false };
}

export const isOver = (g: Game): boolean => g.over;
export const choose = (g: Game, choice: 0 | 1): Game => (g.over || g.choice !== null ? g : { ...g, choice, over: choice !== g.duels[g.at]!.answer });
export const next = (g: Game): Game => (g.over || g.choice === null ? g : { ...g, at: g.at + 1, choice: null, over: g.at + 1 === g.duels.length });
/** La bonne réponse compte dès qu'elle est donnée. */
export const points = (g: Game): number => g.at + (g.choice !== null && !g.over ? 1 : 0);
