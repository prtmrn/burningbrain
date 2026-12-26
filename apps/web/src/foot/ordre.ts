// foot/ordre.ts — Dans l'ordre (pur) : cinq joueurs dont il faut ranger les clubs par ordre d'arrivée. Un point par club à sa place.
import { fisherYatesShuffle } from '@hotbrain/engine';
import type { Rng } from '../party/draw';
import type { Db, Player } from './db';
import { clubCats, some, stars } from './rounds';

export const CAREERS = 5;
const MIN = 4;
const MAX = 5;

export interface Career {
  player: number;
  /** Clubs et année d'arrivée, dans l'ordre. */
  right: [club: number, year: number][];
  /** Mêmes clubs, mélangés. */
  shown: number[];
}
export interface Game {
  careers: Career[];
  index: number;
  picks: number[];
  done: boolean;
  /** Réponses des carrières finies. */
  answers: number[][];
}

/** Clubs connus, sans ceux où il est revenu ni deux arrivées la même année : l'ordre ne se discute pas. */
function path(p: Player, clubs: ReadonlySet<number>): [number, number][] {
  return p.clubs
    .filter(([c, y]) => clubs.has(c) && y > 0 && p.clubs.filter(([d]) => d === c).length === 1 && p.clubs.filter(([, z]) => z === y).length === 1)
    .map(([c, y]): [number, number] => [c, y])
    .sort((a, b) => a[1] - b[1]);
}

export function createGame(db: Db, rng: Rng): Game {
  const clubs = new Set(clubCats(db).map((c) => Number(c.slice(2))));
  const careers: Career[] = [];
  for (const p of fisherYatesShuffle(stars(db, 300), rng)) {
    const all = path(p, clubs);
    if (all.length < MIN) continue;
    const right = some(all, MAX, rng).sort((a, b) => a[1] - b[1]);
    const order = right.map(([c]) => c);
    let shown = order;
    while (shown.every((c, i) => c === order[i])) shown = fisherYatesShuffle(order, rng);
    careers.push({ player: p.id, right, shown });
    if (careers.length === CAREERS) break;
  }
  return { careers, index: 0, picks: [], done: false, answers: [] };
}

export const isOver = (g: Game): boolean => g.index >= g.careers.length;
/** Ajoute un club à la suite ; déjà choisi, il est retiré avec ceux d'après. */
export function toggle(g: Game, club: number): Game {
  if (isOver(g) || g.done || !g.careers[g.index]!.shown.includes(club)) return g;
  const at = g.picks.indexOf(club);
  return { ...g, picks: at < 0 ? [...g.picks, club] : g.picks.slice(0, at) };
}
export const check = (g: Game): Game => (isOver(g) || g.done || g.picks.length < g.careers[g.index]!.right.length ? g : { ...g, done: true, answers: [...g.answers, g.picks] });
export const next = (g: Game): Game => (g.done ? { ...g, index: g.index + 1, picks: [], done: false } : g);

export const placed = (c: Career, picks: readonly number[] = []): number => c.right.filter(([club], i) => picks[i] === club).length;
export const total = (g: Game): number => g.careers.reduce((n, c, i) => n + placed(c, g.answers[i]), 0);
export const max = (g: Game): number => g.careers.reduce((n, c) => n + c.right.length, 0);
