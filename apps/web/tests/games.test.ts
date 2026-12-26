// /multi — jeux conseillés selon le nombre de joueurs.
import { describe, expect, it } from 'vitest';
import { FOOT_GROUP, GROUP_GAMES, MAX_GROUP, MIN_GROUP, recommend } from '../src/games';
import { ART } from '../src/components/GameArt';
import { FOOT_SOLO } from '../src/foot/list';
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
    for (let n = MIN_GROUP; n <= MAX_GROUP; n++) {
      const ideal = recommend(n).map((r) => r.ideal);
      expect(ideal[0], `${n} joueurs`).toBe(true);
      expect(ideal, `${n} joueurs`).toEqual([...ideal].sort((x, y) => Number(y) - Number(x)));
    }
    expect(ids(2)).not.toContain('loup');
    expect(ids(12).slice(0, 2)).toEqual(['loup', 'bombe']);
    expect(recommend(null)).toHaveLength(GROUP_GAMES.length);
  });

  it('chaque jeu a son nom et sa description', () => {
    for (const g of [...GROUP_GAMES, ...FOOT_GROUP]) {
      expect(MESSAGES[`game.${g.id}`]).toBeDefined();
      expect(MESSAGES[`game.${g.id}.desc`]).toBeDefined();
    }
  });
});

it('chaque jeu a son illustration', () => {
  const all = [...[...GROUP_GAMES, ...FOOT_GROUP].map((g) => g.id), ...Object.values(FOOT_SOLO).flat().map((id) => `foot-${id}`)];
  for (const id of all) expect(ART[id], id).toBeDefined();
});

describe('fitNames', () => {
  it('ajuste les places vides sans effacer un nom', () => {
    expect(fitNames(['Ana', '', '', ''], 6)).toEqual(['Ana', '', '', '', '', '']);
    expect(fitNames(['Ana', 'Bob', 'Cleo', 'Dan'], 3)).toEqual(['Ana', 'Bob', 'Cleo', 'Dan']);
    expect(fitNames(['', '', '', ''], 0)).toHaveLength(4);
  });
});
