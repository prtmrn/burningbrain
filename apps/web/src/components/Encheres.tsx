'use client';

// Encheres.tsx — Les Enchères : la mise, trente secondes, le verdict du groupe.
import { useEffect, useState } from 'react';
import { CountdownBar } from './CountdownBar';
import { Party, PickPlayer, Ranking, leaders } from './Party';
import { useT } from '../i18n';
import { draw } from '../party/draw';
import { CATEGORIES } from '../bombe/categories';
import { CATEGORIES_PER_GAME, MAX_BID, MAX_PLAYERS, MIN_PLAYERS, ROUNDS, TIME_MS, canChange, changeCategory, createGame, finish, launch, nextRound, setBid, tally, won, type Game } from '../encheres/game';

export function Encheres() {
  const [t, lang] = useT();
  return (
    <Party<Game>
      id="encheres"
      min={MIN_PLAYERS}
      max={MAX_PLAYERS}
      rules={4}
      create={(names, seen) => {
        const d = draw(CATEGORIES[lang], (c) => c, seen, CATEGORIES_PER_GAME);
        return { game: createGame(names, d.items), seen: d.seen };
      }}
      isOver={(g) => g.phase === 'end'}
      step={(g) => g.phase}
      round={(g) => `${g.round}/${ROUNDS}`}
    >
      {({ game, setGame, end }) => {
        const bidder = game.bidder === null ? null : game.players[game.bidder]!;
        switch (game.phase) {
          case 'bid':
            return (
              <>
                <p className="lead">{t('encheres.category')}</p>
                <h1 className="bom-category">{game.categories[0]}</h1>
                {canChange(game) && <p><button type="button" className="secondary" onClick={() => setGame(changeCategory(game))} data-testid="encheres-change">{t('bom.change')}</button></p>}
                <h2>{t('encheres.who')}</h2>
                <PickPlayer label={t('encheres.who')} players={game.players} among={game.players.map((_, i) => i)} value={game.bidder} onPick={(bidder) => setGame({ ...game, bidder })} />
                <div className="stepper" role="group" aria-label={t('encheres.bid')}>
                  <button type="button" className="secondary" disabled={game.bid <= 1} onClick={() => setGame(setBid(game, game.bid - 1))} aria-label={t('encheres.less')}>−</button>
                  <output data-testid="encheres-bid">{game.bid}</output>
                  <button type="button" className="secondary" disabled={game.bid >= MAX_BID} onClick={() => setGame(setBid(game, game.bid + 1))} aria-label={t('encheres.more')}>+</button>
                </div>
                <button type="button" className="big" disabled={bidder === null} onClick={() => setGame(launch(game, Date.now()))} data-testid="encheres-launch">
                  {bidder === null ? t('inf.vote.pick') : t('encheres.launch', { name: bidder })}
                </button>
              </>
            );
          case 'run':
            return <Run game={game} setGame={setGame} />;
          case 'result':
            return (
              <>
                <p className="lead">{t('encheres.result', { name: bidder!, n: game.count, bid: game.bid })}</p>
                <h1 data-testid="encheres-verdict">{t(won(game) ? 'encheres.won' : 'encheres.lost')}</h1>
                <p>{t(won(game) ? 'encheres.won.body' : 'encheres.lost.body', { name: bidder!, n: game.bid })}</p>
                <Ranking players={game.players} scores={game.scores} />
                <button type="button" className="big" onClick={() => setGame(nextRound(game))} data-testid="encheres-next">{t('inf.next')}</button>
              </>
            );
          case 'end':
            return (
              <>
                <p className="lead">{t('party.winner')}</p>
                <h1 className="inf-name">{leaders(game.players, game.scores)}</h1>
                <Ranking players={game.players} scores={game.scores} />
                {end}
              </>
            );
        }
      }}
    </Party>
  );
}

function Run({ game, setGame }: { game: Game; setGame(g: Game): void }) {
  const [t] = useT();
  const [now, setNow] = useState(() => Date.now());
  const left = game.endsAt - now;
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (left <= 0) setGame(finish(game));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left <= 0]);
  return (
    <>
      <CountdownBar remainingMs={left} totalMs={TIME_MS} />
      <h1 className="bom-category">{game.categories[0]}</h1>
      <p>{t('encheres.run', { name: game.players[game.bidder!]! })}</p>
      <p className="encheres-count" aria-live="polite" data-testid="encheres-count">{game.count}<span> / {game.bid}</span></p>
      <p><button type="button" className="secondary" disabled={game.count === 0} onClick={() => setGame(tally(game, -1))}>{t('encheres.undo')}</button></p>
      <button type="button" className="big" onClick={() => setGame(tally(game, 1))} data-testid="encheres-valid">{t('encheres.valid')}</button>
    </>
  );
}
