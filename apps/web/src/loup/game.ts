// ─────────────────────────────────────────────────────────────
// loup/game.ts — Loup-garou (pur), sans meneur : la nuit, le téléphone fait le
// tour et chacun touche un nom, pour que personne ne trahisse son rôle. Le
// dernier loup servi décide de la victime.
// ─────────────────────────────────────────────────────────────
import { fisherYatesShuffle } from '@hotbrain/engine';
import type { Rng } from '../party/draw';

export const MIN_PLAYERS = 6;
export const MAX_PLAYERS = 12;

export type Role = 'loup' | 'voyante' | 'villageois';

export interface Game {
  players: { name: string; role: Role; out: boolean }[];
  night: number;
  phase: 'night' | 'dawn' | 'debate' | 'verdict' | 'end';
  /** Joueur qui a le téléphone, la nuit. */
  turn: number;
  /** Victime choisie par les loups cette nuit. */
  target: number | null;
  /** Joueurs dont la voyante connaît le rôle. */
  seen: number[];
  /** Dernier joueur sorti ; null si le village n'a éliminé personne. */
  last: number | null;
  winner: 'loups' | 'village' | null;
}

export const wolvesFor = (players: number): number => (players < 8 ? 1 : players < 11 ? 2 : 3);

export function createGame(names: string[], rng: Rng = Math.random): Game {
  const wolves = wolvesFor(names.length);
  const roles = fisherYatesShuffle(names.map((_, i): Role => (i < wolves ? 'loup' : i === wolves ? 'voyante' : 'villageois')), rng);
  return { players: names.map((name, i) => ({ name, role: roles[i]!, out: false })), night: 1, phase: 'night', turn: 0, target: null, seen: [], last: null, winner: null };
}

export const alive = (g: Game): number[] => g.players.flatMap((p, i) => (p.out ? [] : [i]));

/** Joueurs que celui qui a le téléphone peut toucher. */
export function targets(g: Game): number[] {
  const me = g.players[g.turn]!;
  return alive(g).filter((i) => i !== g.turn && !(me.role === 'loup' && g.players[i]!.role === 'loup') && !(me.role === 'voyante' && g.seen.includes(i)));
}

function winnerOf(g: Game): Game['winner'] {
  const left = alive(g);
  const wolves = left.filter((i) => g.players[i]!.role === 'loup').length;
  return wolves === 0 ? 'village' : wolves * 2 >= left.length ? 'loups' : null;
}
const remove = (g: Game, i: number): Game => ({ ...g, last: i, players: g.players.map((p, k) => (k === i ? { ...p, out: true } : p)) });

/** Action de nuit ; `i` est null quand la voyante a déjà vu tout le monde. */
export function act(g: Game, i: number | null): Game {
  if (g.phase !== 'night' || (i === null ? targets(g).length > 0 : !targets(g).includes(i))) return g;
  const role = g.players[g.turn]!.role;
  const next = { ...g, target: role === 'loup' ? i : g.target, seen: role === 'voyante' && i !== null ? [...g.seen, i] : g.seen };
  const after = alive(g).find((k) => k > g.turn);
  return after !== undefined ? { ...next, turn: after } : { ...remove(next, next.target!), phase: 'dawn' };
}

/** Vote du village ; null : égalité, personne ne sort. */
export function banish(g: Game, i: number | null): Game {
  if (g.phase !== 'debate' || (i !== null && !alive(g).includes(i))) return g;
  return { ...(i === null ? { ...g, last: null } : remove(g, i)), phase: 'verdict' };
}

/** Suite : débat après l'aube, nuit après le vote, ou fin de partie. */
export function next(g: Game): Game {
  if (g.phase !== 'dawn' && g.phase !== 'verdict') return g;
  const winner = winnerOf(g);
  if (winner) return { ...g, phase: 'end', winner };
  return g.phase === 'dawn' ? { ...g, phase: 'debate' } : { ...g, phase: 'night', night: g.night + 1, turn: alive(g)[0]!, target: null };
}
