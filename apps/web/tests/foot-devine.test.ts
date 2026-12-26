// @vitest-environment jsdom
// Qui est-ce ?, La Carrière, Tu chauffes, Le Nom : parties du jour, règles, écrans.
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mulberry32 } from '@hotbrain/engine';
import { buildDb, playerName, search, type RawDb } from '../src/foot/db';
import * as qui from '../src/foot/qui';
import * as car from '../src/foot/carriere';
import * as ch from '../src/foot/chauffe';
import * as nom from '../src/foot/nom';
import { Qui } from '../src/components/foot/Qui';
import { Carriere } from '../src/components/foot/Carriere';
import { Chauffe } from '../src/components/foot/Chauffe';
import { Nom } from '../src/components/foot/Nom';

const json = readFileSync('public/content/foot/players.v1.json', 'utf8');
const db = buildDb(JSON.parse(json) as RawDb);
const LANGS = ['fr', 'en', 'es'] as const;
const DAYS = Array.from({ length: 60 }, (_, d) => d);
const others = (secret: number) => db.players.filter((p) => p.id !== secret).map((p) => p.id);

describe('Recherche', () => {
  it('le nom de famille du plus connu passe avant le surnom d’un autre', () => {
    const first = (q: string) => playerName(db, search(db, q)[0]!.id, 'fr');
    expect(['messi', 'zidane', 'mbappe', 'ronaldo', 'pele', 'henry', 'van dijk', 'platini', 'modric', 'giroud', 'maradona', 'neymar', 'beckham', 'buffon', 'haaland', 'griezmann', 'cruyff', 'zlatan'].map(first)).toMatchInlineSnapshot(`
      [
        "Lionel Messi",
        "Zinedine Zidane",
        "Kylian Mbappé",
        "Ronaldo",
        "Pelé",
        "Thierry Henry",
        "Virgil van Dijk",
        "Michel Platini",
        "Luka Modrić",
        "Olivier Giroud",
        "Diego Maradona",
        "Neymar",
        "David Beckham",
        "Gianluigi Buffon",
        "Erling Braut Haaland",
        "Antoine Griezmann",
        "Johan Cruijff",
        "Zlatan Ibrahimović",
      ]
    `);
  });
});

describe('Qui est-ce ?', () => {
  it('60 jours : même hasard, même joueur ; le trouver gagne', () => {
    for (const d of DAYS) {
      const g = qui.createGame(db, mulberry32(d));
      expect(qui.createGame(db, mulberry32(d))).toEqual(g);
      const s = db.byId.get(g.secret)!;
      const c = qui.clues(s, s);
      expect([c.nation, c.pos, c.born, c.last]).toEqual([true, true, 'same', true]);
      expect(qui.found(qui.guess(g, g.secret))).toBe(true);
    }
  });
  it('huit erreurs perdent, un doublon ne coûte rien', () => {
    let g = qui.createGame(db, mulberry32(1));
    const wrong = others(g.secret);
    g = qui.guess(qui.guess(g, wrong[0]!), wrong[0]!);
    expect(g.guesses).toHaveLength(1);
    for (const id of wrong.slice(1, 8)) g = qui.guess(g, id);
    expect(qui.isOver(g) && !qui.found(g)).toBe(true);
  });
  it('l\'année dit dans quel sens chercher', () => {
    const [a, b] = [...db.players.slice(0, 50)].sort((x, y) => x.born - y.born).filter((_, i, l) => i === 0 || i === l.length - 1);
    expect(qui.clues(a!, b!).born).toBe('after');
    expect(qui.clues(b!, a!).born).toBe('before');
  });
});

describe('La Carrière', () => {
  it('60 jours : cinq joueurs différents d\'au moins 3 clubs ; tout trouver du premier coup fait 25', () => {
    for (const d of DAYS) {
      let g = car.createGame(db, mulberry32(d));
      expect(car.createGame(db, mulberry32(d))).toEqual(g);
      expect(new Set(g.secrets.map((id) => JSON.stringify(db.byId.get(id)!.clubs))).size).toBe(car.ROUNDS);
      for (const id of g.secrets) {
        expect(new Set(db.byId.get(id)!.clubs.map(([c]) => c)).size).toBeGreaterThanOrEqual(3);
        g = car.next(car.answer(db, g, db.byId.get(id)!));
      }
      expect(car.isOver(g)).toBe(true);
      expect(car.total(g)).toBe(25);
    }
  });
  it('chaque indice coûte un point, jamais moins de 1 ; tout dévoiler sans trouver vaut 0', () => {
    let g = car.createGame(db, mulberry32(3));
    const secret = car.current(db, g);
    const wrong = db.players.find((p) => !car.fitsAll(p, secret))!;
    g = car.answer(db, car.answer(db, g, wrong), wrong);
    expect([g.shown, car.worth(g)]).toEqual([2, 4]);
    while (g.shown < car.cluesOf(secret)) g = car.more(db, g);
    expect(car.worth(g)).toBe(1);
    g = car.more(db, g);
    expect([g.answer, g.points]).toEqual([true, [0]]);
    expect(car.current(db, g)).toBe(secret);
  });
  it('un joueur aux indices identiques est accepté', () => {
    const p = db.players[0]!;
    expect(car.fitsAll({ ...p, id: -1 }, p)).toBe(true);
    expect(car.fitsAll({ ...p, id: -1, born: p.born + 1 }, p)).toBe(false);
  });
});

describe('Tu chauffes', () => {
  it('60 jours : le secret est premier, les indices rapprochent toujours sans le donner', () => {
    for (const d of DAYS) {
      let g = ch.createGame(db, mulberry32(d));
      expect(ch.createGame(db, mulberry32(d))).toEqual(g);
      const order = ch.ranking(db, g.secret);
      expect(order[0]).toBe(g.secret);
      expect(new Set(order).size).toBe(db.players.length);
      for (let best = Infinity, h = ch.hint(db, g, order); h; h = ch.hint(db, g, order)) {
        const rank = order.indexOf(h.tries.at(-1)!.id) + 1;
        expect(rank).toBeLessThan(best);
        expect(rank).toBeGreaterThan(1);
        best = rank;
        g = h;
      }
      expect(order.indexOf(g.tries.at(-1)!.id)).toBe(1);
      g = ch.guess(g, g.secret);
      expect(ch.found(g)).toBe(true);
      expect(ch.hint(db, g, order)).toBeNull();
    }
  });
  it('abandonner termine la partie', () => {
    const g = { ...ch.createGame(db, mulberry32(2)), gaveUp: true };
    expect(ch.isOver(g) && !ch.found(g)).toBe(true);
    expect(ch.guess(g, g.secret)).toBe(g);
  });
});

describe('Le Nom', () => {
  it('60 jours, 3 langues : un nom de 5 à 8 lettres A-Z, trouvable', () => {
    for (const lang of LANGS) for (const d of DAYS) {
      const g = nom.createGame(db, lang, mulberry32(d));
      expect(nom.createGame(db, lang, mulberry32(d))).toEqual(g);
      expect(g.word).toMatch(/^[A-Z]{5,8}$/);
      expect(nom.found(nom.guess(g, g.word))).toBe(true);
    }
  });
  it('six essais ratés perdent ; doublon et mauvaise longueur ne coûtent rien', () => {
    let g = nom.createGame(db, 'fr', mulberry32(4));
    const wrong = (l: string): string => l.repeat(g.word.length);
    g = nom.guess(nom.guess(nom.guess(g, wrong('A')), wrong('A')), 'AB');
    expect(g.guesses).toHaveLength(1);
    for (const l of 'BCDEF') g = nom.guess(g, wrong(l));
    expect(nom.isOver(g) && !nom.found(g)).toBe(true);
  });
});

describe('écrans', () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    vi.unstubAllGlobals();
  });
  const open = async (screenOf: () => ReturnType<typeof Qui>, id: string): Promise<{ secret: number; secrets: number[]; word: string }> => {
    vi.stubGlobal('fetch', async () => new Response(json));
    vi.stubGlobal('scrollTo', () => undefined);
    window.localStorage.setItem('boilingbrain:lang', 'fr');
    render(createElement(screenOf));
    await screen.findByTestId(`${id}-play`, {}, { timeout: 4000 }); // la base entière est relue, lente sur une machine chargée
    return JSON.parse(window.localStorage.getItem(`boilingbrain:${id}:v1`)!).daily.fr.game;
  };
  const type = (id: number): void => {
    fireEvent.change(screen.getByTestId('foot-input'), { target: { value: playerName(db, id, 'fr') } });
    fireEvent.submit(screen.getByTestId('foot-input').closest('form')!);
  };
  it('Qui est-ce ? : une erreur affiche les indices, la bonne réponse termine', async () => {
    const { secret } = await open(Qui, 'foot-qui');
    type(db.players.find((p) => p.id !== secret)!.id);
    expect(screen.getAllByTestId('qui-guess')).toHaveLength(1);
    type(secret);
    expect(screen.getByTestId('foot-answer').textContent).toBe(playerName(db, secret, 'fr'));
  });
  it('La Carrière : cinq joueurs, 24 sur 25 avec un indice', async () => {
    const { secrets } = await open(Carriere, 'foot-carriere');
    fireEvent.click(screen.getByTestId('carriere-more'));
    expect(screen.getAllByTestId('carriere-clue')).toHaveLength(2);
    secrets.forEach((id, i) => {
      type(id);
      if (i < 4) fireEvent.click(screen.getByTestId('carriere-next'));
    });
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('24 sur 25');
  });
  it('Tu chauffes : un indice, puis abandon confirmé', async () => {
    await open(Chauffe, 'foot-chauffe');
    fireEvent.click(screen.getByTestId('chauffe-hint'));
    expect(screen.getAllByTestId('chauffe-try')).toHaveLength(1);
    vi.stubGlobal('confirm', () => true);
    fireEvent.click(screen.getByTestId('foot-give-up'));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Pas trouvé cette fois, 1 indice');
  });
  it('Le Nom : se tape au clavier', async () => {
    const { word } = await open(Nom, 'foot-nom');
    for (const key of [...word, 'Enter']) fireEvent.keyDown(window, { key });
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Trouvé en 1 essai'));
  });
});
