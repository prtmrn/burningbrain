// ─────────────────────────────────────────────────────────────
// familles/game.ts — Les Familles : 16 mots à ranger en 4 groupes de 4 (pur).
// Les grilles sont tirées d'une réserve de familles qui se recoupent
// (« Orange » : fruit et couleur) ; une grille n'est gardée que si elle n'a
// qu'une seule solution possible d'après la réserve, et si aucune autre famille
// de la réserve n'y forme par hasard un groupe complet.
// ─────────────────────────────────────────────────────────────
import { fisherYatesShuffle, mulberry32 } from '@hotbrain/engine';

export type Level = 1 | 2 | 3 | 4;
export const LEVELS: readonly Level[] = [1, 2, 3, 4];
export const MAX_MISTAKES = 4;
/** Mots-pièges visés : ils appartiennent à deux des familles de la grille. */
const TARGET_TRAPS = 2;
const MAX_TRAPS = 3;
const ATTEMPTS = 300;

export interface Family {
  level: Level;
  title: string;
  words: readonly string[];
}

export interface Puzzle {
  /** Une famille par niveau, dans l'ordre des niveaux, avec ses 4 mots. */
  groups: Family[];
  /** Les 16 mots dans leur ordre d'affichage. */
  words: string[];
}

export interface Game {
  puzzle: Puzzle;
  /** Niveaux trouvés, dans l'ordre. */
  found: Level[];
  /** Essais ratés (mots triés, joints) et indices pris (« indice:niveau »), qui comptent comme une erreur. */
  missed: string[];
}

export type Outcome = 'found' | 'close' | 'wrong' | 'already';
type Rng = () => number;

/** Nombre de rangements possibles en 4 groupes de 4 (s'arrête à 2). */
export function countSolutions(words: readonly string[], families: readonly Family[]): number {
  // Les mots les plus contraints d'abord : l'exploration reste minuscule.
  const options = words
    .map((w) => families.flatMap((f, i) => (f.words.includes(w) ? [i] : [])))
    .sort((a, b) => a.length - b.length);
  const room = families.map(() => 4);
  let count = 0;
  const place = (i: number): void => {
    if (count > 1) return;
    if (i === options.length) {
      count++;
      return;
    }
    for (const f of options[i]!) {
      if (room[f] === 0) continue;
      room[f]!--;
      place(i + 1);
      room[f]!++;
    }
  };
  place(0);
  return count;
}

/** 4 mots d'une famille, en favorisant ceux qui vont aussi dans une autre famille de la grille. */
function pickWords(family: Family, others: readonly Family[], used: ReadonlySet<string>, traps: number, rng: Rng): string[] {
  const shared = (w: string): boolean => others.some((o) => o.words.includes(w));
  const shuffled = fisherYatesShuffle(family.words, rng).filter((w) => !used.has(w));
  const bait = shuffled.filter(shared).slice(0, traps);
  return [...bait, ...shuffled.filter((w) => !shared(w))].slice(0, 4);
}

/** `all` : réserve complète, quand on ne tire que dans une partie. */
export function buildPuzzle(pool: readonly Family[], rng: Rng, all: readonly Family[] = pool): Puzzle {
  let best: { puzzle: Puzzle; traps: number } | null = null;
  for (let n = 0; n < ATTEMPTS; n++) {
    const chosen = LEVELS.map((level) => {
      const list = pool.filter((f) => f.level === level);
      return list[Math.floor(rng() * list.length)]!;
    });
    // Chaque famille se sert à son tour, dans un ordre tiré au sort : un mot partagé n'est pris qu'une fois.
    const used = new Set<string>();
    const picked = new Map<Family, string[]>();
    for (const f of fisherYatesShuffle(chosen, rng)) {
      const four = pickWords(f, chosen.filter((o) => o !== f), used, Math.floor(rng() * 3), rng);
      four.forEach((w) => used.add(w));
      picked.set(f, four);
    }
    const groups = chosen.map((f) => ({ ...f, words: picked.get(f)! }));
    const words = groups.flatMap((g) => g.words);
    if (words.length !== 16) continue;
    const traps = words.filter((w) => chosen.filter((f) => f.words.includes(w)).length > 1).length;
    if (traps > MAX_TRAPS || (best && traps <= best.traps)) continue;
    if (countSolutions(words, chosen) !== 1) continue;
    if (all.some((f) => !chosen.includes(f) && f.words.filter((w) => words.includes(w)).length >= 4)) continue;
    best = { puzzle: { groups, words: fisherYatesShuffle(words, rng) }, traps };
    if (traps >= TARGET_TRAPS) break;
  }
  if (!best) throw new Error('Réserve de familles trop petite');
  return best.puzzle;
}

/** Grille du jour, la même pour tous. La réserve est coupée en 3 : sur 3 jours d'un même cycle, aucune famille ne revient. */
export function dailyPuzzle(pool: readonly Family[], day: number): Puzzle {
  const cycle = Math.floor(day / 3);
  const order = fisherYatesShuffle(pool, mulberry32(cycle * 7919 + 17));
  const slice = LEVELS.flatMap((level) => order.filter((f) => f.level === level).filter((_, i) => i % 3 === ((day % 3) + 3) % 3));
  return buildPuzzle(slice, mulberry32(day * 104729 + 5), pool);
}

export function newGame(puzzle: Puzzle): Game {
  return { puzzle, found: [], missed: [] };
}

export const isWon = (g: Game): boolean => g.found.length === 4;
export const isOver = (g: Game): boolean => isWon(g) || g.missed.length >= MAX_MISTAKES;

/** Familles dont l'indice a donné le nom et qui restent à trouver. */
export const hinted = (g: Game): Family[] => g.puzzle.groups.filter((f) => g.missed.includes(`indice:${f.level}`) && !g.found.includes(f.level));

/** Donne le nom du groupe le plus dur encore caché, contre une erreur ; jamais la dernière. */
export function hint(g: Game): Game {
  const target = [...g.puzzle.groups].reverse().find((f) => !g.found.includes(f.level) && !g.missed.includes(`indice:${f.level}`));
  return !target || isOver(g) || g.missed.length + 1 >= MAX_MISTAKES ? g : { ...g, missed: [...g.missed, `indice:${target.level}`] };
}

/** Mots encore à ranger, dans l'ordre d'affichage. */
export function remaining(g: Game): string[] {
  const done = new Set(g.puzzle.groups.filter((f) => g.found.includes(f.level)).flatMap((f) => f.words));
  return g.puzzle.words.filter((w) => !done.has(w));
}

export function submit(g: Game, picked: readonly string[]): { game: Game; outcome: Outcome } {
  const key = [...picked].sort().join('|');
  if (isOver(g) || picked.length !== 4 || g.missed.includes(key)) return { game: g, outcome: 'already' };
  const overlap = g.puzzle.groups.map((f) => f.words.filter((w) => picked.includes(w)).length);
  const hit = g.puzzle.groups[overlap.indexOf(4)];
  if (hit) return { game: { ...g, found: [...g.found, hit.level] }, outcome: 'found' };
  return { game: { ...g, missed: [...g.missed, key] }, outcome: overlap.includes(3) ? 'close' : 'wrong' };
}
