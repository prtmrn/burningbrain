// ─────────────────────────────────────────────────────────────
// onde/game.ts — Même longueur d'onde (pur) : un guide voit la cible cachée sur
// une échelle et donne un indice ; les autres placent ensemble le curseur.
// Tout le groupe marque les mêmes points.
// ─────────────────────────────────────────────────────────────
import { pick, type Rng } from '../party/draw';
import type { Scale } from './scales';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;
export const MAX_POINTS = 4;
/** Écart maximal avec la cible pour 4, 3, 2 puis 1 point. */
export const BANDS = [4, 10, 17, 25] as const;

export interface Game {
  players: string[];
  /** Échelles à venir ; la première est celle en cours, les réserves servent à en changer. */
  scales: Scale[];
  target: number;
  cursor: number;
  points: number[];
  phase: 'secret' | 'guess' | 'reveal' | 'end';
}

/** Chacun est guide une fois, deux fois dans les petits groupes. */
export const roundsFor = (players: number): number => (players < 6 ? players * 2 : players);
/** Échelles à tirer pour une partie, avec six réserves. */
export const scalesFor = (players: number): number => roundsFor(players) + 6;

const aim = (rng: Rng): number => 5 + pick(91, rng);

export function createGame(players: string[], scales: Scale[], rng: Rng = Math.random): Game {
  return { players, scales, target: aim(rng), cursor: 50, points: [], phase: 'secret' };
}

export const guide = (g: Game): string => g.players[g.points.length % g.players.length]!;
export const pointsAt = (target: number, cursor: number): number => {
  const i = BANDS.findIndex((b) => Math.abs(target - cursor) <= b);
  return i < 0 ? 0 : MAX_POINTS - i;
};
export const gained = (g: Game): number => pointsAt(g.target, g.cursor);
export const canChange = (g: Game): boolean => g.phase === 'secret' && g.scales.length > roundsFor(g.players.length) - g.points.length;

export const changeScale = (g: Game): Game => (canChange(g) ? { ...g, scales: g.scales.slice(1) } : g);

export function next(g: Game, rng: Rng = Math.random): Game {
  if (g.phase !== 'reveal') return g;
  const points = [...g.points, gained(g)];
  if (points.length === roundsFor(g.players.length)) return { ...g, points, phase: 'end' };
  return { ...g, points, scales: g.scales.slice(1), target: aim(rng), cursor: 50, phase: 'secret' };
}
export const total = (g: Game): number => g.points.reduce((a, b) => a + b, 0);
