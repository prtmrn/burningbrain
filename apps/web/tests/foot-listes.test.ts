// La Liste, Hors radar, Têtes d'affiche, Une-deux — parties du jour jouables, une gagnée, une perdue.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fnv1a32, mulberry32 } from '@hotbrain/engine';
import { buildDb, sharedClub, withAll, type RawDb } from '../src/foot/db';
import * as affiche from '../src/foot/affiche';
import * as liste from '../src/foot/liste';
import * as passe from '../src/foot/passe';
import * as radar from '../src/foot/radar';
import { subjectLabel } from '../src/foot/sujets';
import { LANGS } from '../src/i18n';

const db = buildDb(JSON.parse(readFileSync(new URL('../public/content/foot/players.v1.json', import.meta.url), 'utf8')) as RawDb);
const DAYS = Array.from({ length: 60 }, (_, i) => i + 1);
const rng = (id: string, day: number) => mulberry32(fnv1a32(`foot-${id}-${day}`));
const outside = (cats: string[]): number => db.players.find((p) => !withAll(db, cats).includes(p))!.id;

describe('60 jours', () => {
  it('sujets : assez de réponses, énoncé dans les trois langues, même tirage pour tous', () => {
    const seen = new Set<string>();
    for (const day of DAYS) {
      for (const [id, create, min] of [['liste', liste.createGame, 40], ['radar', radar.createGame, 30], ['affiche', affiche.createGame, 15]] as const) {
        const { cats } = create(db, rng(id, day));
        expect(create(db, rng(id, day)).cats).toEqual(cats);
        expect(withAll(db, cats).length).toBeGreaterThanOrEqual(min);
        for (const lang of LANGS) expect(subjectLabel(db, cats, lang)).not.toMatch(/\?|undefined/);
        seen.add(cats.join());
      }
    }
    expect(seen.size).toBeGreaterThan(100);
  });

  it('Une-deux : deux ou trois intermédiaires, chaque passe est acceptée', () => {
    for (const day of DAYS) {
      const start = passe.createGame(db, rng('passe', day));
      expect([4, 5]).toContain(start.best.length);
      let g = start;
      for (const id of start.best.slice(1)) if (!passe.isWon(g)) g = passe.pass(db, g, id);
      expect(passe.isWon(g)).toBe(true);
      expect(g.misses).toEqual([]);
    }
    expect(passe.createGame(db, rng('passe', 7))).toEqual(passe.createGame(db, rng('passe', 7)));
  });
});

describe('La Liste', () => {
  const g = liste.start(liste.createGame(db, rng('liste', 1)), 1000);
  it("une bonne réponse ajoute 5 secondes, une erreur rien, un doublon ou l'heure passée ne change rien", () => {
    const [a, b] = withAll(db, g.cats);
    const one = liste.answer(db, g, a!.id, 2000);
    expect(one.until).toBe(1000 + 105_000);
    expect(liste.answer(db, one, a!.id, 3000)).toBe(one);
    const wrong = liste.answer(db, one, outside(g.cats), 3000);
    expect([wrong.until, wrong.found, wrong.last!.ok]).toEqual([one.until, one.found, false]);
    expect(liste.answer(db, one, b!.id, one.until!)).toBe(one);
    expect(liste.missed(db, one)[0]).toBe(b);
  });
});

describe('Hors radar', () => {
  it('les moins connus coûtent le moins, un hors sujet 100', () => {
    const g = radar.createGame(db, rng('radar', 1));
    const all = withAll(db, g.cats);
    const play = (ids: number[]) => ids.reduce(radar.answer, g);
    expect(radar.cost(db, g, all[0]!.id)).toEqual({ ok: true, points: 100 });
    expect(radar.cost(db, g, all.at(-1)!.id)).toEqual({ ok: true, points: 1 });
    expect(radar.cost(db, g, outside(g.cats))).toEqual({ ok: false, points: 100 });
    const best = play(all.slice(-5).map((p) => p.id));
    expect(radar.isOver(best)).toBe(true);
    expect(radar.total(db, best)).toBeLessThan(radar.total(db, play(all.slice(0, 5).map((p) => p.id))));
    const once = play([all[0]!.id]);
    expect(radar.answer(once, all[0]!.id)).toBe(once);
  });
});

describe("Têtes d'affiche", () => {
  const g = affiche.createGame(db, rng('affiche', 1));
  it('gagnée : les cinq, 15 points', () => {
    const end = g.top.reduce(affiche.answer, g);
    expect([affiche.isOver(end), affiche.points(end)]).toEqual([true, 15]);
  });
  it('perdue : dix essais à côté, avec leur place', () => {
    const others = withAll(db, g.cats).slice(5, 14).map((p) => p.id);
    expect(affiche.rank(db, g, others[0]!)).toBe(6);
    const end = [...others, outside(g.cats)].reduce(affiche.answer, g);
    expect([affiche.isOver(end), affiche.points(end)]).toEqual([true, 0]);
  });
});

describe('Une-deux', () => {
  const g = passe.createGame(db, rng('passe', 1));
  const strangers = db.players.filter((p) => p.id !== g.chain[0] && sharedClub(db.byId.get(g.chain[0]!)!, p) === null);
  it('cinq erreurs terminent ; la même erreur ne compte pas deux fois ; un maillon se retire', () => {
    const once = passe.pass(db, g, strangers[0]!.id);
    expect(once.misses).toHaveLength(1);
    expect(passe.pass(db, once, strangers[0]!.id)).toBe(once);
    const lost = strangers.slice(0, 5).reduce((s, p) => passe.pass(db, s, p.id), g);
    expect([passe.isOver(lost), passe.isWon(lost)]).toEqual([true, false]);
    expect(passe.back(passe.pass(db, g, g.best[1]!)).chain).toEqual(g.chain);
    expect(passe.isOver(passe.giveUp(g))).toBe(true);
  });

  it('à plusieurs : une erreur coûte une vie et relance, le dernier en vie gagne', () => {
    const r = mulberry32(5);
    let d = passe.createDuel(db, ['a', 'b', 'c'], r);
    const mate = passe.example(db, d, d.named[0]!)!.id;
    d = passe.say(db, d, mate, r);
    expect([d.lives, d.turn, d.named.at(-1)]).toEqual([[3, 3, 3], 1, mate]);
    expect(passe.say(db, d, mate, r)).toBe(d);
    d = passe.say(db, d, null, r);
    expect([d.lives, d.turn, d.named.length]).toEqual([[3, 2, 3], 2, 3]);
    while (!passe.isDuelOver(d)) d = d.turn === 0 ? passe.say(db, d, passe.example(db, d, d.named.at(-1)!)!.id, r) : passe.say(db, d, null, r);
    expect(d.lives).toEqual([3, 0, 0]);
    expect(new Set(d.named).size).toBe(d.named.length);
  });
});
