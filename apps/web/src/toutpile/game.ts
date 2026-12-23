// ─────────────────────────────────────────────────────────────
// toutpile/game.ts — Tout pile (pur) : une question chiffrée. En solo, plus on
// est près, plus on marque ; à plusieurs, le plus proche gagne la manche. Une
// réponse exacte compte double.
// ─────────────────────────────────────────────────────────────
import { fisherYatesShuffle, mulberry32 } from '@hotbrain/engine';
import type { Rng } from '../party/draw';
import { QUESTIONS } from './questions';

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 10;
export const ROUNDS = 7;
const NEAR = 5;
export const MAX_SCORE = ROUNDS * NEAR * 2;
/** Écart relatif maximal pour 5, 4, 3, 2 puis 1 point en solo. */
const STEPS = [0.05, 0.1, 0.2, 0.35, 0.5];

export interface Game {
  players: string[];
  questions: number[];
  round: number;
  /** Réponses de la manche, dans l'ordre des joueurs. */
  answers: number[];
  /** Points par manche finie, puis par joueur. */
  points: number[][];
}

export function createGame(players: string[], questions: number[]): Game {
  return { players, questions, round: 0, answers: [], points: [] };
}
export const dailyGame = (day: number): Game => soloGame(mulberry32(day * 15485863 + 37));
export const soloGame = (rng: Rng): Game => createGame([''], fisherYatesShuffle(QUESTIONS.map((_, i) => i), rng).slice(0, ROUNDS));

export const isOver = (g: Game): boolean => g.round >= g.questions.length;
export const answerOf = (g: Game, round = g.round): number => QUESTIONS[g.questions[round]!]!.answer;
/** Tout le monde a répondu : on affiche la réponse. */
export const revealed = (g: Game): boolean => g.answers.length === g.players.length;

export function pointsFor(truth: number, answers: readonly number[]): number[] {
  if (answers.length === 1) {
    const gap = Math.abs(answers[0]! - truth);
    const i = STEPS.findIndex((s) => gap <= truth * s);
    return [gap === 0 ? NEAR * 2 : i < 0 ? 0 : NEAR - i];
  }
  const best = Math.min(...answers.map((a) => Math.abs(a - truth)));
  return answers.map((a) => (Math.abs(a - truth) !== best ? 0 : best === 0 ? 2 : 1));
}

export function answer(g: Game, n: number): Game {
  if (isOver(g) || revealed(g) || !Number.isSafeInteger(n) || n < 0) return g;
  const next = { ...g, answers: [...g.answers, n] };
  return revealed(next) ? { ...next, points: [...g.points, pointsFor(answerOf(g), next.answers)] } : next;
}
export const next = (g: Game): Game => (revealed(g) && !isOver(g) ? { ...g, round: g.round + 1, answers: [] } : g);
export const totals = (g: Game): number[] => g.players.map((_, i) => g.points.reduce((sum, p) => sum + p[i]!, 0));
