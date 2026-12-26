// foot/bombe.ts — La Bombe foot (pur) : citer un joueur passé par le club affiché, puis passer la bombe. Celui qui l'a en main à l'explosion perd une vie.
import { fisherYatesShuffle } from '@hotbrain/engine';
import type { Rng } from '../party/draw';
import { fits, type Db, type Player } from './db';
import { clubCats } from './rounds';

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 8;
export const LIVES = 3;
const FUSE_MS: readonly [number, number] = [25_000, 70_000];
/** Personne ne reçoit une bombe impossible à passer. */
const MIN_LEFT = 5_000;

export interface Game {
  players: string[];
  lives: number[];
  turn: number;
  /** Clubs à venir ; le premier est affiché. */
  clubs: string[];
  phase: 'ready' | 'lit';
  /** Temps qui reste au début du tour. Secret : l'écran n'en montre que le battement. */
  fuse: number;
  named: number[];
  last: { player: number; id: number | null; cat: string; ok: boolean } | null;
}

const deck = (db: Db, rng: Rng): string[] => fisherYatesShuffle(clubCats(db), rng);

export function createGame(db: Db, players: string[], rng: Rng = Math.random): Game {
  return { players, lives: players.map(() => LIVES), turn: Math.floor(rng() * players.length), clubs: deck(db, rng), phase: 'ready', fuse: 0, named: [], last: null };
}

export const isOver = (g: Game): boolean => g.lives.filter((n) => n > 0).length < 2;
const after = (g: Game, lives: readonly number[]): number => g.players.map((_, k) => (g.turn + 1 + k) % g.players.length).find((i) => lives[i]! > 0)!;

export const light = (g: Game, rng: Rng = Math.random): Game =>
  g.phase === 'lit' || isOver(g) ? g : { ...g, phase: 'lit', fuse: FUSE_MS[0] + Math.round(rng() * (FUSE_MS[1] - FUSE_MS[0])), named: [], last: null };

/** Un nom juste passe la bombe avec le temps restant ; un nom faux fait seulement perdre du temps. */
export function say(db: Db, g: Game, id: number, left: number): Game {
  if (g.phase !== 'lit' || g.named.includes(id)) return g;
  const cat = g.clubs[0]!;
  if (!fits(db.byId.get(id)!, cat)) return { ...g, last: { player: g.turn, id, cat, ok: false } };
  return { ...g, turn: after(g, g.lives), fuse: Math.max(MIN_LEFT, Math.round(left)), named: [...g.named, id], last: { player: g.turn, id, cat, ok: true } };
}

/** Le perdant rallume la suivante, ou son voisin s'il est éliminé. */
export function explode(db: Db, g: Game, rng: Rng = Math.random): Game {
  if (g.phase !== 'lit') return g;
  const lives = g.lives.map((n, i) => (i === g.turn ? n - 1 : n));
  const clubs = g.clubs.length > 1 ? g.clubs.slice(1) : deck(db, rng);
  return { ...g, lives, clubs, phase: 'ready', turn: lives[g.turn]! > 0 ? g.turn : after(g, lives), last: { player: g.turn, id: null, cat: g.clubs[0]!, ok: false } };
}

/** Le joueur le plus connu que personne n'a cité. */
export const example = (db: Db, g: Game, cat: string): Player | undefined => db.players.find((p) => fits(p, cat) && !g.named.includes(p.id));
