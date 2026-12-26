// ─────────────────────────────────────────────────────────────
// morph.ts — change un dessin en pixels en un autre : chaque pixel du premier
// s'envole et se pose à sa place dans le second. Les couleurs sont lues dans les SVG.
// ─────────────────────────────────────────────────────────────
type Rgb = [number, number, number];
export interface Cell {
  x: number;
  y: number;
  rgb: Rgb;
}

/** « rgb(1, 2, 3) » ou « color(srgb 0.1 0.2 0.3) », la forme que rend color-mix. */
export function parseColor(css: string): Rgb {
  const [r = 0, g = 0, b = 0] = (css.replace('srgb', '').match(/[\d.]+/g) ?? []).map(Number);
  return css.startsWith('color(') ? [r * 255, g * 255, b * 255] : [r, g, b];
}

function readCells(svg: SVGSVGElement): Cell[] {
  const cells = new Map<string, Cell>();
  for (const r of svg.querySelectorAll('rect')) {
    if (r.closest('.fl-b')) continue; // seconde image des flammes
    const [x0, y0, w, h] = ['x', 'y', 'width', 'height'].map((k) => Number(r.getAttribute(k))) as [number, number, number, number];
    const rgb = parseColor(getComputedStyle(r).fill);
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) cells.set(`${x},${y}`, { x, y, rgb });
  }
  return [...cells.values()].sort((a, b) => a.y - b.y || a.x - b.x);
}

/** Couples départ → arrivée : tous les pixels des deux dessins servent au moins une fois. */
export function pair(from: readonly Cell[], to: readonly Cell[]): [Cell, Cell][] {
  const n = from.length && to.length ? Math.max(from.length, to.length) : 0;
  return Array.from({ length: n }, (_, i) => [from[Math.floor((i * from.length) / n)]!, to[Math.floor((i * to.length) / n)]!]);
}

const DURATION = 1100;
const SPREAD = 0.4;
const ease = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Joue le passage de `from` à `to` sur `canvas` (deux fois plus grand que les SVG, même centre). Rend l'arrêt. */
export function morph(canvas: HTMLCanvasElement, from: SVGSVGElement, to: SVGSVGElement, onEnd: () => void): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    onEnd();
    return () => {};
  }
  const { width: W, height: H } = to.viewBox.baseVal;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = canvas.clientWidth * dpr;
  canvas.height = canvas.clientHeight * dpr;
  const u = Math.min(canvas.width / 2 / W, canvas.height / 2 / H);
  const ox = (canvas.width - W * u) / 2;
  const oy = (canvas.height - H * u) / 2;
  const pixels = pair(readCells(from), readCells(to)).map(([a, b]) => ({ a, b, wait: SPREAD * (0.6 * (a.x / W) + 0.4 * Math.random()), side: (Math.random() - 0.5) * 16, lift: Math.random() * 8 }));
  let frame = 0;
  let start: number | null = null;
  const draw = (now: number): void => {
    start ??= now;
    const p = (now - start) / DURATION;
    if (p >= 1) return onEnd();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const { a, b, wait, side, lift } of pixels) {
      const t = ease(Math.min(1, Math.max(0, (p - wait) / (1 - SPREAD))));
      const arc = Math.sin(Math.PI * t);
      const mix = (i: 0 | 1 | 2): number => Math.round(a.rgb[i] + (b.rgb[i] - a.rgb[i]) * t);
      ctx.fillStyle = `rgb(${mix(0)},${mix(1)},${mix(2)})`;
      ctx.fillRect(Math.round(ox + (a.x + (b.x - a.x) * t + side * arc) * u), Math.round(oy + (a.y + (b.y - a.y) * t - lift * arc) * u), Math.ceil(u), Math.ceil(u));
    }
    frame = requestAnimationFrame(draw);
  };
  draw(performance.now());
  return () => cancelAnimationFrame(frame);
}
