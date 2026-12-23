// ─────────────────────────────────────────────────────────────
// definition/game.ts — Fausse définition (pur) : chacun invente la définition
// d'un mot rare, puis vote en secret pour celle qu'il croit vraie.
// ─────────────────────────────────────────────────────────────
import { fisherYatesShuffle } from '@hotbrain/engine';
import { add, type Rng } from '../party/draw';
import type { RareWord } from './words';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 8;
export const ROUNDS = 3;
/** Mots tirés pour une partie, avec cinq réserves pour en changer. */
export const WORDS_PER_GAME = ROUNDS + 5;
/** Auteur de la vraie définition. */
export const TRUTH = -1;

export interface Game {
  players: string[];
  scores: number[];
  /** Mots à venir ; le premier est celui en cours. */
  words: RareWord[];
  round: number;
  phase: 'write' | 'vote' | 'reveal' | 'end';
  /** Joueur qui a le téléphone. */
  turn: number;
  defs: string[];
  /** Auteurs dans l'ordre d'affichage, TRUTH pour la vraie. */
  order: number[];
  votes: number[];
}

export function createGame(players: string[], words: RareWord[]): Game {
  return { players, scores: players.map(() => 0), words, round: 1, phase: 'write', turn: 0, defs: [], order: [], votes: [] };
}

export const definition = (g: Game, author: number): string => (author === TRUTH ? g.words[0]![1] : g.defs[author]!);

/** Même présentation que la vraie : une majuscule, pas de point final. */
export function tidy(text: string): string {
  const s = text.trim().replace(/\s+/g, ' ').replace(/[.\s]+$/, '');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export const canChange = (g: Game): boolean => g.phase === 'write' && g.turn === 0 && g.words.length > ROUNDS + 1 - g.round;
export const changeWord = (g: Game): Game => (canChange(g) ? { ...g, words: g.words.slice(1) } : g);

export function write(g: Game, text: string, rng: Rng = Math.random): Game {
  const def = tidy(text);
  if (g.phase !== 'write' || def === '') return g;
  const defs = [...g.defs, def];
  if (defs.length < g.players.length) return { ...g, defs, turn: g.turn + 1 };
  return { ...g, defs, turn: 0, phase: 'vote', order: fisherYatesShuffle([TRUTH, ...g.players.map((_, i) => i)], rng) };
}

/** 2 points à qui trouve la vraie, 1 point à l'auteur d'une fausse par joueur piégé. */
export function vote(g: Game, author: number): Game {
  if (g.phase !== 'vote' || author === g.turn || !g.order.includes(author)) return g;
  const next = { ...g, votes: [...g.votes, author], scores: author === TRUTH ? add(g.scores, g.turn, 2) : add(g.scores, author, 1) };
  return next.votes.length < g.players.length ? { ...next, turn: g.turn + 1 } : { ...next, phase: 'reveal' };
}

export function nextRound(g: Game): Game {
  if (g.phase !== 'reveal') return g;
  if (g.round === ROUNDS) return { ...g, phase: 'end' };
  return { ...g, words: g.words.slice(1), round: g.round + 1, phase: 'write', turn: 0, defs: [], order: [], votes: [] };
}
