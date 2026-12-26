'use client';

// ─────────────────────────────────────────────────────────────
// /multi — jouer à plusieurs : « Combien êtes-vous ? », les jeux classés pour
// ce nombre, et l'entrée dans un salon avec son code.
// ─────────────────────────────────────────────────────────────
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { GameBar } from '../../components/GameBar';
import { GameRow } from '../../components/GameRow';
import { MAX_GROUP, MIN_GROUP, recommend } from '../../games';
import { useT } from '../../i18n';

const KEY = 'boilingbrain:players';

export default function MultiHub() {
  const [t] = useT();
  const router = useRouter();
  const [players, setPlayers] = useState<number | null>(null);
  const [code, setCode] = useState('');

  // Le nombre est retenu le temps de la visite : au retour d'une partie, on ne redemande pas.
  useEffect(() => {
    try {
      const n = Number(window.sessionStorage.getItem(KEY));
      if (Number.isInteger(n) && n >= MIN_GROUP && n <= MAX_GROUP) setPlayers(n);
    } catch {
      /* stockage indisponible : on redemande */
    }
  }, []);
  const choose = (n: number | null): void => {
    setPlayers(n);
    try {
      window.sessionStorage.setItem(KEY, String(n ?? ''));
    } catch {
      /* ignoré */
    }
  };
  const join = (e: FormEvent): void => {
    e.preventDefault();
    if (code.trim().length === 5) router.push(`/multi/${code.trim()}`);
  };

  return (
    <>
      <GameBar icon="multi" title={t('multi.title')} />
      <main className="hub" data-testid="multi-hub">
        <h1 id="count-label">{t('count.title')}</h1>
        <div className="count-row" role="group" aria-labelledby="count-label">
          {Array.from({ length: MAX_GROUP - MIN_GROUP + 1 }, (_, i) => i + MIN_GROUP).map((n) => (
            <button key={n} type="button" className={`choice${players === n ? ' on' : ''}`} aria-pressed={players === n} onClick={() => choose(players === n ? null : n)} data-testid={`count-${n}`}>
              {n}
            </button>
          ))}
        </div>

        <ul className="game-list" aria-live="polite" data-testid="group-games">
          {recommend(players).map(({ game, ideal }, i) => (
            <GameRow
              key={game.id}
              art={game.id}
              testId={`reco-${game.id}`}
              title={t(`game.${game.id}`)}
              desc={t(game.desc ?? `game.${game.id}.desc`)}
              note={<>{ideal && <><strong>{t('count.ideal', { n: players! })}</strong> · </>}{t(game.onePhone ? 'count.onePhone' : 'count.ownPhone')}</>}
            >
              <Link href={game.href(players)} className={`btn${players !== null && i === 0 ? '' : ' secondary'}`}>{t('count.play')}</Link>
            </GameRow>
          ))}
        </ul>

        <form className="hub-code" onSubmit={join}>
          <label htmlFor="room-code">{t('hub.code')}</label>
          <input id="room-code" type="text" value={code} maxLength={5} autoComplete="off" autoCapitalize="characters" onChange={(e) => setCode(e.target.value.toUpperCase())} data-testid="multi-code" />
          <button type="submit" className="secondary" disabled={code.trim().length !== 5} data-testid="multi-join">{t('multi.join')}</button>
        </form>
      </main>
    </>
  );
}
