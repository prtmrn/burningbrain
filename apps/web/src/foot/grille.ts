// foot/grille.ts — La Grille (pur) : neuf cases, trois minutes, un joueur par case.
import type { Rng } from '../party/draw';
import type { Db } from './db';
import { fitsCell, makeGrid, type Grid } from './grid';

export const DURATION = 180_000;

export interface Game extends Grid {
  /** Joueur placé dans chaque case. */
  cells: (number | null)[];
  /** Fin du chrono ; null tant que la partie n'est pas lancée. */
  until: number | null;
  done: boolean;
}

export const createGame = (db: Db, rng: Rng): Game => ({ ...makeGrid(db, rng), cells: Array<null>(9).fill(null), until: null, done: false });
export const start = (g: Game, now: number): Game => (g.until === null ? { ...g, until: now + DURATION } : g);
export const finish = (g: Game): Game => ({ ...g, done: true });
export const found = (g: Game): number => g.cells.filter((c) => c !== null).length;
export const isOver = (g: Game): boolean => g.done || found(g) === 9;

/** Place le joueur s'il convient et n'a pas servi ; sinon la partie ne change pas. */
export function answer(db: Db, g: Game, cell: number, id: number, now: number): Game {
  if (isOver(g) || g.until === null || g.cells[cell] !== null) return g;
  if (now >= g.until) return finish(g);
  if (g.cells.includes(id) || !fitsCell(db, g, cell, id)) return g;
  return { ...g, cells: g.cells.map((c, i) => (i === cell ? id : c)) };
}
