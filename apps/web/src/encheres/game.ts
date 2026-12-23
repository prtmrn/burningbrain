// ─────────────────────────────────────────────────────────────
// encheres/game.ts — Les Enchères (pur) : le plus offrant doit citer autant de
// réponses qu'annoncé en 30 secondes. Les autres jugent à voix haute.
// ─────────────────────────────────────────────────────────────
import { add } from '../party/draw';

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 8;
export const ROUNDS = 6;
export const MAX_BID = 30;
export const TIME_MS = 30_000;
/** Catégories tirées pour une partie, avec six réserves pour en changer. */
export const CATEGORIES_PER_GAME = ROUNDS + 6;

export interface Game {
  players: string[];
  scores: number[];
  /** Catégories à venir ; la première est celle en cours. */
  categories: string[];
  round: number;
  phase: 'bid' | 'run' | 'result' | 'end';
  bidder: number | null;
  bid: number;
  count: number;
  /** Fin du chrono : un rechargement ne rend pas de temps. */
  endsAt: number;
}

export function createGame(players: string[], categories: string[]): Game {
  return { players, scores: players.map(() => 0), categories, round: 1, phase: 'bid', bidder: null, bid: 5, count: 0, endsAt: 0 };
}

export const canChange = (g: Game): boolean => g.phase === 'bid' && g.categories.length > ROUNDS + 1 - g.round;
export const changeCategory = (g: Game): Game => (canChange(g) ? { ...g, categories: g.categories.slice(1) } : g);
export const setBid = (g: Game, bid: number): Game => ({ ...g, bid: Math.min(MAX_BID, Math.max(1, bid)) });
export const launch = (g: Game, now: number): Game => (g.phase === 'bid' && g.bidder !== null ? { ...g, phase: 'run', count: 0, endsAt: now + TIME_MS } : g);

export const won = (g: Game): boolean => g.count >= g.bid;

/** Réussi, le plus offrant marque sa mise ; raté, chacun des autres la marque. */
export function finish(g: Game): Game {
  if (g.phase !== 'run') return g;
  const scores = won(g) ? add(g.scores, g.bidder!, g.bid) : g.scores.map((s, i) => (i === g.bidder ? s : s + g.bid));
  return { ...g, scores, phase: 'result' };
}
/** Une réponse valable de plus (ou retirée) ; la mise atteinte arrête le chrono. */
export function tally(g: Game, by: 1 | -1): Game {
  if (g.phase !== 'run') return g;
  const next = { ...g, count: Math.max(0, g.count + by) };
  return won(next) ? finish(next) : next;
}
export function nextRound(g: Game): Game {
  if (g.phase !== 'result') return g;
  if (g.round === ROUNDS) return { ...g, phase: 'end' };
  return { ...g, categories: g.categories.slice(1), round: g.round + 1, phase: 'bid', bidder: null, bid: 5, count: 0 };
}
