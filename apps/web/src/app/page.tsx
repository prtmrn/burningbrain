'use client';

// ─────────────────────────────────────────────────────────────
// / — accueil : une ligne par jeu, solo puis à plusieurs. Le nombre de
// joueurs et le choix du jeu de groupe se font dans /multi.
// ─────────────────────────────────────────────────────────────
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { dateLoc, dayNumber } from '@hotbrain/engine';
import { hotbrainConfig } from '../config';
import { createLocalStorageKV } from '../state/local-storage-kv';
import { dailyStatus, getStats } from '../state/stats-store';
import { isOver as famillesOver } from '../familles/game';
import { isOver as enversOver } from '../envers/game';
import { enversStore, famillesStore, type PuzzleStore } from '../state/puzzle-store';
import { usePrefs } from '../hooks/usePrefs';
import { StreakBadge } from '../components/StreakBadge';
import { BrainStage } from '../components/BrainStage';
import { resetLabel } from '../components/GamePlay';
import { useT } from '../i18n';
import { LanguageSwitch } from '../components/LanguageSwitch';
import { GameRow } from '../components/GameRow';

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const kv = useMemo(
    () => (mounted ? createLocalStorageKV(window.localStorage) : null),
    [mounted],
  );
  if (!kv)
    return (
      <main className="summary">
        <h1>BoilingBrain</h1>
        <p className="muted">Le mercure monte…</p>
      </main>
    );

  return <Home kv={kv} />;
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

  const daily = (mode: 'boiling' | 'brain' | 'familles' | 'envers', played: boolean) =>
    played ? (
      <span className="btn done" data-testid={`play-${mode}-done`}>{t('home.done')}</span>
    ) : (
      <Link href={mode === 'boiling' || mode === 'brain' ? `/${mode}/daily` : `/${mode}`} className="btn" data-testid={`play-${mode}`}>{t('home.daily')}</Link>
    );

  return (
    <main className="start" data-testid="home">
      <header className="start-hero">
        <BrainStage heat={0.6} showLabel={false} />
        <h1 className="logo">
          BOILING<span>BRAIN</span>
        </h1>
        <p className="tagline">{t('home.tagline')}</p>
        <LanguageSwitch />
      </header>

      <div className="start-menu">
        <div className="menu-head">
          <h2>{t('home.solo')}</h2>
          <p data-testid="reset-line">
            {stats.currentStreak > 0 && <><StreakBadge streak={stats.currentStreak} /> · </>}
            {resetLabel(nowWall, lang)}
          </p>
        </div>
        <ul className="game-list">
          <GameRow title="Boiling" desc={t('home.boiling.desc')}>
            <Link href="/boiling/play" className="btn secondary" data-testid="play-boiling-classic">{t('home.classic')}</Link>
            {daily('boiling', hotStatus === 'played')}
          </GameRow>
          <GameRow title="Brain" desc={t('home.brain.desc')}>
            <Link href="/brain/play" className="btn secondary" data-testid="play-brain-classic">{t('home.classic')}</Link>
            {daily('brain', brainStatus === 'played')}
          </GameRow>
          <GameRow title={t('fam.title')} desc={t('home.familles.desc')}>
            <Link href="/familles?libre=1" className="btn secondary" data-testid="play-familles-free">{t('home.classic')}</Link>
            {daily('familles', puzzlePlayed(famillesStore, famillesOver))}
          </GameRow>
          <GameRow title={t('env.title')} desc={t('home.envers.desc')}>
            <Link href="/envers?libre=1" className="btn secondary" data-testid="play-envers-free">{t('home.classic')}</Link>
            {daily('envers', puzzlePlayed(enversStore, enversOver))}
          </GameRow>
          <GameRow title={t('home.themes')} desc={t('home.themes.desc')}>
            <Link href="/themes" className="btn secondary" data-testid="choose-theme">{t('home.choose')}</Link>
          </GameRow>
        </ul>
        <div className="menu-head">
          <h2>{t('home.group')}</h2>
        </div>
        <ul className="game-list">
          <GameRow title={t('multi.title')} desc={t('home.multi.desc')}>
            <Link href="/multi" className="btn" data-testid="multi-link">{t('home.multi')}</Link>
          </GameRow>
        </ul>
      </div>
    </main>
  );
}
