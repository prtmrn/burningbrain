'use client';

// ─────────────────────────────────────────────────────────────
// PlayerCount.tsx — « Combien êtes-vous ? » et les jeux conseillés pour ce
// nombre. Retenu le temps de la visite : la prochaine fois, on redemande.
// ─────────────────────────────────────────────────────────────
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useT } from '../i18n';
import { MAX_GROUP, recommend } from '../games';

const KEY = 'boilingbrain:players';

export function usePlayerCount(): [number | null, (n: number | null) => void] {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    try {
      const n = Number(window.sessionStorage.getItem(KEY));
      if (Number.isInteger(n) && n >= 1 && n <= MAX_GROUP) setCount(n);
    } catch {
      /* stockage indisponible : on redemande */
    }
  }, []);
  const choose = (n: number | null): void => {
    setCount(n);
    try {
      window.sessionStorage.setItem(KEY, String(n ?? ''));
    } catch {
      /* ignoré */
    }
  };
  return [count, choose];
}

export function PlayerCount({ count, onChange }: { count: number | null; onChange(n: number | null): void }) {
  const [t] = useT();
  return (
    <section className="player-count" data-testid="player-count">
      <h2 id="player-count-label">{t('count.title')}</h2>
      <div className="count-row" role="group" aria-labelledby="player-count-label">
        {Array.from({ length: MAX_GROUP }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            className={`choice${count === n ? ' on' : ''}`}
            aria-pressed={count === n}
            onClick={() => onChange(count === n ? null : n)}
            data-testid={`count-${n}`}
          >
            {n}
          </button>
        ))}
      </div>
    </section>
  );
}

export function GroupGames({ players }: { players: number }) {
  const [t] = useT();
  return (
    <section className="mode-cards" data-testid="group-games" aria-live="polite">
      {recommend(players).map(({ game, ideal }, i) => (
        <article className="mode-card" key={game.id} data-testid={`reco-${game.id}`}>
          <h2>{t(`game.${game.id}`)}</h2>
          <p>{t(`game.${game.id}.desc`)}</p>
          <p className={`fit${ideal ? ' ideal' : ''}`}>
            {t(ideal ? 'count.ideal' : 'count.possible', { n: players })} · {t(game.onePhone ? 'count.onePhone' : 'count.ownPhone')}
          </p>
          <Link href={game.href(players)}>
            <button type="button" className={`big${i === 0 ? '' : ' secondary'}`}>{t('count.play')}</button>
          </Link>
        </article>
      ))}
    </section>
  );
}
