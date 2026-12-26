// foot/list.ts — les jeux de la rubrique Football, par famille.
export const FOOT_SOLO = {
  guess: ['qui', 'carriere', 'nom', 'chauffe', 'vestiaire'],
  grids: ['grille', 'loto', 'mines', 'onze'],
  lists: ['top10', 'liste', 'radar', 'affiche', 'passe'],
  quick: ['quiz', 'vraifaux', 'intrus', 'cinq'],
} as const;
export const FOOT_PAGES = [...Object.values(FOOT_SOLO).flat(), 'morpion', 'cameleon'] as const;
export type FootPage = (typeof FOOT_PAGES)[number];
