'use client';

// /foot — jeux de FootyBrain : à plusieurs, puis seul, une famille à la fois.
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { dayNumber } from '@hotbrain/engine';
import { hotbrainConfig } from '../../config';
import { GameRow } from '../GameRow';
import { resetLabel } from '../GamePlay';
import { footDone } from '../../state/foot-store';
import { FOOT_SOLO } from '../../foot/list';
import { FOOT_GROUP } from '../../games';
import { useT } from '../../i18n';

type Family = keyof typeof FOOT_SOLO;
const FAMILIES = Object.keys(FOOT_SOLO) as Family[];
const KEY = 'footybrain:family';

export function FootHome() {
  const [t, lang] = useT();
  const [done, setDone] = useState<Record<string, number> | null>(null);
  const [family, setFamily] = useState<Family>('guess');
  // La famille est retenue le temps de la visite : au retour d'une partie, on la retrouve.
  useEffect(() => {
    setDone(footDone());
    try {
      const last = FAMILIES.find((f) => f === window.sessionStorage.getItem(KEY));
      if (last) setFamily(last);
    } catch {
      /* stockage indisponible : première famille */
    }
  }, []);
  const choose = (f: Family): void => {
    setFamily(f);
    try {
      window.sessionStorage.setItem(KEY, f);
    } catch {
      /* ignoré */
    }
  };
  if (!done) return null;
  const now = Date.now();
  const today = dayNumber(now, hotbrainConfig);
  return (
    <div className="start-menu">
      <div className="menu-head foot-online">
        <h2>{t('home.group')}</h2>
        <Link href="/foot/salon" className="btn" data-testid="foot-online">{t('foot.room.title')}</Link>
      </div>
      <ul className="game-list solo">
        {FOOT_GROUP.map((g) => (
          <GameRow key={g.id} art={g.id} title={t(`game.${g.id}`)} desc={t(g.desc ?? `game.${g.id}.desc`)}>
            <Link href={g.href(null)} className="btn secondary" data-testid={`${g.id}-group`}>{t('count.play')}</Link>
          </GameRow>
        ))}
      </ul>
      <div className="menu-head">
        <h2>{t('home.solo')}</h2>
        <p>{resetLabel(now, lang)}</p>
      </div>
      <div className="foot-tabs" role="group" aria-label={t('home.solo')}>
        {FAMILIES.map((f) => (
          <button key={f} type="button" className={`choice${f === family ? ' on' : ''}`} aria-pressed={f === family} onClick={() => choose(f)} data-testid={`family-${f}`}>
            {t(`foot.${f}`)}
          </button>
        ))}
      </div>
      <ul className="game-list solo">
        {FOOT_SOLO[family].map((id) => (
          <GameRow key={id} art={`foot-${id}`} title={t(`game.foot-${id}`)} desc={t(`game.foot-${id}.desc`)}>
            <Link href={`/foot/${id}?libre=1`} className="btn secondary">{t('home.classic')}</Link>
            {done[`foot-${id}`] === today ? <span className="btn done">{t('home.done')}</span> : <Link href={`/foot/${id}`} className="btn" data-testid={`foot-${id}`}>{t('home.daily')}</Link>}
          </GameRow>
        ))}
      </ul>
      <p className="muted foot-source">{t('foot.source')}</p>
    </div>
  );
}
