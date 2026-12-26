// ─────────────────────────────────────────────────────────────
// games.ts — jeux à plusieurs et nombre de joueurs qui leur va le mieux.
// Ajouter un jeu ici suffit pour qu'il soit recommandé dans /multi.
// ─────────────────────────────────────────────────────────────
import { MAX_PLAYERS as INFILTRE_MAX, MIN_PLAYERS as INFILTRE_MIN } from './infiltre/game';
import { MAX_PLAYERS as BOMBE_MAX, MIN_PLAYERS as BOMBE_MIN } from './bombe/game';
import { MAX_PLAYERS as ONDE_MAX, MIN_PLAYERS as ONDE_MIN } from './onde/game';
import { MAX_PLAYERS as CAMELEON_MAX, MIN_PLAYERS as CAMELEON_MIN } from './cameleon/game';
import { MAX_PLAYERS as DEFINITION_MAX, MIN_PLAYERS as DEFINITION_MIN } from './definition/game';
import { MAX_PLAYERS as ENCHERES_MAX, MIN_PLAYERS as ENCHERES_MIN } from './encheres/game';
import { MAX_PLAYERS as LOUP_MAX, MIN_PLAYERS as LOUP_MIN } from './loup/game';
import { MAX_PLAYERS as FRISE_MAX, MIN_PLAYERS as FRISE_MIN } from './frise/game';
import { MAX_PLAYERS as TOUTPILE_MAX, MIN_PLAYERS as TOUTPILE_MIN } from './toutpile/game';
import { MAX_PLAYERS as ROOM_MAX } from './server/multi/phase';

export interface GroupGame {
  id: 'infiltre' | 'multi-hot' | 'multi-brain' | 'familles' | 'bombe' | 'onde' | 'cameleon' | 'definition' | 'encheres' | 'loup' | 'frise' | 'toutpile' | 'foot-morpion' | 'foot-passe' | 'foot-loto' | 'foot-cameleon' | 'foot-bombe' | 'foot-encheres' | 'foot-infiltre' | 'foot-draft';
  /** Nombres de joueurs acceptés. */
  min: number;
  max: number;
  /** Nombres de joueurs où le jeu est le meilleur (choix éditorial). */
  best: readonly [number, number];
  onePhone: boolean;
  href(players: number | null): string;
  /** Phrase de la version à plusieurs, quand `game.<id>.desc` décrit la version solo. */
  desc?: string;
}

/** `joueurs` ouvre aussi la version de groupe des jeux qui se jouent seul. */
const onPhone = (path: string) => (n: number | null): string => `/${path}?joueurs=${n ?? ''}`;

/** À intérêt égal, l'ordre de cette liste décide. */
export const GROUP_GAMES: readonly GroupGame[] = [
  { id: 'infiltre', min: INFILTRE_MIN, max: INFILTRE_MAX, best: [5, 10], onePhone: true, href: onPhone('infiltre') },
  { id: 'loup', min: LOUP_MIN, max: LOUP_MAX, best: [8, 12], onePhone: true, href: onPhone('loup') },
  { id: 'onde', min: ONDE_MIN, max: ONDE_MAX, best: [4, 8], onePhone: true, href: onPhone('onde') },
  { id: 'cameleon', min: CAMELEON_MIN, max: CAMELEON_MAX, best: [4, 8], onePhone: true, href: onPhone('cameleon') },
  { id: 'definition', min: DEFINITION_MIN, max: DEFINITION_MAX, best: [4, 6], onePhone: true, href: onPhone('definition') },
  { id: 'encheres', min: ENCHERES_MIN, max: ENCHERES_MAX, best: [2, 6], onePhone: true, href: onPhone('encheres') },
  { id: 'toutpile', min: TOUTPILE_MIN, max: TOUTPILE_MAX, best: [2, 8], onePhone: true, href: onPhone('toutpile') },
  { id: 'frise', min: FRISE_MIN, max: FRISE_MAX, best: [2, 4], onePhone: true, href: onPhone('frise') },
  { id: 'bombe', min: BOMBE_MIN, max: BOMBE_MAX, best: [2, 12], onePhone: true, href: onPhone('bombe') },
  { id: 'multi-hot', min: 2, max: ROOM_MAX, best: [2, 8], onePhone: false, href: () => '/multi/salon' },
  { id: 'multi-brain', min: 2, max: ROOM_MAX, best: [2, 4], onePhone: false, href: () => '/multi/salon?mode=brain' },
  { id: 'familles', min: 2, max: 4, best: [2, 2], onePhone: true, href: () => '/familles' },
];

/** Ceux de FootyBrain, sur son accueil. */
export const FOOT_GROUP: readonly GroupGame[] = [
  { id: 'foot-morpion', min: 2, max: 2, best: [2, 2], onePhone: true, href: onPhone('foot/morpion') },
  { id: 'foot-passe', min: 2, max: 6, best: [2, 4], onePhone: true, href: onPhone('foot/passe'), desc: 'foot.group.passe' },
  { id: 'foot-loto', min: 2, max: 4, best: [2, 4], onePhone: true, href: onPhone('foot/loto'), desc: 'foot.group.loto' },
  { id: 'foot-bombe', min: 2, max: 8, best: [2, 6], onePhone: true, href: onPhone('foot/bombe') },
  { id: 'foot-encheres', min: 2, max: 8, best: [2, 5], onePhone: true, href: onPhone('foot/encheres') },
  { id: 'foot-draft', min: 2, max: 4, best: [2, 3], onePhone: true, href: onPhone('foot/draft') },
  { id: 'foot-infiltre', min: INFILTRE_MIN, max: INFILTRE_MAX, best: [5, 10], onePhone: true, href: onPhone('foot/infiltre') },
  { id: 'foot-cameleon', min: CAMELEON_MIN, max: CAMELEON_MAX, best: [4, 8], onePhone: true, href: onPhone('foot/cameleon') },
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
