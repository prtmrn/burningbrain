// ─────────────────────────────────────────────────────────────
// state/infiltre-store.ts — L'Infiltré : joueurs, réglages, paires déjà
// vues et partie en cours (un rechargement en pleine tournée ne perd rien).
// ─────────────────────────────────────────────────────────────
import type { Lang } from '../i18n';
import { MAX_PLAYERS, MIN_PLAYERS, type Game } from '../infiltre/game';

export interface InfiltreSave {
  names: string[];
  infiltres: number;
  amnesique: boolean;
  seen: Partial<Record<Lang, string[]>>;
  game: Game | null;
  /** Points cumulés par nom, remis à zéro quand on change les joueurs. */
  scores: Record<string, number>;
}

const key = (id: string): string => `boilingbrain:${id}:v1`;
export const DEFAULT_SAVE: InfiltreSave = { names: ['', '', '', ''], infiltres: 1, amnesique: true, seen: {}, game: null, scores: {} };

/** Ajuste la liste au nombre annoncé sur l'accueil, sans jamais effacer un nom saisi. */
export function fitNames(names: string[], wanted: number, min = MIN_PLAYERS, max = MAX_PLAYERS): string[] {
  if (!Number.isInteger(wanted) || wanted < min || wanted > max) return names;
  const kept = names.filter((n) => n.trim() !== '');
  return [...kept, ...Array<string>(Math.max(0, wanted - kept.length)).fill('')];
}

export function loadInfiltre(id = 'infiltre'): InfiltreSave {
  try {
    const j = JSON.parse(window.localStorage.getItem(key(id)) ?? 'null') as InfiltreSave | null;
    if (j && Array.isArray(j.names) && j.names.length >= 3) return { ...DEFAULT_SAVE, ...j };
  } catch {
    /* stockage illisible : réglages par défaut */
  }
  return DEFAULT_SAVE;
}

export function saveInfiltre(s: InfiltreSave, id = 'infiltre'): void {
  try {
    window.localStorage.setItem(key(id), JSON.stringify(s));
  } catch {
    /* stockage plein ou privé : la partie continue en mémoire */
  }
}
