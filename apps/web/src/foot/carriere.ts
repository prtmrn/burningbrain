// foot/carriere.ts — La Carrière (pur) : cinq joueurs à reconnaître à leurs clubs, dévoilés un à un.
import { fisherYatesShuffle } from '@hotbrain/engine';
import type { Rng } from '../party/draw';
import type { Db, Player } from './db';
import { KNOWN, stars } from './qui';

export const ROUNDS = 5;
export const MAX_POINTS = 5;
/** Après les clubs : sélection, poste, année de naissance. */
const EXTRA = 3;

export interface Game {
  secrets: number[];
  /** Points des joueurs déjà passés. */
  points: number[];
  /** Indices visibles pour le joueur en cours. */
  shown: number;
  /** Mauvaises réponses pour le joueur en cours. */
  tried: number[];
  /** La réponse du dernier joueur est à l'écran, avant de passer au suivant. */
  answer: boolean;
}

const career = (p: Player): string => JSON.stringify(p.clubs);

export function createGame(db: Db, rng: Rng): Game {
  // Un club sans année fausserait l'ordre.
  const pool = stars(db).filter((p) => p.clubs.every(([, from]) => from > 0) && new Set(p.clubs.map(([c]) => c)).size >= 3).slice(0, KNOWN);
  const unique = [...new Map(pool.map((p) => [career(p), p.id])).values()];
  return { secrets: fisherYatesShuffle(unique, rng).slice(0, ROUNDS), points: [], shown: 1, tried: [], answer: false };
}

export const isOver = (g: Game): boolean => g.points.length === ROUNDS;
export const total = (g: Game): number => g.points.reduce((a, b) => a + b, 0);
/** Joueur à l'écran : celui dont on montre la réponse, sinon celui à trouver. */
export const current = (db: Db, g: Game): Player => db.byId.get(g.secrets[g.points.length - (g.answer ? 1 : 0)]!)!;
export const cluesOf = (p: Player): number => p.clubs.length + EXTRA;
/** Ce que vaut une bonne réponse maintenant. */
export const worth = (g: Game): number => Math.max(1, MAX_POINTS + 1 - g.shown);

const close = (g: Game, points: number): Game => ({ ...g, points: [...g.points, points], answer: g.points.length + 1 < ROUNDS });

/** Dévoile l'indice suivant ; quand il n'y en a plus, le joueur est raté. */
export function more(db: Db, g: Game): Game {
  if (g.answer || isOver(g)) return g;
  return g.shown < cluesOf(current(db, g)) ? { ...g, shown: g.shown + 1 } : close(g, 0);
}

/** Tout joueur qui a exactement les mêmes indices est accepté. */
export function fitsAll(p: Player, secret: Player): boolean {
  return p.id === secret.id || (career(p) === career(secret) && p.nation === secret.nation && p.pos === secret.pos && p.born === secret.born);
}

export function answer(db: Db, g: Game, p: Player): Game {
  if (g.answer || isOver(g) || g.tried.includes(p.id)) return g;
  if (fitsAll(p, current(db, g))) return close(g, worth(g));
  return more(db, { ...g, tried: [...g.tried, p.id] });
}

export const next = (g: Game): Game => (g.answer ? { ...g, answer: false, shown: 1, tried: [] } : g);
