'use client';

// ─────────────────────────────────────────────────────────────
// Bombe.tsx — La Bombe, à plusieurs sur un seul téléphone. La durée de la
// mèche est secrète ; le tic-tac et la bombe accélèrent en approchant.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';
import { GameBar } from './GameBar';
import { PlayerNames, hasDuplicate } from './PlayerNames';
import { useExpress } from '../express';
import { storedMuted, useSoundPref } from '../hooks/useSoundPref';
import { useT } from '../i18n';
import { playBoom, playTick } from '../sound';
import { fitNames } from '../state/infiltre-store';
import { loadBombe, saveBombe, type BombeSave } from '../state/bombe-store';
import { MAX_PLAYERS, MIN_PLAYERS, alive, category, changeCategory, createGame, explode, fuseMs, light, loseLife, type Game } from '../bombe/game';

export function Bombe() {
  const [t, lang] = useT();
  const prompts = useExpress(lang);
  const [save, setSave] = useState<BombeSave | null>(null);
  const [soundOff, toggleSound] = useSoundPref(storedMuted());

  useEffect(() => {
    const s = loadBombe();
    const wanted = Number(new URLSearchParams(window.location.search).get('joueurs'));
    const resume = s.game !== null && s.lang === lang && (s.game.phase !== 'end' || !wanted);
    setSave(resume ? s : { ...s, game: null, names: fitNames(s.names, wanted, MIN_PLAYERS, MAX_PLAYERS) });
  }, [lang]);
  useEffect(() => {
    if (save) saveBombe(save);
  }, [save]);

  const game = save?.game ?? null;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [game?.phase]);

  if (!save || prompts === null || prompts === 'error')
    return (
      <>
        <GameBar icon="bombe" title={t('bom.title')} />
        <main className="fam"><p className="fam-status" role="status">{t(prompts === 'error' ? 'express.error' : 'express.loading')}</p></main>
      </>
    );

  const pool = prompts.filter((p) => p.easy).map((p) => p.text);
  const duplicate = hasDuplicate(save.names);
  const setGame = (g: Game | null): void => setSave({ ...save, lang, game: g });
  const start = (): void =>
    setGame(createGame(save.names.map((n, i) => n.trim() || t('inf.player', { n: i + 1 })), pool, save.lang === lang ? save.game?.drawn : []));

  return (
    <>
      <GameBar icon="bombe" title={t('bom.title')} soundOff={soundOff} onToggleSound={toggleSound} />
      <main className="summary panel-screen infiltre" data-testid={`bom-${game?.phase ?? 'setup'}`}>
        {!game && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!duplicate) start();
            }}
          >
            <h1>{t('bom.title')}</h1>
            <p>{t('bom.lead')}</p>
            <PlayerNames names={save.names} min={MIN_PLAYERS} max={MAX_PLAYERS} onChange={(names) => setSave({ ...save, names })} />
            {duplicate && <p className="feedback rejected" role="alert">{t('inf.duplicate')}</p>}
            <button type="submit" className="big" disabled={duplicate} data-testid="bom-start">{t('bom.start')}</button>
          </form>
        )}
        {game?.phase === 'ready' && (
          <>
            <p className="lead">{t('bom.category')}</p>
            <h1 className="bom-category">{category(game)}</h1>
            <p>{t('bom.how')}</p>
            <button type="button" className="big" onClick={() => setGame(light(game))} data-testid="bom-light">{t('bom.light')}</button>
            <p><button type="button" className="secondary" onClick={() => setGame(changeCategory(game, pool))} data-testid="bom-change">{t('bom.change')}</button></p>
            <Lives game={game} />
          </>
        )}
        {game?.phase === 'lit' && <Lit text={category(game)} muted={soundOff} onBoom={() => setGame(explode(game))} />}
        {game?.phase === 'boom' && (
          <>
            <h1 className="bom-boom">{t('bom.boom')}</h1>
            <p>{t('bom.who')}</p>
            <div className="inf-choices">
              {alive(game).map((i) => (
                <button key={i} type="button" className="choice" onClick={() => setGame(loseLife(game, i, pool))} data-testid="bom-holder">{game.players[i]!.name}</button>
              ))}
            </div>
          </>
        )}
        {game?.phase === 'end' && (
          <>
            <p className="lead">{t('bom.winner')}</p>
            <h1 className="inf-name" data-testid="bom-winner">{game.players[alive(game)[0]!]!.name}</h1>
            <footer className="end-actions">
              <button type="button" onClick={start} data-testid="bom-replay">{t('summary.replay')}</button>
              <button type="button" className="secondary" onClick={() => setGame(null)}>{t('inf.change')}</button>
            </footer>
          </>
        )}
        {(game?.phase === 'ready' || game?.phase === 'boom') && (
          <p className="inf-quit">
            <button type="button" className="secondary" onClick={() => window.confirm(t('inf.quit.confirm')) && setGame(null)}>{t('inf.quit')}</button>
          </p>
        )}
      </main>
    </>
  );
}

function Lives({ game }: { game: Game }) {
  const [t] = useT();
  return (
    <ul className="bom-lives">
      {game.players.map((p) => (
        <li key={p.name} className={p.lives === 0 ? 'out' : undefined}>
          <span>{p.name}</span>
          <span>{p.lives === 0 ? t('bom.out') : t(p.lives === 1 ? 'bom.life' : 'bom.lives', { n: p.lives })}</span>
        </li>
      ))}
    </ul>
  );
}

/** Mèche allumée. L'écran reste éveillé : on se passe le téléphone sans le toucher. */
function Lit({ text, muted, onBoom }: { text: string; muted: boolean; onBoom(): void }) {
  const [t] = useT();
  const [beat, setBeat] = useState(0);
  const [fuse] = useState(() => ({ start: Date.now(), total: fuseMs() }));

  useEffect(() => {
    let lock: { release(): Promise<void> } | null = null;
    let live = true;
    void navigator.wakeLock?.request('screen').then(
      (l) => {
        lock = l;
        if (!live) void l.release();
      },
      () => undefined, // refusé (batterie faible) : le jeu marche quand même
    );
    return () => {
      live = false;
      void lock?.release();
    };
  }, []);

  useEffect(() => {
    const elapsed = Date.now() - fuse.start;
    const left = fuse.total - elapsed;
    const wait = Math.min(1000 - 700 * Math.min(1, elapsed / fuse.total), left);
    const id = setTimeout(() => {
      if (Date.now() - fuse.start >= fuse.total) {
        playBoom(muted);
        navigator.vibrate?.([200, 80, 400]);
        onBoom();
      } else {
        playTick(muted);
        setBeat(beat + 1);
      }
    }, Math.max(0, wait));
    return () => clearTimeout(id);
    // Un battement en programme un autre ; onBoom change à chaque rendu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat, muted]);

  return (
    <>
      <h1 className="bom-category">{text}</h1>
      <BombArt key={beat} />
      <p>{t('bom.pass')}</p>
    </>
  );
}

const ART = ['.......yy...', '......w..y..', '.....w......', '...bbbb.....', '..bbbbbb....', '.bbsbbbbb...', '.bsbbbbbb...', '.bbbbbbbb...', '.bbbbbbbb...', '..bbbbbb....', '...bbbb.....'];
const INK: Record<string, string> = { b: '#4a4d5c', s: '#c9ccd8', w: '#c8b48a', y: '#ff7a2f' };

function BombArt() {
  return (
    <svg className="bom-art" viewBox="0 0 12 11" shapeRendering="crispEdges" aria-hidden="true">
      {ART.flatMap((row, y) => [...row].map((c, x) => (INK[c] ? <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={INK[c]} /> : null)))}
    </svg>
  );
}
