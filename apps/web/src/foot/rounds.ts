// foot/rounds.ts — manches à choix (Quiz foot, L'Intrus, Le Vestiaire), et ce qu'on peut dire « faux » d'un joueur sans se tromper.
import { fisherYatesShuffle } from '@hotbrain/engine';
import { pick, type Rng } from '../party/draw';
import { TAGS, TROPHIES, fits, sharedClub, type Db, type Player } from './db';

export interface Round {
  /** Indice de la bonne réponse. */
  answer: number;
}
export interface Game<R extends Round> {
  rounds: R[];
  /** Indices par manche : on marque autant de points qu'il en reste à voir, plus un. */
  clues: number;
  index: number;
  shown: number;
  /** Réponse donnée à cette manche, ou null. */
  choice: number | null;
  points: number[];
}

export const start = <R extends Round>(rounds: R[], clues = 1): Game<R> => ({ rounds, clues, index: 0, shown: 1, choice: null, points: [] });
export const isOver = <R extends Round>(g: Game<R>): boolean => g.index >= g.rounds.length;
export const total = <R extends Round>(g: Game<R>): number => g.points.reduce((a, b) => a + b, 0);
export const max = <R extends Round>(g: Game<R>): number => g.rounds.length * g.clues;
export const stake = <R extends Round>(g: Game<R>): number => g.clues + 1 - g.shown;

export const reveal = <R extends Round>(g: Game<R>): Game<R> => (isOver(g) || g.choice !== null || g.shown >= g.clues ? g : { ...g, shown: g.shown + 1 });
export const choose = <R extends Round>(g: Game<R>, choice: number): Game<R> =>
  isOver(g) || g.choice !== null ? g : { ...g, choice, points: [...g.points, choice === g.rounds[g.index]!.answer ? stake(g) : 0] };
export const next = <R extends Round>(g: Game<R>): Game<R> => (g.choice === null ? g : { ...g, index: g.index + 1, shown: 1, choice: null });

// ── Tirages ──

export const LEAGUES = Object.keys(TAGS).filter((t) => !TROPHIES.includes(t));
/** Les sept premiers sont européens et connus de tous. */
export const TOP_LEAGUES = LEAGUES.slice(0, 7);
export const one = <X>(xs: readonly X[], rng: Rng): X | undefined => xs[pick(xs.length, rng)];
export const some = <X>(xs: readonly X[], n: number, rng: Rng): X[] => fisherYatesShuffle([...xs], rng).slice(0, n);
export const playedClubs = (p: Player): string[] => [...new Set(p.clubs.map(([c]) => `c:${c}`))];

/**
 * Hors tirage : deux sélections (Di Stéfano, Puskás, Diego Costa, Thiago Motta), ou aucune alors que la base en donne
 * une (surtout des entraîneurs : Mourinho, Löw, Van Gaal, Arteta, Hiddink, Ranieri, Lippi, Bojan, Emery, Flick, Allegri, Vilanova).
 */
const UNCLEAR = new Set([164546, 482931, 459707, 191885, 79983, 4462, 207431, 185572, 484534, 235068, 43304, 179172, 295610, 577384, 354529, 222924]);

/**
 * Les plus connus. Championnats et trophées de la base sont ceux des hommes : sans aucun championnat,
 * on ne sait rien d'un palmarès, et on n'en dit rien.
 */
const known = new WeakMap<Db, Player[]>();
export function stars(db: Db, n: number): Player[] {
  if (!known.has(db)) known.set(db, db.players.filter((p) => !UNCLEAR.has(p.id) && LEAGUES.some((l) => p.tags.has(l))));
  return known.get(db)!.slice(0, n);
}

/** Critères calculés une fois par base : sinon une partie met une demi-seconde à se préparer. */
const kept = new WeakMap<Db, Map<string, Set<string>>>();
function once(db: Db, key: string, cats: () => string[]): Set<string> {
  if (!kept.has(db)) kept.set(db, new Map());
  const m = kept.get(db)!;
  if (!m.has(key)) m.set(key, new Set(cats()));
  return m.get(key)!;
}

/** Clubs dont on connaît assez de joueurs : sans ce filtre, la moitié des questions tomberait sur la J.League. */
export const clubCats = (db: Db): string[] => [
  ...once(db, 'clubs', () => {
    const top = stars(db, 400);
    return db.cats.filter((c) => c[0] === 'c' && top.filter((p) => fits(p, c)).length >= 7);
  }),
];

/** Sélections d'au moins trois vainqueurs : un seul peut être une erreur, ou un titre gagné pour un autre pays. */
function winners(db: Db, tag: string): string[] {
  const won = db.players.filter((p) => p.tags.has(tag)).map((p) => `n:${p.nation}`);
  return won.filter((n) => won.filter((x) => x === n).length >= 3);
}

const NATIONAL = ['wc', 'euro', 'copa', 'can'];
/** Critère faux pour ce joueur, mais crédible. */
export function lacks(db: Db, p: Player, cat: string): boolean {
  if (fits(p, cat)) return false;
  const tag = cat.slice(2);
  // Sélection disparue ou régionale dans la base (Serbie-et-Monténégro, Catalogne) : on ne nie rien.
  if (cat[0] === 'n') return db.cats.includes(`n:${p.nation}`);
  if (cat[0] === 'c') return true;
  // Avant 1992, le championnat anglais ne s'appelait pas Premier League : la question serait un piège.
  if (tag === 'epl') return p.born >= 1970;
  // Personne n'imagine un gardien moyen avec le Ballon d'Or, ni un Allemand avec la Copa América.
  if (tag === 'ballon') return p.fame >= 80;
  return !NATIONAL.includes(tag) || once(db, tag, () => winners(db, tag)).has(`n:${p.nation}`);
}

/** Clubs où ses coéquipiers sont passés, mais pas lui. */
export function temptingClubs(db: Db, p: Player): string[] {
  const clubs = new Set(stars(db, 500).filter((q) => sharedClub(p, q) !== null).flatMap(playedClubs));
  return clubCats(db).filter((c) => clubs.has(c) && lacks(db, p, c));
}
