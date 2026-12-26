// foot/cinq.ts — Le Cinq (pur) : un joueur par poste ; chaque paire d'équipiers rapporte selon ce qui la lie.
import type { Rng } from '../party/draw';
import { fits, sharedClub, type Db, type Player, type Pos } from './db';
import { playedClubs, some, stars } from './rounds';

export const POSTS: readonly Pos[] = ['G', 'D', 'M', 'M', 'A'];
const OFFERS = 4;
/** En dessous, les tirages n'ont pas assez de liens pour qu'on ait de quoi choisir. */
const MIN_BEST = 12;

export interface Game {
  /** Quatre joueurs par poste. */
  offers: number[][];
  picks: number[];
}
export interface Link {
  a: number;
  b: number;
  points: 1 | 2 | 3;
  /** Club ou sélection en commun. */
  cat: string;
}

export function linkOf(a: Player, b: Player): Link | null {
  const make = (points: Link['points'], cat: string): Link => ({ a: a.id, b: b.id, points, cat });
  const together = sharedClub(a, b);
  if (together !== null) return make(3, `c:${together}`);
  const club = playedClubs(a).find((c) => fits(b, c));
  if (club) return make(2, club);
  return a.nation === b.nation ? make(1, `n:${a.nation}`) : null;
}

export function links(db: Db, team: readonly number[]): Link[] {
  const ps = team.flatMap((id) => db.byId.get(id) ?? []);
  return ps.flatMap((b, j) => ps.slice(0, j).flatMap((a) => linkOf(a, b) ?? []));
}
export const points = (ls: readonly Link[]): number => ls.reduce((n, l) => n + l.points, 0);

/** La meilleure équipe possible : les 4^5 sont essayées. */
export function best(db: Db, offers: readonly (readonly number[])[]): { team: number[]; points: number } {
  const memo = new Map<string, number>();
  const pair = (a: number, b: number): number => {
    const key = `${a}-${b}`;
    if (!memo.has(key)) memo.set(key, points(links(db, [a, b])));
    return memo.get(key)!;
  };
  let top = { team: [] as number[], points: -1 };
  const walk = (team: number[], sum: number): void => {
    if (team.length === offers.length) {
      if (sum > top.points) top = { team, points: sum };
      return;
    }
    for (const id of offers[team.length]!) walk([...team, id], team.reduce((n, o) => n + pair(o, id), sum));
  };
  walk([], 0);
  return top;
}

export function createGame(db: Db, rng: Rng): Game {
  const known = stars(db, 250);
  for (;;) {
    const drawn: Record<Pos, number[]> = { G: [], D: [], M: [], A: [] };
    for (const pos of ['G', 'D', 'M', 'A'] as const) drawn[pos] = some(known.filter((p) => p.pos === pos), OFFERS * POSTS.filter((x) => x === pos).length, rng).map((p) => p.id);
    const offers = POSTS.map((pos) => drawn[pos].splice(0, OFFERS));
    if (best(db, offers).points >= MIN_BEST) return { offers, picks: [] };
  }
}
export const isOver = (g: Game): boolean => g.picks.length === POSTS.length;
export const choose = (g: Game, id: number): Game => (!isOver(g) && g.offers[g.picks.length]!.includes(id) ? { ...g, picks: [...g.picks, id] } : g);
