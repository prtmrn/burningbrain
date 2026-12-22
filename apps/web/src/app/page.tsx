'use client';

// ─────────────────────────────────────────────────────────────
// / — accueil : UN SEUL geste par défaut (spec §A.7, reco game-loop 9)
// « Hot · Général » pré-sélectionné, un tap pour jouer. Le reste (Brain,
// thèmes) arrive en M4/M5.
// ─────────────────────────────────────────────────────────────
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { dateLoc, dayNumber, nextResetMs } from '@hotbrain/engine';
import { hotbrainConfig } from '../config';
import { createLocalStorageKV } from '../state/local-storage-kv';
import { dailyStatus, getStats } from '../state/stats-store';
import { usePrefs } from '../hooks/usePrefs';
import { StreakBadge } from '../components/StreakBadge';
import { BrainStage } from '../components/BrainStage';
import { Embers } from '../components/Embers';
import { resetLabel } from '../components/GamePlay';
import { useT } from '../i18n';
import { LanguageSwitch } from '../components/LanguageSwitch';
import { GroupGames, PlayerCount, usePlayerCount } from '../components/PlayerCount';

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
  const [players, setPlayers] = usePlayerCount();
  const nowWall = Date.now();
  const today = dateLoc(nowWall, hotbrainConfig.timezone);
  const day = dayNumber(nowWall, hotbrainConfig);
  const stats = getStats(kv, today);
  const hotStatus = dailyStatus(kv, 'hot', 'general', today, hotbrainConfig);
  const brainStatus = dailyStatus(kv, 'brain', 'general', today, hotbrainConfig);

  return (
    <>
      <Embers heat={0.55} />
      <main className="home" data-testid="home">
        <div className="home-hero">
          <BrainStage heat={0.6} showLabel={false} />
          <h1 className="logo">
            BOILING<span>BRAIN</span>
          </h1>
          <p className="tagline">{t('home.tagline')}</p>
          <p style={{ marginTop: '0.6rem' }}>
            <StreakBadge streak={stats.currentStreak} />
          </p>
          <p className="muted" data-testid="reset-line">{resetLabel(nowWall, lang)}</p>
          <LanguageSwitch />
        </div>

        <div className="home-side">
        <PlayerCount count={players} onChange={setPlayers} />
        {players !== null && players > 1 ? <GroupGames players={players} /> : (
        <>
        <section className="mode-cards">
          <article className="mode-card hot">
            <h2>Boiling</h2>
            <p>{t('home.boiling.desc')}</p>
            {hotStatus === 'played' ? (
              <button type="button" className="big" disabled data-testid="play-hot-disabled">
                {t('home.daily.played')}
              </button>
            ) : (
              <Link href="/boiling/daily" data-testid="play-hot">
                <button type="button" className="big">{t('home.daily.mode', { day, mode: 'Boiling' })}</button>
              </Link>
            )}
            <Link href="/boiling/play" data-testid="play-hot-unlimited">
              <button type="button" className="big secondary">{t('home.classic.mode', { mode: 'Boiling' })}</button>
            </Link>
          </article>
          <article className="mode-card brain">
            <h2>Brain</h2>
            <p>{t('home.brain.desc')}</p>
            {brainStatus === 'played' ? (
              <button type="button" className="big" disabled data-testid="play-brain-disabled">
                {t('home.daily.played')}
              </button>
            ) : (
              <Link href="/brain/daily" data-testid="play-brain">
                <button type="button" className="big">{t('home.daily.mode', { day, mode: 'Brain' })}</button>
              </Link>
            )}
            <Link href="/brain/play" data-testid="play-brain-unlimited">
              <button type="button" className="big secondary">{t('home.classic.mode', { mode: 'Brain' })}</button>
            </Link>
          </article>
        </section>

        <div className="home-actions">
          <Link href="/themes" data-testid="choose-theme" {...(players === 1 ? { className: 'wide' } : {})}>
            <button type="button" className="big secondary multi-big">{t('home.themes')}</button>
          </Link>
          {players === null && (
          <>
          <Link href="/multi" data-testid="multi-link">
            <button type="button" className="big multi-big">{t('home.multi')}</button>
          </Link>
          <Link href="/infiltre" data-testid="infiltre-link" className="wide">
            <button type="button" className="big secondary multi-big">{t('home.infiltre')}</button>
          </Link>
          </>
          )}
        </div>
        </>
        )}
        </div>

      </main>
    </>
  );
}