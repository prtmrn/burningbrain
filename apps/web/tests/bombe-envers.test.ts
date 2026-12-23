// La Bombe et À l'envers — contenu généré et règles.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '@hotbrain/engine';
import * as bombe from '../src/bombe/game';
import { CATEGORIES } from '../src/bombe/categories';
import * as envers from '../src/envers/game';
import type { ExpressPrompt } from '../src/express';
import { LANGS } from '../src/i18n';

const load = (lang: string): ExpressPrompt[] => JSON.parse(readFileSync(join(__dirname, `../public/content/express-${lang}.v1.json`), 'utf8')) as ExpressPrompt[];

describe.each(LANGS)('questions express %s', (lang) => {
  const prompts = load(lang);
  it('assez de questions, bien formées', () => {
    expect(prompts.length).toBeGreaterThanOrEqual(90);
    for (const p of prompts) {
      expect(p.text, p.id).not.toMatch(/^(Nomme|Name|Nombra) /);
      expect(p.clues, p.id).toHaveLength(5);
      expect(p.clues.every((c) => c.length > 0), p.id).toBe(true);
    }
  });
  it('À l\'envers, 60 jours : 4 choix différents, jamais une question trop proche', () => {
    for (let day = 1; day <= 60; day++) {
      const g = envers.dailyGame(prompts, day);
      expect(g).toEqual(envers.dailyGame(prompts, day));
      for (const q of g.questions) {
        expect(new Set(q.options).size).toBe(4);
        const right = prompts.find((p) => p.text === q.options[q.answer])!;
        const near = right.near.map((i) => prompts[i]!.text);
        expect(q.options.some((o) => near.includes(o))).toBe(false);
        q.clues.forEach((c, i) => expect(right.clues[i]).toContain(c));
      }
    }
  });
});

describe('À l\'envers', () => {
  it('5 points au premier indice, 1 au dernier, 0 si on se trompe ; un seul choix', () => {
    let g = envers.createGame(load('fr'), mulberry32(1));
    g = envers.choose(g, g.questions[0]!.answer);
    expect(g.points).toEqual([5]);
    expect(envers.choose(g, 0)).toBe(g);
    g = envers.next(g);
    for (let i = 0; i < 9; i++) g = envers.reveal(g);
    expect(g.shown).toBe(5);
    g = envers.next(envers.choose(g, g.questions[1]!.answer));
    g = envers.next(envers.choose(g, (g.questions[2]!.answer + 1) % 4));
    expect(g.points).toEqual([5, 1, 0]);
    for (let i = 3; i < 7; i++) g = envers.next(envers.choose(g, g.questions[i]!.answer));
    expect(envers.isOver(g)).toBe(true);
    expect(envers.total(g)).toBe(26);
  });
});

describe('La Bombe', () => {
  const pool = ['a', 'b', 'c'];
  it.each(LANGS)('catégories %s : nombreuses, courtes, sans doublon', (lang) => {
    expect(CATEGORIES[lang].length).toBeGreaterThanOrEqual(75);
    expect(new Set(CATEGORIES[lang]).size).toBe(CATEGORIES[lang].length);
    expect(CATEGORIES[lang].filter((c) => c.length === 0 || c.length > 45)).toEqual([]);
  });
  it('celui qui a sauté relance, ou son voisin s\'il est éliminé', () => {
    const boom = (g: bombe.Game, i: number) => bombe.loseLife(bombe.explode(bombe.light(g)), i, pool);
    let g = boom(bombe.createGame(['Ana', 'Bob', 'Cléo'], pool), 2);
    expect(g.starter).toBe(2);
    g = boom(boom(g, 2), 2);
    expect(g.starter).toBe(0);
  });
  it('mèche entre 15 et 45 s', () => {
    expect(bombe.fuseMs(() => 0)).toBe(15_000);
    expect(bombe.fuseMs(() => 0.999)).toBeLessThan(45_000);
  });
  it('3 explosions éliminent un joueur, le dernier gagne', () => {
    let g = bombe.createGame(['Ana', 'Bob'], pool);
    for (let i = 0; i < 3; i++) {
      expect(bombe.loseLife(g, 0, pool)).toBe(g); // pas avant l'explosion
      g = bombe.loseLife(bombe.explode(bombe.light(g)), 0, pool);
    }
    expect(g.phase).toBe('end');
    expect(bombe.alive(g)).toEqual([1]);
  });
  it('ne répète pas une catégorie avant de les avoir toutes vues', () => {
    let g = bombe.createGame(['Ana', 'Bob'], pool);
    g = bombe.changeCategory(bombe.changeCategory(g, pool), pool);
    expect([...g.drawn].sort()).toEqual(pool);
    expect(bombe.changeCategory(g, pool).drawn).toHaveLength(1);
  });
});
