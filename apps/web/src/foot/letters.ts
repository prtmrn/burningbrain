// foot/letters.ts — comparaison d'un essai avec le nom caché, partagée par Le Nom et Le Onze de départ.
import { normalize } from '@hotbrain/engine';

/** « Müller » → « MULLER » : seules les lettres A-Z comptent. */
export const plain = (s: string): string => normalize(s).replace(/[^a-z]/g, '').toUpperCase();

export function compare(guess: string, secret: string): ('right' | 'present' | 'absent')[] {
  const left = [...secret].filter((l, i) => guess[i] !== l);
  return [...guess].map((l, i) => {
    if (secret[i] === l) return 'right';
    const at = left.indexOf(l);
    if (at < 0) return 'absent';
    left.splice(at, 1);
    return 'present';
  });
}

/** État de chaque touche du clavier après les essais. */
export function keyMarks(guesses: readonly string[], secret: string): Record<string, 'right' | 'present' | 'absent'> {
  const out: Record<string, 'right' | 'present' | 'absent'> = {};
  const rank = { absent: 0, present: 1, right: 2 };
  for (const g of guesses) compare(g, secret).forEach((m, i) => { if (!(g[i]! in out) || rank[m] > rank[out[g[i]!]!]) out[g[i]!] = m; });
  return out;
}
