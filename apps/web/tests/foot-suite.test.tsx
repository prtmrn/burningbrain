// @vitest-environment jsdom
// Plus ou moins, Le Mercato, Dans l'ordre, Les Familles foot, La Bombe foot, Enchères foot, L'Infiltré foot, Le Draft : tirages justes, règles, écrans à plusieurs.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { mulberry32, normalize } from '@hotbrain/engine';
import { buildDb, called, fits, withAll, type Player } from '../src/foot/db';
import { countSolutions, isWon, submit } from '../src/familles/game';
import { canStart, isShared } from '../src/foot/list';
import * as pm from '../src/foot/plusmoins';
import * as mercato from '../src/foot/mercato';
import * as ordre from '../src/foot/ordre';
import * as familles from '../src/foot/familles';
import * as bombe from '../src/foot/bombe';
import * as encheres from '../src/foot/encheres';
import * as draft from '../src/foot/draft';
import * as infiltre from '../src/foot/infiltre';
import { BombeTable } from '../src/components/foot/FootBombe';
import { EncheresTable } from '../src/components/foot/FootEncheres';
import { DraftTable } from '../src/components/foot/Draft';
import { InfiltreTable } from '../src/components/foot/FootInfiltre';
import type { Table } from '../src/components/foot/Morpion';

vi.mock('next/navigation', () => ({ usePathname: () => '/foot', useRouter: () => ({}) }));
const db = buildDb(JSON.parse(readFileSync(join(process.cwd(), 'public/content/foot/players.v1.json'), 'utf8')));
const get = (id: number): Player => db.byId.get(id)!;
const named = (n: string): Player => db.players.find((p) => called(p, normalize(n)))!;
const DAYS = Array.from({ length: 60 }, (_, d) => d);

describe('tirages sur 60 jours', () => {
  it('Plus ou moins : un vrai écart, une seule réponse, puis arrêt à la première erreur', () => {
    for (const d of DAYS) {
      let g = pm.createGame(db, mulberry32(d));
      expect(pm.createGame(db, mulberry32(d))).toEqual(g);
      for (const { ask, pair, answer } of g.duels) {
        const [right, wrong] = [pm.value(get(pair[answer]), ask), pm.value(get(pair[1 - answer]!), ask)];
        expect(ask === 'age' ? right < wrong : right >= wrong + 2).toBe(true);
      }
      g = pm.next(pm.choose(g, g.duels[0]!.answer));
      expect([pm.points(g), g.over]).toEqual([1, false]);
      g = pm.choose(g, (1 - g.duels[1]!.answer) as 0 | 1);
      expect([pm.points(g), g.over]).toEqual([1, true]);
    }
  });

  it('Le Mercato : six vrais départs ; trois essais, un point de moins à chaque raté', () => {
    for (const d of DAYS) {
      const g = mercato.createGame(db, mulberry32(d));
      expect(g.transfers).toHaveLength(mercato.TRANSFERS);
      for (const x of g.transfers) expect(mercato.made(get(x.player), x)).toBe(true);
    }
    let g = mercato.createGame(db, mulberry32(3));
    const wrong = db.players.filter((p) => !mercato.made(p, g.transfers[0]!));
    g = mercato.guess(db, g, wrong[0]!.id);
    expect(mercato.guess(db, g, wrong[0]!.id)).toBe(g);
    g = mercato.guess(db, mercato.guess(db, g, null), g.transfers[0]!.player);
    expect([g.points, g.shown]).toEqual([[1], g.transfers[0]!.player]);
    g = mercato.next(g);
    for (let i = 0; i < 3; i++) g = mercato.guess(db, g, null);
    expect([g.points, g.shown]).toEqual([[1, 0], g.transfers[1]!.player]);
  });

  it("Dans l'ordre : cinq carrières sans ordre discutable", () => {
    for (const d of DAYS) {
      let g = ordre.createGame(db, mulberry32(d));
      expect(g.careers).toHaveLength(ordre.CAREERS);
      for (const c of g.careers) {
        expect(c.right.length).toBeGreaterThanOrEqual(4);
        c.right.forEach(([club, year], i) => {
          expect(get(c.player).clubs.filter(([x]) => x === club)).toHaveLength(1);
          if (i) expect(year).toBeGreaterThan(c.right[i - 1]![1]);
        });
        expect(c.shown).not.toEqual(c.right.map(([x]) => x));
        for (const [club] of c.right) g = ordre.toggle(g, club);
        g = ordre.next(ordre.check(g));
      }
      expect([ordre.isOver(g), ordre.total(g)]).toEqual([true, ordre.max(g)]);
    }
  });

  it('Les Familles foot : seize joueurs, une seule solution, dans les trois langues', () => {
    for (const lang of ['fr', 'en', 'es'] as const) {
      const pool = familles.familyPool(db, lang);
      for (const d of DAYS) {
        let g = familles.createGame(db, lang, mulberry32(d));
        const chosen = g.puzzle.groups.map((x) => pool.find((f) => f.title === x.title)!);
        expect(new Set(g.puzzle.words).size).toBe(16);
        // Aucun groupe vrai mais refusé.
        for (const f of pool) if (!chosen.includes(f)) expect(f.words.filter((w) => g.puzzle.words.includes(w)).length, f.title).toBeLessThan(4);
        expect(countSolutions(g.puzzle.words, chosen)).toBe(1);
        for (const f of g.puzzle.groups) g = submit(g, f.words).game;
        expect([isWon(g), familles.points(g)]).toEqual([true, 45]);
      }
    }
  });
});

describe('règles à plusieurs', () => {
  it('La Bombe foot : un nom juste passe la bombe, un faux non, l’explosion coûte une vie', () => {
    let g = bombe.light(bombe.createGame(db, ['Ana', 'Bob'], mulberry32(1)), mulberry32(2));
    const holder = g.turn;
    const yes = db.players.filter((p) => fits(p, g.clubs[0]!));
    const no = db.players.find((p) => !fits(p, g.clubs[0]!))!;
    g = bombe.say(db, g, no.id, 20_000);
    expect([g.turn, g.last!.ok]).toEqual([holder, false]);
    g = bombe.say(db, g, yes[0]!.id, 20_000);
    expect([g.turn, g.fuse]).toEqual([1 - holder, 20_000]);
    expect(bombe.say(db, g, yes[0]!.id, 9_000)).toBe(g);
    for (let i = 0; i < 3; i++) g = bombe.explode(db, bombe.light(g));
    expect([bombe.isOver(g), g.lives[holder], g.lives[1 - holder]]).toEqual([true, 3, 0]);
    let three = bombe.light({ ...bombe.createGame(db, ['A', 'B', 'C']), lives: [2, 1, 2], turn: 1 });
    three = bombe.explode(db, three);
    expect([three.turn, bombe.isOver(three)]).toEqual([2, false]);
  });

  it('Enchères foot : la mise va à celui qui avait raison, cinq manches de sujets différents', () => {
    for (const d of DAYS) expect(withAll(db, encheres.createGame(db, ['A', 'B'], mulberry32(d)).cats).length).toBeGreaterThanOrEqual(encheres.MAX_BID * 2);
    let g = encheres.createGame(db, ['Ana', 'Bob', 'Cleo'], mulberry32(5));
    const s = g.starter;
    expect(encheres.doubt(g)).toBe(g);
    g = encheres.raise(encheres.raise(g, 1), 2);
    expect(encheres.raise(g, 2)).toBe(g);
    const [bidder, doubter] = [(s + 1) % 3, (s + 2) % 3];
    g = encheres.doubt(g);
    expect([g.phase, g.turn, g.doubter]).toEqual(['prove', bidder, doubter]);
    const lost = encheres.finish(g);
    expect(lost.scores[doubter]).toBe(2);
    const answers = withAll(db, g.cats);
    g = encheres.name(db, g, db.players.find((p) => !answers.includes(p))!.id);
    expect(g.found).toEqual([]);
    g = encheres.name(db, encheres.name(db, g, answers[0]!.id), answers[1]!.id);
    expect([g.phase, g.scores[bidder], g.turn]).toEqual(['result', 2, bidder]);
    while (!encheres.isOver(g)) g = g.phase === 'result' ? encheres.nextRound(db, g) : encheres.finish(encheres.doubt(encheres.raise(g, 1)));
    expect(new Set(g.seen).size).toBe(encheres.ROUNDS);
  });

  it('Le Draft : un club une fois par équipe, un joueur une fois pour tous, onze complets', () => {
    let g = draft.createGame(db, ['Ana', 'Bob']);
    const zidane = named('Zinedine Zidane');
    expect(draft.titles(zidane).sort()).toEqual(['ballon', 'euro', 'ucl', 'wc']);
    const juve = zidane.clubs.find(([, y]) => y === 1996)![0];
    g = draft.choose(db, g, zidane.id, juve);
    expect([g.turn, draft.points(db, g), draft.refusal(db, g, zidane)]).toEqual([1, [4, 0], 'taken']);
    expect(draft.clubsFor({ ...g, turn: 0 }, zidane)).not.toContain(juve);
    const turns = [0];
    while (!draft.isOver(g)) {
      turns.push(g.turn);
      const p = db.players.find((x) => draft.refusal(db, g, x) === null)!;
      const next = draft.choose(db, g, p.id, draft.clubsFor(g, p)[0]!);
      expect(next).not.toBe(g);
      g = next;
    }
    expect(turns.slice(0, 7)).toEqual([0, 1, 1, 0, 0, 1, 1]);
    for (const team of g.teams) {
      expect(new Set(team.map((x) => x.club)).size).toBe(draft.SIZE);
      for (const pos of draft.LINES) expect(draft.lineOf(db, team, pos)).toHaveLength(draft.FORMATION[pos]);
    }
  });

  it("L'Infiltré foot : tous les noms sont dans la base ; deux tours d'indices, un vote chacun", () => {
    expect(new Set(infiltre.FOOT_PAIRS.map(([a]) => a)).size).toBe(infiltre.FOOT_PAIRS.length);
    expect(infiltre.FOOT_PAIRS.flat().filter((n) => !named(n))).toEqual([]);
    let g = { ...infiltre.createGame(db, ['A', 'B', 'C'], mulberry32(1)), first: 0, turn: 0, intruder: 2 };
    expect(infiltre.clue(g, infiltre.wordOf(g, 0))).toBe(g);
    expect(infiltre.vote(g, 1)).toBe(g);
    for (let i = 0; i < 6; i++) g = infiltre.clue(g, `mot ${i}`);
    expect(infiltre.vote(g, 0)).toBe(g);
    const tie = infiltre.vote(infiltre.vote(infiltre.vote(g, 1), 2), 0);
    expect([infiltre.isOver(tie), infiltre.accused(tie), infiltre.caught(tie)]).toEqual([true, null, false]);
    expect(infiltre.caught(infiltre.vote(infiltre.vote(infiltre.vote(g, 2), 2), 0))).toBe(true);
  });

  it('nombres de joueurs en ligne', () => {
    expect([canStart('morpion', 3), canStart('infiltre', 2), canStart('draft', 4), canStart('quiz', 1), canStart('loto', 9)]).toEqual([false, false, true, true, true]);
    expect([isShared('bombe', 8), isShared('loto', 9), isShared('quiz', 2)]).toEqual([true, false, false]);
  });
});

describe('écrans à plusieurs', () => {
  beforeEach(() => window.sessionStorage.clear());
  afterEach(cleanup);
  /** Une table qu'on joue vraiment : `setGame` redessine. `props` : en ligne, notre place. */
  function play<G>(Table: (p: Table<G>) => ReturnType<typeof createElement>, first: G, props: Partial<Table<G>> = {}): { game(): G; show(g: G, p?: Partial<Table<G>>): void } {
    let game = first;
    const ui = (p = props) => createElement(Table, { db, game, setGame: (g: G) => show(g), end: null, ...p } as Table<G> & { key?: never });
    const view = render(ui());
    const show = (g: G, p = props): void => {
      game = g;
      view.rerender(ui(p));
    };
    return { game: () => game, show };
  }
  const type = (name: string): void => {
    fireEvent.change(screen.getByTestId('foot-input'), { target: { value: name } });
    fireEvent.click(screen.getAllByTestId('foot-suggestion')[0]!);
  };
  const text = (): string => document.body.textContent!;

  it('La Bombe foot', () => {
    vi.useFakeTimers();
    const burn = (): void => {
      for (let s = 0; s < 80; s++) act(() => void vi.advanceTimersByTime(1000));
    };
    const g = { ...bombe.createGame(db, ['Ana', 'Bob'], mulberry32(1)), turn: 0 };
    const view = play(BombeTable, g);
    fireEvent.click(screen.getByTestId('foot-light'));
    type(db.players.find((p) => fits(p, g.clubs[0]!))!.keys[0]!);
    expect(view.game().turn).toBe(1);
    burn();
    expect(view.game().lives).toEqual([3, 2]);
    // En ligne, celui qui regarde ne fait jamais exploser la bombe et ne peut pas répondre.
    view.show(bombe.light(view.game()), { watch: true });
    expect(screen.queryByTestId('foot-input')).toBeNull();
    burn();
    expect(view.game().phase).toBe('lit');
    vi.useRealTimers();
    expect(text()).not.toMatch(/undefined|NaN|foot\./);
  });

  it('Enchères foot', () => {
    const view = play(EncheresTable, { ...encheres.createGame(db, ['Ana', 'Bob'], mulberry32(4)), starter: 0, turn: 0 });
    fireEvent.click(screen.getByTestId('foot-raise'));
    fireEvent.click(screen.getByTestId('foot-doubt'));
    const answers = withAll(db, view.game().cats);
    for (const p of answers.slice(0, 3)) view.show(encheres.name(db, view.game(), p.id));
    expect(view.game().scores).toEqual([3, 0]);
    fireEvent.click(screen.getByTestId('foot-next'));
    expect([view.game().round, view.game().turn]).toEqual([2, 1]);
    expect(text()).not.toMatch(/undefined|NaN|foot\./);
  });

  it('Le Draft', () => {
    const view = play(DraftTable, draft.createGame(db, ['Ana', 'Bob']));
    type('zidane');
    fireEvent.click(screen.getAllByTestId('foot-club')[0]!);
    expect(view.game().teams[0]).toHaveLength(1);
    type('zidane');
    expect(screen.getByTestId('foot-status').textContent).toContain('Zidane');
    view.show(view.game(), { closed: true });
    expect(screen.getByTestId('foot-winner').textContent).toBe('Ana');
    expect(text()).not.toMatch(/undefined|NaN|foot\./);
  });

  it("L'Infiltré foot en ligne : chacun voit son joueur, et les votes restent cachés jusqu'au dernier", () => {
    const g = { ...infiltre.createGame(db, ['Ana', 'Bob', 'Cleo'], mulberry32(1)), first: 0, turn: 0, intruder: 2 };
    const view = play(InfiltreTable, g, { me: 0 });
    expect(screen.getByTestId('inf-word').textContent).toBe(g.words[0]);
    fireEvent.change(screen.getByTestId('foot-clue'), { target: { value: 'dribble' } });
    fireEvent.submit(screen.getByTestId('foot-clue'));
    expect(view.game().clues).toEqual([{ player: 0, text: 'dribble' }]);
    let all = view.game();
    while (!infiltre.voting(all)) all = infiltre.clue(all, 'mot');
    view.show(infiltre.vote(all, 2), { me: 2, watch: true });
    expect(screen.getByTestId('inf-word').textContent).toBe(g.words[1]);
    expect(text()).not.toContain('voted');
    view.show(infiltre.vote(infiltre.vote(infiltre.vote(all, 2), 2), 0), { me: 2 });
    expect(text()).toContain('Caught');
    expect(text()).not.toMatch(/undefined|NaN|foot\./);
  });
});
