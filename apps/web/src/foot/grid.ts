// ─────────────────────────────────────────────────────────────
// foot/grid.ts — critères croisés (pur) : joueurs très connus, solutions par
// critère, grille 3 × 3 pour La Grille et le Morpion.
// ─────────────────────────────────────────────────────────────
import { fisherYatesShuffle } from '@hotbrain/engine';
import type { Rng } from '../party/draw';
import { fits, inLang, withAll, type Db, type Player } from './db';

/** Au-delà de ce rang, un joueur ne parle plus à tout le monde. */
const STARS = 400;
/** Un critère que moins de joueurs très connus remplissent (la plupart des clubs japonais) laisse sans idée. */
const MIN_STARS = 8;

export interface Grid {
  rows: string[];
  cols: string[];
}

interface Index {
  stars: Player[];
  cats: string[];
  starIds: Set<number>;
  byCat: Map<string, Set<number>>;
  /** Croisements déjà jugés. */
  crossed: Map<string, boolean>;
}
const indexes = new WeakMap<Db, Index>();

function index(db: Db): Index {
  let x = indexes.get(db);
  if (!x) {
    const names = new Set<string>();
    const stars: Player[] = [];
    for (const p of db.players) {
      if (stars.length === STARS) break;
      const name = inLang(p.name, 'fr');
      // Deux joueurs du même nom : on garde le plus connu, sinon on ne sait pas de qui on parle.
      // Sans deux critères au moins, sa notoriété vient d'ailleurs (Niels Bohr a été gardien de but).
      if (names.has(name) || db.cats.filter((c) => fits(p, c)).length < 2) continue;
      names.add(name);
      stars.push(p);
    }
    const byCat = new Map(db.cats.map((c) => [c, new Set<number>()]));
    for (const p of db.players) for (const c of [`n:${p.nation}`, ...p.clubs.map(([id]) => `c:${id}`), ...[...p.tags].map((t) => `t:${t}`)]) byCat.get(c)?.add(p.id);
    const cats = db.cats.filter((c) => stars.filter((p) => fits(p, c)).length >= MIN_STARS);
    x = { stars, cats, starIds: new Set(stars.map((p) => p.id)), byCat, crossed: new Map() };
    indexes.set(db, x);
  }
  return x;
}

/** Joueurs très connus, sans homonymes, du plus au moins connu. */
export const stars = (db: Db): readonly Player[] => index(db).stars;
/** Critères que des joueurs très connus remplissent en nombre. */
export const knownCats = (db: Db): readonly string[] => index(db).cats;

/** Le croisement a-t-il assez de solutions, dont des connues, sans être une évidence (« Real Madrid » et « Liga ») ? */
function crosses(db: Db, a: string, b: string): boolean {
  const { byCat, starIds, crossed } = index(db);
  const key = `${a}|${b}`;
  let ok = crossed.get(key);
  if (ok === undefined) {
    const [small, big] = [byCat.get(a)!, byCat.get(b)!].sort((x, y) => x.size - y.size) as [Set<number>, Set<number>];
    const both = [...small].filter((id) => big.has(id));
    ok = both.length >= 5 && both.length <= 0.8 * small.size && both.filter((id) => starIds.has(id)).length >= 2;
    crossed.set(key, ok);
  }
  return ok;
}

export function makeGrid(db: Db, rng: Rng): Grid {
  const count = (cats: string[], kind: string): number => cats.filter((c) => c[0] === kind).length;
  for (let k = 0; k < 5000; k++) {
    const pool = fisherYatesShuffle(knownCats(db), rng);
    const rows = pool.slice(0, 3);
    const all = [...rows];
    for (const c of pool.slice(3)) {
      if (all.length === 6) break;
      if (count(all, c[0]!) < 3 && rows.every((r) => crosses(db, r, c))) all.push(c);
    }
    // Au plus trois critères d'une même sorte sur six ; des trois sortes.
    if (all.length === 6 && ['c', 'n', 't'].every((kind) => count(all, kind) >= 1)) return { rows, cols: all.slice(3) };
  }
  throw new Error('foot/grid : aucune grille possible avec cette base');
}

/** Les deux critères de la case `i` (0 à 8, ligne par ligne). */
export const cellCats = (g: Grid, i: number): [string, string] => [g.rows[Math.floor(i / 3)]!, g.cols[i % 3]!];
export const fitsCell = (db: Db, g: Grid, i: number, id: number): boolean => cellCats(g, i).every((c) => fits(db.byId.get(id)!, c));
/** Les plus connus qui convenaient à la case, hors joueurs déjà placés. */
export const ideas = (db: Db, g: Grid, i: number, used: readonly number[]): Player[] => withAll(db, cellCats(g, i)).filter((p) => !used.includes(p.id)).slice(0, 2);
