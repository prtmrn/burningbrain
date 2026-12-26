// ─────────────────────────────────────────────────────────────
// foot/loto.ts — Loto foot (pur) : seize critères, des joueurs connus un par un.
// Seul, ou chacun son tour sur la même carte.
// ─────────────────────────────────────────────────────────────
import { fisherYatesShuffle } from '@hotbrain/engine';
import { pick, type Rng } from '../party/draw';
import { fits, type Db, type Player } from './db';
import { knownCats, stars } from './grid';

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 4;
export const CELLS = 16;
const DECK = 40;
const MAX_KIND: Record<string, number> = { c: 7, n: 5, t: 5 };

export interface Game {
  /** Un nom par participant ; un seul nom vide en solo. */
  players: string[];
  turn: number;
  card: string[];
  cells: ({ id: number; by: number } | null)[];
  /** Footballeurs à venir ; le premier est à placer. */
  deck: number[];
  /** Tout le paquet du départ, pour montrer à la fin ce qui convenait. */
  all: number[];
  /** Dernier coup ; `cell` null : passé. */
  last: { id: number; cell: number | null; ok: boolean } | null;
}

export function createGame(db: Db, players: string[], rng: Rng): Game {
  const card: string[] = [];
  const deck: Player[] = [];
  const drawFor = (cat: string, min: number): boolean => {
    const free = stars(db).filter((p) => fits(p, cat) && !deck.includes(p));
    if (free.length < min) return false;
    deck.push(free[pick(free.length, rng)]!);
    return true;
  };
  // Un joueur différent par case : la carte peut toujours être remplie.
  for (const cat of fisherYatesShuffle(knownCats(db), rng)) {
    if (card.length === CELLS) break;
    if (card.filter((c) => c[0] === cat[0]).length < MAX_KIND[cat[0]!]! && drawFor(cat, 5)) card.push(cat);
  }
  // Le reste du paquet va aux critères les moins servis ; autant de tours pour chacun.
  const size = DECK - (DECK % players.length);
  while (deck.length < size) {
    const served = (cat: string): number => deck.filter((p) => fits(p, cat)).length;
    if (![...card].sort((a, b) => served(a) - served(b)).some((cat) => drawFor(cat, 1))) break;
  }
  const all = fisherYatesShuffle(deck.map((p) => p.id), rng);
  return { players, turn: 0, card, cells: card.map(() => null), deck: all, all, last: null };
}

export const points = (g: Game): number[] => g.players.map((_, i) => g.cells.filter((c) => c?.by === i).length);
export const isOver = (g: Game): boolean => g.deck.length === 0 || g.cells.every((c) => c !== null);

/** Pose le joueur du moment dans une case, ou le passe (`cell` null). Dans tous les cas, au suivant. */
export function play(db: Db, g: Game, cell: number | null): Game {
  if (isOver(g) || (cell !== null && g.cells[cell] !== null)) return g;
  const id = g.deck[0]!;
  const ok = cell !== null && fits(db.byId.get(id)!, g.card[cell]!);
  return {
    ...g,
    turn: (g.turn + 1) % g.players.length,
    deck: g.deck.slice(1),
    cells: ok ? g.cells.map((c, i) => (i === cell ? { id, by: g.turn } : c)) : g.cells,
    last: { id, cell, ok },
  };
}

/** Pour une case restée vide, un joueur du paquet qui y allait et n'a pas été posé. */
export function idea(db: Db, g: Game, cell: number): number | undefined {
  return g.all.find((id) => fits(db.byId.get(id)!, g.card[cell]!) && !g.cells.some((c) => c?.id === id));
}
