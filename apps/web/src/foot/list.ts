// foot/list.ts — les jeux de la rubrique Football, par famille.
export const FOOT_SOLO = {
  guess: ['qui', 'carriere', 'nom', 'chauffe', 'vestiaire', 'mercato'],
  grids: ['grille', 'loto', 'mines', 'onze', 'familles'],
  lists: ['top10', 'liste', 'radar', 'affiche', 'passe', 'ordre'],
  quick: ['quiz', 'vraifaux', 'intrus', 'cinq', 'plusmoins'],
} as const;
const SOLO = Object.values(FOOT_SOLO).flat();
/** Ceux-là ne se jouent qu'à plusieurs, sur la même partie. */
const TOGETHER = ['morpion', 'bombe', 'encheres', 'infiltre', 'draft'] as const;
export const FOOT_PAGES = [...SOLO, ...TOGETHER, 'cameleon'] as const;
export type FootPage = (typeof FOOT_PAGES)[number];

/** Jeux jouables en ligne. Le Caméléon se joue autour d'une table. */
export const FOOT_ROOM = [...TOGETHER, ...SOLO] as const;
export type RoomGame = (typeof FOOT_ROOM)[number];
export const FOOT_MINUTES = [3, 5, 10, 20] as const;
/** Une seule partie, chacun son tour, entre ces nombres de joueurs. Au-delà, Loto et Une-deux se jouent chacun la sienne avec le même tirage, comme les autres. */
export const SHARED: Readonly<Partial<Record<RoomGame, readonly [min: number, max: number]>>> = {
  morpion: [2, 2], loto: [2, 4], passe: [2, 6], bombe: [2, 8], encheres: [2, 8], infiltre: [3, 10], draft: [2, 4],
};
export const isShared = (game: RoomGame, players: number): boolean => players >= (SHARED[game]?.[0] ?? Infinity) && players <= SHARED[game]![1];
export const canStart = (game: RoomGame, players: number): boolean => !TOGETHER.includes(game as never) || isShared(game, players);
