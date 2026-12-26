// Jeux de grille du football : chaque jour a une partie jouable, dans les trois langues.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fnv1a32, mulberry32 } from '@hotbrain/engine';
import { buildDb, catLabel, fits, withAll } from '../src/foot/db';
import { cellCats, ideas, makeGrid, stars, type Grid } from '../src/foot/grid';
import * as grille from '../src/foot/grille';
import * as loto from '../src/foot/loto';
import * as mines from '../src/foot/mines';
import * as morpion from '../src/foot/morpion';

const db = buildDb(JSON.parse(readFileSync(new URL('../public/content/foot/players.v1.json', import.meta.url), 'utf8')));
const DAYS = Array.from({ length: 60 }, (_, d) => d + 400);
const rng = (id: string, day: number) => mulberry32(fnv1a32(`foot-${id}-${day}`));
const LANGS = ['fr', 'en', 'es'] as const;

/** Un joueur différent par ensemble (couplage), ou null. */
function match(options: number[][]): number[] | null {
  const owner = new Map<number, number>();
  const seat = (i: number, seen: Set<number>): boolean =>
    options[i]!.some((id) => {
      if (seen.has(id)) return false;
      seen.add(id);
      if (owner.has(id) && !seat(owner.get(id)!, seen)) return false;
      owner.set(id, i);
      return true;
    });
  if (!options.every((_, i) => seat(i, new Set()))) return null;
  const out: number[] = [];
  for (const [id, i] of owner) out[i] = id;
  return out;
}
const solve = (g: Grid): number[] | null => match(Array.from({ length: 9 }, (_, i) => withAll(db, cellCats(g, i)).map((p) => p.id)));
const wrongFor = (g: Grid, i: number): number => db.players.find((p) => !cellCats(g, i).every((c) => fits(p, c)))!.id;

describe('grille 3 × 3', () => {
  it('60 jours : critères variés, cinq solutions dont deux connues, neuf joueurs différents', () => {
    for (const day of DAYS) {
      const g = makeGrid(db, rng('grille', day));
      expect(g).toEqual(makeGrid(db, rng('grille', day)));
      const all = [...g.rows, ...g.cols];
      expect(new Set(all).size).toBe(6);
      expect(new Set(all.map((c) => c[0])).size).toBe(3);
      for (const lang of LANGS) expect(new Set(all.map((c) => catLabel(db, c, lang))).size).toBe(6);
      for (let i = 0; i < 9; i++) {
        const ok = withAll(db, cellCats(g, i));
        expect(ok.length).toBeGreaterThanOrEqual(5);
        expect(ok.filter((p) => stars(db).includes(p)).length).toBeGreaterThanOrEqual(2);
        expect(ideas(db, g, i, [])).toHaveLength(2);
      }
      expect(solve(g)).not.toBeNull();
    }
  });
  it('rapide', () => {
    const t = performance.now();
    for (const day of DAYS) makeGrid(db, rng('vite', day));
    expect((performance.now() - t) / DAYS.length).toBeLessThan(50);
  });
});

describe('La Grille', () => {
  it('gagnée, puis perdue au chrono', () => {
    const g0 = grille.start(grille.createGame(db, rng('grille', 1)), 1000);
    const ids = solve(g0)!;
    expect(grille.answer(db, g0, 0, wrongFor(g0, 0), 2000)).toBe(g0);
    const won = ids.reduce((g, id, i) => grille.answer(db, g, i, id, 2000), g0);
    expect(grille.found(won)).toBe(9);
    expect(grille.isOver(won)).toBe(true);
    const late = grille.answer(db, g0, 0, ids[0]!, 1000 + grille.DURATION);
    expect(grille.isOver(late)).toBe(true);
    expect(grille.found(late)).toBe(0);
  });
});

describe('Morpion foot', () => {
  const g0 = morpion.createGame(db, ['Léa', 'Tom'], rng('morpion', 1));
  const ids = solve(g0)!;
  const take = (g: morpion.Game, cell: number) => morpion.answer(db, g, cell, ids[cell]!);
  it('trois alignés gagnent', () => {
    const g = [0, 3, 1, 4, 2].reduce(take, g0);
    expect(morpion.isOver(g)).toBe(true);
    expect(morpion.winner(g)).toBe(0);
  });
  it('une erreur passe la main, la redire ne coûte rien', () => {
    const bad = wrongFor(g0, 0);
    const g = morpion.answer(db, g0, 0, bad);
    expect(g.turn).toBe(1);
    expect(morpion.answer(db, g, 0, bad)).toBe(g);
  });
  it('un vol prend la case avec un autre joueur, trois fois au plus', () => {
    const g = take(g0, 0);
    expect(morpion.answer(db, g, 0, ids[0]!)).toBe(g);
    const other = withAll(db, cellCats(g0, 0)).find((p) => p.id !== ids[0])!.id;
    const stolen = morpion.answer(db, g, 0, other);
    expect(stolen.cells[0]).toEqual({ by: 1, id: other });
    expect(stolen.steals).toEqual([3, 2]);
    expect(morpion.canTake({ ...stolen, steals: [0, 2] }, 0)).toBe(false);
  });
  it('grille pleine : le plus de cases ; deux passes à égalité : personne', () => {
    // × ○ × / × ○ ○ / ○ × ×
    const full = [0, 1, 2, 4, 3, 5, 7, 6, 8].reduce(take, g0);
    expect(morpion.line(full)).toBeNull();
    expect(morpion.isOver(full)).toBe(true);
    expect(morpion.winner(full)).toBe(0);
    const tie = morpion.pass(morpion.pass(take(take(g0, 0), 1)));
    expect(morpion.isOver(tie)).toBe(true);
    expect(morpion.winner(tie)).toBeNull();
  });
});

describe('Loto foot', () => {
  it('60 jours : la carte se remplit avec le paquet, seul et à plusieurs', () => {
    for (const day of DAYS) {
      const names = Array.from({ length: 1 + (day % 4) }, (_, i) => `J${i}`);
      const g = loto.createGame(db, names, rng('loto', day));
      expect(g).toEqual(loto.createGame(db, names, rng('loto', day)));
      expect(new Set(g.card).size).toBe(loto.CELLS);
      expect(new Set(g.deck).size).toBe(40 - (40 % names.length));
      const plan = match(g.card.map((c) => g.deck.filter((id) => fits(db.byId.get(id)!, c))))!;
      expect(plan).not.toBeNull();
      let end = g;
      while (!loto.isOver(end)) end = loto.play(db, end, plan.includes(end.deck[0]!) ? plan.indexOf(end.deck[0]!) : null);
      expect(loto.points(end).reduce((a, b) => a + b)).toBe(loto.CELLS);
    }
  });
  it('perdue : toujours passer vide le paquet', () => {
    let g = loto.createGame(db, [''], rng('loto', 1));
    const cell = g.card.findIndex((c) => !fits(db.byId.get(g.deck[0]!)!, c));
    g = loto.play(db, g, cell);
    expect(g.last!.ok).toBe(false);
    while (!loto.isOver(g)) g = loto.play(db, g, null);
    expect(loto.points(g)).toEqual([0]);
  });
});

describe('Terrain miné', () => {
  it('60 jours : 20 joueurs, 8 à 12 bons, consigne juste ; gagnée et perdue', () => {
    const sizes = new Set<number>();
    for (const day of DAYS) {
      const g = mines.createGame(db, rng('mines', day));
      expect(g).toEqual(mines.createGame(db, rng('mines', day)));
      sizes.add(g.cats.length);
      expect(new Set(g.board).size).toBe(mines.SIZE);
      expect(g.good.length).toBeGreaterThanOrEqual(8);
      expect(g.good.length).toBeLessThanOrEqual(12);
      for (const id of g.board) expect(g.cats.every((c) => fits(db.byId.get(id)!, c))).toBe(g.good.includes(id));
      expect(mines.won(g.good.reduce(mines.touch, g))).toBe(true);
      const lost = g.board.filter((id) => !g.good.includes(id)).slice(0, 3).reduce(mines.touch, g);
      expect(mines.isOver(lost) && !mines.won(lost)).toBe(true);
    }
    expect(sizes.size).toBe(2);
  });
});
