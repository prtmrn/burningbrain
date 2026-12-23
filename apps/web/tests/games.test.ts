// /multi — jeux conseillés selon le nombre de joueurs.
import { describe, expect, it } from 'vitest';
import { GROUP_GAMES, MAX_GROUP, MIN_GROUP, recommend } from '../src/games';
import { MESSAGES } from '../src/i18n/messages';
import { fitNames } from '../src/state/infiltre-store';

const ids = (n: number): string[] => recommend(n).map((r) => r.game.id);

describe('recommend', () => {
  it('au moins un jeu pour chaque nombre proposé, toujours jouable à ce nombre', () => {
    for (let n = MIN_GROUP; n <= MAX_GROUP; n++) {
      const list = recommend(n);
      expect(list.length, `${n} joueurs`).toBeGreaterThan(0);
      for (const { game } of list) expect(n >= game.min && n <= game.max).toBe(true);
    }
  });

  it('classe du plus au moins pertinent', () => {
    expect(ids(2)).toEqual(['bombe', 'multi-hot', 'multi-brain', 'familles']);
    expect(ids(4)).toEqual(['bombe', 'multi-hot', 'multi-brain', 'infiltre', 'familles']);
    expect(ids(6)).toEqual(['infiltre', 'bombe', 'multi-hot', 'multi-brain']);
    expect(ids(12)).toEqual(['bombe', 'infiltre']);
    expect(recommend(4).map((r) => r.ideal)).toEqual([true, true, true, false, false]);
    expect(recommend(null)).toHaveLength(GROUP_GAMES.length);
  });

  it('chaque jeu a son nom et sa description', () => {
    for (const g of GROUP_GAMES) {
      expect(MESSAGES[`game.${g.id}`]).toBeDefined();
      expect(MESSAGES[`game.${g.id}.desc`]).toBeDefined();
    }
  });
});

describe('fitNames', () => {
  it('ajuste les places vides sans effacer un nom', () => {
    expect(fitNames(['Ana', '', '', ''], 6)).toEqual(['Ana', '', '', '', '', '']);
    expect(fitNames(['Ana', 'Bob', 'Cleo', 'Dan'], 3)).toEqual(['Ana', 'Bob', 'Cleo', 'Dan']);
    expect(fitNames(['', '', '', ''], 0)).toHaveLength(4);
  });
});
