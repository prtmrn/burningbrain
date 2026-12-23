// ─────────────────────────────────────────────────────────────
// bombe/game.ts — La Bombe (pur), à plusieurs sur un seul téléphone : une
// catégorie, chacun cite une réponse et passe le téléphone. Celui qui le
// tient quand la bombe explose perd une vie.
// ─────────────────────────────────────────────────────────────
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 12;
export const LIVES = 3;
const FUSE_MS: readonly [number, number] = [15_000, 45_000];
type Rng = () => number;

export interface Game {
  players: { name: string; lives: number }[];
  /** Catégories déjà tirées ; la dernière est celle en cours. */
  drawn: string[];
  phase: 'ready' | 'lit' | 'boom' | 'end';
  /** Joueur qui commence la manche (absent des parties enregistrées avant cet ajout). */
  starter?: number;
}

/** Tire une catégorie jamais vue dans la partie ; toutes vues, on repart de zéro. */
function draw(drawn: readonly string[], pool: readonly string[], rng: Rng): string[] {
  const fresh = pool.filter((c) => !drawn.includes(c));
  const from = fresh.length > 0 ? fresh : pool;
  return [...(fresh.length > 0 ? drawn : []), from[Math.floor(rng() * from.length)]!];
}

export function createGame(names: readonly string[], pool: readonly string[], drawn: readonly string[] = [], rng: Rng = Math.random): Game {
  return { players: names.map((name) => ({ name, lives: LIVES })), drawn: draw(drawn, pool, rng), phase: 'ready', starter: Math.floor(rng() * names.length) };
}

export const category = (g: Game): string => g.drawn.at(-1)!;
export const alive = (g: Game): number[] => g.players.flatMap((p, i) => (p.lives > 0 ? [i] : []));
export const fuseMs = (rng: Rng = Math.random): number => FUSE_MS[0] + rng() * (FUSE_MS[1] - FUSE_MS[0]);

export function changeCategory(g: Game, pool: readonly string[], rng: Rng = Math.random): Game {
  return g.phase === 'ready' ? { ...g, drawn: draw(g.drawn, pool, rng) } : g;
}
export const light = (g: Game): Game => (g.phase === 'ready' ? { ...g, phase: 'lit' } : g);
export const explode = (g: Game): Game => (g.phase === 'lit' ? { ...g, phase: 'boom' } : g);

/** Le joueur qui tenait le téléphone perd une vie ; il ne reste qu'un joueur : fin. */
export function loseLife(g: Game, i: number, pool: readonly string[], rng: Rng = Math.random): Game {
  if (g.phase !== 'boom' || !g.players[i] || g.players[i].lives === 0) return g;
  // Il relance la manche, ou son voisin s'il est éliminé.
  const hit = { ...g, players: g.players.map((p, k) => (k === i ? { ...p, lives: p.lives - 1 } : p)) };
  const left = alive(hit);
  return left.length <= 1 ? { ...hit, phase: 'end' } : { ...hit, phase: 'ready', drawn: draw(g.drawn, pool, rng), starter: left.find((k) => k >= i) ?? left[0]! };
}
