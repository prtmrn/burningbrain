// ─────────────────────────────────────────────────────────────
// state/puzzle-store.ts — jeux solo courts (Les Familles, La Frise…) :
// partie du jour et partie libre en cours, par langue. La partie entière est
// gardée : modifier le contenu ne change jamais une partie commencée.
// ─────────────────────────────────────────────────────────────
import type { Lang } from '../i18n';
import type { Game as FamillesGame } from '../familles/game';
import type { Game as EnversGame } from '../envers/game';
import type { Game as FriseGame } from '../frise/game';
import type { Game as ToutPileGame } from '../toutpile/game';
import type { Game as MystereGame } from '../mystere/game';

export interface PuzzleSave<G> {
  daily: Partial<Record<Lang, { day: number; game: G }>>;
  free: Partial<Record<Lang, G>>;
}

export interface PuzzleStore<G> {
  load(): PuzzleSave<G>;
  save(s: PuzzleSave<G>): void;
}

export function puzzleStore<G>(key: string): PuzzleStore<G> {
  return {
    load() {
      try {
        return { daily: {}, free: {}, ...(JSON.parse(window.localStorage.getItem(key) ?? 'null') as PuzzleSave<G> | null) };
      } catch {
        return { daily: {}, free: {} }; // stockage illisible : on repart à neuf
      }
    },
    save(s) {
      try {
        window.localStorage.setItem(key, JSON.stringify(s));
      } catch {
        /* stockage plein ou privé : la partie continue en mémoire */
      }
    },
  };
}

export const famillesStore = puzzleStore<FamillesGame>('boilingbrain:familles:v1');
export const enversStore = puzzleStore<EnversGame>('boilingbrain:envers:v1');
export const friseStore = puzzleStore<FriseGame>('boilingbrain:frise-solo:v1');
export const toutpileStore = puzzleStore<ToutPileGame>('boilingbrain:toutpile-solo:v1');
export const mystereStore = puzzleStore<MystereGame>('boilingbrain:mystere:v1');
