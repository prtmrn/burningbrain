// foot/vestiaire.ts — Le Vestiaire (pur) : un club à deviner par cinq joueurs passés chez lui.
import { fisherYatesShuffle } from '@hotbrain/engine';
import type { Rng } from '../party/draw';
import { fits, type Db } from './db';
import { clubCats, some, stars, type Round } from './rounds';

export const CLUES = 5;
const ROUNDS = 5;

export interface Locker extends Round {
  /** Du moins au plus connu. */
  players: number[];
  clubs: string[];
}

export function createVestiaire(db: Db, rng: Rng): Locker[] {
  const known = stars(db, 400);
  const cats = clubCats(db);
  const seen = new Set<number>();
  const rounds: Locker[] = [];
  for (const club of fisherYatesShuffle([...cats], rng)) {
    if (rounds.length === ROUNDS) break;
    const five = some(known.filter((p) => fits(p, club) && !seen.has(p.id)).slice(0, 20), CLUES, rng).sort((a, b) => a.fame - b.fame || b.id - a.id);
    if (five.length < CLUES) continue;
    const common = (c: string): number => five.filter((p) => fits(p, c)).length;
    const others = fisherYatesShuffle(cats.filter((c) => c !== club && common(c) <= CLUES - 2), rng);
    // Deux clubs où certains sont aussi passés, un au hasard.
    const tempting = others.filter((c) => common(c) > 0).slice(0, 2);
    const wrong = [...tempting, ...others.filter((c) => !tempting.includes(c))].slice(0, 3);
    const clubs = fisherYatesShuffle([club, ...wrong], rng);
    five.forEach((p) => seen.add(p.id));
    rounds.push({ players: five.map((p) => p.id), clubs, answer: clubs.indexOf(club) });
  }
  return rounds;
}
