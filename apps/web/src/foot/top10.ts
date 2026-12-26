// foot/top10.ts — Top 10 : une liste fermée à compléter, cinq erreurs permises.
import { normalize } from '@hotbrain/engine';
import type { Rng } from '../party/draw';
import { near, surname, type Db, type Name } from './db';
import { TOPLISTS, type TopItem, type TopList } from './toplists';

export const ERRORS = 5;

export interface Top {
  list: string;
  /** Rangs trouvés. */
  found: number[];
  /** Réponses fausses : noms complets, normalisés. */
  wrong: string[];
  /** Le joueur a demandé la réponse. */
  quit?: boolean;
}

export const listOf = (g: Top): TopList => TOPLISTS.find((l) => l.id === g.list) ?? TOPLISTS[0]!;
export const createTop = (rng: Rng): Top => ({ list: TOPLISTS[Math.floor(rng() * TOPLISTS.length)]!.id, found: [], wrong: [] });
export const topOver = (g: Top): boolean => g.quit === true || g.wrong.length >= ERRORS || g.found.length === listOf(g).items.length;

const spellings = (n: Name): readonly string[] => (typeof n === 'string' ? [n] : n);

function keys(item: TopItem, person: boolean): string[] {
  const names = spellings(item.name);
  return [...names, ...(person ? names.map(surname) : []), ...item.aliases].map(normalize);
}

const close = (a: string, b: string): boolean => a.length >= 5 && b.length >= 5 && near(a, b);

/** Un vrai nom du football, sous sa forme complète : lui seul peut coûter une erreur, et une seule fois. */
function known(db: Db, q: string): string | undefined {
  const place = [...db.nations.values(), ...db.clubs.values()].find((n) => spellings(n).some((s) => normalize(s) === q));
  const listed = TOPLISTS.flatMap((l) => l.items.filter((i) => keys(i, l.kind === 'person').includes(q)))[0]?.name;
  const player = db.players.find((p) => p.keys.some((k) => k === q || surname(k) === q))?.name;
  const name = place ?? listed ?? player;
  return name && normalize(spellings(name)[0]!);
}

export type Verdict = 'right' | 'wrong' | 'already' | 'unknown';

export function answer(db: Db, g: Top, text: string): { game: Top; verdict: Verdict; item?: number } {
  const q = normalize(text);
  const { items, kind } = listOf(g);
  const pick = (same: (k: string) => boolean): number => {
    const all = items.flatMap((it, i) => (keys(it, kind === 'person').some(same) ? [i] : []));
    return all.find((i) => !g.found.includes(i)) ?? all[0] ?? -1;
  };
  let item = pick((k) => k === q);
  const real = item < 0 ? known(db, q) : undefined;
  // « Slovaquie » n'est pas « Slovénie » mal écrit : pour un pays ou un club, un nom exact passe avant la faute de frappe.
  if (item < 0 && !(real && kind !== 'person')) item = pick((k) => close(k, q));
  if (item >= 0) return g.found.includes(item) ? { game: g, verdict: 'already', item } : { game: { ...g, found: [...g.found, item] }, verdict: 'right', item };
  if (!real) return { game: g, verdict: 'unknown' };
  return g.wrong.includes(real) ? { game: g, verdict: 'already' } : { game: { ...g, wrong: [...g.wrong, real] }, verdict: 'wrong' };
}
