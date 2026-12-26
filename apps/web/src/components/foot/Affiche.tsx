'use client';

// foot/Affiche.tsx — Têtes d'affiche : les cinq joueurs les plus connus d'un sujet, en dix essais.
import { useState } from 'react';
import { playerName } from '../../foot/db';
import { TOP, TRIES, answer, createGame, isOver, points, rank, type Game } from '../../foot/affiche';
import { subjectLabel } from '../../foot/sujets';
import { PlayerInput, SoloGame, type Play } from './Shell';

const MAX = (TOP * (TOP + 1)) / 2;

export function Affiche() {
  return (
    <SoloGame<Game>
      id="foot-affiche"
      create={(db, _, rng) => createGame(db, rng)}
      isOver={isOver}
      points={points}
      score={({ t, game }) => t(points(game) === 1 ? 'foot.affiche.score.one' : 'foot.affiche.score', { n: points(game), max: MAX })}
      pill={({ game }) => `${game.given.length + 1}/${TRIES}`}
      recap={(p) => (
        <>
          <p className="lead">{subjectLabel(p.db, p.game.cats, p.lang)}</p>
          <Slots {...p} open />
          <p className="fam-status">{p.t('foot.affiche.note')}</p>
        </>
      )}
    >
      {(p) => <Board {...p} />}
    </SoloGame>
  );
}

function Board(p: Play<Game>) {
  const { db, lang, t, game, setGame } = p;
  const [already, setAlready] = useState(false);
  const pick = (id: number): void => {
    const next = answer(game, id);
    setAlready(next === game);
    if (next !== game) setGame(next);
  };
  const last = game.given.at(-1);
  const place = last === undefined ? 0 : rank(db, game, last);
  const others = game.given.filter((id) => !game.top.includes(id)).reverse();
  return (
    <>
      <h1>{subjectLabel(db, game.cats, lang)}</h1>
      <PlayerInput db={db} onPick={(x) => pick(x.id)} prefer={(x) => rank(db, game, x.id) > 0 && !game.given.includes(x.id)} />
      <p className="fam-status" role="status">
        {already ? t('foot.already') : last === undefined ? t('foot.affiche.how') : <><strong>{playerName(db, last, lang)}</strong> · {place ? t('foot.affiche.rank', { n: place }) : t('foot.listes.off')}</>}
      </p>
      <Slots {...p} />
      {others.length > 0 && (
        <ul className="foot-list">
          {others.map((id) => <li key={id} className="bad"><strong>{playerName(db, id, lang)}</strong> <span>{rank(db, game, id) ? t('foot.affiche.rank', { n: rank(db, game, id) }) : t('foot.listes.off')}</span></li>)}
        </ul>
      )}
    </>
  );
}

/** Les cinq places ; `open` montre aussi celles qui manquent. */
function Slots({ db, lang, t, game, open = false }: Play<Game> & { open?: boolean }) {
  return (
    <ol className="foot-list foot-affiche-slots">
      {game.top.map((id, i) => {
        const found = game.given.includes(id);
        const worth = TOP - i;
        return (
          <li key={id} className={found ? 'good' : 'bad'}>
            <span>{i + 1}. <strong>{found || open ? playerName(db, id, lang) : '?'}</strong></span>
            <span>{open && !found ? t('foot.affiche.missed') : t(worth === 1 ? 'foot.affiche.worth.one' : 'foot.affiche.worth', { n: worth })}</span>
          </li>
        );
      })}
    </ol>
  );
}
