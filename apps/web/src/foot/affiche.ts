// foot/affiche.ts — Têtes d'affiche (pur) : trouver les cinq joueurs les plus connus d'un sujet.
import type { Rng } from '../party/draw';
import { withAll, type Db } from './db';
import { drawSubject } from './sujets';

export const TOP = 5;
export const TRIES = 10;

export interface Game {
  cats: string[];
  /** Les cinq à trouver, du plus au moins connu. */
  top: number[];
  given: number[];
}

/** Pas d'égalité entre le 5e et le 6e : la limite serait arbitraire. */
export function createGame(db: Db, rng: Rng): Game {
  const cats = drawSubject(db, rng, 15, 1000, (a) => a[TOP - 1]!.fame > a[TOP]!.fame);
  return { cats, top: withAll(db, cats).slice(0, TOP).map((p) => p.id), given: [] };
}

/** Place du joueur dans le sujet, à partir de 1 ; 0 hors sujet. */
export const rank = (db: Db, g: Game, id: number): number => withAll(db, g.cats).findIndex((p) => p.id === id) + 1;
/** De 5 points pour le premier à 1 pour le cinquième. */
export const points = (g: Game): number => g.top.reduce((n, id, i) => n + (g.given.includes(id) ? TOP - i : 0), 0);

export const isOver = (g: Game): boolean => g.given.length >= TRIES || g.top.every((id) => g.given.includes(id));
/** Rend la même partie si le joueur est déjà donné. */
export const answer = (g: Game, id: number): Game => (isOver(g) || g.given.includes(id) ? g : { ...g, given: [...g.given, id] });
