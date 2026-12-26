// La Frise, Tout pile et Mot mystère : contenus et règles.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '@hotbrain/engine';
import { EVENTS } from '../src/frise/events';
import * as frise from '../src/frise/game';
import { QUESTIONS } from '../src/toutpile/questions';
import * as tp from '../src/toutpile/game';
import * as mys from '../src/mystere/game';

const LANGS = ['fr', 'en', 'es'] as const;
const content = (lang: string, name: string | number): string => readFileSync(new URL(`../public/content/mystere/${lang}/${name}.txt`, import.meta.url), 'utf8');

describe('La Frise', () => {
  const slotOf = (g: frise.Game): number => g.line.filter((e) => EVENTS[e]!.year <= EVENTS[g.deck[0]!]!.year).length;
  it('chaque événement a une année et trois textes, sans révéler la date', () => {
    for (const e of EVENTS) {
      expect(Number.isInteger(e.year)).toBe(true);
      for (const l of LANGS) {
        expect(e.text[l]).toBeTruthy();
        expect(e.text[l]).not.toContain(String(Math.abs(e.year)));
      }
    }
  });
  it('tout bien placé : 15 points, frise dans l\'ordre', () => {
    let g = frise.dailyGame(42);
    expect(frise.dailyGame(42)).toEqual(g);
    while (!frise.isOver(g)) g = frise.place(g, slotOf(g));
    expect(g.points).toEqual([frise.SOLO_CARDS]);
    const years = g.line.map((e) => EVENTS[e]!.year);
    expect(years).toEqual([...years].sort((a, b) => a - b));
  });
  it('trois erreurs éliminent un joueur ; les autres continuent dans l\'ordre', () => {
    let g = frise.createGame(['A', 'B', 'C'], mulberry32(5));
    while (!frise.isOver(g)) {
      expect(g.errors[g.turn]).toBeLessThan(frise.LIVES);
      // A se trompe toujours, B et C jamais.
      const right = slotOf(g);
      g = frise.place(g, g.turn === 0 ? (right === 0 ? g.line.length : 0) : right);
      const years = g.line.map((e) => EVENTS[e]!.year);
      expect(years).toEqual([...years].sort((a, b) => a - b));
    }
    expect(g.errors).toEqual([3, 0, 0]);
    expect(g.points[1]! + g.points[2]!).toBe(15);
  });
});

describe('Tout pile', () => {
  it('chaque question a un nombre positif et trois textes différents', () => {
    expect(new Set(QUESTIONS.map((q) => q.text.fr)).size).toBe(QUESTIONS.length);
    for (const q of QUESTIONS) {
      expect(q.answer).toBeGreaterThan(0);
      for (const l of LANGS) expect(q.text[l]).toMatch(/\?$/);
    }
  });
  it('solo : l\'écart décide, l\'exact compte double', () => {
    expect([100, 95, 110, 81, 135, 50, 200].map((n) => tp.pointsFor(100, [n])[0])).toEqual([10, 5, 4, 3, 2, 1, 0]);
  });
  it('à plusieurs : le plus proche, les ex æquo, l\'exact', () => {
    expect(tp.pointsFor(100, [90, 120, 60])).toEqual([1, 0, 0]);
    expect(tp.pointsFor(100, [90, 110, 60])).toEqual([1, 1, 0]);
    expect(tp.pointsFor(100, [100, 99, 100])).toEqual([2, 0, 2]);
  });
  it('sept manches puis la fin', () => {
    let g = tp.createGame(['A', 'B'], tp.soloGame(mulberry32(1)).questions);
    while (!tp.isOver(g)) g = tp.next(tp.answer(tp.answer(g, tp.answerOf(g)), 0));
    expect(tp.totals(g)).toEqual([2 * tp.ROUNDS, 0]);
  });
});

describe('Mot mystère', () => {
  it('chaque mot caché a son fichier, en tête, et son mot au dictionnaire', { timeout: 20_000 }, () => {
    for (const l of LANGS) {
      const { known } = mys.lexicon('', content(l, 'mots'));
      const heads = new Set<string>();
      for (let i = 0; i < mys.SECRETS[l]; i++) {
        const lex = mys.lexicon(content(l, i), '');
        expect(known.has(mys.key(lex.near[0]!))).toBe(true);
        expect(lex.near.length).toBeGreaterThan(1000);
        heads.add(lex.near[0]!);
      }
      expect(heads.size).toBe(mys.SECRETS[l]);
      expect(existsSync(new URL(`../public/content/mystere/${l}/${mys.SECRETS[l]}.txt`, import.meta.url))).toBe(false);
    }
  });
  it('tous les mots passent avant qu\'un mot revienne', () => {
    for (const l of LANGS) expect(new Set(Array.from({ length: mys.SECRETS[l] }, (_, d) => mys.dailyGame(l, d).secret)).size).toBe(mys.SECRETS[l]);
  });
  it('rangs, mots inconnus, déjà dits, pluriel trouvé, indice', () => {
    const lex = mys.lexicon('plage\nplages\nsable\nmer\nvague', 'plage\nsable\nmer\nvague\ncamion');
    let g = mys.createGame(0);
    expect(mys.guess(g, lex, 'zzz').error).toBe('unknown');
    g = mys.guess(g, lex, 'Camions').game;
    expect(g.guesses).toEqual([{ word: 'camions', rank: null }]);
    expect(mys.guess(g, lex, 'camion').error).toBe('already');
    g = mys.guess(g, lex, 'Mer').game;
    expect(g.guesses.at(-1)!.rank).toBe(2);
    g = mys.hint(g, lex);
    expect(g.guesses.at(-1)).toEqual({ word: 'sable', rank: 1, hint: true });
    g = mys.guess(g, lex, 'plages').game;
    expect(mys.isOver(g)).toBe(true);
    expect([mys.tries(g), mys.hints(g)]).toEqual([3, 1]);
  });
});
