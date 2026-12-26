// ─────────────────────────────────────────────────────────────
// foot/db.ts — base des footballeurs (Wikidata, voir content/build) : lecture,
// recherche d'un nom, critères (« a joué à… », « a gagné… »).
// ─────────────────────────────────────────────────────────────
import { normalize } from '@hotbrain/engine';
import type { Lang } from '../i18n';

/** Nom unique, ou un par langue [fr, en, es]. */
export type Name = string | readonly [string, string, string];
export type Pos = 'G' | 'D' | 'M' | 'A';

export interface RawDb {
  clubs: [id: number, name: Name][];
  nations: [id: number, name: Name][];
  /** Clubs, sélections et championnats assez fournis pour servir de critère. */
  cats: string[];
  players: [id: number, name: Name, aliases: string[], born: number, nation: number, pos: Pos, clubs: [club: number, from: number, to: number][], tags: string[], fame: number][];
}

export interface Player {
  id: number;
  name: Name;
  born: number;
  nation: number;
  pos: Pos;
  /** Du premier au dernier. `to` vaut 9999 tant que le joueur y est ; années inconnues : 0. */
  clubs: readonly [club: number, from: number, to: number][];
  /** Championnats joués et trophées gagnés. */
  tags: ReadonlySet<string>;
  /** Nombre de langues de Wikipédia : sert de notoriété. */
  fame: number;
  /** Façons d'écrire son nom, normalisées. */
  keys: readonly string[];
}

export interface Db {
  /** Du plus au moins connu. */
  players: readonly Player[];
  byId: ReadonlyMap<number, Player>;
  clubs: ReadonlyMap<number, Name>;
  nations: ReadonlyMap<number, Name>;
  cats: readonly string[];
}

export const inLang = (n: Name, lang: Lang): string => (typeof n === 'string' ? n : n[lang === 'fr' ? 0 : lang === 'en' ? 1 : 2]);

export function buildDb(raw: RawDb): Db {
  const players = raw.players.map(([id, name, aliases, born, nation, pos, clubs, tags, fame]): Player => ({
    id, name, born, nation, pos, clubs, fame,
    tags: new Set(tags),
    keys: [...new Set([...(typeof name === 'string' ? [name] : name), ...aliases].map(normalize))],
  }));
  return { players, byId: new Map(players.map((p) => [p.id, p])), clubs: new Map(raw.clubs), nations: new Map(raw.nations), cats: raw.cats };
}

let loading: Promise<Db> | null = null;
export function loadDb(): Promise<Db> {
  loading ??= fetch('/content/foot/players.v1.json')
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<RawDb>;
    })
    .then(buildDb)
    .catch((e) => {
      loading = null; // réseau coupé : le prochain essai recommence
      throw e;
    });
  return loading;
}

export const playerName = (db: Db, id: number, lang: Lang): string => inLang(db.byId.get(id)?.name ?? '?', lang);
export const nationName = (db: Db, id: number, lang: Lang): string => inLang(db.nations.get(id) ?? '?', lang);
export const clubName = (db: Db, id: number, lang: Lang): string => inLang(db.clubs.get(id) ?? '?', lang);
/** Nom de famille : ce qui suit le prénom. */
export const surname = (name: string): string => name.split(' ').slice(1).join(' ') || name;

// ── Critères ── « c:<club> », « n:<sélection> », « t:<championnat ou trophée> »

export function fits(p: Player, cat: string): boolean {
  const kind = cat[0];
  if (kind === 't') return p.tags.has(cat.slice(2));
  const id = Number(cat.slice(2));
  return kind === 'c' ? p.clubs.some(([c]) => c === id) : p.nation === id;
}

/** Un tirage teste des centaines de sujets : la liste de chaque critère n'est calculée qu'une fois par base. */
const lists = new WeakMap<Db, Map<string, readonly Player[]>>();
function withOne(db: Db, cat: string): readonly Player[] {
  if (!lists.has(db)) lists.set(db, new Map());
  const known = lists.get(db)!;
  if (!known.has(cat)) known.set(cat, db.players.filter((p) => fits(p, cat)));
  return known.get(cat)!;
}
export const withAll = (db: Db, cats: readonly string[]): Player[] => (cats.length ? withOne(db, cats[0]!).filter((p) => cats.slice(1).every((c) => fits(p, c))) : [...db.players]);

export const TAGS: Record<string, readonly [string, string, string]> = {
  epl: ['Premier League', 'Premier League', 'Premier League'],
  liga: ['Liga espagnole', 'La Liga', 'LaLiga'],
  seriea: ['Serie A italienne', 'Serie A', 'Serie A italiana'],
  bundes: ['Bundesliga', 'Bundesliga', 'Bundesliga'],
  ligue1: ['Ligue 1', 'Ligue 1', 'Ligue 1'],
  erediv: ['Championnat néerlandais', 'Eredivisie', 'Liga neerlandesa'],
  liganos: ['Championnat portugais', 'Primeira Liga', 'Liga portuguesa'],
  superlig: ['Championnat turc', 'Turkish Süper Lig', 'Liga turca'],
  mls: ['MLS', 'MLS', 'MLS'],
  saudi: ['Championnat saoudien', 'Saudi Pro League', 'Liga saudí'],
  brasil: ['Championnat brésilien', 'Brazilian Série A', 'Liga brasileña'],
  argentina: ['Championnat argentin', 'Argentine Primera', 'Liga argentina'],
  china: ['Championnat chinois', 'Chinese Super League', 'Liga china'],
  wc: ['Vainqueur de la Coupe du monde', 'World Cup winner', 'Campeón del mundo'],
  euro: ["Vainqueur de l'Euro", 'Euros winner', 'Campeón de Europa'],
  copa: ['Vainqueur de la Copa América', 'Copa América winner', 'Campeón de la Copa América'],
  can: ["Vainqueur de la Coupe d'Afrique", 'Africa Cup winner', 'Campeón de la Copa África'],
  ucl: ['Vainqueur de la Ligue des champions', 'Champions League winner', 'Campeón de la Champions'],
  uel: ['Vainqueur de la Ligue Europa', 'Europa League winner', 'Campeón de la Europa League'],
  ballon: ["Ballon d'Or", "Ballon d'Or", 'Balón de Oro'],
};
export const TROPHIES = ['wc', 'euro', 'copa', 'can', 'ucl', 'uel', 'ballon'];

/** Intitulé court, pour une case. */
export function catLabel(db: Db, cat: string, lang: Lang): string {
  if (cat[0] === 't') return inLang(TAGS[cat.slice(2)]!, lang);
  const id = Number(cat.slice(2));
  return cat[0] === 'c' ? clubName(db, id, lang) : nationName(db, id, lang);
}

/** Phrase : « a joué à Arsenal », « a gagné la Coupe du monde ». */
export function catPhrase(db: Db, cat: string, lang: Lang): string {
  const name = catLabel(db, cat, lang);
  if (cat[0] === 'n') return { fr: `sélection : ${name}`, en: `national team: ${name}`, es: `selección: ${name}` }[lang];
  if (cat[0] === 't' && TROPHIES.includes(cat.slice(2))) return lang === 'en' || cat === 't:ballon' ? name : name.charAt(0).toLowerCase() + name.slice(1);
  return { fr: `a joué : ${name}`, en: `played for: ${name}`, es: `jugó en: ${name}` }[lang];
}

// ── Recherche ──

const starts = (key: string, words: readonly string[]): boolean => {
  const parts = key.split(' ');
  return words.every((w) => parts.some((p) => p.startsWith(w))) || key.startsWith(words.join(' '));
};

/** Vrai si une faute au plus sépare les deux mots (deux à partir de 8 lettres). */
export function near(a: string, b: string): boolean {
  const max = Math.min(a.length, b.length) >= 8 ? 2 : 1;
  if (Math.abs(a.length - b.length) > max) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length]! <= max;
}

const names = (p: Player): string[] => (typeof p.name === 'string' ? [p.name] : p.name).map(normalize);

/** `q` (normalisé) désigne ce joueur : nom complet, surnom, ou nom de famille (« messi »). */
export const called = (p: Player, q: string): boolean => p.keys.includes(q) || (p.keys.some((k) => k.endsWith(` ${q}`)) && names(p).some((n) => n.endsWith(` ${q}`)));

/** Joueurs dont le nom commence comme la saisie, les plus connus d'abord ; à défaut, ceux à une faute près. */
export function search(db: Db, text: string, limit = 6): Player[] {
  const q = normalize(text);
  if (q.length < 2) return [];
  const words = q.split(' ');
  const hits = db.players.filter((p) => called(p, q));
  const whole = hits.filter((p) => names(p).includes(q));
  const exact = [...whole, ...hits.filter((p) => !whole.includes(p))];
  const begin = db.players.filter((p) => !exact.includes(p) && p.keys.some((k) => starts(k, words)));
  const found = [...exact, ...begin].slice(0, limit);
  if (found.length || q.length < 5) return found;
  return db.players.filter((p) => p.keys.some((k) => near(k, q) || k.split(' ').some((w) => w.length >= 5 && near(w, q)))).slice(0, limit);
}

// ── Coéquipiers ──

/**
 * Club où les deux ont joué en même temps, ou null. L'un parti l'année où l'autre arrive ne compte
 * pas : on ne connaît que les années, et ils se sont presque toujours croisés sans jouer ensemble.
 */
export function sharedClub(a: Player, b: Player): number | null {
  if (a.id === b.id) return null;
  for (const [club, from, to] of a.clubs) if (from && b.clubs.some(([c, f, t]) => c === club && f > 0 && ((f < to && from < t) || (f === from && t === to)))) return club;
  return null;
}
