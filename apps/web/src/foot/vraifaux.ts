// foot/vraifaux.ts — Vrai ou faux (pur) : soixante secondes, les séries rapportent plus, une erreur coûte cinq secondes.
import { fisherYatesShuffle } from '@hotbrain/engine';
import type { Rng } from '../party/draw';
import { TROPHIES, fits, type Db, type Player } from './db';
import { TOP_LEAGUES, clubCats, lacks, one, stars, temptingClubs } from './rounds';

export const TIME = 60_000;
export const PENALTY = 5_000;
/** Plus que ce qu'on peut lire en une minute. */
const CLAIMS = 80;

export interface Claim {
  player: number;
  cat: string;
  truth: boolean;
}
export interface Game {
  claims: Claim[];
  at: number;
  /** Fin du temps (Date.now()), null avant le départ. */
  until: number | null;
  score: number;
  streak: number;
  best: number;
  /** Affirmations ratées. */
  errors: number[];
  over: boolean;
}

function claim(db: Db, p: Player, truth: boolean, rng: Rng): Claim | null {
  const r = rng();
  const ok = (c: string): boolean => (truth ? fits(p, c) : lacks(db, p, c));
  const tags = (xs: readonly string[]): string[] => xs.map((x) => `t:${x}`).filter(ok);
  const cats = r < 0.5 ? (truth ? clubCats(db).filter(ok) : temptingClubs(db, p)) : r < 0.75 ? tags(TROPHIES) : r < 0.9 ? tags(TOP_LEAGUES) : db.cats.filter((c) => c[0] === 'n' && ok(c));
  const cat = one(cats, rng);
  return cat ? { player: p.id, cat, truth } : null;
}

export function createGame(db: Db, rng: Rng): Game {
  const claims: Claim[] = [];
  // Autant de vrai que de faux, par paquets de dix ; un joueur ne passe qu'une fois.
  let truths: boolean[] = [];
  for (const p of fisherYatesShuffle(stars(db, 300), rng)) {
    if (claims.length === CLAIMS) break;
    if (!truths.length) truths = fisherYatesShuffle(Array.from({ length: 10 }, (_, i) => i < 5), rng);
    const c = claim(db, p, truths[0]!, rng);
    if (!c) continue;
    claims.push(c);
    truths.shift();
  }
  return { claims, at: 0, until: null, score: 0, streak: 0, best: 0, errors: [], over: false };
}

export const isOver = (g: Game): boolean => g.over;
export const begin = (g: Game, now: number): Game => (g.until === null ? { ...g, until: now + TIME } : g);
export const finish = (g: Game): Game => ({ ...g, over: true });
/** Points de la prochaine bonne réponse : 1, puis 2 dès la 3e d'affilée, 3 dès la 6e. */
export const worth = (streak: number): number => (streak >= 5 ? 3 : streak >= 2 ? 2 : 1);

export function answer(g: Game, says: boolean, now: number): Game {
  if (g.over || g.until === null) return g;
  if (now >= g.until) return finish(g);
  const at = g.at + 1;
  const over = at >= g.claims.length;
  if (says !== g.claims[g.at]!.truth) return { ...g, at, over, streak: 0, until: g.until - PENALTY, errors: [...g.errors, g.at] };
  const streak = g.streak + 1;
  return { ...g, at, over, streak, best: Math.max(g.best, streak), score: g.score + worth(g.streak) };
}
