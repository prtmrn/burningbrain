// foot/mercato.ts — Le Mercato (pur) : un club de départ, un club d'arrivée, une année. Qui a été transféré ? Trois essais, un indice après chaque raté.
import { fisherYatesShuffle } from '@hotbrain/engine';
import type { Rng } from '../party/draw';
import type { Db, Player } from './db';
import { clubCats, stars } from './rounds';

export const TRANSFERS = 6;
export const TRIES = 3;

export interface Transfer {
  player: number;
  from: number;
  to: number;
  year: number;
}
export interface Game {
  transfers: Transfer[];
  index: number;
  /** Essais ratés sur ce transfert ; null pour un indice demandé. */
  missed: (number | null)[];
  /** Joueur montré à la fin de la manche : celui qu'on a trouvé, ou le nôtre. */
  shown: number | null;
  points: number[];
}

/** Départs nets : le contrat finit l'année où l'autre commence, ce qui écarte presque tous les prêts. */
export const moves = (p: Player): Transfer[] =>
  p.clubs.slice(1).flatMap(([to, year], i) => {
    const [from, , end] = p.clubs[i]!;
    return from !== to && year > 0 && end === year ? [{ player: p.id, from, to, year }] : [];
  });

/** Un autre joueur a pu faire le même trajet ; à un an près, on l'accepte. */
export const made = (p: Player, t: Transfer): boolean =>
  p.clubs.some(([from, start, end]) => from === t.from && start > 0 && Math.abs(end - t.year) <= 1 && p.clubs.some(([to, year]) => to === t.to && Math.abs(year - t.year) <= 1));

export function createGame(db: Db, rng: Rng): Game {
  const clubs = new Set(clubCats(db).map((c) => Number(c.slice(2))));
  const transfers: Transfer[] = [];
  for (const p of fisherYatesShuffle(stars(db, 250), rng)) {
    const move = fisherYatesShuffle(moves(p).filter((t) => clubs.has(t.from) && clubs.has(t.to) && t.year >= 1992), rng)[0];
    if (move) transfers.push(move);
    if (transfers.length === TRANSFERS) break;
  }
  return { transfers, index: 0, missed: [], shown: null, points: [] };
}

export const isOver = (g: Game): boolean => g.index >= g.transfers.length;
export const total = (g: Game): number => g.points.reduce((a, b) => a + b, 0);
export const stake = (g: Game): number => TRIES - g.missed.length;

/** Propose un joueur, ou demande un indice (`id` null) : il coûte autant qu'une erreur. */
export function guess(db: Db, g: Game, id: number | null): Game {
  if (isOver(g) || g.shown !== null || (id !== null && g.missed.includes(id))) return g;
  const t = g.transfers[g.index]!;
  if (id !== null && made(db.byId.get(id)!, t)) return { ...g, shown: id, points: [...g.points, stake(g)] };
  const missed = [...g.missed, id];
  return missed.length < TRIES ? { ...g, missed } : { ...g, missed, shown: t.player, points: [...g.points, 0] };
}
export const next = (g: Game): Game => (g.shown === null ? g : { ...g, index: g.index + 1, missed: [], shown: null });
