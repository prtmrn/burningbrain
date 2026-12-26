// foot/encheres.ts — Enchères foot (pur) : « j'en cite 7 ». Le suivant monte, ou met au défi ; il faut alors les citer dans le temps.
import { add, pick, type Rng } from '../party/draw';
import { withAll, type Db, type Player } from './db';
import { drawSubject } from './sujets';

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 8;
export const ROUNDS = 5;
export const MAX_BID = 15;
/** Deux fois plus de réponses que la mise maximum. */
const ANSWERS: readonly [number, number] = [30, 500];
export const timeFor = (bid: number): number => 15_000 + bid * 8_000;

export interface Game {
  /** Distingue deux parties : les chronos sont retenus par défi. */
  id: number;
  players: string[];
  scores: number[];
  round: number;
  cats: string[];
  /** Sujets déjà tombés. */
  seen: string[];
  /** Qui a ouvert la manche. */
  starter: number;
  turn: number;
  bid: number;
  bidder: number | null;
  /** Celui qui n'y croit pas. */
  doubter: number | null;
  phase: 'bid' | 'prove' | 'result' | 'end';
  found: number[];
  miss: number | null;
}

function subject(db: Db, seen: readonly string[], rng: Rng): string[] {
  for (;;) {
    const cats = drawSubject(db, rng, ...ANSWERS);
    if (!seen.includes(cats.join())) return cats;
  }
}

export function createGame(db: Db, players: string[], rng: Rng = Math.random): Game {
  const starter = pick(players.length, rng);
  const cats = subject(db, [], rng);
  return { id: pick(1e9, rng), players, scores: players.map(() => 0), round: 1, cats, seen: [cats.join()], starter, turn: starter, bid: 0, bidder: null, doubter: null, phase: 'bid', found: [], miss: null };
}

const nextTo = (g: Game, i: number): number => (i + 1) % g.players.length;
export const isOver = (g: Game): boolean => g.phase === 'end';
export const won = (g: Game): boolean => g.found.length >= g.bid;

export const raise = (g: Game, bid: number): Game => (g.phase !== 'bid' || bid <= g.bid || bid > MAX_BID ? g : { ...g, bid, bidder: g.turn, turn: nextTo(g, g.turn) });
export const doubt = (g: Game): Game => (g.phase !== 'bid' || g.bidder === null ? g : { ...g, phase: 'prove', doubter: g.turn, turn: g.bidder });

/** La mise va à celui qui avait raison. Le prochain à ouvrir lance la suite. */
export function finish(g: Game): Game {
  if (g.phase !== 'prove') return g;
  return { ...g, phase: 'result', scores: add(g.scores, won(g) ? g.bidder! : g.doubter!, g.bid), turn: nextTo(g, g.starter) };
}
export function name(db: Db, g: Game, id: number): Game {
  if (g.phase !== 'prove' || g.found.includes(id)) return g;
  if (!withAll(db, g.cats).includes(db.byId.get(id)!)) return { ...g, miss: id };
  const next = { ...g, found: [...g.found, id], miss: null };
  return won(next) ? finish(next) : next;
}
export function nextRound(db: Db, g: Game, rng: Rng = Math.random): Game {
  if (g.phase !== 'result') return g;
  if (g.round === ROUNDS) return { ...g, phase: 'end' };
  const cats = subject(db, g.seen, rng);
  const starter = nextTo(g, g.starter);
  return { ...g, round: g.round + 1, cats, seen: [...g.seen, cats.join()], starter, turn: starter, bid: 0, bidder: null, doubter: null, phase: 'bid', found: [], miss: null };
}
/** Des réponses connues que personne n'a données. */
export const ideas = (db: Db, g: Game): Player[] => withAll(db, g.cats).filter((p) => !g.found.includes(p.id)).slice(0, 6);
