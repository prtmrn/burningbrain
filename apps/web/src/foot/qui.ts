// foot/qui.ts — Qui est-ce ? (pur) : un joueur caché, chaque essai est comparé à lui.
import type { Rng } from '../party/draw';
import { TAGS, TROPHIES, type Db, type Player } from './db';

export const TRIES = 8;
/** Joueurs qui peuvent être cachés. */
export const KNOWN = 250;

export interface Game {
  secret: number;
  guesses: number[];
  gaveUp: boolean;
}

/**
 * Les plus connus pour avoir joué : la notoriété seule ferait entrer Alex Ferguson ou Viktor Orbán,
 * qui n'ont pas deux grands championnats ou trophées comme joueurs.
 */
export const stars = (db: Db): Player[] => db.players.filter((p) => p.tags.size >= 2);
/** Les clubs sans date sont rangés à la fin : ils ne disent pas où le joueur a fini. Une année inconnue vaut 0. */
export const lastClub = (p: Player): number | undefined => (p.clubs.filter(([, from]) => from > 0).at(-1) ?? p.clubs.at(-1))?.[0];

/** Un joueur parmi les plus connus. */
export function pickSecret(db: Db, rng: Rng): number {
  const pool = stars(db).slice(0, KNOWN);
  return pool[Math.floor(rng() * pool.length)]!.id;
}
export const createGame = (db: Db, rng: Rng): Game => ({ secret: pickSecret(db, rng), guesses: [], gaveUp: false });

export const found = (g: Game): boolean => g.guesses.includes(g.secret);
export const isOver = (g: Game): boolean => g.gaveUp || found(g) || g.guesses.length >= TRIES;

/** Un joueur déjà proposé ne coûte rien. */
export const guess = (g: Game, id: number): Game => (isOver(g) || g.guesses.includes(id) ? g : { ...g, guesses: [...g.guesses, id] });

export const leagues = (p: Player): string[] => [...p.tags].filter((x) => x in TAGS && !TROPHIES.includes(x));

export interface Clues {
  nation: boolean;
  pos: boolean;
  /** Le joueur caché est né la même année, avant ou après. */
  born: 'same' | 'before' | 'after';
  last: boolean;
  clubs: number[];
  leagues: string[];
}

export function clues(tried: Player, secret: Player): Clues {
  const clubs = new Set(secret.clubs.map(([c]) => c));
  return {
    nation: tried.nation === secret.nation,
    pos: tried.pos === secret.pos,
    born: tried.born === secret.born ? 'same' : secret.born < tried.born ? 'before' : 'after',
    last: lastClub(tried) === lastClub(secret),
    clubs: [...new Set(tried.clubs.map(([c]) => c))].filter((c) => clubs.has(c)),
    leagues: leagues(tried).filter((l) => secret.tags.has(l)),
  };
}
