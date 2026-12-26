// ─────────────────────────────────────────────────────────────
// foot/passe.ts — Une-deux (pur) : relier deux joueurs de coéquipier en
// coéquipier, seul ; ou à plusieurs, citer chacun son tour un coéquipier du dernier nommé.
// ─────────────────────────────────────────────────────────────
import { pick, type Rng } from '../party/draw';
import { sharedClub, type Db, type Player } from './db';

/** Départ, arrivée et relances : parmi les plus connus. */
const STARS = 150;
/** Les intermédiaires de notre chaîne restent trouvables. */
const FINDABLE = 700;

// ── Graphe des coéquipiers ──

/** Club où les deux se sont vraiment croisés : l'un parti l'année où l'autre arrive ne suffit pas. */
function sureClub(a: Player, b: Player): number | null {
  if (a.id === b.id) return null;
  for (const [club, from, to] of a.clubs) if (b.clubs.some(([c, f, t]) => c === club && Math.max(f, from) < Math.min(t, to))) return club;
  return null;
}
/** Club commun à afficher ; au joueur, on laisse le bénéfice du doute : année de passage, ou dates inconnues entre joueurs d'une même époque. */
export function common(a: Player, b: Player): number | null {
  const sure = sureClub(a, b) ?? sharedClub(a, b);
  if (sure !== null || a.id === b.id || Math.abs(a.born - b.born) > 12) return sure;
  return a.clubs.find(([club, from]) => b.clubs.some(([c, f]) => c === club && (from === 0 || f === 0)))?.[0] ?? null;
}

interface Graph {
  /** Rang de notoriété de chaque joueur. */
  rank: ReadonlyMap<number, number>;
  clubs: ReadonlyMap<number, Player[]>;
  /** Coéquipiers sûrs entre joueurs trouvables. */
  known: ReadonlyMap<number, Player[]>;
}
const graphs = new WeakMap<Db, Graph>();
/** Construit une seule fois par base. */
function graph(db: Db): Graph {
  let g = graphs.get(db);
  if (!g) {
    const byClub = (players: readonly Player[]): Map<number, Player[]> => {
      const clubs = new Map<number, Player[]>();
      for (const p of players) {
        for (const c of new Set(p.clubs.map(([id]) => id))) {
          if (!clubs.has(c)) clubs.set(c, []);
          clubs.get(c)!.push(p);
        }
      }
      return clubs;
    };
    const findable = db.players.slice(0, FINDABLE);
    const clubs = byClub(findable);
    g = { rank: new Map(db.players.map((p, i) => [p.id, i])), clubs: byClub(db.players), known: new Map(findable.map((p) => [p.id, matesIn(clubs, p, sureClub)])) };
    graphs.set(db, g);
  }
  return g;
}

function matesIn(clubs: Graph['clubs'], p: Player, link: (a: Player, b: Player) => number | null): Player[] {
  return [...new Set(p.clubs.flatMap(([c]) => clubs.get(c)!))].filter((q) => link(p, q) !== null);
}

/** Parcours en largeur depuis `from` : distance de chacun et, parmi les chaînes les plus courtes, celle des joueurs les plus connus. */
function explore(db: Db, from: Player, depth: number): Map<number, { dist: number; sum: number; prev: Player | null }> {
  const { rank, known } = graph(db);
  const seen = new Map([[from.id, { dist: 0, sum: 0, prev: null as Player | null }]]);
  let edge = [from];
  for (let dist = 1; dist <= depth && edge.length; dist++) {
    const next: Player[] = [];
    for (const p of edge) {
      const sum = seen.get(p.id)!.sum + rank.get(p.id)!;
      for (const q of known.get(p.id)!) {
        const old = seen.get(q.id);
        if (!old) next.push(q);
        if (!old || (old.dist === dist && old.sum > sum)) seen.set(q.id, { dist, sum, prev: p });
      }
    }
    edge = next;
  }
  return seen;
}

/** Vrai si on peut relier les deux avec moins de `links` passes (3 ou 4), même par des inconnus ou des dates limites. */
function shorter(db: Db, from: Player, to: Player, links: number): boolean {
  const { clubs } = graph(db);
  const a = matesIn(clubs, from, common);
  const b = matesIn(clubs, to, common);
  return a.includes(to) || a.some((p) => b.includes(p)) || (links > 3 && a.some((p) => b.some((q) => common(p, q) !== null)));
}

function path(db: Db, seen: ReturnType<typeof explore>, to: number): number[] {
  const out = [to];
  for (let p = seen.get(to)?.prev; p; p = seen.get(p.id)!.prev) out.unshift(p.id);
  return out;
}

// ── Seul ──

export const MISSES = 5;

export interface Game {
  to: number;
  /** Du joueur de départ au dernier nommé, l'arrivée comprise quand c'est gagné. */
  chain: number[];
  /** Une des chaînes les plus courtes. */
  best: number[];
  /** Erreurs : dernier de la chaîne, joueur proposé. */
  misses: [last: number, id: number][];
  quit: boolean;
}

export function createGame(db: Db, rng: Rng): Game {
  const stars = db.players.slice(0, STARS);
  for (let i = 0; i < 500; i++) {
    const from = stars[pick(stars.length, rng)]!;
    const seen = explore(db, from, 4);
    const goals = stars.filter((p) => (seen.get(p.id)?.dist ?? 0) >= 3);
    if (!goals.length) continue;
    const to = goals[pick(goals.length, rng)]!;
    const best = path(db, seen, to.id);
    if (shorter(db, from, to, best.length - 1)) continue;
    return { to: to.id, chain: [from.id], best, misses: [], quit: false };
  }
  throw new Error('aucune chaîne');
}

export const isWon = (g: Game): boolean => g.chain.at(-1) === g.to;
export const isOver = (g: Game): boolean => isWon(g) || g.quit || g.misses.length >= MISSES;

/** Ajoute un maillon ; un coéquipier de l'arrivée termine la chaîne. Rend la même partie si c'est déjà proposé. */
export function pass(db: Db, g: Game, id: number): Game {
  const last = g.chain.at(-1)!;
  if (isOver(g) || g.chain.includes(id) || g.misses.some(([l, m]) => l === last && m === id)) return g;
  const p = db.byId.get(id)!;
  if (common(db.byId.get(last)!, p) === null) return { ...g, misses: [...g.misses, [last, id]] };
  const chain = [...g.chain, id];
  return { ...g, chain: id !== g.to && common(p, db.byId.get(g.to)!) !== null ? [...chain, g.to] : chain };
}
export const back = (g: Game): Game => (isOver(g) || g.chain.length < 2 ? g : { ...g, chain: g.chain.slice(0, -1) });
export const giveUp = (g: Game): Game => ({ ...g, quit: true });

// ── À plusieurs ──

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
export const LIVES = 3;

export interface Duel {
  players: string[];
  lives: number[];
  turn: number;
  /** Joueurs déjà nommés ; le dernier attend un coéquipier. */
  named: number[];
  /** Dernier coup : `id` null pour un abandon, `before` le joueur dont il fallait un coéquipier. */
  last: { player: number; id: number | null; before: number; ok: boolean } | null;
}

function star(db: Db, named: readonly number[], rng: Rng): number {
  const left = db.players.slice(0, STARS).filter((p) => !named.includes(p.id) && graph(db).known.get(p.id)!.length >= 10);
  return left[pick(left.length, rng)]!.id;
}

export const createDuel = (db: Db, players: string[], rng: Rng = Math.random): Duel => ({ players, lives: players.map(() => LIVES), turn: 0, named: [star(db, [], rng)], last: null });
export const isDuelOver = (g: Duel): boolean => g.lives.filter((n) => n > 0).length < 2;

/** Nomme un joueur, ou abandonne (`id` null). Rend la même partie si le joueur est déjà nommé. */
export function say(db: Db, g: Duel, id: number | null, rng: Rng = Math.random): Duel {
  if (isDuelOver(g) || (id !== null && g.named.includes(id))) return g;
  const before = g.named.at(-1)!;
  const ok = id !== null && common(db.byId.get(before)!, db.byId.get(id)!) !== null;
  const lives = ok ? g.lives : g.lives.map((n, i) => (i === g.turn ? n - 1 : n));
  const n = g.players.length;
  const turn = Array.from({ length: n }, (_, k) => (g.turn + 1 + k) % n).find((i) => lives[i]! > 0)!;
  return { ...g, lives, turn, named: [...g.named, ok ? id : star(db, g.named, rng)], last: { player: g.turn, id, before, ok } };
}

/** Le coéquipier le plus connu qu'on pouvait encore citer. */
export function example(db: Db, g: Duel, of: number): Player | undefined {
  const { rank, clubs } = graph(db);
  return matesIn(clubs, db.byId.get(of)!, sureClub).filter((p) => !g.named.includes(p.id)).sort((a, b) => rank.get(a.id)! - rank.get(b.id)!)[0];
}
