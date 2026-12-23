// ─────────────────────────────────────────────────────────────
// infiltre/game.ts — règles de L'Infiltré, sur un seul téléphone (pur).
// Les civils ont le même mot, l'infiltré un mot voisin, l'amnésique aucun.
// À chaque tour : un indice à voix haute, un vote, un joueur éliminé.
// ─────────────────────────────────────────────────────────────
import { normalize } from '@hotbrain/engine';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;

export type Role = 'civil' | 'infiltre' | 'amnesique';
export type Winner = 'civils' | 'intrus' | 'amnesique';
export type Pair = readonly [string, string];

export interface Player {
  name: string;
  role: Role;
  out: boolean;
}

export interface Game {
  players: Player[];
  civilWord: string;
  infiltreWord: string;
  phase: 'deal' | 'clues' | 'vote' | 'reveal' | 'end';
  /** Joueur qui doit découvrir son mot (phase deal). */
  dealIndex: number;
  round: number;
  /** Premier à parler ce tour. */
  first: number;
  /** Dernier joueur éliminé (phase reveal). */
  lastOut: number | null;
  /** Mot tenté par l'amnésique éliminé. */
  guess: string | null;
  winner: Winner | null;
}

type Rng = () => number;

/** Nombre maximal d'intrus (infiltrés + amnésique) : les civils restent toujours majoritaires. */
export function maxIntrus(playerCount: number): number {
  return Math.max(1, Math.floor((playerCount - 1) / 2));
}

/** Réglages ramenés à ce que permet le nombre de joueurs. */
export function clampSetup(playerCount: number, infiltres: number, amnesique: boolean): { infiltres: number; amnesique: boolean } {
  const max = maxIntrus(playerCount);
  const inf = Math.min(Math.max(1, infiltres), max);
  return { infiltres: inf, amnesique: amnesique && inf < max };
}

function shuffle<T>(items: T[], rng: Rng): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** L'amnésique n'ouvre jamais un tour : il n'aurait rien à quoi se raccrocher. */
function pickFirst(players: Player[], rng: Rng): number {
  const can = players.flatMap((p, i) => (!p.out && p.role !== 'amnesique' ? [i] : []));
  return can[Math.floor(rng() * can.length)] ?? 0;
}

export function createGame(names: string[], infiltres: number, amnesique: boolean, pair: Pair, rng: Rng = Math.random): Game {
  const setup = clampSetup(names.length, infiltres, amnesique);
  const intrus: Role[] = [...Array<Role>(setup.infiltres).fill('infiltre'), ...(setup.amnesique ? (['amnesique'] as Role[]) : [])];
  const roles = shuffle([...intrus, ...Array<Role>(names.length - intrus.length).fill('civil')], rng);
  const players = names.map((name, i) => ({ name, role: roles[i]!, out: false }));
  const [civilWord, infiltreWord] = rng() < 0.5 ? pair : [pair[1], pair[0]];
  return {
    players,
    civilWord,
    infiltreWord,
    phase: 'deal',
    dealIndex: 0,
    round: 1,
    first: pickFirst(players, rng),
    lastOut: null,
    guess: null,
    winner: null,
  };
}

/** Mot d'un joueur ; null pour l'amnésique. */
export function wordOf(g: Game, i: number): string | null {
  const role = g.players[i]?.role;
  return role === 'civil' ? g.civilWord : role === 'infiltre' ? g.infiltreWord : null;
}

/** Le joueur a vu son mot : au suivant, puis premier tour d'indices. */
export function dealNext(g: Game): Game {
  return g.dealIndex + 1 < g.players.length ? { ...g, dealIndex: g.dealIndex + 1 } : { ...g, phase: 'clues' };
}

/** Joueurs encore en jeu, dans l'ordre de parole du tour. */
export function speakingOrder(g: Game): number[] {
  const n = g.players.length;
  return Array.from({ length: n }, (_, k) => (g.first + k) % n).filter((i) => !g.players[i]!.out);
}

export function winnerOf(players: Player[]): Winner | null {
  const alive = players.filter((p) => !p.out);
  const civils = alive.filter((p) => p.role === 'civil').length;
  if (civils === alive.length) return 'civils';
  return civils <= 1 ? 'intrus' : null;
}

export function eliminate(g: Game, i: number): Game {
  if (g.phase !== 'vote' || !g.players[i] || g.players[i].out) return g;
  const players = g.players.map((p, k) => (k === i ? { ...p, out: true } : p));
  return { ...g, players, phase: 'reveal', lastOut: i, guess: null };
}

/** Forme comparée : casse, accents, article et pluriel ne comptent pas. */
const same = (w: string): string => normalize(w).replace(/s\b/g, '');

/** L'amnésique éliminé tente le mot des civils : juste, il gagne seul. */
export function guessWord(g: Game, input: string): Game {
  if (g.phase !== 'reveal' || g.guess !== null || g.players[g.lastOut ?? -1]?.role !== 'amnesique') return g;
  const guess = input.trim();
  if (guess === '') return g;
  return same(guess) === same(g.civilWord) ? { ...g, guess, phase: 'end', winner: 'amnesique' } : { ...g, guess };
}

/** Après la révélation (ou une égalité au vote) : fin de partie ou nouveau tour. */
export function nextRound(g: Game, rng: Rng = Math.random): Game {
  const winner = winnerOf(g.players);
  if (winner) return { ...g, phase: 'end', winner };
  return { ...g, phase: 'clues', round: g.round + 1, first: pickFirst(g.players, rng), lastOut: null, guess: null };
}

/** Points de fin de partie : 2 par civil, 4 par intrus encore en jeu ou non, 6 pour l'amnésique qui gagne seul. */
export function points(g: Game): number[] {
  return g.players.map(({ role }) => {
    if (g.winner === 'civils') return role === 'civil' ? 2 : 0;
    if (g.winner === 'intrus') return role === 'civil' ? 0 : 4;
    return g.winner === 'amnesique' && role === 'amnesique' ? 6 : 0;
  });
}

/** Tire une paire jamais vue ; quand tout est vu, on repart de zéro. */
export function drawPair(pairs: readonly Pair[], seen: string[], rng: Rng = Math.random): { pair: Pair; seen: string[] } {
  const fresh = pairs.filter((p) => !seen.includes(p[0]));
  const pool = fresh.length > 0 ? fresh : pairs;
  const pair = pool[Math.floor(rng() * pool.length)]!;
  return { pair, seen: fresh.length > 0 ? [...seen, pair[0]] : [pair[0]] };
}
