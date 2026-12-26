// foot/mines.ts — Terrain miné (pur) : vingt joueurs, garder ceux qui vont avec la consigne, trois vies.
import { fisherYatesShuffle } from '@hotbrain/engine';
import { pick, type Rng } from '../party/draw';
import { fits, type Db, type Player } from './db';
import { knownCats, stars } from './grid';

export const SIZE = 20;
export const LIVES = 3;
const MIN_GOOD = 8;
const MAX_GOOD = 12;

export interface Game {
  /** Un ou deux critères, à remplir tous. */
  cats: string[];
  board: number[];
  good: number[];
  picked: number[];
}

export function createGame(db: Db, rng: Rng): Game {
  const known = stars(db);
  const wanted = 1 + pick(2, rng);
  for (let k = 0; k < 5000; k++) {
    const cats = fisherYatesShuffle(knownCats(db), rng).slice(0, wanted);
    const right = known.filter((p) => cats.every((c) => fits(p, c)));
    if (right.length < MIN_GOOD) continue;
    // Un critère qui contient l'autre (« Real Madrid » et « Liga ») n'en fait qu'un.
    if (cats.length === 2 && cats.some((c) => known.filter((p) => fits(p, c)).length === right.length)) continue;
    const good = fisherYatesShuffle(right, rng).slice(0, MIN_GOOD + pick(MAX_GOOD - MIN_GOOD + 1, rng));
    const bad = traps(known, cats, good);
    if (bad.length < SIZE - good.length) continue;
    const board = fisherYatesShuffle([...good, ...fisherYatesShuffle(bad, rng).slice(0, SIZE - good.length)], rng);
    return { cats, board: board.map((p) => p.id), good: good.map((p) => p.id), picked: [] };
  }
  throw new Error('foot/mines : aucune consigne possible avec cette base');
}

/** Mauvais joueurs plausibles : un critère sur deux, sinon ceux qui partagent le plus de clubs ou de sélections avec les bons. */
function traps(known: readonly Player[], cats: readonly string[], good: readonly Player[]): Player[] {
  const wrong = known.filter((p) => !cats.every((c) => fits(p, c)));
  if (cats.length === 2) return wrong.filter((p) => cats.some((c) => fits(p, c)));
  const links = new Map(wrong.map((p) => [p, good.filter((q) => q.nation === p.nation || q.clubs.some(([c]) => p.clubs.some(([d]) => c === d))).length]));
  return wrong.filter((p) => links.get(p)! > 0).sort((a, b) => links.get(b)! - links.get(a)!).slice(0, 40);
}

export const hits = (g: Game): number[] => g.picked.filter((id) => g.good.includes(id));
export const lives = (g: Game): number => LIVES - (g.picked.length - hits(g).length);
export const won = (g: Game): boolean => hits(g).length === g.good.length;
export const isOver = (g: Game): boolean => won(g) || lives(g) <= 0;
export const touch = (g: Game, id: number): Game => (isOver(g) || g.picked.includes(id) || !g.board.includes(id) ? g : { ...g, picked: [...g.picked, id] });
