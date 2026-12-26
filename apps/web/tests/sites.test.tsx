// @vitest-environment jsdom
// BoilingBrain / FootyBrain : bouton de passage, métamorphose du dessin.
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { pair, parseColor, type Cell } from '../src/morph';
import { BALL_PIXELS, BOOT_PIXELS, GRASS_PIXELS } from '../src/boot-sprite';
import { SiteHome } from '../src/components/SiteHome';

let path = '/';
vi.mock('next/navigation', () => ({ usePathname: () => path }));
afterEach(cleanup);

describe('morph', () => {
  const cells = (n: number): Cell[] => Array.from({ length: n }, (_, x) => ({ x, y: 0, rgb: [0, 0, 0] }));
  it('tous les pixels des deux dessins servent, dans les deux sens', () => {
    for (const [a, b] of [[7, 3], [3, 7], [5, 5]] as const) {
      const p = pair(cells(a), cells(b));
      expect(new Set(p.map(([c]) => c.x)).size).toBe(a);
      expect(new Set(p.map(([, c]) => c.x)).size).toBe(b);
    }
    expect(pair([], cells(3))).toEqual([]);
  });
  it('lit les deux écritures de couleur', () => {
    expect(parseColor('rgb(255, 122, 47)')).toEqual([255, 122, 47]);
    expect(parseColor('color(srgb 1 0.2 0)')).toEqual([255, 51, 0]);
  });
  it('le pied tient dans la scène', () => {
    for (const p of [...BOOT_PIXELS, ...BALL_PIXELS, ...GRASS_PIXELS]) expect(p.x >= 0 && p.x < 40 && p.y >= 0 && p.y < 36).toBe(true);
  });
});

describe('accueil', () => {
  it('le bouton mène à l’autre site, et le dessin suit l’adresse', () => {
    const { rerender, container } = render(<SiteHome>jeux</SiteHome>);
    const link = () => screen.getByTestId('site-switch').getAttribute('href');
    const hidden = (s: string) => container.querySelector<HTMLElement>(`[data-mascot='${s}']`)!.hidden;
    expect([link(), hidden('brain'), hidden('foot')]).toEqual(['/foot', false, true]);
    path = '/foot';
    rerender(<SiteHome>foot</SiteHome>);
    expect([link(), hidden('brain'), hidden('foot')]).toEqual(['/', true, false]);
    expect(screen.getByRole('heading', { level: 1 }).getAttribute('aria-label')).toBe('FootyBrain');
  });
});
