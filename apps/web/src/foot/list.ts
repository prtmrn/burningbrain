// foot/list.ts — les jeux de la rubrique Football, par famille.
export const FOOT_SOLO = {
  guess: ['qui', 'carriere', 'nom', 'chauffe', 'vestiaire'],
  grids: ['grille', 'loto', 'mines', 'onze'],
  lists: ['top10', 'liste', 'radar', 'affiche', 'passe'],
  quick: ['quiz', 'vraifaux', 'intrus', 'cinq'],
} as const;
export const FOOT_PAGES = [...Object.values(FOOT_SOLO).flat(), 'morpion', 'cameleon'] as const;
export type FootPage = (typeof FOOT_PAGES)[number];

/** Jeux jouables en ligne. Le Caméléon se joue autour d'une table. */
export const FOOT_ROOM = [...Object.values(FOOT_SOLO).flat(), 'morpion'] as const;
export type RoomGame = (typeof FOOT_ROOM)[number];
export const FOOT_MINUTES = [3, 5, 10] as const;
/** Ceux-là se jouent chacun son tour sur la même partie, jusqu'à ce nombre ; les autres, chacun la sienne avec le même tirage. */
const SHARED: Partial<Record<RoomGame, number>> = { morpion: 2, loto: 4, passe: 6 };
export const isShared = (game: RoomGame, players: number): boolean => players >= 2 && players <= (SHARED[game] ?? 0);
