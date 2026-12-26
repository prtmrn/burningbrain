// foot/radar.ts — Hors radar (pur) : cinq réponses justes, les moins connues possible. Le plus petit total gagne.
import type { Rng } from '../party/draw';
import { withAll, type Db, type Player } from './db';
import { drawSubject } from './sujets';

export const ANSWERS = 5;

export interface Game {
  cats: string[];
  given: number[];
}

export const createGame = (db: Db, rng: Rng): Game => ({ cats: drawSubject(db, rng, 30, 400), given: [] });
export const isOver = (g: Game): boolean => g.given.length >= ANSWERS;
/** Rend la même partie si le joueur est déjà donné. */
export const answer = (g: Game, id: number): Game => (isOver(g) || g.given.includes(id) ? g : { ...g, given: [...g.given, id] });

/** De 100 (le plus connu du sujet) à 1 (le moins connu) ; 100 aussi hors sujet, avec `ok` faux. */
export function cost(db: Db, g: Game, id: number): { ok: boolean; points: number } {
  const all = withAll(db, g.cats);
  const at = all.findIndex((p) => p.id === id);
  return at < 0 ? { ok: false, points: 100 } : { ok: true, points: 100 - Math.round((99 * at) / (all.length - 1)) };
}
export const total = (db: Db, g: Game): number => g.given.reduce((n, id) => n + cost(db, g, id).points, 0);

/** Les moins connus que le joueur n'a pas donnés. */
export const gems = (db: Db, g: Game): Player[] => withAll(db, g.cats).filter((p) => !g.given.includes(p.id)).slice(-5).reverse();
