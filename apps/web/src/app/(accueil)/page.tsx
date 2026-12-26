'use client';

// ─────────────────────────────────────────────────────────────
// / — jeux de BoilingBrain : une ligne par jeu, à plusieurs puis solo. Le nombre de
// joueurs et le choix du jeu de groupe se font dans /multi.
// ─────────────────────────────────────────────────────────────
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { dateLoc, dayNumber } from '@hotbrain/engine';
import { hotbrainConfig } from '../../config';
import { createLocalStorageKV } from '../../state/local-storage-kv';
import { dailyStatus, getStats } from '../../state/stats-store';
import { isOver as famillesOver } from '../../familles/game';
import { isOver as enversOver } from '../../envers/game';
import { isOver as friseOver } from '../../frise/game';
import { isOver as toutpileOver } from '../../toutpile/game';
import { isOver as mystereOver } from '../../mystere/game';
import { enversStore, famillesStore, friseStore, mystereStore, toutpileStore, type PuzzleStore } from '../../state/puzzle-store';
import { usePrefs } from '../../hooks/usePrefs';
import { StreakBadge } from '../../components/StreakBadge';
import { resetLabel } from '../../components/GamePlay';
import { useT } from '../../i18n';
import { GameRow } from '../../components/GameRow';

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const kv = useMemo(
    () => (mounted ? createLocalStorageKV(window.localStorage) : null),
    [mounted],
  );
  return kv && <Home kv={kv} />;
}

function Home({ kv }: { kv: ReturnType<typeof createLocalStorageKV> }) {
  const [t, lang] = useT();
  usePrefs(kv);
  const nowWall = Date.now();
  const today = dateLoc(nowWall, hotbrainConfig.timezone);
  const stats = getStats(kv, today);
  const hotStatus = dailyStatus(kv, 'hot', 'general', today, hotbrainConfig);
  const brainStatus = dailyStatus(kv, 'brain', 'general', today, hotbrainConfig);

  const puzzlePlayed = <G,>(store: PuzzleStore<G>, over: (g: G) => boolean): boolean => {
    const d = store.load().daily[lang];
    return d?.day === dayNumber(nowWall, hotbrainConfig) && over(d.game);
  };

  const daily = (mode: 'boiling' | 'brain' | 'familles' | 'envers' | 'frise' | 'toutpile' | 'mystere', played: boolean) =>
    played ? (
      <span className="btn done" data-testid={`play-${mode}-done`}>{t('home.done')}</span>
    ) : (
      <Link href={mode === 'boiling' || mode === 'brain' ? `/${mode}/daily` : `/${mode}`} className="btn" data-testid={`play-${mode}`}>{t('home.daily')}</Link>
    );

  return (
    <div className="start-menu">
      <div className="menu-head">
        <h2>{t('home.group')}</h2>
      </div>
      <ul className="game-list">
        <GameRow art="multi" title={t('multi.title')} desc={t('home.multi.desc')}>
          <Link href="/multi" className="btn" data-testid="multi-link">{t('home.multi')}</Link>
        </GameRow>
      </ul>
      <div className="menu-head">
        <h2>{t('home.solo')}</h2>
        <p data-testid="reset-line">
          {stats.currentStreak > 0 && <><StreakBadge streak={stats.currentStreak} /> · </>}
          {resetLabel(nowWall, lang)}
        </p>
      </div>
      <ul className="game-list solo">
        <GameRow art="boiling" title="Boiling" desc={t('home.boiling.desc')}>
          <Link href="/boiling/play" className="btn secondary" data-testid="play-boiling-classic">{t('home.classic')}</Link>
          {daily('boiling', hotStatus === 'played')}
        </GameRow>
        <GameRow art="brain" title="Brain" desc={t('home.brain.desc')}>
          <Link href="/brain/play" className="btn secondary" data-testid="play-brain-classic">{t('home.classic')}</Link>
          {daily('brain', brainStatus === 'played')}
        </GameRow>
        <GameRow art="familles" title={t('fam.title')} desc={t('home.familles.desc')}>
          <Link href="/familles?libre=1" className="btn secondary" data-testid="play-familles-free">{t('home.classic')}</Link>
          {daily('familles', puzzlePlayed(famillesStore, famillesOver))}
        </GameRow>
        <GameRow art="envers" title={t('env.title')} desc={t('home.envers.desc')}>
          <Link href="/envers?libre=1" className="btn secondary" data-testid="play-envers-free">{t('home.classic')}</Link>
          {daily('envers', puzzlePlayed(enversStore, enversOver))}
        </GameRow>
        <GameRow art="mystere" title={t('game.mystere')} desc={t('home.mystere.desc')}>
          <Link href="/mystere?libre=1" className="btn secondary" data-testid="play-mystere-free">{t('home.classic')}</Link>
          {daily('mystere', puzzlePlayed(mystereStore, mystereOver))}
        </GameRow>
        <GameRow art="frise" title={t('game.frise')} desc={t('home.frise.desc')}>
          <Link href="/frise?libre=1" className="btn secondary" data-testid="play-frise-free">{t('home.classic')}</Link>
          {daily('frise', puzzlePlayed(friseStore, friseOver))}
        </GameRow>
        <GameRow art="toutpile" title={t('game.toutpile')} desc={t('home.toutpile.desc')}>
          <Link href="/toutpile?libre=1" className="btn secondary" data-testid="play-toutpile-free">{t('home.classic')}</Link>
          {daily('toutpile', puzzlePlayed(toutpileStore, toutpileOver))}
        </GameRow>
        <GameRow art="themes" title={t('home.themes')} desc={t('home.themes.desc')}>
          <Link href="/themes" className="btn secondary" data-testid="choose-theme">{t('home.choose')}</Link>
        </GameRow>
      </ul>
    </div>
  );
}
