// foot/liste.ts — La Liste (pur) : le plus de joueurs possible sur un sujet, contre la montre.
import type { Rng } from '../party/draw';
import { fits, withAll, type Db, type Player } from './db';
import { drawSubject } from './sujets';

export const SECONDS = 100;
export const BONUS = 5;

export interface Game {
  cats: string[];
  /** Échéance (Date.now()), null avant le coup d'envoi. */
  until: number | null;
  /** Bonnes réponses, dans l'ordre. */
  found: number[];
  last: { id: number; ok: boolean } | null;
  done: boolean;
}

export const createGame = (db: Db, rng: Rng): Game => ({ cats: drawSubject(db, rng, 40, 1000), until: null, found: [], last: null, done: false });
export const start = (g: Game, now: number): Game => ({ ...g, until: now + SECONDS * 1000 });
export const finish = (g: Game): Game => ({ ...g, done: true });
export const right = (g: Game, p: Player): boolean => g.cats.every((c) => fits(p, c));

/** Rend la même partie si le joueur est déjà donné ou le temps écoulé. */
export function answer(db: Db, g: Game, id: number, now: number): Game {
  if (g.done || g.until === null || now >= g.until || g.found.includes(id)) return g;
  if (!right(g, db.byId.get(id)!)) return { ...g, last: { id, ok: false } };
  const found = [...g.found, id];
  return { ...g, found, until: g.until + BONUS * 1000, last: { id, ok: true }, done: found.length === withAll(db, g.cats).length };
}

/** Les plus connus oubliés. */
export const missed = (db: Db, g: Game): Player[] => withAll(db, g.cats).filter((p) => !g.found.includes(p.id)).slice(0, 10);
