// foot/chauffe.ts — Tu chauffes (pur) : un joueur secret, chaque essai donne son rang de proximité.
import type { Rng } from '../party/draw';
import { TROPHIES, sharedClub, type Db, type Player } from './db';
import { pickSecret } from './qui';

const HOT = 100;
const WARM = 1000;

export interface Game {
  secret: number;
  tries: { id: number; hint?: true }[];
  gaveUp: boolean;
}

export const createGame = (db: Db, rng: Rng): Game => ({ secret: pickSecret(db, rng), tries: [], gaveUp: false });

/** Points communs entre deux joueurs : avoir joué ensemble compte le plus. */
export function closeness(a: Player, b: Player): number {
  const clubs = new Set(b.clubs.map(([c]) => c));
  let score = sharedClub(a, b) === null ? 0 : 14;
  for (const c of new Set(a.clubs.map(([id]) => id))) if (clubs.has(c)) score += 10;
  for (const x of a.tags) if (b.tags.has(x)) score += TROPHIES.includes(x) ? 3 : 4;
  if (a.nation === b.nation) score += 12;
  if (a.pos === b.pos) score += 6;
  return score + Math.max(0, 8 - Math.abs(a.born - b.born));
}

/** Tous les joueurs, du plus proche (le secret) au plus lointain ; à égalité, le plus connu d'abord. */
export function ranking(db: Db, secret: number): number[] {
  const s = db.byId.get(secret)!;
  return db.players
    .map((p) => ({ id: p.id, score: p.id === secret ? Infinity : closeness(p, s) }))
    .sort((a, b) => (a.score === b.score ? 0 : b.score - a.score))
    .map((x) => x.id);
}

export const heat = (rank: number): 'hot' | 'warm' | 'cold' => (rank <= HOT ? 'hot' : rank <= WARM ? 'warm' : 'cold');
export const found = (g: Game): boolean => g.tries.some((x) => x.id === g.secret);
export const isOver = (g: Game): boolean => g.gaveUp || found(g);
export const guess = (g: Game, id: number): Game => (isOver(g) || g.tries.some((x) => x.id === id) ? g : { ...g, tries: [...g.tries, { id }] });

/** Le joueur le plus connu deux à quatre fois plus proche que le meilleur essai, jamais le secret. Null s'il n'y en a plus. */
export function hint(db: Db, g: Game, order: readonly number[]): Game | null {
  const best = Math.min(HOT * 8, ...g.tries.map((x) => order.indexOf(x.id) + 1));
  const near = order.slice(Math.max(1, Math.ceil(best / 4) - 1), Math.ceil(best / 2));
  if (isOver(g) || !near.length) return null;
  const id = near.reduce((a, b) => (db.byId.get(b)!.fame > db.byId.get(a)!.fame ? b : a));
  return { ...g, tries: [...g.tries, { id, hint: true }] };
}
export const hints = (g: Game): number => g.tries.filter((x) => x.hint).length;
