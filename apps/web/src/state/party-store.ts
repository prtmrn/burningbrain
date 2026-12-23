// ─────────────────────────────────────────────────────────────
// state/party-store.ts — jeux à plusieurs sur un seul téléphone : partie en
// cours et tirages déjà vus par jeu, noms des joueurs communs à tous les jeux.
// ─────────────────────────────────────────────────────────────
import type { Lang } from '../i18n';
import { loadInfiltre } from './infiltre-store';

export interface PartySave<G> {
  /** Les textes tirés sont dans la langue de la partie : elle ne se reprend pas dans une autre. */
  lang: Lang | null;
  seen: Partial<Record<Lang, string[]>>;
  game: G | null;
}

const NAMES = 'boilingbrain:joueurs:v1';
const key = (id: string): string => `boilingbrain:${id}:v1`;

function read<T>(k: string): T | null {
  try {
    return JSON.parse(window.localStorage.getItem(k) ?? 'null') as T | null;
  } catch {
    return null; // stockage illisible : on repart à neuf
  }
}
function write(k: string, v: unknown): void {
  try {
    window.localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* stockage plein ou privé : la partie continue en mémoire */
  }
}

export const loadParty = <G,>(id: string): PartySave<G> => ({ lang: null, seen: {}, game: null, ...read<PartySave<G>>(key(id)) });
export const saveParty = <G,>(id: string, s: PartySave<G>): void => write(key(id), s);

/** Première fois : les joueurs déjà saisis dans L'Infiltré. */
export function loadNames(): string[] {
  const names = read<string[]>(NAMES);
  return Array.isArray(names) ? names : loadInfiltre().names;
}
export const saveNames = (names: string[]): void => write(NAMES, names);
