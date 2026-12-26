// ─────────────────────────────────────────────────────────────
// GameArt.tsx — illustration pixel (16 × 16) de chaque jeu, à gauche de son nom.
// Un dessin = une couleur de fond, puis des rectangles [couleur, x, y, l, h],
// des lettres [couleur, x, y, texte] ou des calques [x, y, lignes].
// ─────────────────────────────────────────────────────────────
type Piece = [string, number, number, number, number] | [string, number, number, string] | [number, number, string[]];

const COLOR: Record<string, string> = {
  a: 'var(--accent)', k: '#101014', n: '#2e2e38', g: '#8b8b9a', w: '#f4f2ec', r: '#ff3d63', b: '#4a9df0', v: '#4aa653', e: '#2f7d3a',
  y: '#ffc83d', o: '#ff7a2f', u: '#8d63e6', s: '#e8a57c', z: '#a8683a', p: '#ffc4d3', q: '#d97a98', i: '#1d2a52',
};

const GLYPH: Record<string, string[]> = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], C: ['.##', '#..', '#..', '#..', '.##'], D: ['##.', '#.#', '#.#', '#.#', '##.'],
  1: ['.#.', '##.', '.#.', '.#.', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'],
};
/** « ? » à traits de deux pixels, 6 × 9. */
const ASK = (c: string) => ['.####.', '##..##', '....##', '...##.', '..##..', '..##..', '......', '..##..', '..##..'].map((r) => r.replaceAll('#', c));

const grid = (xs: number[], ys: number[], size: number, colors: string): Piece[] =>
  ys.flatMap((y, j) => xs.map((x, i): Piece => [colors[j * xs.length + i]!, x, y, size, size]));
const bust = (c: string, x: number, y: number): Piece[] => [[c, x + 2, y, 3, 3], [c, x + 1, y + 3, 5, 1], [c, x, y + 4, 7, 3]];
const shirt = (c: string, x: number): Piece[] => [['g', x + 2, 3, 2, 2], [c, x, 5, 6, 3], [c, x + 1, 8, 4, 4], ['w', x + 2, 5, 2, 1]];
const disc = (c: string): Piece[] => [[c, 5, 1, 6, 14], [c, 3, 2, 10, 12], [c, 2, 3, 12, 10], [c, 1, 5, 14, 6]];
const PITCH: Piece[] = [['e', 0, 4, 16, 4], ['e', 0, 12, 16, 4]];

const POT: [string, Piece[]] = ['n', [['w', 5, 1, 2, 2], ['w', 9, 2, 2, 2], ['w', 7, 4, 1, 1], ['g', 1, 5, 14, 2], ['k', 2, 7, 12, 3], ['k', 3, 10, 10, 1], ['o', 3, 13, 10, 3], ['o', 5, 12, 2, 1], ['o', 9, 12, 2, 1], ['y', 5, 14, 6, 2]]];
const BRAIN: [string, Piece[]] = ['n', [[2, 3, ['...pppppp...', '..pppqpppp..', '.ppqppppqpp.', 'ppppqpqppppp', 'pqpppqppqppp', 'ppqqpppqqppp', '.pppppppppp.', '....ppppqqq.', '.....ppqqq..', '......q.....']]]];
const CAMELEON: [string, Piece[]] = ['y', [[0, 2, ['......vvvvv.....', '....vvvvvvvvv...', '..vvvvevvevvvv..', '.vwwvvvvvvvvvvv.', '.vwkvvevvevvvvv.', 'vvvvvvvvvvvvvvvv', '.vvvvvvvvvv..vvv', '...vv...vv..v..v', '...v....v...v.vv', 'zzzzzzzzzzz..vv.']]]];
const PLAYER_BUST: Piece[] = [['k', 5, 1, 6, 7], ['k', 4, 2, 8, 5], ['k', 6, 8, 4, 2], ['k', 3, 9, 10, 1], ['k', 1, 10, 14, 6]];

export const ART: Record<string, [bg: string, pieces: Piece[]]> = {
  // FootyBrain
  'foot-qui': ['a', [...PLAYER_BUST, [5, 4, ASK('w')]]],
  'foot-carriere': ['n', [['b', 1, 1, 3, 5], ['r', 4, 1, 3, 5], ['b', 2, 6, 2, 1], ['r', 4, 6, 2, 1], ['w', 1, 1, 6, 1], ['y', 10, 1, 4, 6], ['y', 9, 2, 6, 4], ['k', 11, 3, 2, 2], ['v', 5, 8, 6, 5], ['v', 6, 13, 4, 1], ['v', 7, 14, 2, 1], ['w', 7, 8, 2, 7]]],
  'foot-nom': ['n', [['a', 1, 1, 7, 7], ['g', 9, 1, 6, 7], ['g', 1, 9, 7, 6], ['a', 9, 9, 6, 6], ['k', 3, 2, 'A'], ['k', 11, 2, 'B'], ['k', 3, 10, 'C'], ['k', 11, 10, 'D']]],
  'foot-chauffe': ['b', [['r', 8, 0, 8, 16], ['w', 6, 1, 4, 10], ['w', 5, 10, 6, 5], ['o', 7, 4, 2, 7], ['o', 6, 11, 4, 3], ['w', 11, 3, 2, 1], ['w', 11, 5, 2, 1], ['w', 11, 7, 2, 1]]],
  'foot-vestiaire': ['n', [['g', 0, 2, 16, 1], ...shirt('r', 1), ...shirt('b', 9), ['z', 0, 13, 16, 2]]],
  'foot-grille': ['k', grid([1, 6, 11], [1, 6, 11], 4, 'agggaagga')],
  'foot-loto': ['b', [['w', 2, 0, 13, 16], ['r', 2, 0, 13, 2], ...grid([3, 6, 9, 12], [3, 6, 9, 12], 2, 'rgggrrggggrgrggr')]],
  'foot-mines': ['v', [...PITCH, ['k', 7, 1, 2, 14], ['k', 1, 7, 14, 2], ['k', 4, 5, 8, 6], ['k', 5, 4, 6, 8], ['k', 3, 3, 2, 2], ['k', 11, 3, 2, 2], ['k', 3, 11, 2, 2], ['k', 11, 11, 2, 2], ['w', 6, 5, 2, 2]]],
  'foot-onze': ['v', [...PITCH, ['w', 7, 13, 2, 2], ...grid([1, 5, 9, 13], [9], 2, 'aaaa'), ...grid([3, 7, 11], [5, 1], 2, 'aaaaaa')]],
  'foot-top10': ['i', [['y', 6, 5, 5, 11], ['g', 1, 9, 5, 7], ['z', 11, 11, 4, 5], ['k', 7, 7, '1'], ['y', 7, 1, 3, 1], ['y', 8, 0, 1, 3]]],
  'foot-liste': ['z', [['w', 2, 2, 12, 13], ['g', 5, 1, 6, 2], ...grid([4], [5, 8, 11], 2, 'rrr'), ['g', 7, 5, 5, 1], ['g', 7, 8, 5, 1], ['g', 7, 11, 5, 1]]],
  'foot-radar': ['n', [...disc('v'), ['k', 5, 2, 6, 12], ['k', 3, 4, 10, 8], ['k', 2, 5, 12, 6], ['e', 7, 1, 1, 14], ['e', 1, 7, 14, 1], ['v', 8, 6, 1, 1], ['v', 9, 5, 1, 1], ['v', 10, 4, 1, 1], ['v', 11, 3, 1, 1], ['r', 4, 10, 2, 2]]],
  'foot-affiche': ['r', [['w', 2, 1, 12, 14], ['y', 3, 2, 10, 9], ['k', 6, 3, 4, 4], ['k', 4, 8, 8, 3], ['k', 3, 12, 10, 1], ['g', 5, 14, 6, 1]]],
  'foot-passe': ['v', [...PITCH, ['s', 2, 2, 3, 3], ['r', 1, 5, 5, 4], ['s', 11, 2, 3, 3], ['b', 10, 5, 5, 4], ['w', 7, 11, 3, 3], ['k', 8, 12, 1, 1], ['w', 3, 11, 1, 1], ['w', 5, 12, 1, 1], ['w', 11, 12, 1, 1], ['w', 13, 11, 1, 1]]],
  'foot-quiz': ['b', [['w', 1, 1, 14, 11], ['w', 3, 12, 3, 2], ['w', 3, 14, 1, 1], [5, 2, ASK('k')]]],
  'foot-vraifaux': ['v', [['r', 8, 0, 8, 16], [1, 5, ['.....w', '....ww', 'w..ww.', 'wwww..', '.ww...']], [9, 5, ['w....w', 'ww..ww', '..ww..', '..ww..', 'ww..ww', 'w....w']]]],
  'foot-intrus': ['n', [...bust('g', 0, 0), ...bust('g', 9, 0), ...bust('g', 0, 8), ...bust('r', 9, 8), ['n', 0, 7, 16, 1]]],
  'foot-cinq': ['v', [...PITCH, ['w', 3, 7, 10, 1], ['w', 5, 13, 6, 1], ['w', 7, 3, 1, 5], ['w', 3, 7, 1, 3], ['w', 4, 10, 1, 3], ['w', 12, 7, 1, 3], ['w', 11, 10, 1, 3], ...grid([6], [1], 3, 'a'), ...grid([1, 12], [6], 3, 'aa'), ...grid([3, 10], [12], 3, 'aa')]],
  'foot-morpion': ['n', [['w', 5, 1, 1, 14], ['w', 10, 1, 1, 14], ['w', 1, 5, 14, 1], ['w', 1, 10, 14, 1], ...[[1, 1], [6, 6], [12, 12]].map(([x, y]): Piece => [x!, y!, ['r.r', '.r.', 'r.r']]), ...[[11, 1], [1, 11]].map(([x, y]): Piece => [x!, y!, ['.bb.', 'b..b', 'b..b', '.bb.']])]],
  'foot-cameleon': CAMELEON,
  'foot-mercato': ['n', [...shirt('r', 0), ...shirt('b', 10), ['y', 3, 12, 8, 2], ['y', 9, 11, 2, 4], ['y', 11, 12, 1, 2]]],
  'foot-familles': ['n', [['r', 1, 1], ['y', 9, 1], ['v', 1, 9], ['b', 9, 9]].flatMap(([c, x, y]): Piece[] => [[c as string, Number(x), Number(y), 6, 2], [c as string, Number(x) + 1, Number(y) + 2, 4, 4]])],
  'foot-ordre': ['i', [['b', 1, 11, 4, 5], ['y', 6, 7, 4, 9], ['r', 11, 3, 4, 13], ['w', 1, 9, 4, 1], ['w', 6, 5, 4, 1], ['w', 11, 1, 4, 1]]],
  'foot-plusmoins': ['v', [['r', 8, 0, 8, 16], ['w', 3, 5, 2, 6], ['w', 1, 7, 6, 2], ['w', 9, 7, 6, 2]]],
  'foot-bombe': ['v', [['w', 4, 5, 7, 10], ['w', 2, 7, 11, 6], ['w', 3, 6, 9, 8], ['k', 6, 8, 3, 3], ['k', 2, 8, 1, 3], ['k', 12, 8, 1, 3], ['k', 5, 14, 2, 1], ['k', 9, 14, 2, 1], ['n', 7, 3, 3, 2], ['z', 10, 2, 2, 1], ['y', 12, 0, 3, 3]]],
  'foot-encheres': ['u', [['z', 3, 2, 8, 4], ['y', 2, 1, 2, 6], ['y', 10, 1, 2, 6], ['z', 6, 6, 2, 5], ['w', 1, 12, 12, 2], ['w', 3, 14, 8, 1]]],
  'foot-infiltre': ['r', [...bust('w', 0, 8), ...bust('w', 9, 8), ...bust('k', 5, 2), ['y', 7, 3, 1, 1], ['y', 9, 3, 1, 1]]],
  'foot-draft': ['z', [['w', 2, 2, 12, 13], ['g', 5, 1, 6, 2], ['v', 3, 4, 10, 10], ['w', 7, 11, 2, 2], ...grid([4, 7, 10], [8], 2, 'rrr'), ...grid([5, 9], [5], 2, 'rr')]],
  // BoilingBrain
  multi: ['i', [['s', 6, 1, 4, 4], ['s', 1, 4, 3, 3], ['s', 12, 4, 3, 3], ['b', 0, 8, 5, 8], ['v', 11, 8, 5, 8], ['r', 5, 6, 6, 10]]],
  boiling: POT,
  'multi-hot': POT,
  brain: BRAIN,
  'multi-brain': BRAIN,
  familles: ['n', grid([1, 5, 9, 13], [1, 5, 9, 13], 2, 'rrrryyyyvvvvbbbb').map(([c, x, y]) => [c, Number(x) - 0.5, Number(y) - 0.5, 3, 3] as Piece)],
  envers: ['u', [[5, 3, [...ASK('w')].reverse()], ['y', 1, 3, 1, 9], ['y', 14, 4, 1, 9], [0, 11, ['yyy', '.y.']], [13, 3, ['.y.', 'yyy']]]],
  mystere: ['i', [['z', 10, 10, 2, 2], ['z', 11, 11, 3, 3], ['z', 13, 13, 2, 2], ['w', 3, 1, 6, 10], ['w', 1, 3, 10, 6], ['w', 2, 2, 8, 8], ['b', 3, 3, 6, 6], ['w', 4, 4, 2, 1]]],
  frise: ['n', [['w', 0, 8, 16, 1], ['b', 1, 2, 4, 4], ['w', 2, 6, 1, 2], ['y', 6, 11, 4, 4], ['w', 7, 9, 1, 2], ['r', 11, 2, 4, 4], ['w', 12, 6, 1, 2]]],
  toutpile: ['n', [...disc('r'), ['w', 5, 3, 6, 10], ['w', 3, 5, 10, 6], ['w', 4, 4, 8, 8], ['r', 6, 5, 4, 6], ['r', 5, 6, 6, 4], ['w', 7, 7, 2, 2]]],
  themes: ['n', [['r', 1, 3, 3, 11], ['b', 4, 1, 4, 13], ['y', 8, 4, 3, 10], ['v', 11, 2, 4, 12], ['w', 1, 5, 3, 1], ['w', 4, 4, 4, 1], ['w', 4, 10, 4, 1], ['w', 11, 5, 4, 1], ['z', 0, 14, 16, 2]]],
  infiltre: ['r', [['k', 5, 1, 6, 3], ['k', 2, 4, 12, 1], ['s', 4, 5, 8, 6], ['k', 4, 6, 3, 2], ['k', 9, 6, 3, 2], ['k', 7, 6, 2, 1], ['n', 1, 11, 14, 5], ['w', 7, 11, 2, 3]]],
  loup: ['i', [['w', 12, 1, 3, 3], [2, 3, ['gg........gg', 'grg......grg', 'gggggggggggg', 'gggggggggggg', 'gyyggggggyyg', 'gykggggggkyg', 'ggggwwwwgggg', '.gggwkkwggg.', '..ggwkkwgg..', '...gwwwwg...', '....wrrw....']]]],
  onde: ['n', [['w', 5, 3, 6, 1], ['w', 3, 4, 10, 1], ['w', 2, 5, 12, 2], ['w', 1, 7, 14, 6], ['b', 10, 4, 3, 9], ['o', 9, 3, 2, 10], ['y', 7, 3, 2, 10], ['r', 5, 6, 1, 2], ['r', 6, 8, 1, 2], ['r', 7, 10, 2, 3]]],
  cameleon: CAMELEON,
  definition: ['r', [['w', 1, 3, 6, 10], ['w', 9, 3, 6, 10], ['g', 7, 4, 2, 10], ...[5, 7, 9].flatMap((y): Piece[] => [['g', 2, y, 4, 1], ['g', 10, y, 4, 1]]), ['r', 10, 5, 4, 1]]],
  encheres: ['v', [['z', 7, 10, 2, 6], ['w', 4, 0, 8, 11], ['w', 3, 2, 10, 7], ['k', 6, 2, 3, 1], ['r', 5, 2, 6, 2], ['r', 9, 4, 2, 2], ['r', 7, 6, 2, 3]]],
  bombe: ['o', [['k', 4, 5, 7, 10], ['k', 2, 7, 11, 6], ['k', 3, 6, 9, 8], ['n', 7, 3, 3, 2], ['w', 10, 2, 2, 1], ['y', 12, 0, 3, 3], ['w', 4, 7, 2, 2]]],
};

export function GameArt({ id }: { id: string }) {
  const [bg, pieces] = ART[id]!;
  const rect = (c: string, x: number, y: number, w: number, h: number, key: string) => <rect key={key} x={x} y={y} width={w} height={h} fill={COLOR[c]} />;
  const layer = (x0: number, y0: number, rows: readonly string[], key: number, c?: string) =>
    rows.flatMap((row, y) => [...row].flatMap((ch, x) => (ch === '.' ? [] : [rect(c ?? ch, x0 + x, y0 + y, 1, 1, `${key}-${x}-${y}`)])));
  return (
    <svg className="game-art" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      {rect(bg, 0, 0, 16, 16, 'bg')}
      {pieces.map((p, i) => (p.length === 3 ? layer(p[0], p[1], p[2], i) : p.length === 4 ? layer(p[1], p[2], GLYPH[p[3]]!, i, p[0]) : rect(...p, `${i}`)))}
    </svg>
  );
}
