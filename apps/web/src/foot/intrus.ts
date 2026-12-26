// foot/intrus.ts — L'Intrus (pur) : quatre joueurs sur cinq ont un point commun.
import { fisherYatesShuffle } from '@hotbrain/engine';
import type { Rng } from '../party/draw';
import { TROPHIES, fits, type Db, type Player } from './db';
import { TOP_LEAGUES, clubCats, lacks, one, some, stars, type Round } from './rounds';

export interface Odd extends Round {
  /** Ce que les quatre autres ont tous. L'intrus n'a pas le dernier critère. */
  link: string[];
  players: number[];
}

/** Une manche par genre de lien : sélection, club, trophée, sélection et trophée, championnat. */
const ROUNDS = ['n', 'c', 't', 'c', 'nt', 'l', 'c', 'nt'] as const;

const traits = (p: Player): Set<string> => new Set([`pos:${p.pos}`, `n:${p.nation}`, ...p.clubs.map(([c]) => `c:${c}`), ...[...p.tags].map((t) => `t:${t}`)]);

/** Joueurs qu'on peut écarter parce que les quatre autres partagent un club, une sélection, un championnat, un trophée ou un poste. */
export function oddOnes(five: readonly Player[]): Set<Player> {
  const all = five.map(traits);
  const out = new Set<Player>();
  for (const t of new Set(all.flatMap((s) => [...s]))) {
    const without = five.filter((_, i) => !all[i]!.has(t));
    if (without.length === 1) out.add(without[0]!);
  }
  return out;
}

export function createIntrus(db: Db, rng: Rng): Odd[] {
  const known = stars(db, 400);
  const used = new Set<number>();
  const links = new Set<string>();
  const cats = (kind: string): string[] => (kind === 'c' ? clubCats(db) : db.cats.filter((c) => c[0] === kind));
  return ROUNDS.map((kind) => {
    for (;;) {
      const tag = (from: readonly string[]): string => `t:${one(from, rng)}`;
      const link = kind === 'nt' ? [one(cats('n'), rng)!, tag(['wc', 'euro', 'copa', 'can', 'ucl'])] : [kind === 'l' ? tag(TOP_LEAGUES) : kind === 't' ? tag(TROPHIES) : one(cats(kind), rng)!];
      const last = link.at(-1)!;
      if (links.has(link.join())) continue;
      const free = known.filter((p) => !used.has(p.id) && link.slice(0, -1).every((c) => fits(p, c)));
      const four = some(free.filter((p) => fits(p, last)), 4, rng);
      if (four.length < 4) continue;
      const odd = one(free.filter((p) => lacks(db, p, last) && four.some((q) => Math.abs(q.born - p.born) <= 6)), rng);
      if (!odd) continue;
      const five = fisherYatesShuffle([...four, odd], rng);
      if (oddOnes(five).size > 1) continue;
      five.forEach((p) => used.add(p.id));
      links.add(link.join());
      return { link, players: five.map((p) => p.id), answer: five.indexOf(odd) };
    }
  });
}
