'use client';
// Mascot.tsx — le cerveau de BoilingBrain ou le pied à crampons de FootyBrain ; l'un se change en l'autre.
import { useLayoutEffect, useRef } from 'react';
import { BRAIN_CELLS } from '../brain-sprite';
import { BALL_PIXELS, BOOT_PIXELS, GRASS_PIXELS, type Pixel } from '../boot-sprite';
import { morph } from '../morph';
import type { Site } from '../hooks/useSite';
import { useT } from '../i18n';
import { BrainStage } from './BrainStage';

const pixels = (list: readonly Pixel[]) => list.map((p) => <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width={1} height={1} fill={p.fill} />);

function BootStage() {
  const [t] = useT();
  return (
    <div className="brain-stage">
      <svg className="brain-svg" viewBox="0 0 40 36" shapeRendering="crispEdges" role="img" aria-label={t('foot.boot')}>
        {pixels(GRASS_PIXELS)}
        <g className="boot-ball">{pixels(BALL_PIXELS)}</g>
        <g className="boot-body">{pixels(BOOT_PIXELS)}</g>
      </svg>
    </div>
  );
}

/** Petit dessin du site, pour le bouton de passage. */
export function SiteIcon({ site }: { site: Site }) {
  return (
    <svg viewBox={site === 'foot' ? '-2 0 32 32' : '0 -4 30 28'} shapeRendering="crispEdges" aria-hidden="true">
      {site === 'foot' ? pixels(BOOT_PIXELS) : BRAIN_CELLS.map((c) => <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width={1} height={1} className={`b-${c.kind}`} />)}
    </svg>
  );
}

const still = (): boolean => document.documentElement.classList.contains('low-power') || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function Mascot({ site }: { site: Site }) {
  const box = useRef<HTMLDivElement>(null);
  const shown = useRef(site);
  useLayoutEffect(() => {
    const from = shown.current;
    shown.current = site;
    if (from === site || still()) return;
    const el = box.current!;
    const svg = (s: Site) => el.querySelector<SVGSVGElement>(`[data-mascot='${s}'] svg`)!;
    const end = (): void => el.classList.remove('morphing');
    el.classList.add('morphing');
    const stop = morph(el.querySelector('canvas')!, svg(from), svg(site), end);
    return () => {
      stop();
      end();
    };
  }, [site]);
  return (
    <div className="mascot" ref={box}>
      <div data-mascot="brain" hidden={site !== 'brain'}><BrainStage heat={0.6} showLabel={false} /></div>
      <div data-mascot="foot" hidden={site !== 'foot'}><BootStage /></div>
      <canvas aria-hidden="true" />
    </div>
  );
}
