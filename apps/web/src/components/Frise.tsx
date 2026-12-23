'use client';

// ─────────────────────────────────────────────────────────────
// Frise.tsx — La Frise : seul (partie du jour ou libre), ou à plusieurs avec
// ?joueurs=N, chacun son tour sur la même frise.
// ─────────────────────────────────────────────────────────────
import { Fragment, useEffect, useRef, useState } from 'react';
import { GameBar } from './GameBar';
import { Party, Ranking, leaders } from './Party';
import { ShareButton } from './ShareButton';
import { resetLabel } from './GamePlay';
import { usePuzzle } from '../hooks/usePuzzle';
import { useT, type Lang } from '../i18n';
import { friseStore } from '../state/puzzle-store';
import { EVENTS } from '../frise/events';
import { LIVES, MAX_PLAYERS, MIN_PLAYERS, SOLO_CARDS, createGame, dailyGame, isOver, place, type Game } from '../frise/game';

export function Frise() {
  const [group, setGroup] = useState<boolean | null>(null);
  useEffect(() => setGroup(new URLSearchParams(window.location.search).has('joueurs')), []);
  return group === null ? null : group ? <Group /> : <Solo />;
}

function Solo() {
  const [t, lang] = useT();
  const puzzle = usePuzzle(friseStore, lang, { daily: dailyGame, free: () => createGame(['']), isOver });
  if (!puzzle) return null;
  const { game, free, day, setGame } = puzzle;
  const score = t('frise.score', { n: game.points[0]!, max: SOLO_CARDS });
  return (
    <>
      <GameBar icon="frise" title={t('game.frise')} subtitle={free ? t('fam.free') : t('fam.day', { day })} right={!isOver(game) && <span className="round-pill">{SOLO_CARDS - game.deck.length + 1}/{SOLO_CARDS}</span>} />
      {isOver(game) ? (
        <main className="fam" data-testid="frise-end">
          <h1>{score}</h1>
          <Last game={game} />
          <Line game={game} />
          {!free && <p className="fam-status">{resetLabel(Date.now(), lang)}</p>}
          <div className="fam-actions">
            {!free && <ShareButton text={`${t('game.frise')} · ${t('fam.day', { day })}\n${score}\n${window.location.origin}/frise`} />}
            <button type="button" className={free ? '' : 'secondary'} onClick={puzzle.next} data-testid="frise-again">{t('env.again')}</button>
          </div>
        </main>
      ) : (
        <main className="fam" data-testid="frise-play">
          <Board game={game} onPlace={(slot) => setGame(place(game, slot))} />
        </main>
      )}
    </>
  );
}

function Group() {
  const [t] = useT();
  return (
    <Party<Game>
      id="frise"
      min={MIN_PLAYERS}
      max={MAX_PLAYERS}
      rules={3}
      create={(names, seen) => ({ game: createGame(names), seen })}
      isOver={isOver}
      step={(g) => (isOver(g) ? 'end' : 'play')}
    >
      {({ game, setGame, end }) =>
        isOver(game) ? (
          <>
            <p className="lead">{t('party.winner')}</p>
            <h1 className="inf-name">{leaders(game.players, game.points)}</h1>
            <Ranking players={game.players} scores={game.points} />
            {end}
          </>
        ) : (
          <>
            <Board game={game} onPlace={(slot) => setGame(place(game, slot))} />
            <Ranking players={game.players} scores={game.points} />
          </>
        )
      }
    </Party>
  );
}

export function yearLabel(year: number, lang: Lang): string {
  return year < 0 ? `${-year} ${{ fr: 'av. J.-C.', en: 'BC', es: 'a. C.' }[lang]}` : String(year);
}

function Board({ game, onPlace }: { game: Game; onPlace(slot: number): void }) {
  const [t, lang] = useT();
  const left = LIVES - game.errors[game.turn]!;
  return (
    <>
      <div className="frise-card">
        <p data-testid="frise-turn">{game.players.length > 1 ? t('party.turn', { name: game.players[game.turn]! }) : t('frise.place')}</p>
        <h1 data-testid="frise-event">{EVENTS[game.deck[0]!]!.text[lang]}</h1>
        <p className="muted">{t(left === 1 ? 'fam.left.one' : 'fam.left', { n: left })}</p>
      </div>
      <Last game={game} />
      <Line game={game} onPlace={onPlace} />
    </>
  );
}

function Last({ game }: { game: Game }) {
  const [t, lang] = useT();
  if (!game.last) return null;
  return (
    <p className="fam-status" role="status" data-testid="frise-last">
      <strong className={game.last.ok ? undefined : 'wrong'}>{t(game.last.ok ? 'frise.right' : 'frise.wrong')}</strong> {EVENTS[game.last.event]!.text[lang]} : {yearLabel(EVENTS[game.last.event]!.year, lang)}
    </p>
  );
}

function Line({ game, onPlace }: { game: Game; onPlace?(slot: number): void }) {
  const [t, lang] = useT();
  const fresh = useRef<HTMLLIElement>(null);
  // L'événement tout juste posé reste sous les yeux.
  useEffect(() => {
    if (onPlace) fresh.current?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.last?.event]);
  const slot = (i: number) => {
    if (!onPlace) return null;
    const before = game.line[i - 1];
    const label = before === undefined ? t('frise.first') : i === game.line.length ? t('frise.after', { year: yearLabel(EVENTS[before]!.year, lang) }) : t('frise.between', { a: yearLabel(EVENTS[before]!.year, lang), b: yearLabel(EVENTS[game.line[i]!]!.year, lang) });
    return <li className="slot"><button type="button" className="secondary" onClick={() => onPlace(i)} data-testid="frise-slot">{label}</button></li>;
  };
  return (
    <ol className="frise-line">
      {slot(0)}
      {game.line.map((e, i) => {
        const isLast = e === game.last?.event;
        return (
          <Fragment key={e}>
            <li ref={isLast ? fresh : undefined} className={isLast ? (game.last!.ok ? 'new' : 'new wrong') : undefined}><strong>{yearLabel(EVENTS[e]!.year, lang)}</strong> <span>{EVENTS[e]!.text[lang]}</span></li>
            {slot(i + 1)}
          </Fragment>
        );
      })}
    </ol>
  );
}
