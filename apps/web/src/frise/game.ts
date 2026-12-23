// ─────────────────────────────────────────────────────────────
// frise/game.ts — La Frise (pur) : placer chaque événement parmi ceux déjà
// posés. Trois erreurs éliminent. Seul, ou chacun son tour sur la même frise.
// ─────────────────────────────────────────────────────────────
import { fisherYatesShuffle, mulberry32 } from '@hotbrain/engine';
import type { Rng } from '../party/draw';
import { EVENTS } from './events';

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
export const LIVES = 3;
export const SOLO_CARDS = 15;
const CARDS_EACH = 6;

export interface Game {
  /** Un nom par joueur ; un seul nom vide en solo. */
  players: string[];
  points: number[];
  errors: number[];
  turn: number;
  /** Événements à venir ; le premier est à placer. */
  deck: number[];
  /** Événements posés, du plus ancien au plus récent. */
  line: number[];
  /** Dernier placement. */
  last: { event: number; ok: boolean; player: number } | null;
}

const year = (i: number): number => EVENTS[i]!.year;

export function createGame(players: string[], rng: Rng = Math.random): Game {
  const cards = players.length === 1 ? SOLO_CARDS : players.length * CARDS_EACH;
  const [first, ...deck] = fisherYatesShuffle(EVENTS.map((_, i) => i), rng).slice(0, cards + 1);
  return { players, points: players.map(() => 0), errors: players.map(() => 0), turn: 0, deck, line: [first!], last: null };
}
export const dailyGame = (day: number): Game => createGame([''], mulberry32(day * 15485863 + 23));

export const isOver = (g: Game): boolean => g.deck.length === 0 || g.errors.every((e) => e >= LIVES);

/** Pose l'événement avant la position `slot` ; faux, il va tout seul à sa place. */
export function place(g: Game, slot: number): Game {
  if (isOver(g) || slot < 0 || slot > g.line.length) return g;
  const [event, ...deck] = g.deck as [number, ...number[]];
  const y = year(event);
  const before = g.line[slot - 1];
  const after = g.line[slot];
  const ok = (before === undefined || year(before) <= y) && (after === undefined || y <= year(after));
  const right = g.line.filter((e) => year(e) <= y).length;
  const at = ok ? slot : right;
  const bump = (a: number[]): number[] => a.map((n, i) => (i === g.turn ? n + 1 : n));
  const errors = ok ? g.errors : bump(g.errors);
  // Au suivant, en sautant les joueurs éliminés.
  const n = g.players.length;
  const turn = Array.from({ length: n }, (_, k) => (g.turn + 1 + k) % n).find((i) => errors[i]! < LIVES) ?? g.turn;
  return { ...g, deck, line: [...g.line.slice(0, at), event, ...g.line.slice(at)], points: ok ? bump(g.points) : g.points, errors, turn, last: { event, ok, player: g.turn } };
}
