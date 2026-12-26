// foot/familles.ts — réserve des Familles foot, tirée de la base : sélections et clubs de joueurs très connus. Les règles sont celles des Familles.
import type { Lang } from '../i18n';
import type { Rng } from '../party/draw';
import { buildPuzzle, isWon, newGame, type Family, type Game, type Level } from '../familles/game';
import { catLabel, fits, playerName, type Db } from './db';
import { clubCats, stars } from './rounds';
import { subjectLabel } from './sujets';

const KNOWN = 300;
const MIN = 6;

/**
 * Toujours deux sélections et deux clubs, et l'écran le dit. Pas de trophées : quatre vainqueurs de la Ligue des
 * champions traînent dans presque chaque grille, et ce groupe serait vrai mais refusé.
 */
export function familyPool(db: Db, lang: Lang): Family[] {
  const known = stars(db, KNOWN);
  const names = new Map(known.map((p) => [playerName(db, p.id, lang), p]));
  const families = (cats: readonly string[], levels: readonly [Level, Level]): Family[] =>
    cats
      .map((cat) => ({ title: cat[0] === 'c' ? subjectLabel(db, [cat], lang) : catLabel(db, cat, lang), words: [...names].filter(([, p]) => fits(p, cat)).map(([n]) => n) }))
      .filter((f) => f.words.length >= MIN)
      .sort((x, y) => y.words.length - x.words.length)
      // La moitié la mieux fournie est la plus facile.
      .map((f, i, all) => ({ ...f, level: levels[i < all.length / 2 ? 0 : 1] }));
  return [...families(db.cats.filter((c) => c[0] === 'n'), [1, 3]), ...families(clubCats(db), [2, 4])];
}

export const createGame = (db: Db, lang: Lang, rng: Rng): Game => newGame(buildPuzzle(familyPool(db, lang), rng));
/** Dans un salon : dix points par groupe, un de moins par erreur, un bonus pour la grille entière. */
export const points = (g: Game): number => Math.max(0, g.found.length * 10 - g.missed.length + (isWon(g) ? 5 : 0));
