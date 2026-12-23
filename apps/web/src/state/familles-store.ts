// ─────────────────────────────────────────────────────────────
// state/familles-store.ts — Les Familles : grille du jour et grille libre en
// cours, par langue. La grille entière est gardée : modifier la réserve de
// mots ne change jamais une partie commencée.
// ─────────────────────────────────────────────────────────────
import type { Lang } from '../i18n';
import type { Game } from '../familles/game';

export interface FamillesSave {
  daily: Partial<Record<Lang, { day: number; game: Game }>>;
  free: Partial<Record<Lang, Game>>;
}

const KEY = 'boilingbrain:familles:v1';
const EMPTY: FamillesSave = { daily: {}, free: {} };

export function loadFamilles(): FamillesSave {
  try {
    return { ...EMPTY, ...(JSON.parse(window.localStorage.getItem(KEY) ?? 'null') as FamillesSave | null) };
  } catch {
    return EMPTY; // stockage illisible : on repart à neuf
  }
}

export function saveFamilles(s: FamillesSave): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* stockage plein ou privé : la partie continue en mémoire */
  }
}
