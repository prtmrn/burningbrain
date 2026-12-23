// state/bombe-store.ts — La Bombe : joueurs et partie en cours.
import type { Lang } from '../i18n';
import type { Game } from '../bombe/game';
import { loadInfiltre } from './infiltre-store';

export interface BombeSave {
  names: string[];
  /** Les catégories sont dans la langue de la partie : elle ne se reprend pas dans une autre. */
  lang: Lang | null;
  game: Game | null;
}

const KEY = 'boilingbrain:bombe:v1';

export function loadBombe(): BombeSave {
  try {
    const j = JSON.parse(window.localStorage.getItem(KEY) ?? 'null') as BombeSave | null;
    // Une mèche allumée ne survit pas au rechargement : on la rallume.
    if (j && Array.isArray(j.names)) return j.game?.phase === 'lit' ? { ...j, game: { ...j.game, phase: 'ready' } } : j;
  } catch {
    /* stockage illisible : réglages par défaut */
  }
  // Première fois : les joueurs déjà saisis dans L'Infiltré.
  return { names: loadInfiltre().names, lang: null, game: null };
}

export function saveBombe(s: BombeSave): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* stockage plein ou privé : la partie continue en mémoire */
  }
}
