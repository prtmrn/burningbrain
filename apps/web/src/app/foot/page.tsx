'use client';

// /foot — les jeux de football, seul puis à plusieurs.
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { dayNumber } from '@hotbrain/engine';
import { hotbrainConfig } from '../../config';
import { GameBar } from '../../components/GameBar';
import { GameRow } from '../../components/GameRow';
import { resetLabel } from '../../components/GamePlay';
import { footDone } from '../../state/foot-store';
import { FOOT_SOLO } from '../../foot/list';
import { GROUP_GAMES } from '../../games';
import { useT } from '../../i18n';

export default function FootHub() {
  const [t, lang] = useT();
  const [done, setDone] = useState<Record<string, number> | null>(null);
  useEffect(() => setDone(footDone()), []);
  if (!done) return null;
  const now = Date.now();
  const today = dayNumber(now, hotbrainConfig);
  return (
    <>
      <GameBar icon="foot" title={t('foot.title')} />
      <main className="hub foot-hub" data-testid="foot-hub">
        <h1>{t('foot.title')}</h1>
        <p className="lead">{resetLabel(now, lang)}</p>
        <div className="foot-families">
        {(Object.keys(FOOT_SOLO) as (keyof typeof FOOT_SOLO)[]).map((family) => (
          <section key={family}>
            <div className="menu-head"><h2>{t(`foot.${family}`)}</h2></div>
            <ul className="game-list">
              {FOOT_SOLO[family].map((id) => (
                <GameRow key={id} title={t(`game.foot-${id}`)} desc={t(`game.foot-${id}.desc`)}>
                  <Link href={`/foot/${id}?libre=1`} className="btn secondary">{t('home.classic')}</Link>
                  {done[`foot-${id}`] === today ? <span className="btn done">{t('home.done')}</span> : <Link href={`/foot/${id}`} className="btn" data-testid={`foot-${id}`}>{t('home.daily')}</Link>}
                </GameRow>
              ))}
            </ul>
          </section>
        ))}
        <section>
        <div className="menu-head"><h2>{t('home.group')}</h2></div>
        <ul className="game-list">
          {GROUP_GAMES.filter((g) => g.id.startsWith('foot-')).map((g) => (
            <GameRow key={g.id} title={t(`game.${g.id}`)} desc={t(g.desc ?? `game.${g.id}.desc`)}>
              <Link href={g.href(null)} className="btn" data-testid={`${g.id}-group`}>{t('home.multi')}</Link>
            </GameRow>
          ))}
        </ul>
        </section>
        </div>
        <p className="muted">{t('foot.source')}</p>
      </main>
    </>
  );
}
