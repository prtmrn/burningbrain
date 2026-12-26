// foot/draft.ts — Le Draft (pur) : chacun compose son onze, un joueur à la fois, chaque club une seule fois par équipe. La plus titrée gagne.
import { TROPHIES, type Db, type Player, type Pos } from './db';

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 4;
export const FORMATION: Readonly<Record<Pos, number>> = { G: 1, D: 4, M: 3, A: 3 };
export const LINES = Object.keys(FORMATION) as Pos[];
export const SIZE = LINES.reduce((n, p) => n + FORMATION[p], 0);

export interface Pick {
  id: number;
  /** Club sous lequel il est choisi : il ne sert plus dans cette équipe. */
  club: number;
}
export interface Game {
  players: string[];
  turn: number;
  teams: Pick[][];
}

export const createGame = (_db: Db, players: string[]): Game => ({ players, turn: 0, teams: players.map(() => []) });
export const isOver = (g: Game): boolean => g.teams.every((t) => t.length === SIZE);

/** Titres différents gagnés : la base ne dit pas combien de fois. */
export const titles = (p: Player): string[] => TROPHIES.filter((x) => p.tags.has(x));
export const points = (db: Db, g: Game): number[] => g.teams.map((t) => t.reduce((n, { id }) => n + titles(db.byId.get(id)!).length, 0));
export const lineOf = (db: Db, team: readonly Pick[], pos: Pos): Pick[] => team.filter(({ id }) => db.byId.get(id)!.pos === pos);

export const clubsFor = (g: Game, p: Player): number[] => [...new Set(p.clubs.map(([c]) => c))].filter((c) => !g.teams[g.turn]!.some((x) => x.club === c));
/** Pourquoi ce joueur ne peut pas être pris, ou null. */
export function refusal(db: Db, g: Game, p: Player): 'taken' | 'full' | 'clubs' | null {
  if (g.teams.flat().some((x) => x.id === p.id)) return 'taken';
  if (lineOf(db, g.teams[g.turn]!, p.pos).length >= FORMATION[p.pos]) return 'full';
  return clubsFor(g, p).length ? null : 'clubs';
}

export function choose(db: Db, g: Game, id: number, club: number): Game {
  const p = db.byId.get(id)!;
  if (isOver(g) || refusal(db, g, p) !== null || !clubsFor(g, p).includes(club)) return g;
  const teams = g.teams.map((t, i) => (i === g.turn ? [...t, { id, club }] : t));
  // L'ordre s'inverse à chaque tour : le premier à choisir ne garde pas l'avantage.
  const n = teams.length;
  const count = teams.flat().length;
  const seat = count % n;
  return { ...g, teams, turn: count === n * SIZE ? g.turn : Math.floor(count / n) % 2 ? n - 1 - seat : seat };
}
