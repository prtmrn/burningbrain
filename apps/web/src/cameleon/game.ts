// ─────────────────────────────────────────────────────────────
// cameleon/game.ts — Le Caméléon (pur) : tous connaissent le mot de la grille,
// sauf un. Un mot chacun, un vote ; démasqué, le Caméléon peut encore gagner en
// trouvant le mot. Les points se cumulent de manche en manche.
// ─────────────────────────────────────────────────────────────
import { add, pick, type Rng } from '../party/draw';
import type { Grid } from './grids';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 10;

export interface Game {
  players: string[];
  scores: number[];
  grid: Grid;
  /** Position du mot secret dans la grille. */
  word: number;
  chameleon: number;
  /** Premier à parler. */
  first: number;
  phase: 'deal' | 'clues' | 'vote' | 'guess' | 'reveal';
  dealIndex: number;
  accused: number | null;
  guess: number | null;
}

export function createGame(players: string[], grid: Grid, scores: number[] = players.map(() => 0), rng: Rng = Math.random): Game {
  const n = players.length;
  return { players, scores, grid, word: pick(grid.words.length, rng), chameleon: pick(n, rng), first: pick(n, rng), phase: 'deal', dealIndex: 0, accused: null, guess: null };
}

export function dealNext(g: Game): Game {
  return g.dealIndex + 1 < g.players.length ? { ...g, dealIndex: g.dealIndex + 1 } : { ...g, phase: 'clues' };
}
export const speakingOrder = (g: Game): number[] => g.players.map((_, k) => (g.first + k) % g.players.length);

/** Le Caméléon gagne s'il n'est pas démasqué ou s'il trouve le mot. */
export const chameleonWins = (g: Game): boolean => g.accused !== g.chameleon || g.guess === g.word;

/** 3 points pour un Caméléon jamais démasqué, 2 s'il se rattrape, 1 à chacun des autres sinon. */
function finish(g: Game): Game {
  const scores = chameleonWins(g) ? add(g.scores, g.chameleon, g.accused === g.chameleon ? 2 : 3) : g.scores.map((s, i) => (i === g.chameleon ? s : s + 1));
  return { ...g, scores, phase: 'reveal' };
}

export function accuse(g: Game, i: number): Game {
  if (g.phase !== 'vote') return g;
  return i === g.chameleon ? { ...g, accused: i, phase: 'guess' } : finish({ ...g, accused: i });
}
export const guessWord = (g: Game, word: number): Game => (g.phase === 'guess' ? finish({ ...g, guess: word }) : g);
