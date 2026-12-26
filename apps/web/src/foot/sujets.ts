// foot/sujets.ts — sujet commun à La Liste, Hors radar et Têtes d'affiche : un ou deux critères et leur énoncé.
import type { Lang } from '../i18n';
import { pick, type Rng } from '../party/draw';
import { TAGS, TROPHIES, clubName, inLang, nationName, withAll, type Db, type Player } from './db';

/** Le sujet doit réunir au moins FAMILIAR joueurs parmi les KNOWN plus connus : un club japonais n'en a que deux ou trois. */
const KNOWN = 500;
const FAMILIAR = 10;

const isTrophy = (cat: string): boolean => cat[0] === 't' && TROPHIES.includes(cat.slice(2));

/** Un ou deux critères réunissant entre `min` et `max` joueurs, et qui passent `ok`. */
export function drawSubject(db: Db, rng: Rng, min: number, max: number, ok: (answers: readonly Player[]) => boolean = () => true): string[] {
  const fame = db.players[Math.min(KNOWN, db.players.length - 1)]!.fame;
  const single = rng() < 0.35;
  for (let i = 0; i < 5000; i++) {
    const a = db.cats[pick(db.cats.length, rng)]!;
    const b = db.cats[pick(db.cats.length, rng)]!;
    const cats = single ? [a] : [a, b];
    if (cats.length === 2 && (a === b || (a[0] === 'n' && b[0] === 'n'))) continue;
    const answers = withAll(db, cats);
    if (answers.length < min || answers.length > max || (answers[FAMILIAR - 1]?.fame ?? 0) < fame) continue;
    // « Arsenal et la Premier League » : le second critère n'apporte rien.
    if (cats.length === 2 && cats.some((c) => withAll(db, [c]).length * 0.8 < answers.length)) continue;
    if (ok(answers)) return cats;
  }
  throw new Error('aucun sujet');
}

// ── Énoncé ──

const EL_MUNDIAL: Record<string, string> = { wc: 'el Mundial', euro: 'la Eurocopa', copa: 'la Copa América', can: 'la Copa África', ucl: 'la Champions', uel: 'la Europa League', ballon: 'el Balón de Oro' };

/** Club ou championnat avec son article : « le Real Madrid », « la Premier League ». */
function place(db: Db, cat: string, lang: Lang): string {
  if (cat[0] === 'c') return article(clubName(db, Number(cat.slice(2)), lang), lang);
  const name = inLang(TAGS[cat.slice(2)]!, lang);
  if (lang === 'en') return /^(La Liga|Serie A|Ligue 1|MLS)$/.test(name) ? name : `the ${name}`;
  if (lang === 'es') return name === 'LaLiga' ? name : `la ${name}`;
  return name.startsWith('Championnat') ? `le c${name.slice(1)}` : `la ${name}`;
}

/** « l'Inter Milan », « la Juventus », « Arsenal » : hors de ces listes, pas d'article en français. */
export function article(club: string, lang: Lang): string {
  if (lang === 'en') return club;
  const la = /Juventus|Roma$|Lazio|Fiorentina|Sampdoria|Real Sociedad/.test(club);
  if (lang === 'es') return `${la ? 'la' : 'el'} ${club}`;
  if (la) return `la ${club}`;
  if (/^(AC|AS|Ajax|Atl[ée]tico|Athletic|Atalanta|Inter|Olymp|Eintracht|Espanyol|Udinese)/.test(club)) return `l'${club}`;
  return /^(PSV|Vf[BL]|Real|Bayer|Borussia|Werder|Paris|Torino|Genoa|Sporting|Celt|Betis|Club)/.test(club) ? `le ${club}` : club;
}

function verb(db: Db, cat: string, lang: Lang): [verb: string, rest: string] {
  const id = cat.slice(2);
  if (isTrophy(cat)) {
    if (lang === 'fr') return ['vainqueurs ', id === 'ballon' ? "du Ballon d'Or" : TAGS[id]![0].replace('Vainqueur ', '')];
    return lang === 'en' ? ['won ', `the ${TAGS[id]![1].replace(' winner', '')}`] : ['ganaron ', EL_MUNDIAL[id]!];
  }
  if (lang === 'fr') return ['passés par ', place(db, cat, lang)];
  return lang === 'en' ? ['played ', `${cat[0] === 'c' ? 'for' : 'in'} ${place(db, cat, lang)}`] : ['pasaron ', `por ${place(db, cat, lang)}`];
}

/** « Joueurs passés par Arsenal et la Liga espagnole », « Brésil : vainqueurs de la Ligue des champions ». */
export function subjectLabel(db: Db, cats: readonly string[], lang: Lang): string {
  const nation = cats.find((c) => c[0] === 'n');
  const country = nation && nationName(db, Number(nation.slice(2)), lang);
  // Le parcours d'abord, le titre ensuite.
  const rest = cats.filter((c) => c !== nation).sort((a, b) => Number(isTrophy(a)) - Number(isTrophy(b)));
  if (!rest.length) return { fr: `${country} : tous les joueurs`, en: `${country}: any player`, es: `${country}: todos los jugadores` }[lang];
  const verbs = rest.map((c) => verb(db, c, lang));
  const both = verbs.map(([v, r], i) => (i > 0 && v === verbs[0]![0] ? r : v + r)).join({ fr: ' et ', en: ' and ', es: ' y ' }[lang]);
  // Sinon on croirait que le titre doit avoir été gagné avec ce club.
  const anyClub = rest.length === 2 && !isTrophy(rest[0]!) && /^t:ue?[cl]l$/.test(rest[1]!) ? { fr: " (avec n'importe quel club)", en: ' (with any club)', es: ' (con cualquier club)' }[lang] : '';
  if (lang === 'fr') return `${country ? `${country} : ` : ''}${both.startsWith('vainq') ? '' : country ? 'joueurs ' : 'Joueurs '}${both}${anyClub}`.replace(/^v/, 'V');
  if (lang === 'en') return `${country ? `${country} players` : 'Players'} who ${both}${anyClub}`;
  return `${country ? `${country}: j` : 'J'}ugadores que ${both}${anyClub}`;
}
