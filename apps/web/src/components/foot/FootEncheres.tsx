'use client';

// foot/FootEncheres.tsx — Enchères foot : monter, ou mettre au défi ; puis les citer dans le temps.
import { useState } from 'react';
import { useT } from '../../i18n';
import { MAX_BID, MAX_PLAYERS, MIN_PLAYERS, ROUNDS, createGame, doubt, finish, ideas, isOver, name, nextRound, raise, timeFor, won, type Game } from '../../foot/encheres';
import { playerName, withAll } from '../../foot/db';
import { subjectLabel } from '../../foot/sujets';
import { Ranking, leaders } from '../Party';
import type { Table } from './Morpion';
import { PartyTable } from './PartyTable';
import { PlayerInput, Timer, useDeadline } from './Shell';

export function FootEncheres() {
  return <PartyTable<Game> id="foot-encheres" min={MIN_PLAYERS} max={MAX_PLAYERS} rules={4} create={createGame} isOver={isOver} step={(g) => g.phase} round={(g) => `${g.round}/${ROUNDS}`} Table={EncheresTable} />;
}

export function EncheresTable({ db, game, setGame, end, watch, closed }: Table<Game>) {
  const [t, lang] = useT();
  const subject = <h1 className="foot-ask" data-testid="foot-subject">{subjectLabel(db, game.cats, lang)}</h1>;
  const found = <ul className="foot-liste-found">{game.found.map((id) => <li key={id}>{playerName(db, id, lang)}</li>)}</ul>;
  if (isOver(game) || closed)
    return (
      <>
        <p className="lead">{t('party.winner')}</p>
        <h1 className="inf-name" data-testid="foot-winner">{leaders(game.players, game.scores)}</h1>
        <Ranking players={game.players} scores={game.scores} />
        {end}
      </>
    );
  if (game.phase === 'result')
    return (
      <>
        <p className="lead">{t('encheres.result', { name: game.players[game.bidder!]!, n: game.found.length, bid: game.bid })}</p>
        <h1 data-testid="foot-verdict">{t(won(game) ? 'encheres.won' : 'encheres.lost')}</h1>
        <p>{t('encheres.won.body', { n: game.bid, name: game.players[won(game) ? game.bidder! : game.doubter!]! })}</p>
        {found}
        <p className="fam-status">{t('foot.encheres.ideas', { names: ideas(db, game).map((p) => playerName(db, p.id, lang)).join(', ') })}</p>
        <Ranking players={game.players} scores={game.scores} />
        <button type="button" className="big" disabled={watch} onClick={() => setGame(nextRound(db, game))} data-testid="foot-next">{t('inf.next')}</button>
      </>
    );
  const turn = <p className={`lead foot-turn seat${game.turn}`} data-testid="foot-turn">{t('party.turn', { name: game.players[game.turn]! })}</p>;
  if (game.phase === 'bid')
    return (
      <>
        {turn}
        {subject}
        <p>{game.bidder === null ? t('foot.encheres.open') : t('foot.encheres.says', { name: game.players[game.bidder]!, n: game.bid })}</p>
        <Bid key={`${game.round}-${game.bid}`} game={game} setGame={setGame} watch={watch} />
      </>
    );
  return (
    <>
      {turn}
      {subject}
      <Prove key={game.round} db={db} game={game} setGame={setGame} watch={watch} />
      {found}
    </>
  );
}

function Bid({ game, setGame, watch }: Pick<Table<Game>, 'game' | 'setGame' | 'watch'>) {
  const [t] = useT();
  const least = game.bid + 1;
  const [n, setN] = useState(game.bidder === null ? 3 : least);
  const top = game.bid === MAX_BID;
  return (
    <>
      {!top && (
        <>
          <div className="stepper" role="group" aria-label={t('encheres.bid')}>
            <button type="button" className="secondary" disabled={watch || n <= least} onClick={() => setN(n - 1)} aria-label={t('encheres.less')}>−</button>
            <output data-testid="foot-bid">{n}</output>
            <button type="button" className="secondary" disabled={watch || n >= MAX_BID} onClick={() => setN(n + 1)} aria-label={t('encheres.more')}>+</button>
          </div>
          <button type="button" className="big" disabled={watch} onClick={() => setGame(raise(game, n))} data-testid="foot-raise">{t('foot.encheres.raise', { n })}</button>
        </>
      )}
      {game.bidder !== null && <p><button type="button" className="secondary foot-passe-skip" disabled={watch} onClick={() => setGame(doubt(game))} data-testid="foot-doubt">{t('foot.encheres.doubt', { name: game.players[game.bidder]! })}</button></p>}
    </>
  );
}

function Prove({ db, game, setGame, watch }: Pick<Table<Game>, 'db' | 'game' | 'setGame' | 'watch'>) {
  const [t, lang] = useT();
  const [again, setAgain] = useState(false);
  const until = useDeadline(`${game.id}-${game.round}`, timeFor(game.bid));
  return (
    <>
      <Timer until={until} onEnd={() => !watch && setGame(finish(game))} />
      <p className="encheres-count" aria-live="polite" data-testid="foot-count">{game.found.length}<span> / {game.bid}</span></p>
      {!watch && (
        <PlayerInput
          db={db}
          prefer={(p) => !game.found.includes(p.id) && withAll(db, game.cats).includes(p)}
          onPick={(p) => {
            const next = name(db, game, p.id);
            setAgain(next === game);
            if (next !== game) setGame(next);
          }}
        />
      )}
      <p className="fam-status" role="status">{again ? t('foot.already') : game.miss !== null && t('foot.encheres.miss', { name: playerName(db, game.miss, lang) })}</p>
    </>
  );
}
