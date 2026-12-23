// ─────────────────────────────────────────────────────────────
// envers/game.ts — À l'envers (pur) : des réponses apparaissent de la plus
// rare à la plus connue ; retrouver la question parmi quatre. Plus on répond
// tôt, plus on marque.
// ─────────────────────────────────────────────────────────────
import { fisherYatesShuffle, mulberry32 } from '@hotbrain/engine';
import type { ExpressPrompt } from '../express';

export const ROUNDS = 7;
export const CLUES = 5;
export const MAX_SCORE = ROUNDS * CLUES;
type Rng = () => number;

export interface Question {
  clues: string[];
  options: string[];
  /** Indice de la bonne question dans `options`. */
  answer: number;
}

export interface Game {
  questions: Question[];
  index: number;
  /** Réponses visibles, de 1 à 5. */
  shown: number;
  /** Choix fait à cette question, ou null. */
  choice: number | null;
  points: number[];
}

/** Thème d'une question d'après son identifiant : « geo-villes-10 » → « geo-villes ». */
const family = (p: ExpressPrompt): string => p.id.split('-').slice(0, 2).join('-');

function makeQuestion(prompts: readonly ExpressPrompt[], i: number, rng: Rng): Question {
  const p = prompts[i]!;
  // Ni la question voisine de celle-ci, ni une question dont celle-ci est voisine.
  const usable = fisherYatesShuffle(prompts.flatMap((o, j) => (j === i || p.near.includes(j) || o.near.includes(i) ? [] : [o])), rng);
  const close = usable.filter((o) => family(o) === family(p)).slice(0, 1);
  const theme = usable.filter((o) => !close.includes(o) && o.id.split('-')[0] === p.id.split('-')[0]).slice(0, 1);
  const rest = usable.filter((o) => !close.includes(o) && !theme.includes(o));
  const wrong = [...close, ...theme, ...rest].slice(0, 3);
  const options = fisherYatesShuffle([p, ...wrong], rng).map((o) => o.text);
  return { clues: p.clues.map((c) => c[Math.floor(rng() * c.length)]!), options, answer: options.indexOf(p.text) };
}

export function createGame(prompts: readonly ExpressPrompt[], rng: Rng): Game {
  const order = fisherYatesShuffle(prompts.map((_, i) => i), rng).slice(0, ROUNDS);
  return { questions: order.map((i) => makeQuestion(prompts, i, rng)), index: 0, shown: 1, choice: null, points: [] };
}

export const dailyGame = (prompts: readonly ExpressPrompt[], day: number): Game => createGame(prompts, mulberry32(day * 15485863 + 11));

export const isOver = (g: Game): boolean => g.index >= g.questions.length;
export const total = (g: Game): number => g.points.reduce((a, b) => a + b, 0);
/** Points en jeu : 5 avec une seule réponse visible, 1 avec toutes. */
export const stake = (g: Game): number => CLUES + 1 - g.shown;

export function reveal(g: Game): Game {
  return isOver(g) || g.choice !== null || g.shown >= CLUES ? g : { ...g, shown: g.shown + 1 };
}

export function choose(g: Game, choice: number): Game {
  if (isOver(g) || g.choice !== null) return g;
  return { ...g, choice, points: [...g.points, choice === g.questions[g.index]!.answer ? stake(g) : 0] };
}

export function next(g: Game): Game {
  return g.choice === null ? g : { ...g, index: g.index + 1, shown: 1, choice: null };
}
