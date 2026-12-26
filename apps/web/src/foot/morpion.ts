// foot/morpion.ts — Morpion foot (pur) : deux joueurs, une grille de critères, trois vols chacun.
import type { Rng } from '../party/draw';
import type { Db } from './db';
import { fitsCell, makeGrid, type Grid } from './grid';

export const STEALS = 3;
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]] as const;

export interface Game extends Grid {
  players: string[];
  /** Qui a commencé : l'autre commence la revanche. */
  first: number;
  turn: number;
  cells: ({ by: number; id: number } | null)[];
  steals: number[];
  /** Joueurs qui ont déjà pris une case, même volée depuis. */
  used: number[];
  /** Essais ratés, « case-joueur » : les redire ne coûte rien. */
  missed: string[];
  /** Tours passés de suite : deux arrêtent la partie. */
  passes: number;
  last: { cell: number; id: number; ok: boolean } | null;
}

export function createGame(db: Db, players: string[], rng: Rng, first = 0): Game {
  return { ...makeGrid(db, rng), players, first, turn: first, cells: Array<null>(9).fill(null), steals: [STEALS, STEALS], used: [], missed: [], passes: 0, last: null };
}

/** Les cases du premier alignement, ou null. */
export const line = (g: Game): readonly number[] | null => LINES.find(([a, b, c]) => g.cells[a] && g.cells[a]!.by === g.cells[b]?.by && g.cells[a]!.by === g.cells[c]?.by) ?? null;
export const points = (g: Game): number[] => g.players.map((_, i) => g.cells.filter((c) => c?.by === i).length);
export const isOver = (g: Game): boolean => line(g) !== null || g.passes >= 2 || g.cells.every((c) => c !== null);

/** Le gagnant, ou null en cas d'égalité. */
export function winner(g: Game): number | null {
  const l = line(g);
  if (l) return g.cells[l[0]!]!.by;
  const [a, b] = points(g) as [number, number];
  return a === b ? null : a > b ? 0 : 1;
}

export const canTake = (g: Game, cell: number): boolean => !isOver(g) && (g.cells[cell] === null || (g.cells[cell]!.by !== g.turn && g.steals[g.turn]! > 0));
export const already = (g: Game, cell: number, id: number): boolean => g.used.includes(id) || g.missed.includes(`${cell}-${id}`);

export function answer(db: Db, g: Game, cell: number, id: number): Game {
  if (!canTake(g, cell) || already(g, cell, id)) return g;
  const next = { ...g, turn: 1 - g.turn, passes: 0 };
  if (!fitsCell(db, g, cell, id)) return { ...next, missed: [...g.missed, `${cell}-${id}`], last: { cell, id, ok: false } };
  return {
    ...next,
    cells: g.cells.map((c, i) => (i === cell ? { by: g.turn, id } : c)),
    steals: g.cells[cell] ? g.steals.map((n, i) => (i === g.turn ? n - 1 : n)) : g.steals,
    used: [...g.used, id],
    last: { cell, id, ok: true },
  };
}
export const pass = (g: Game): Game => (isOver(g) ? g : { ...g, turn: 1 - g.turn, passes: g.passes + 1, last: null });
