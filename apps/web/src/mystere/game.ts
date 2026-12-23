// ─────────────────────────────────────────────────────────────
// mystere/game.ts — Mot mystère (pur) : chaque mot proposé reçoit son rang de
// proximité de sens avec le mot caché. Les rangs viennent de fichiers préparés
// par scripts/mystere.swift.
// ─────────────────────────────────────────────────────────────
import { normalize } from '@hotbrain/engine';
import type { Lang } from '../i18n';

/** Nombre de mots cachés préparés par langue, jamais un multiple de 7 (voir dailyGame). */
export const SECRETS: Record<Lang, number> = { fr: 222, en: 212, es: 209 };
export const HOT = 100;

export interface Game {
  /** Numéro du mot caché. */
  secret: number;
  /** Du premier au dernier essai ; rang 0 : trouvé, null : froid. */
  guesses: { word: string; rank: number | null; hint?: true }[];
  gaveUp: boolean;
}

export interface Lexicon {
  /** Mot caché puis ses voisins, du plus proche au plus lointain. */
  near: string[];
  ranks: Map<string, number>;
  known: Set<string>;
}

/** Forme comparée : casse, accents et pluriel ne comptent pas. */
export const key = (w: string): string => normalize(w).replace(/(?<=..)[sx]$/, '');

export function lexicon(near: string, words: string): Lexicon {
  // Une seule ligne par forme : « plages » ne prend pas de rang derrière « plage ».
  const ranks = new Map<string, number>();
  const kept: string[] = [];
  for (const w of near.split('\n')) {
    if (ranks.has(key(w))) continue;
    ranks.set(key(w), kept.length);
    kept.push(w);
  }
  return { near: kept, ranks, known: new Set(words.split('\n').map(key)) };
}

export const createGame = (secret: number): Game => ({ secret, guesses: [], gaveUp: false });
/** Tous les mots passent avant qu'un mot revienne : 7 ne divise aucun des nombres de mots cachés. */
export const dailyGame = (lang: Lang, day: number): Game => createGame((day * 7) % SECRETS[lang]);

export const found = (g: Game): boolean => g.guesses.some((x) => x.rank === 0);
export const isOver = (g: Game): boolean => g.gaveUp || found(g);
export const heat = (rank: number | null): 'found' | 'hot' | 'warm' | 'cold' => (rank === null ? 'cold' : rank === 0 ? 'found' : rank <= HOT ? 'hot' : 'warm');

export function guess(g: Game, lex: Lexicon, word: string): { game: Game; error?: 'unknown' | 'already' } {
  const k = key(word);
  if (isOver(g) || k === '') return { game: g };
  if (g.guesses.some((x) => key(x.word) === k)) return { game: g, error: 'already' };
  const rank = lex.ranks.get(k);
  if (rank === undefined && !lex.known.has(k)) return { game: g, error: 'unknown' };
  return { game: { ...g, guesses: [...g.guesses, { word: word.trim().toLowerCase(), rank: rank ?? null }] } };
}

/** Donne un mot deux fois plus proche que le meilleur essai, jamais le mot caché. */
export function hint(g: Game, lex: Lexicon): Game {
  if (isOver(g)) return g;
  const best = Math.min(...g.guesses.map((x) => x.rank ?? 1000), 1000);
  const tried = new Set(g.guesses.map((x) => key(x.word)));
  for (let r = Math.max(1, Math.floor(best / 2)); r < lex.near.length; r++) {
    if (!tried.has(key(lex.near[r]!))) return { ...g, guesses: [...g.guesses, { word: lex.near[r]!, rank: r, hint: true }] };
  }
  return g;
}
export const tries = (g: Game): number => g.guesses.filter((x) => !x.hint).length;
export const hints = (g: Game): number => g.guesses.length - tries(g);
