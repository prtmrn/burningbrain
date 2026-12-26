'use client';

// foot/Carriere.tsx — La Carrière : les clubs d'un joueur, dévoilés un à un.
import { useState } from 'react';
import { clubName, nationName, playerName, type Player } from '../../foot/db';
import { MAX_POINTS, ROUNDS, answer, cluesOf, createGame, current, isOver, more, next, total, worth, type Game } from '../../foot/carriere';
import { PlayerCard, years } from './Qui';
import { PlayerInput, SoloGame, type Play, type T } from './Shell';

const pts = (t: T, n: number): string => t(n === 1 ? 'foot.carriere.points.one' : 'foot.carriere.points', { n });

export function Carriere() {
  return (
    <SoloGame<Game>
      id="foot-carriere"
      create={(db, _lang, rng) => createGame(db, rng)}
      isOver={isOver}
      points={total}
      score={({ t, game }) => t('foot.carriere.score', { n: total(game), max: ROUNDS * MAX_POINTS })}
      pill={({ game }) => `${game.points.length + (game.answer ? 0 : 1)}/${ROUNDS}`}
      recap={({ db, lang, t, game }) => (
        <ol className="foot-list foot-carriere-recap">
          {game.secrets.map((id, i) => (
            <li key={id}>
              <span><strong>{playerName(db, id, lang)}</strong><small>{db.byId.get(id)!.clubs.map(([c]) => clubName(db, c, lang)).join(', ')}</small></span>
              <span>{pts(t, game.points[i] ?? 0)}</span>
            </li>
          ))}
        </ol>
      )}
    >
      {(p) => (p.game.answer ? <Answer {...p} /> : <Board key={p.game.points.length} {...p} />)}
    </SoloGame>
  );
}

function Answer({ db, t, game, setGame }: Play<Game>) {
  const points = game.points.at(-1)!;
  return (
    <>
      <h1>{points ? t('foot.carriere.right', { points: pts(t, points) }) : t('foot.carriere.missed')}</h1>
      <PlayerCard db={db} id={current(db, game).id} />
      <div className="fam-actions foot-bottom">
        <button type="button" autoFocus onClick={() => setGame(next(game))} data-testid="carriere-next">{t('foot.carriere.next')}</button>
      </div>
    </>
  );
}

function Board({ db, lang, t, game, setGame }: Play<Game>) {
  const [said, setSaid] = useState<{ name: string; again: boolean } | null>(null);
  const secret = current(db, game);
  const rows: [string, string][] = [
    ...secret.clubs.map(([c, from, to]): [string, string] => [clubName(db, c, lang), years(t, from, to)]),
    [t('foot.qui.nation'), nationName(db, secret.nation, lang)],
    [t('foot.qui.pos'), t(`foot.devine.pos.${secret.pos}`)],
    [t('foot.qui.born'), String(secret.born)],
  ];
  const pick = (p: Player): void => {
    setSaid({ name: playerName(db, p.id, lang), again: game.tried.includes(p.id) });
    setGame(answer(db, game, p));
  };
  return (
    <>
      <h1>{t('foot.carriere.lead')}</h1>
      <PlayerInput db={db} prefer={(p) => p.id === secret.id} onPick={pick} />
      <p className="fam-status" role="status">
        {said && <><strong>{said.name}</strong> : {t(said.again ? 'foot.carriere.again' : 'foot.carriere.wrong')} </>}
        {t('foot.carriere.worth', { points: pts(t, worth(game)) })}
      </p>
      <ol className="foot-list">
        {rows.slice(0, game.shown).map(([a, b], i) => <li key={i} data-testid="carriere-clue"><span>{a}</span><span>{b}</span></li>)}
      </ol>
      <div className="fam-actions foot-bottom">
        <button type="button" className="secondary" onClick={() => { setSaid(null); setGame(more(db, game)); }} data-testid="carriere-more">
          {t(game.shown < secret.clubs.length ? 'foot.carriere.more' : game.shown < cluesOf(secret) ? 'foot.carriere.clue' : 'foot.giveUp')}
        </button>
      </div>
    </>
  );
}
