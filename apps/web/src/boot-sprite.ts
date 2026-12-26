// boot-sprite.ts — le pied à crampons de FootyBrain, même grille que la scène du cerveau (40 × 36).
const BOOT = [
  '......osssstto.................',
  '......osssstto.................',
  '......osssstto.................',
  '......osssstto.................',
  '......osssstto.................',
  '......osssstto.................',
  '......osssstto.................',
  '......osssstto.................',
  '.....oooooooooo................',
  '.....omkmkmkmko................',
  '.....omkmkmkmko................',
  '.....omkmkmkmko................',
  '.....omkmkmkmko................',
  '.....omkmkmkmko................',
  '.....ommmmmlllmo...............',
  '....ommmmmmmmmmmo..............',
  '....ommmmmmmmlllmo.............',
  '...ommmmmmmmmddmmmo............',
  '...ommmmdmmmddmllldoo..........',
  '...omrmdmmmmdmmmmdmmmoo........',
  '...orrrmmmlommmmdlollldooo.....',
  '...orrrmmmoommmdmoomddmmmmoo...',
  '...orrrmmmoommmdmooddmmmmddmo..',
  '...orrrmmddmmmdmmmmdmmmmdmmmmo.',
  '...orrrmmdmommdmmodmmmmdmmmmmdo',
  '...orrrmmdmmooooomdmmmddmmmddmo',
  '...orrrmmdmmmdmmmmdmmmdmmmmdmmo',
  '....orrrrrrrrrrrrrrrrrrrrrrrrro',
  '.....ooooooooooooooooooooooooo.',
  '......cc..cc.......cc..cc..cc..',
  '......cc..cc.......cc..cc..cc..',
  '......c...c........c...c...c...',
];
const BALL = ['..wwwww..', '.wwbbbww.', 'wwwwbwwww', 'bwwwwwwwb', 'bbwbbbwbb', 'bwwbbbwwb', 'wwwwbwwww', '.wbwwwbw.', '..bbwbb..'];

const FILL: Record<string, string> = {
  s: '#e8a57c', t: '#c98058', o: '#46520c', k: '#a9c411', m: '#d8f32b', d: '#bcd61c',
  r: '#ff3d63', c: '#ff3d63', l: '#ffffff', w: '#f4f4f4', b: '#33333d',
};

export interface Pixel {
  x: number;
  y: number;
  fill: string;
}

const paint = (mask: readonly string[], ox: number, oy: number): Pixel[] =>
  mask.flatMap((row, y) => [...row].flatMap((c, x) => (c === '.' ? [] : [{ x: x + ox, y: y + oy, fill: FILL[c]! }])));

export const BOOT_PIXELS: readonly Pixel[] = paint(BOOT, 0, 0);
export const BALL_PIXELS: readonly Pixel[] = paint(BALL, 31, 23);
export const GRASS_PIXELS: readonly Pixel[] = Array.from({ length: 160 }, (_, i) => ({ x: i % 40, y: 32 + Math.floor(i / 40) }))
  .filter(({ x, y }) => y > 32 || (x * 7) % 5 < 2)
  .map((p) => ({ ...p, fill: (p.x * 5 + p.y * 3) % 4 ? '#2f7d3a' : '#4aa653' }));
