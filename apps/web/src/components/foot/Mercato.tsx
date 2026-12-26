'use client';

// foot/Mercato.tsx — Le Mercato : deux clubs et une année, qui a été transféré ?
import { useState } from 'react';
import { clubName, nationName, playerName } from '../../foot/db';
import { TRANSFERS, TRIES, createGame, guess, isOver, made, next, stake, total, type Game, type Transfer } from '../../foot/mercato';
import { PlayerInput, SoloGame, type Play } from './Shell';

const deal = ({ db, lang }: Play<Game>, x: Transfer): string => `${clubName(db, x.from, lang)} → ${clubName(db, x.to, lang)}, ${x.year}`;

export function Mercato() {
  return (
    <SoloGame<Game>
      id="foot-mercato"
      create={(db, _lang, rng) => createGame(db, rng)}
      isOver={isOver}
      points={total}
      score={({ t, game }) => t('foot.choix.score', { n: total(game), max: TRANSFERS * TRIES })}
      pill={({ game }) => `${game.index + 1}/${game.transfers.length}`}
      recap={(p) => (
        <ol className="env-recap">
          {p.game.transfers.map((x, i) => (
            <li key={i}>
              <span>{playerName(p.db, x.player, p.lang)}<small>{deal(p, x)}</small></span>
              <strong className={p.game.points[i] ? undefined : 'zero'}>{p.game.points[i] ?? 0}</strong>
            </li>
          ))}
        </ol>
      )}
    >
      {(p) => <Board key={p.game.index} {...p} />}
    </SoloGame>
  );
}

function Board(p: Play<Game>) {
  const { db, lang, t, game, setGame } = p;
  const [again, setAgain] = useState(false);
  const x = game.transfers[game.index]!;
  const who = db.byId.get(x.player)!;
  const miss = game.missed.at(-1);
  const play = (id: number | null): void => {
    const after = guess(db, game, id);
    setAgain(after === game);
    if (after !== game) setGame(after);
  };
  return (
    <>
      <h1 className="foot-ask">{t('foot.mercato.lead', { year: x.year })}</h1>
      <p className="foot-deal"><strong>{clubName(db, x.from, lang)}</strong><span aria-label={t('foot.mercato.to')}>→</span><strong>{clubName(db, x.to, lang)}</strong></p>
      <ul className="foot-hints" aria-label={t('foot.mercato.hints')}>
        {game.missed.length > 0 && <li>{t(`foot.devine.pos.${who.pos}`)}, {nationName(db, who.nation, lang)}</li>}
        {game.missed.length > 1 && <li>{t('foot.mercato.initials', { x: playerName(db, who.id, lang).split(' ').map((w) => `${w[0]}.`).join(' '), year: who.born })}</li>}
      </ul>
      {game.shown === null ? (
        <>
          <PlayerInput db={db} onPick={(q) => play(q.id)} prefer={(q) => made(q, x)} />
          <p className="fam-status" role="status">
            {again ? t('foot.already') : miss != null && <strong>{t('foot.mercato.wrong', { name: playerName(db, miss, lang) })}</strong>} {t(stake(game) === 1 ? 'env.stake.one' : 'env.stake', { n: stake(game) })}
          </p>
          <div className="fam-actions foot-bottom">
            <button type="button" className="secondary" onClick={() => play(null)} data-testid="foot-hint">{t(stake(game) === 1 ? 'foot.giveUp' : 'foot.mercato.hint')}</button>
          </div>
        </>
      ) : (
        <>
          <p className="lead" role="status" data-testid="foot-status">{game.points.at(-1) ? t(game.points.at(-1) === 1 ? 'env.right.one' : 'env.right', { n: game.points.at(-1)! }) : t('foot.choix.wrong', { x: playerName(db, x.player, lang) })}</p>
          <p className="inf-name foot-found-name">{playerName(db, game.shown, lang)}</p>
          <div className="fam-actions foot-bottom">
            <button type="button" autoFocus onClick={() => setGame(next(game))} data-testid="foot-next">{t(game.index + 1 === game.transfers.length ? 'env.finish' : 'foot.choix.next')}</button>
          </div>
        </>
      )}
    </>
  );
}
