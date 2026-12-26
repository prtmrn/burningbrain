'use client';
// foot/Loto.tsx — Loto foot : seul (partie du jour ou libre), ou à plusieurs avec ?joueurs=N.
import { useEffect, useState } from 'react';
import { useT } from '../../i18n';
import { catLabel, playerName, type Db } from '../../foot/db';
import { CELLS, MAX_PLAYERS, MIN_PLAYERS, createGame, idea, isOver, play, points, type Game } from '../../foot/loto';
import { Party, Ranking, leaders } from '../Party';
import { Fit, soft, useMismatch } from './GridBoard';
import type { Table } from './Morpion';
import { SoloGame, WithDb } from './Shell';

export function Loto() {
  const [group, setGroup] = useState<boolean | null>(null);
  useEffect(() => setGroup(new URLSearchParams(window.location.search).has('joueurs')), []);
  return group === null ? null : group ? <Group /> : <Solo />;
}

function Solo() {
  return (
    <SoloGame<Game>
      id="foot-loto"
      create={(db, _lang, rng) => createGame(db, [''], rng)}
      isOver={isOver}
      points={(g) => points(g)[0]!}
      score={({ t, game }) => t('foot.loto.score', { n: points(game)[0]! })}
      pill={({ game }) => `${points(game)[0]}/${CELLS}`}
      recap={({ db, game }) => <Recap db={db} game={game} />}
    >
      {({ db, game, setGame }) => <Board db={db} game={game} setGame={setGame} />}
    </SoloGame>
  );
}

function Group() {
  return (
    <WithDb id="foot-loto">
      {(db) => (
        <Party<Game>
          id="foot-loto"
          min={MIN_PLAYERS}
          max={MAX_PLAYERS}
          rules={4}
          create={(names, seen) => ({ game: createGame(db, names, Math.random), seen })}
          isOver={isOver}
          step={(g) => (isOver(g) ? 'end' : 'play')}
        >
          {(p) => <LotoTable db={db} {...p} />}
        </Party>
      )}
    </WithDb>
  );
}

export function LotoTable({ db, game, setGame, end, watch, closed }: Table<Game>) {
  const [t] = useT();
  if (isOver(game) || closed)
    return (
      <>
        <p className="lead">{t('party.winner')}</p>
        <h1 className="inf-name">{leaders(game.players, points(game))}</h1>
        <Ranking players={game.players} scores={points(game)} />
        <Recap db={db} game={game} />
        {end}
      </>
    );
  return (
    <>
      <Board db={db} game={game} setGame={setGame} watch={watch} />
      <ul className="foot-seats">{game.players.map((n, i) => <li key={i} className={`seat${i}`}>{n} <strong>{points(game)[i]}</strong></li>)}</ul>
    </>
  );
}

function Board({ db, game, setGame, watch }: { db: Db; game: Game; setGame(g: Game): void; watch?: boolean | undefined }) {
  const [t, lang] = useT();
  const mismatch = useMismatch(db);
  const { last } = game;
  const now = db.byId.get(game.deck[0]!)!;
  return (
    <div className="foot-loto">
      <div className="foot-loto-card">
        {game.players.length > 1 && <p className={`foot-turn seat${game.turn}`} data-testid="foot-turn">{t('party.turn', { name: game.players[game.turn]! })}</p>}
        <h1 data-testid="foot-current">{playerName(db, now.id, lang)}</h1>
        <p>{t('foot.loto.born', { year: now.born })}. {t('foot.loto.left', { n: game.deck.length })}</p>
        <button type="button" className="secondary" disabled={watch} onClick={() => setGame(play(db, game, null))} data-testid="foot-pass">{t('foot.loto.pass')}</button>
        <p className="fam-status" role="status">
          {!last ? t('foot.loto.how') : last.cell === null ? t('foot.loto.passed', { name: playerName(db, last.id, lang) }) : last.ok ? t('foot.loto.ok', { name: playerName(db, last.id, lang), cat: catLabel(db, game.card[last.cell]!, lang) }) : mismatch(last.id, [game.card[last.cell]!])}
        </p>
      </div>
      <Card db={db} game={game} onPick={watch ? undefined : (i) => setGame(play(db, game, i))} />
    </div>
  );
}

function Card({ db, game, onPick }: { db: Db; game: Game; onPick?: ((cell: number) => void) | undefined }) {
  const [, lang] = useT();
  return (
    <div className="foot-loto-grid">
      {game.card.map((cat, i) => {
        const c = game.cells[i];
        return (
          <button key={cat} type="button" className={`foot-cell crit${c ? ` taken seat${c.by}` : ''}`} disabled={!onPick || !!c} onClick={() => onPick?.(i)} data-testid="foot-cell">
            {c && <small>✓ {game.players[c.by]}</small>}
            <Fit>{catLabel(db, cat, lang)}</Fit>
            {c && <small>{soft(playerName(db, c.id, lang))}</small>}
          </button>
        );
      })}
    </div>
  );
}

function Recap({ db, game }: { db: Db; game: Game }) {
  const [t, lang] = useT();
  const empty = game.card.flatMap((cat, i) => {
    const id = game.cells[i] ? undefined : idea(db, game, i);
    return id === undefined ? [] : [{ cat, id }];
  });
  return (
    <>
      <Card db={db} game={game} />
      {empty.length > 0 && (
        <>
          <p className="fam-status">{t('foot.loto.missed')}</p>
          <ul className="foot-list">
            {empty.map(({ cat, id }) => <li key={cat}><span>{catLabel(db, cat, lang)}</span><span>{playerName(db, id, lang)}</span></li>)}
          </ul>
        </>
      )}
    </>
  );
}
