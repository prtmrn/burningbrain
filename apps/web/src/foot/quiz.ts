// foot/quiz.ts — Quiz foot (pur) : dix questions à quatre choix fabriquées depuis la base.
import { fisherYatesShuffle } from '@hotbrain/engine';
import type { Lang } from '../i18n';
import type { Rng } from '../party/draw';
import { TROPHIES, catLabel, fits, playerName, type Db, type Player } from './db';
import { LEAGUES, TOP_LEAGUES, clubCats, lacks, one, playedClubs, some, stars, temptingClubs, type Round } from './rounds';

export const QUESTIONS = 10;
export const KINDS = ['club', 'won', 'nation', 'born', 'both', 'never', 'mate', 'first'] as const;
export type Kind = (typeof KINDS)[number];

/** `about` et `options` : « p:<joueur> » ou un critère de la base. */
export interface Question extends Round {
  kind: Kind;
  about: string[];
  options: string[];
}

export const refLabel = (db: Db, ref: string, lang: Lang): string => (ref[0] === 'p' ? playerName(db, Number(ref.slice(2)), lang) : catLabel(db, ref, lang));

const P = (p: Player): string => `p:${p.id}`;
type Draft = { about: string[]; right?: string | undefined; wrong: string[] };

/** Ensemble plus d'une année : l'un peut être parti l'été où l'autre arrivait. */
const mates = (p: Player, q: Player): boolean =>
  p.clubs.some(([c, f, t]) => q.clubs.some(([d, g, u]) => c === d && f > 0 && g > 0 && Math.max(f, g) < Math.min(t, u)));

function draft(db: Db, kind: Kind, rng: Rng): Draft {
  const known = stars(db, 250);
  const crowd = stars(db, 500);
  const p = one(known, rng)!;
  const peers = crowd.filter((q) => q !== p && Math.abs(q.born - p.born) <= 8);
  const clubs = clubCats(db);
  switch (kind) {
    case 'club':
      return { about: [P(p)], right: one(playedClubs(p).filter((c) => clubs.includes(c)), rng), wrong: some(temptingClubs(db, p), 3, rng) };
    case 'won': {
      const cat = `t:${one(TROPHIES, rng)}`;
      return { about: [cat], right: fits(p, cat) ? P(p) : undefined, wrong: some(peers.filter((q) => lacks(db, q, cat)), 3, rng).map(P) };
    }
    case 'nation': {
      const cats = db.cats.filter((c) => c[0] === 'n');
      const mine = `n:${p.nation}`;
      return { about: [P(p)], right: mine, wrong: some(cats.filter((c) => lacks(db, p, c)), 3, rng) };
    }
    case 'born':
      return { about: [], right: P(p), wrong: some(crowd.filter((q) => q.born - p.born >= 2 && q.born - p.born <= 8), 3, rng).map(P) };
    case 'both': {
      const [a, b] = some(playedClubs(p).filter((c) => clubs.includes(c)), 2, rng);
      if (!a || !b) return { about: [], wrong: [] };
      return { about: [a, b], right: P(p), wrong: some(peers.filter((q) => fits(q, a) !== fits(q, b)), 3, rng).map(P) };
    }
    case 'never': {
      const played = LEAGUES.filter((l) => p.tags.has(l)).map((l) => `t:${l}`);
      return { about: [P(p)], right: one(TOP_LEAGUES.map((l) => `t:${l}`).filter((c) => lacks(db, p, c)), rng), wrong: some(played, 3, rng) };
    }
    case 'mate':
      return {
        about: [P(p)],
        right: one(crowd.filter((q) => q !== p && mates(p, q)).map(P), rng),
        wrong: some(peers.filter((q) => !playedClubs(q).some((c) => fits(p, c))), 3, rng).map(P),
      };
    case 'first': {
      // Une seule arrivée par année, sinon l'ordre se discute.
      const from = new Map<string, number>();
      for (const [c, y] of p.clubs) if (clubs.includes(`c:${c}`) && y > 0 && !from.has(`c:${c}`) && ![...from.values()].includes(y)) from.set(`c:${c}`, y);
      const four = some([...from.keys()], 4, rng).sort((a, b) => from.get(a)! - from.get(b)!);
      return { about: [P(p)], right: four[0], wrong: four.slice(1) };
    }
  }
}

export function createQuiz(db: Db, rng: Rng): Question[] {
  const kinds = fisherYatesShuffle([...KINDS, 'club', 'won'] as Kind[], rng);
  const used = new Set<string>();
  return kinds.map((kind) => {
    for (;;) {
      const { about, right, wrong } = draft(db, kind, rng);
      // Ni le même sujet ni la même réponse deux fois dans la partie.
      const keys = [...about.filter((r) => r[0] !== 'c'), ...(right?.[0] === 'p' ? [right] : [])];
      if (!right || wrong.length < 3 || keys.some((k) => used.has(k))) continue;
      keys.forEach((k) => used.add(k));
      const options = fisherYatesShuffle([right, ...wrong], rng);
      return { kind, about, options, answer: options.indexOf(right) };
    }
  });
}
