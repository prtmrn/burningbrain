// foot-contenu — Le Onze de départ, Top 10 et les grilles du Caméléon football.
import { describe, expect, it } from 'vitest';
import { mulberry32, normalize } from '@hotbrain/engine';
import { FOOT_GRIDS } from '../src/foot/cameleon-foot';
import { buildDb, inLang } from '../src/foot/db';
import { LINEUPS } from '../src/foot/lineups';
import { TRIES, createOnze, guess, onzeOver, points, starters, type Onze } from '../src/foot/onze';
import { answer, createTop, listOf, topOver, type Top } from '../src/foot/top10';
import { TOPLISTS } from '../src/foot/toplists';

const LANGS = ['fr', 'en', 'es'] as const;
// Deux joueurs suffisent : la vraie base ne sert ici qu'à reconnaître un nom faux mais réel.
const db = buildDb({
  clubs: [[1, 'Arsenal']],
  nations: [[1, ['Slovaquie', 'Slovakia', 'Eslovaquia']], [2, ['Écosse', 'Scotland', 'Escocia']]],
  cats: [],
  players: [[1, 'Peter Crouch', [], 1981, 2, 'A', [], [], 50], [2, 'Tony Adams', [], 1966, 2, 'D', [], [], 40]],
});

describe('Le Onze de départ : données', () => {
  it('au moins 30 onze de onze noms jouables, identifiants uniques', () => {
    expect(LINEUPS.length).toBeGreaterThanOrEqual(30);
    expect(new Set(LINEUPS.map((l) => l.id)).size).toBe(LINEUPS.length);
    for (const l of LINEUPS) {
      const all = l.lines.flat();
      expect(all, l.id).toHaveLength(11);
      expect(l.lines[0], l.id).toHaveLength(1);
      expect(new Set(all.map((s) => s.full)).size, l.id).toBe(11);
      for (const s of all) expect(s.secret, s.full).toMatch(/^[A-Z]{3,15}$/);
      for (const line of l.lines) expect(line.length, l.id).toBeLessThanOrEqual(5);
    }
  });
  it("garde l'article des noms comme Le Guen", () => {
    expect(LINEUPS.flatMap((l) => l.lines.flat()).find((s) => s.full === 'Paul Le Guen')?.secret).toBe('LEGUEN');
  });
});

describe('Le Onze de départ : partie', () => {
  it('60 parties se gagnent, et le même hasard donne la même', () => {
    for (let day = 0; day < 60; day++) {
      let g = createOnze(mulberry32(day));
      expect(createOnze(mulberry32(day))).toEqual(g);
      starters(g).forEach((s, i) => (g = guess(g, i, s.secret)));
      expect(points(g)).toBe(11);
      expect(onzeOver(g)).toBe(true);
    }
  });
  it('perdue après six essais par poste ; un essai répété ou trop court ne coûte rien', () => {
    let g: Onze = createOnze(mulberry32(1));
    starters(g).forEach((s, i) => {
      const bad = [...'ZQXWKY'].map((l) => l.repeat(s.secret.length));
      g = guess(guess(guess(g, i, bad[0]!), i, bad[0]!), i, 'Z');
      expect(g.tries[i]).toHaveLength(1);
      for (const w of bad) g = guess(g, i, w);
      expect(g.tries[i]).toHaveLength(TRIES);
      expect(guess(g, i, s.secret)).toBe(g);
    });
    expect(onzeOver(g)).toBe(true);
    expect(points(g)).toBe(0);
  });
});

describe('Top 10 : données', () => {
  it('au moins 30 listes de 8 à 13 réponses, chacune acceptée dans les trois langues et par ses alias', () => {
    expect(TOPLISTS.length).toBeGreaterThanOrEqual(30);
    expect(new Set(TOPLISTS.map((l) => l.id)).size).toBe(TOPLISTS.length);
    for (const l of TOPLISTS) {
      expect(l.items.length, l.id).toBeGreaterThanOrEqual(8);
      expect(l.items.length, l.id).toBeLessThanOrEqual(13);
      const start: Top = { list: l.id, found: [], wrong: [] };
      l.items.forEach((it, i) => {
        for (const w of [...LANGS.map((x) => inLang(it.name, x)), ...it.aliases]) {
          const r = answer(db, start, w);
          expect([r.verdict, r.item], `${l.id} : ${w}`).toEqual(['right', i]);
        }
      });
    }
  });
});

describe('Top 10 : partie', () => {
  it('60 parties se gagnent dans les trois langues, et le même hasard donne la même', () => {
    for (let day = 0; day < 60; day++) {
      for (const lang of LANGS) {
        let g = createTop(mulberry32(day));
        expect(createTop(mulberry32(day))).toEqual(g);
        for (const it of listOf(g).items) g = answer(db, g, inLang(it.name, lang)).game;
        expect(g.found).toHaveLength(listOf(g).items.length);
        expect(topOver(g)).toBe(true);
      }
    }
  });
  it('indulgent sur la frappe ; inconnu et déjà dit ne coûtent rien ; cinq erreurs arrêtent', () => {
    let g: Top = { list: 'wc-ball', found: [], wrong: [] };
    const say = (w: string): string => {
      const r = answer(db, g, w);
      g = r.game;
      return r.verdict;
    };
    expect(say('maradonna')).toBe('right');
    expect(say('Diego Maradona')).toBe('already');
    expect(say('Zzyzx')).toBe('unknown');
    expect(say('peter crouch')).toBe('wrong');
    expect(say('Crouch')).toBe('already');
    expect(g.wrong).toHaveLength(1);
    for (const w of ['Beckenbauer', 'Platini', 'Tony Adams']) expect(say(w)).toBe('wrong');
    expect(topOver(g)).toBe(false);
    expect(say('Arsenal')).toBe('wrong');
    expect(topOver(g)).toBe(true);
  });
  it('un autre pays bien écrit reste une erreur', () => {
    const g: Top = { list: 'euro-winners', found: [], wrong: [] };
    expect(answer(db, g, 'Slovaquie').verdict).toBe('wrong');
    expect(answer(db, g, 'Hollande').verdict).toBe('right');
  });
});

describe('Caméléon football', () => {
  it('au moins 14 grilles de 16 mots distincts par langue', () => {
    for (const lang of LANGS) {
      const grids = FOOT_GRIDS[lang];
      expect(grids.length).toBeGreaterThanOrEqual(14);
      expect(new Set(grids.map((g) => g.title)).size).toBe(grids.length);
      for (const g of grids) expect(new Set(g.words.map(normalize)).size, `${lang} ${g.title}`).toBe(16);
      for (const g of grids) expect(g.words, g.title).toHaveLength(16);
    }
  });
});
