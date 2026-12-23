import { describe, expect, it } from 'vitest';
import { formatDegrees, labelBottom } from '../src/thermo-layout';

// calcule en px la position CSS « max(a% + bpx, …) » pour une hauteur de tube donnée
const px = (css: string, tube: number): number =>
  Math.max(...[...css.matchAll(/([\d.]+)% \+ (\d+)px/g)].map((m) => (Number(m[1]) / 100) * tube + Number(m[2])));

describe('placement des jalons (DA — pas de superposition)', () => {
  const heights = [0, 29.8, 37, 56.7, 100, 180, 233, 450, 700].map((t) => (t / 700) * 100);

  it.each([300, 420, 620])('tube de %i px : au moins 18 px entre les jalons, le haut reste en haut', (tube) => {
    const placed = heights.map((_, i) => px(labelBottom(heights, i), tube));
    expect(placed[0]).toBe(0);
    for (let i = 1; i < placed.length; i++) expect(placed[i]! - placed[i - 1]!).toBeGreaterThanOrEqual(17.9);
    expect(placed.at(-1)).toBeCloseTo(tube);
  });

  it('un jalon déjà espacé est à la hauteur exacte du mercure', () => {
    expect(px(labelBottom(heights, 7), 300)).toBeCloseTo((450 / 700) * 300, 1);
  });

  it('format français des décimales', () => {
    expect(formatDegrees(29.8)).toBe('29,8');
    expect(formatDegrees(100)).toBe('100');
  });
});
