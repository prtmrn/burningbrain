// @vitest-environment jsdom
// Quiz foot, L'Intrus, Le Vestiaire, Vrai ou faux, Le Cinq : tirages justes, règles, écrans.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { mulberry32 } from '@hotbrain/engine';
import { buildDb, catLabel, fits, sharedClub, type Player } from '../src/foot/db';
import * as rounds from '../src/foot/rounds';
import { KINDS, QUESTIONS, createQuiz, refLabel } from '../src/foot/quiz';
import { createIntrus, oddOnes } from '../src/foot/intrus';
import { createVestiaire } from '../src/foot/vestiaire';
import * as vf from '../src/foot/vraifaux';
import * as cinq from '../src/foot/cinq';
import { Quiz } from '../src/components/foot/Quiz';
import { Intrus } from '../src/components/foot/Intrus';
import { Vestiaire } from '../src/components/foot/Vestiaire';
import { VraiFaux } from '../src/components/foot/VraiFaux';
import { Cinq } from '../src/components/foot/Cinq';

const raw = readFileSync(join(process.cwd(), 'public/content/foot/players.v1.json'), 'utf8');
const db = buildDb(JSON.parse(raw));
const LANGS = ['fr', 'en', 'es'] as const;
const DAYS = Array.from({ length: 60 }, (_, d) => d);
const get = (id: number): Player => db.byId.get(id)!;
const distinct = (labels: string[]): void => expect(new Set(labels).size, labels.join()).toBe(labels.length);

describe('tirages sur 60 jours', () => {
  it('quiz : dix questions, tous les modèles, une seule bonne réponse', () => {
    for (const d of DAYS) {
      const quiz = createQuiz(db, mulberry32(d));
      expect(quiz).toEqual(createQuiz(db, mulberry32(d)));
      expect(quiz).toHaveLength(QUESTIONS);
      expect(new Set(quiz.map((q) => q.kind)).size).toBe(KINDS.length);
      for (const { kind, about, options, answer } of quiz) {
        for (const l of LANGS) distinct(options.map((o) => refLabel(db, o, l)));
        const [a, b] = about;
        const player = (r: string): Player => get(Number(r.slice(2)));
        const right = options.filter((o) => {
          switch (kind) {
            case 'club': case 'nation': return fits(player(a!), o);
            case 'never': return !fits(player(a!), o);
            case 'won': return fits(player(o), a!);
            case 'both': return fits(player(o), a!) && fits(player(o), b!);
            case 'mate': return sharedClub(player(a!), player(o)) !== null;
            case 'born': return options.every((x) => x === o || player(x).born > player(o).born);
            case 'first': {
              const from = (c: string): number => player(a!).clubs.find(([id]) => c === `c:${id}`)![1];
              return options.every((x) => x === o || from(x) > from(o));
            }
          }
        });
        expect(right, kind).toEqual([options[answer]]);
      }
    }
  });

  it("intrus : quatre liés, et personne d'autre à écarter", () => {
    for (const d of DAYS) {
      const game = createIntrus(db, mulberry32(d));
      expect(game).toHaveLength(8);
      distinct(game.flatMap((r) => r.players.map(String)));
      for (const r of game) {
        const five = r.players.map(get);
        expect(five.filter((p) => !r.link.every((c) => fits(p, c)))).toEqual([five[r.answer]]);
        expect([...oddOnes(five)]).toEqual([five[r.answer]]);
        for (const c of db.cats) if (five.filter((p) => fits(p, c)).length === 4) expect(fits(five[r.answer]!, c), c).toBe(false);
      }
    }
  });

  it('vestiaire : un seul club a eu les cinq, du moins au plus connu', () => {
    for (const d of DAYS) {
      const game = createVestiaire(db, mulberry32(d));
      expect(game).toHaveLength(5);
      for (const r of game) {
        const five = r.players.map(get);
        expect(r.clubs.filter((c) => five.every((p) => fits(p, c)))).toEqual([r.clubs[r.answer]]);
        expect(five.map((p) => p.fame)).toEqual(five.map((p) => p.fame).sort((a, b) => a - b));
        for (const l of LANGS) distinct(r.clubs.map((c) => catLabel(db, c, l)));
      }
    }
  });

  it('vrai ou faux : moitié-moitié, conforme à la base', () => {
    for (const d of DAYS) {
      const { claims } = vf.createGame(db, mulberry32(d));
      expect(claims).toHaveLength(80);
      expect(claims.filter((c) => c.truth)).toHaveLength(40);
      for (const c of claims) expect(fits(get(c.player), c.cat)).toBe(c.truth);
    }
  });

  it('cinq : quatre joueurs du bon poste, vingt noms différents', () => {
    for (const d of DAYS) {
      const { offers } = cinq.createGame(db, mulberry32(d));
      distinct(offers.flat().map(String));
      offers.forEach((four, i) => expect(four.map((id) => get(id).pos)).toEqual(Array(4).fill(cinq.POSTS[i])));
    }
  });
});

describe('règles', () => {
  it('manches : tout juste au premier indice, tout faux, points qui baissent', () => {
    const fresh = (): rounds.Game<{ answer: number }> => rounds.start(createVestiaire(db, mulberry32(1)), 5);
    let g = fresh();
    while (!rounds.isOver(g)) g = rounds.next(rounds.choose(g, g.rounds[g.index]!.answer));
    expect(rounds.total(g)).toBe(rounds.max(g));
    g = fresh();
    while (!rounds.isOver(g)) g = rounds.next(rounds.choose(g, (g.rounds[g.index]!.answer + 1) % 4));
    expect(rounds.total(g)).toBe(0);
    g = fresh();
    for (let i = 0; i < 9; i++) g = rounds.reveal(g);
    expect(rounds.choose(g, g.rounds[0]!.answer).points).toEqual([1]);
  });

  it('vrai ou faux : séries, pénalité, fin du temps', () => {
    let g = vf.begin(vf.createGame(db, mulberry32(1)), 0);
    const reply = (ok: boolean, now = 0): void => void (g = vf.answer(g, g.claims[g.at]!.truth === ok, now));
    for (let i = 0; i < 7; i++) reply(true);
    expect([g.score, g.streak]).toEqual([1 + 1 + 2 + 2 + 2 + 3 + 3, 7]);
    reply(false);
    expect([g.streak, g.best, g.until, g.errors]).toEqual([0, 7, vf.TIME - vf.PENALTY, [7]]);
    reply(true, vf.TIME - 1);
    expect([g.over, g.score]).toEqual([true, 14]);
  });

  it('cinq : 3, 2 et 1 point, et le meilleur total est atteint', () => {
    const p = (id: number, nation: number, clubs: Player['clubs']): Player => ({ ...db.players[0]!, id, nation, clubs });
    const a = p(1, 1, [[9, 2000, 2004]]);
    expect(cinq.linkOf(a, p(2, 1, [[9, 2003, 2008]]))?.points).toBe(3);
    expect(cinq.linkOf(a, p(2, 1, [[9, 2010, 2012]]))?.points).toBe(2);
    expect(cinq.linkOf(a, p(2, 1, [[8, 2000, 2004]]))?.points).toBe(1);
    expect(cinq.linkOf(a, p(2, 2, [[8, 2000, 2004]]))).toBeNull();
    let g = cinq.createGame(db, mulberry32(3));
    const top = cinq.best(db, g.offers);
    let brute = 0;
    const walk = (team: number[]): void => (team.length === 5 ? void (brute = Math.max(brute, cinq.points(cinq.links(db, team)))) : g.offers[team.length]!.forEach((id) => walk([...team, id])));
    walk([]);
    expect(top.points).toBe(brute);
    for (const id of top.team) g = cinq.choose(g, id);
    expect([cinq.isOver(g), cinq.points(cinq.links(db, g.picks))]).toEqual([true, top.points]);
  });
});

describe('écrans', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal('scrollTo', () => {});
    vi.stubGlobal('fetch', async () => new Response(raw));
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });
  const click = (id: string): void => void fireEvent.click(screen.getAllByTestId(id)[0]!);

  it.each([['quiz', Quiz], ['intrus', Intrus], ['vestiaire', Vestiaire]] as const)("%s jusqu'au score", async (id, Game) => {
    render(createElement(Game));
    await screen.findByTestId(`foot-${id}-play`);
    while (!screen.queryByTestId(`foot-${id}-end`)) {
      expect(document.querySelector('main')!.textContent).not.toMatch(/foot\.|undefined|\{/);
      click('foot-option');
      click('foot-next');
    }
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/^Score|^Puntuación/);
  });

  it('vrai ou faux : une réponse, puis la fin du temps', async () => {
    render(createElement(VraiFaux));
    fireEvent.click(await screen.findByTestId('foot-start'));
    const name = screen.getByTestId('foot-claim').textContent;
    click('foot-true');
    expect(screen.getByTestId('foot-claim').textContent).not.toBe(name);
    const later = Date.now() + vf.TIME;
    vi.spyOn(Date, 'now').mockReturnValue(later);
    click('foot-true');
    vi.restoreAllMocks();
    expect(screen.getByTestId('foot-vraifaux-end').textContent).not.toMatch(/foot\.|\{/);
  });

  it('cinq : cinq choix, puis la meilleure équipe', async () => {
    render(createElement(Cinq));
    await screen.findByTestId('foot-cinq-play');
    for (let i = 0; i < 5; i++) click('foot-option');
    expect(screen.getByTestId('foot-cinq-end').textContent).not.toMatch(/foot\.|\{|\?/);
  });
});
