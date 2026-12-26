'use client';

// /foot — jeux de FootyBrain, une famille à la fois : à plusieurs, puis les jeux en solo.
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

type Family = 'group' | keyof typeof FOOT_SOLO;
const FAMILIES = ['group', ...Object.keys(FOOT_SOLO)] as Family[];
const KEY = 'footybrain:family';

export function FootHome() {
  const [t, lang] = useT();
  const [done, setDone] = useState<Record<string, number> | null>(null);
  const [family, setFamily] = useState<Family>('group');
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
        <h2>{t(family === 'group' ? 'home.group' : 'home.solo')}</h2>
        <Link href="/foot/salon" className="btn" data-testid="foot-online">{t('foot.room.title')}</Link>
      </div>
      <div className="foot-tabs" role="group" aria-label={t('foot.families')}>
        {FAMILIES.map((f) => (
          <button key={f} type="button" className={`choice${f === family ? ' on' : ''}`} aria-pressed={f === family} onClick={() => choose(f)} data-testid={`family-${f}`}>
            {t(f === 'group' ? 'home.group' : `foot.${f}`)}
          </button>
        ))}
      </div>
      <ul className="game-list solo">
        {family === 'group'
          ? FOOT_GROUP.map((g) => (
              <GameRow key={g.id} art={g.id} title={t(`game.${g.id}`)} desc={t(g.desc ?? `game.${g.id}.desc`)}>
                <Link href={g.href(null)} className="btn secondary" data-testid={`${g.id}-group`}>{t('count.play')}</Link>
              </GameRow>
            ))
          : FOOT_SOLO[family].map((id) => (
              <GameRow key={id} art={`foot-${id}`} title={t(`game.foot-${id}`)} desc={t(`game.foot-${id}.desc`)}>
                <Link href={`/foot/${id}?libre=1`} className="btn secondary">{t('home.classic')}</Link>
                {done[`foot-${id}`] === today ? <span className="btn done">{t('home.done')}</span> : <Link href={`/foot/${id}`} className="btn" data-testid={`foot-${id}`}>{t('home.daily')}</Link>}
              </GameRow>
            ))}
      </ul>
      <p className="muted foot-source">{family !== 'group' && `${resetLabel(now, lang)}. `}{t('foot.source')}</p>
    </div>
  );
}
