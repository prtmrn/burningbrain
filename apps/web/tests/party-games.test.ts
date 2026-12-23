// Règles des jeux à plusieurs sur un seul téléphone.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '@hotbrain/engine';
import { draw } from '../src/party/draw';
import * as onde from '../src/onde/game';
import * as cam from '../src/cameleon/game';
import * as def from '../src/definition/game';
import * as enc from '../src/encheres/game';
import * as loup from '../src/loup/game';
import { SCALES } from '../src/onde/scales';
import { GRIDS } from '../src/cameleon/grids';
import { WORDS } from '../src/definition/words';

const names = (n: number): string[] => Array.from({ length: n }, (_, i) => `J${i + 1}`);
const LANGS = ['fr', 'en', 'es'] as const;

describe('contenus', () => {
  it('échelles, grilles et mots rares sont complets et sans doublon', () => {
    for (const l of LANGS) {
      expect(SCALES[l].length).toBeGreaterThanOrEqual(onde.scalesFor(onde.MAX_PLAYERS));
      for (const s of SCALES[l]) expect(s.filter(Boolean)).toHaveLength(2);
      for (const g of GRIDS[l]) expect(new Set(g.words).size, `${l} ${g.title}`).toBe(16);
      expect(new Set(WORDS[l].map((w) => w[0])).size).toBe(WORDS[l].length);
      for (const w of WORDS[l]) expect(def.tidy(w[1]), w[0]).toBe(w[1]); // la vraie ne se trahit pas par sa forme
    }
  });
});

it('draw : rien ne revient tant qu\'il reste assez de neuf', () => {
  const pool = ['a', 'b', 'c', 'd', 'e'];
  const one = draw(pool, String, [], 2);
  const two = draw(pool, String, one.seen, 2);
  expect(new Set([...one.items, ...two.items]).size).toBe(4);
  const three = draw(pool, String, two.seen, 2);
  expect(three.items).toHaveLength(2);
  expect(three.seen).toEqual(three.items);
});

describe('Même longueur d\'onde', () => {
  it('plus on est près, plus on marque', () => {
    expect([50, 54, 55, 61, 68, 76].map((c) => onde.pointsAt(50, c))).toEqual([4, 4, 3, 2, 1, 0]);
  });
  it('chacun est guide autant de fois, puis c\'est fini', () => {
    for (const n of [3, 7]) {
      let g = onde.createGame(names(n), SCALES.fr.slice(0, onde.scalesFor(n)), mulberry32(n));
      const guides: string[] = [];
      while (g.phase !== 'end') {
        guides.push(onde.guide(g));
        expect(g.scales[0]).toBeDefined();
        while (onde.canChange(g)) g = onde.changeScale(g);
        g = onde.next({ ...g, cursor: g.target, phase: 'reveal' }, mulberry32(9));
      }
      expect(guides).toHaveLength(onde.roundsFor(n));
      expect(new Set(guides).size).toBe(n);
      expect(onde.total(g)).toBe(onde.roundsFor(n) * onde.MAX_POINTS);
    }
  });
});

describe('Le Caméléon', () => {
  const start = (): cam.Game => ({ ...cam.createGame(names(4), GRIDS.fr[0]!, [1, 1, 1, 1], mulberry32(3)), chameleon: 2, word: 5, phase: 'vote' });
  it('accuser à tort lui donne 3 points', () => {
    expect(cam.accuse(start(), 0)).toMatchObject({ phase: 'reveal', scores: [1, 1, 4, 1] });
  });
  it('démasqué, il se rattrape avec le mot ou fait marquer les autres', () => {
    const caught = cam.accuse(start(), 2);
    expect(caught.phase).toBe('guess');
    expect(cam.guessWord(caught, 5).scores).toEqual([1, 1, 3, 1]);
    expect(cam.guessWord(caught, 6).scores).toEqual([2, 2, 1, 2]);
  });
});

describe('Fausse définition', () => {
  it('2 points pour la vraie, 1 par joueur piégé, jamais de vote pour soi', () => {
    let g = def.createGame(names(3), WORDS.fr.slice(0, def.WORDS_PER_GAME));
    for (const d of ['un animal.', ' une  plante ', 'Un outil']) g = def.write(g, d);
    expect(g.defs).toEqual(['Un animal', 'Une plante', 'Un outil']);
    expect([...g.order].sort()).toEqual([-1, 0, 1, 2]);
    expect(def.vote(g, 0)).toBe(g);
    g = def.vote(def.vote(def.vote(g, def.TRUTH), 0), 0);
    expect(g).toMatchObject({ phase: 'reveal', scores: [4, 0, 0] });
  });
  it('changer de mot garde de quoi finir les trois manches', () => {
    let g = def.createGame(names(3), WORDS.fr.slice(0, def.WORDS_PER_GAME));
    while (def.canChange(g)) g = def.changeWord(g);
    for (let r = 0; r < def.ROUNDS; r++) {
      expect(g.words[0]).toBeDefined();
      for (let i = 0; i < 3; i++) g = def.write(g, 'x');
      for (let i = 0; i < 3; i++) g = def.vote(g, def.TRUTH);
      g = def.nextRound(g);
    }
    expect(g.phase).toBe('end');
  });
});

describe('Les Enchères', () => {
  const run = (): enc.Game => enc.launch(enc.setBid({ ...enc.createGame(names(3), ['a', 'b', 'c', 'd', 'e', 'f']), bidder: 1 }, 2), 0);
  it('mise atteinte : elle va au plus offrant', () => {
    expect(enc.tally(enc.tally(run(), 1), 1)).toMatchObject({ phase: 'result', scores: [0, 2, 0] });
  });
  it('temps écoulé : elle va à chacun des autres', () => {
    expect(enc.finish(enc.tally(run(), 1))).toMatchObject({ phase: 'result', scores: [2, 0, 2] });
  });
  it('pas de chrono sans joueur choisi', () => {
    const g = enc.createGame(names(2), ['a']);
    expect(enc.launch(g, 0)).toBe(g);
  });
});

describe('Loup-garou', () => {
  it('rôles : au moins un loup minoritaire et une voyante', () => {
    for (let n = loup.MIN_PLAYERS; n <= loup.MAX_PLAYERS; n++) {
      const roles = loup.createGame(names(n), mulberry32(n)).players.map((p) => p.role);
      expect(roles.filter((r) => r === 'voyante')).toHaveLength(1);
      expect(roles.filter((r) => r === 'loup').length).toBe(loup.wolvesFor(n));
      expect(loup.wolvesFor(n) * 3).toBeLessThanOrEqual(n);
    }
  });
  it('cent parties au hasard finissent toutes, avec un gagnant juste', () => {
    for (let seed = 0; seed < 100; seed++) {
      const rng = mulberry32(seed);
      const any = <T,>(a: T[]): T => a[Math.floor(rng() * a.length)]!;
      let g = loup.createGame(names(6 + (seed % 7)), rng);
      for (let step = 0; g.phase !== 'end'; step++) {
        expect(step).toBeLessThan(500);
        if (g.phase === 'night') {
          const among = loup.targets(g);
          expect(g.players[g.turn]!.out).toBe(false);
          g = loup.act(g, among.length ? any(among) : null);
        } else if (g.phase === 'debate') g = loup.banish(g, rng() < 0.2 ? null : any(loup.alive(g)));
        else g = loup.next(g);
      }
      const wolves = loup.alive(g).filter((i) => g.players[i]!.role === 'loup').length;
      expect(g.winner).toBe(wolves === 0 ? 'village' : 'loups');
    }
  });
  it('un loup ne vise pas sa meute, et le dernier servi décide', () => {
    const g0 = loup.createGame(names(8), mulberry32(1));
    const role = (r: loup.Role, i: number) => ({ name: `J${i + 1}`, role: r, out: false });
    let g: loup.Game = { ...g0, players: (['loup', 'loup', 'voyante', 'villageois', 'villageois', 'villageois', 'villageois', 'villageois'] as const).map(role) };
    expect(loup.act(g, 1)).toBe(g);
    g = loup.act(loup.act(loup.act(g, 3), 4), 0);
    expect(g.seen).toEqual([0]);
    while (g.phase === 'night') g = loup.act(g, loup.targets(g)[0]!);
    expect(g).toMatchObject({ phase: 'dawn', last: 4 });
  });
});
