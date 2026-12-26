// foot/nom.ts — Le Nom (pur) : le nom de famille d'un joueur très connu, en six essais.
import type { Lang } from '../i18n';
import type { Rng } from '../party/draw';
import { inLang, surname, type Db, type Player } from './db';
import { plain } from './letters';
import { KNOWN, stars } from './qui';

export const TRIES = 6;
/** Second mot d'un nom d'usage (Vinícius Júnior, Roberto Carlos, Alisson Becker) : personne ne le dit seul. */
const NOT_ALONE = ['JUNIOR', 'FILHO', 'CARLOS', 'CESAR', 'ENRIQUE', 'BECKER'];

export interface Game {
  secret: number;
  /** Nom à trouver, en lettres A-Z. */
  word: string;
  guesses: string[];
}

/** Le nom à trouver, ou null s'il se prête mal au jeu : particule, trait d'union, longueur, nom d'état civil dans une langue (Isco, « Francisco Román Alarcón »). */
export function wordOf(p: Player, lang: Lang): string | null {
  if (typeof p.name !== 'string' && new Set(p.name.map((n) => n.split(' ').length)).size > 1) return null;
  const last = surname(inLang(p.name, lang));
  const word = plain(last);
  return word.length === last.length && word.length >= 5 && word.length <= 8 && !NOT_ALONE.includes(word) ? word : null;
}

export function createGame(db: Db, lang: Lang, rng: Rng): Game {
  const pool = stars(db).slice(0, KNOWN).flatMap((p) => {
    const word = wordOf(p, lang);
    return word ? [{ secret: p.id, word }] : [];
  });
  return { ...pool[Math.floor(rng() * pool.length)]!, guesses: [] };
}

export const found = (g: Game): boolean => g.guesses.includes(g.word);
export const isOver = (g: Game): boolean => found(g) || g.guesses.length >= TRIES;

/** Toute suite de lettres de la bonne longueur compte ; un essai déjà fait, non. */
export const guess = (g: Game, word: string): Game => (isOver(g) || word.length !== g.word.length || g.guesses.includes(word) ? g : { ...g, guesses: [...g.guesses, word] });
