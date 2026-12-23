// Les Familles — réserve de mots, tirage des grilles et règles.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '@hotbrain/engine';
import { LEVELS, buildPuzzle, countSolutions, dailyPuzzle, hint, hinted, isOver, isWon, newGame, remaining, submit, type Puzzle } from '../src/familles/game';
import { POOL } from '../src/familles/pool';
import { LANGS } from '../src/i18n';

const familiesOf = (p: Puzzle, lang: (typeof LANGS)[number]) => p.groups.map((g) => POOL[lang].find((f) => f.title === g.title)!);
const traps = (p: Puzzle, lang: (typeof LANGS)[number]): number =>
  p.words.filter((w) => familiesOf(p, lang).filter((f) => f.words.includes(w)).length > 1).length;

describe.each(LANGS)('réserve %s', (lang) => {
  it('familles complètes, sans doublon', () => {
    for (const f of POOL[lang]) {
      expect(f.words.length, f.title).toBeGreaterThanOrEqual(6);
      expect(new Set(f.words).size, f.title).toBe(f.words.length);
      expect(f.words.every((w) => w.trim() === w && w !== ''), f.title).toBe(true);
    }
    expect(new Set(POOL[lang].map((f) => f.title)).size).toBe(POOL[lang].length);
    for (const l of LEVELS) expect(POOL[lang].filter((f) => f.level === l).length).toBeGreaterThanOrEqual(12);
  });

  it('un an de grilles : 16 mots, une seule solution, presque toujours des pièges', () => {
    const seen = new Set<string>();
    let withTraps = 0;
    for (let day = 1; day <= 365; day++) {
      const p = dailyPuzzle(POOL[lang], day);
      expect(new Set(p.words).size).toBe(16);
      expect(countSolutions(p.words, familiesOf(p, lang)), `jour ${day}`).toBe(1);
      // Aucune famille absente de la grille n'y a quatre mots : ce serait un groupe juste, mais refusé.
      for (const f of POOL[lang]) if (!p.groups.some((g) => g.title === f.title)) expect(f.words.filter((w) => p.words.includes(w)).length, `jour ${day}, ${f.title}`).toBeLessThan(4);
      if (traps(p, lang) > 0) withTraps++;
      seen.add(p.groups.map((g) => g.title).join('|'));
    }
    expect(withTraps).toBeGreaterThan(330);
    expect(seen.size).toBeGreaterThan(180);
  });
});

describe('tirage', () => {
  it('la même grille pour tous, et pas de famille répétée sur 3 jours d\'un cycle', () => {
    expect(dailyPuzzle(POOL.fr, 45)).toEqual(dailyPuzzle(POOL.fr, 45));
    const titles = [45, 46, 47].flatMap((d) => dailyPuzzle(POOL.fr, d).groups.map((g) => g.title));
    expect(new Set(titles).size).toBe(12);
  });
  it('repère une grille ambiguë', () => {
    const a = { level: 1 as const, title: 'a', words: ['1', '2', '3', 'x', 'y'] };
    const b = { level: 2 as const, title: 'b', words: ['4', '5', '6', 'x', 'y'] };
    expect(countSolutions(['1', '2', '3', 'x', '4', '5', '6', 'y'], [a, b])).toBe(2);
  });
});

describe('partie', () => {
  const p = buildPuzzle(POOL.fr, mulberry32(3));
  const [a, b] = p.groups as [Puzzle['groups'][0], Puzzle['groups'][0]];

  it('trouver les 4 familles gagne', () => {
    let g = newGame(p);
    for (const f of p.groups) {
      const r = submit(g, [...f.words].reverse());
      expect(r.outcome).toBe('found');
      g = r.game;
    }
    expect(isWon(g)).toBe(true);
    expect(remaining(g)).toEqual([]);
  });

  it('trois sur quatre est signalé, un essai répété ne coûte rien, 4 erreurs terminent', () => {
    const close = [...a.words.slice(0, 3), b.words[0]!];
    let g = submit(newGame(p), close).game;
    expect(submit(newGame(p), close).outcome).toBe('close');
    expect(submit(g, [...close].reverse())).toEqual({ game: g, outcome: 'already' });
    expect(submit(g, [...a.words.slice(0, 2), ...b.words.slice(0, 2)]).outcome).toBe('wrong');
    for (const w of b.words.slice(1)) g = submit(g, [...a.words.slice(0, 3), w]).game;
    expect(g.missed).toHaveLength(4);
    expect(isOver(g) && !isWon(g)).toBe(true);
  });

  it('un indice nomme le groupe le plus dur et compte une erreur, jamais la dernière', () => {
    let g = hint(newGame(p));
    expect(hinted(g).map((f) => f.level)).toEqual([4]);
    g = hint(hint(g));
    expect(g.missed).toHaveLength(3);
    expect(hint(g)).toBe(g);
    expect(hinted(submit(g, p.groups[3]!.words).game).map((f) => f.level)).toEqual([2, 3]);
  });
});
