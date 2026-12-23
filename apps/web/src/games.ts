// ─────────────────────────────────────────────────────────────
// games.ts — jeux à plusieurs et nombre de joueurs qui leur va le mieux.
// Ajouter un jeu ici suffit pour qu'il soit recommandé dans /multi.
// ─────────────────────────────────────────────────────────────
import { MAX_PLAYERS as INFILTRE_MAX, MIN_PLAYERS as INFILTRE_MIN } from './infiltre/game';
import { MAX_PLAYERS as BOMBE_MAX, MIN_PLAYERS as BOMBE_MIN } from './bombe/game';
import { MAX_PLAYERS as ROOM_MAX } from './server/multi/phase';

export interface GroupGame {
  id: 'infiltre' | 'multi-hot' | 'multi-brain' | 'familles' | 'bombe';
  /** Nombres de joueurs acceptés. */
  min: number;
  max: number;
  /** Nombres de joueurs où le jeu est le meilleur (choix éditorial). */
  best: readonly [number, number];
  onePhone: boolean;
  href(players: number | null): string;
}

/** À intérêt égal, l'ordre de cette liste décide. */
export const GROUP_GAMES: readonly GroupGame[] = [
  { id: 'infiltre', min: INFILTRE_MIN, max: INFILTRE_MAX, best: [5, 10], onePhone: true, href: (n) => (n === null ? '/infiltre' : `/infiltre?joueurs=${n}`) },
  { id: 'bombe', min: BOMBE_MIN, max: BOMBE_MAX, best: [2, 12], onePhone: true, href: (n) => (n === null ? '/bombe' : `/bombe?joueurs=${n}`) },
  { id: 'multi-hot', min: 2, max: ROOM_MAX, best: [2, 8], onePhone: false, href: () => '/multi/salon' },
  { id: 'multi-brain', min: 2, max: ROOM_MAX, best: [2, 4], onePhone: false, href: () => '/multi/salon?mode=brain' },
  { id: 'familles', min: 2, max: 4, best: [2, 2], onePhone: true, href: () => '/familles' },
];

export const MIN_GROUP = Math.min(...GROUP_GAMES.map((g) => g.min));
export const MAX_GROUP = Math.max(...GROUP_GAMES.map((g) => g.max));

/** Écart entre un nombre de joueurs et la fourchette idéale (0 = idéal). */
function gap(game: GroupGame, players: number): number {
  return Math.max(game.best[0] - players, players - game.best[1], 0);
}

/** Jeux jouables à ce nombre, du plus au moins pertinent ; tous quand le nombre n'est pas dit. */
export function recommend(players: number | null): { game: GroupGame; ideal: boolean }[] {
  if (players === null) return GROUP_GAMES.map((game) => ({ game, ideal: false }));
  return GROUP_GAMES.filter((g) => players >= g.min && players <= g.max)
    .sort((a, b) => gap(a, players) - gap(b, players))
    .map((game) => ({ game, ideal: gap(game, players) === 0 }));
}
