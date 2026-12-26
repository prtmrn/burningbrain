'use client';

// foot/Chauffe.tsx — Tu chauffes : proposer des joueurs, se laisser guider par leur rang de proximité.
import { useMemo, useState } from 'react';
import { playerName, type Db } from '../../foot/db';
import { createGame, found, guess, heat, hint, hints, isOver, ranking, type Game } from '../../foot/chauffe';
import { PlayerCard, foundIn } from './Qui';
import { PlayerInput, SoloGame, type Play } from './Shell';

const NEAREST = 8;

export function Chauffe() {
  return (
    <SoloGame<Game>
      id="foot-chauffe"
      create={(db, _lang, rng) => createGame(db, rng)}
      isOver={isOver}
      points={(g) => (found(g) ? Math.max(1, 101 - g.tries.length - 5 * hints(g)) : 0)}
      score={({ t, game }) => {
        const n = hints(game);
        const score = found(game) ? foundIn(t, game.tries.length - n) : t('foot.devine.lost');
        return n ? `${score}, ${t(n === 1 ? 'foot.chauffe.hints.one' : 'foot.chauffe.hints', { n })}` : score;
      }}
      pill={({ game }) => (game.tries.length ? String(game.tries.length) : null)}
      recap={(p) => <Recap {...p} />}
    >
      {(p) => <Board {...p} />}
    </SoloGame>
  );
}

const useOrder = (db: Db, secret: number): number[] => useMemo(() => ranking(db, secret), [db, secret]);

function Recap({ db, lang, t, game }: Play<Game>) {
  const order = useOrder(db, game.secret);
  return (
    <>
      <PlayerCard db={db} id={game.secret} />
      <p className="fam-status">{t('foot.chauffe.near', { names: order.slice(1, NEAREST + 1).map((id) => playerName(db, id, lang)).join(', ') })}</p>
    </>
  );
}

function Board({ db, lang, t, game, setGame }: Play<Game>) {
  const order = useOrder(db, game.secret);
  const ranks = useMemo(() => new Map(order.map((id, i) => [id, i + 1])), [order]);
  const [again, setAgain] = useState<string | null>(null);
  const last = game.tries.at(-1);
  const hinted = hint(db, game, order);
  const say = (id: number): string => `${t(`foot.chauffe.${heat(ranks.get(id)!)}`)} · ${ranks.get(id)}`;
  return (
    <>
      <h1>{t('foot.chauffe.lead')}</h1>
      <PlayerInput
        db={db}
        prefer={(p) => p.id === game.secret}
        onPick={(p) => {
          setAgain(game.tries.some((x) => x.id === p.id) ? playerName(db, p.id, lang) : null);
          setGame(guess(game, p.id));
        }}
      />
      <p className="fam-status" role="status" data-testid="chauffe-status">
        {again ? <><strong>{again}</strong> : {t('foot.already')}</> : last ? <><strong>{playerName(db, last.id, lang)}</strong> : {say(last.id)}</> : t('foot.chauffe.how')}
      </p>
      <ol className="mys-list">
        {[...game.tries].sort((a, b) => ranks.get(a.id)! - ranks.get(b.id)!).map((x) => (
          <li key={x.id} className={`${heat(ranks.get(x.id)!)}${x === last ? ' last' : ''}`} data-testid="chauffe-try">
            <span>{playerName(db, x.id, lang)}{x.hint && <small> {t('foot.chauffe.hinted')}</small>}</span>
            <span>{say(x.id)}</span>
          </li>
        ))}
      </ol>
      <div className="fam-actions foot-bottom">
        <button type="button" className="secondary" disabled={!hinted} onClick={() => { setAgain(null); if (hinted) setGame(hinted); }} data-testid="chauffe-hint">{t('foot.chauffe.hint')}</button>
        <button type="button" className="secondary" onClick={() => window.confirm(t('foot.giveUp.confirm')) && setGame({ ...game, gaveUp: true })} data-testid="foot-give-up">{t('foot.giveUp')}</button>
      </div>
    </>
  );
}
