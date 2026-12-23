// L'Infiltré — règles pures et qualité des paires.
import { describe, expect, it } from 'vitest';
import { normalize } from '@hotbrain/engine';
import { clampSetup, createGame, dealNext, drawPair, eliminate, guessWord, nextRound, points, speakingOrder, winnerOf, wordOf, type Game } from '../src/infiltre/game';
import { PAIRS } from '../src/infiltre/pairs';

const NAMES = ['Ana', 'Bob', 'Cleo', 'Dan', 'Eve', 'Flo'];
const PAIR = ['Thé', 'Café'] as const;
const game = (names = NAMES, inf = 1, amn = false): Game => createGame(names, inf, amn, PAIR);
const at = (g: Game, role: string): number => g.players.findIndex((p) => p.role === role && !p.out);
const vote = (g: Game, i: number): Game => eliminate({ ...g, phase: 'vote' }, i);

describe('distribution', () => {
  it('respecte les effectifs et garde les civils majoritaires', () => {
    for (let n = 3; n <= 12; n++) {
      for (const amn of [false, true]) {
        const g = game(Array.from({ length: n }, (_, i) => `J${i}`), 9, amn);
        const civils = g.players.filter((p) => p.role === 'civil').length;
        expect(civils).toBeGreaterThan(n / 2);
        expect(g.players.some((p) => p.role === 'infiltre')).toBe(true);
      }
    }
    expect(clampSetup(4, 1, true)).toEqual({ infiltres: 1, amnesique: false });
    expect(clampSetup(5, 1, true)).toEqual({ infiltres: 1, amnesique: true });
  });

  it('deux mots différents, et aucun pour l\'amnésique', () => {
    const g = game(NAMES, 1, true);
    expect(wordOf(g, at(g, 'civil'))).toBe(g.civilWord);
    expect(wordOf(g, at(g, 'infiltre'))).toBe(g.infiltreWord);
    expect(g.civilWord).not.toBe(g.infiltreWord);
    expect(wordOf(g, at(g, 'amnesique'))).toBeNull();
  });

  it('chacun découvre son mot, puis les indices commencent, jamais par l\'amnésique', () => {
    for (let k = 0; k < 50; k++) {
      let g = game(NAMES, 1, true);
      for (let i = 0; i < NAMES.length; i++) {
        expect(g.phase).toBe('deal');
        expect(g.dealIndex).toBe(i);
        g = dealNext(g);
      }
      expect(g.phase).toBe('clues');
      expect(g.players[speakingOrder(g)[0]!]!.role).not.toBe('amnesique');
      expect(speakingOrder(g)).toHaveLength(NAMES.length);
    }
  });
});

describe('fin de partie', () => {
  it('les civils gagnent quand tous les intrus sont sortis', () => {
    const g = game();
    expect(nextRound(vote(g, at(g, 'infiltre'))).winner).toBe('civils');
  });

  it('les intrus gagnent quand il ne reste qu\'un civil', () => {
    let g = game(NAMES.slice(0, 4));
    g = nextRound(vote(g, at(g, 'civil')));
    expect(g).toMatchObject({ phase: 'clues', round: 2, winner: null });
    expect(speakingOrder(g)).toHaveLength(3);
    expect(nextRound(vote(g, at(g, 'civil'))).winner).toBe('intrus');
  });

  it('l\'amnésique gagne seul s\'il devine, sinon la partie continue', () => {
    const g = game(NAMES, 1, true);
    const out = vote(g, at(g, 'amnesique'));
    expect(guessWord(out, ` ${g.civilWord.toUpperCase()} `)).toMatchObject({ phase: 'end', winner: 'amnesique' });
    expect(guessWord({ ...out, civilWord: 'Chaussettes' }, 'une chaussette').winner).toBe('amnesique');
    const missed = guessWord(out, 'Volcan');
    expect(missed).toMatchObject({ phase: 'reveal', guess: 'Volcan' });
    expect(guessWord(missed, g.civilWord)).toBe(missed); // un seul essai
    expect(nextRound(missed)).toMatchObject({ phase: 'clues', winner: null });
  });

  it('égalité au vote : personne ne sort, nouveau tour', () => {
    const g = nextRound({ ...game(), phase: 'vote' });
    expect(g).toMatchObject({ phase: 'clues', round: 2 });
    expect(winnerOf(g.players)).toBeNull();
  });

  it('on ne sort pas un joueur deux fois', () => {
    const g = vote(game(), 0);
    expect(vote(g, 0).players).toBe(g.players);
  });
});

describe('paires', () => {
  it('sans doublon ni paire de mots identiques, dans chaque langue', () => {
    for (const pairs of Object.values(PAIRS)) {
      expect(new Set(pairs.map((p) => p[0])).size).toBe(pairs.length);
      for (const [a, b] of pairs) expect(normalize(a), a).not.toBe(normalize(b));
      expect(pairs.length).toBeGreaterThanOrEqual(80);
    }
  });

  it('ne se répètent pas avant épuisement', () => {
    const pairs = PAIRS.es;
    let seen: string[] = [];
    for (let i = 0; i < pairs.length; i++) ({ seen } = drawPair(pairs, seen));
    expect(new Set(seen).size).toBe(pairs.length);
    expect(drawPair(pairs, seen).seen).toHaveLength(1);
  });
});

describe('points', () => {
  it('2 par civil, 4 par intrus, 6 pour l\'amnésique seul', () => {
    const g = createGame(['a', 'b', 'c', 'd', 'e'], 1, true, ['x', 'y']);
    const sum = (winner: 'civils' | 'intrus' | 'amnesique') => points({ ...g, winner }).reduce((a, b) => a + b, 0);
    expect([sum('civils'), sum('intrus'), sum('amnesique')]).toEqual([6, 8, 6]);
  });
});
