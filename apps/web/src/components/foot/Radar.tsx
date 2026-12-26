'use client';

// foot/Radar.tsx — Hors radar : cinq réponses justes, les moins connues possible.
import { useState } from 'react';
import { playerName } from '../../foot/db';
import { ANSWERS, answer, cost, createGame, gems, isOver, total, type Game } from '../../foot/radar';
import { subjectLabel } from '../../foot/sujets';
import { PlayerInput, SoloGame, type Play } from './Shell';

export function Radar() {
  return (
    <SoloGame<Game>
      id="foot-radar"
      create={(db, _, rng) => createGame(db, rng)}
      isOver={isOver}
      points={(g, db) => 100 * g.given.length - total(db, g)}
      score={({ t, db, game }) => t('foot.radar.score', { n: total(db, game) })}
      pill={({ game }) => `${game.given.length + 1}/${ANSWERS}`}
      recap={(p) => <Recap {...p} />}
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
  return (
    <>
      <h1>{subjectLabel(db, game.cats, lang)}</h1>
      <p className="fam-status">{t('foot.radar.how')}</p>
      <PlayerInput db={db} onPick={(x) => pick(x.id)} prefer={(x) => cost(db, game, x.id).ok && !game.given.includes(x.id)} />
      <p className="fam-status" role="status">{already ? t('foot.already') : game.given.length > 0 && t('foot.radar.total', { n: total(db, game) })}</p>
      <Given {...p} />
      <p className="fam-status foot-radar-note">{t('foot.radar.note')}</p>
    </>
  );
}

function Given({ db, lang, t, game }: Play<Game>) {
  return (
    <ul className="foot-list">
      {game.given.map((id) => {
        const { ok, points } = cost(db, game, id);
        return <li key={id} className={ok ? 'good' : 'bad'}><strong>{playerName(db, id, lang)}</strong> <span>{ok ? points : `${t('foot.listes.off')}, ${points}`}</span></li>;
      })}
    </ul>
  );
}

function Recap(p: Play<Game>) {
  const { db, lang, t, game } = p;
  return (
    <>
      <p className="lead">{subjectLabel(db, game.cats, lang)}</p>
      <Given {...p} />
      <p className="fam-status">{t('foot.radar.gems')}</p>
      <ul className="foot-list">{gems(db, game).map((x) => <li key={x.id}><strong>{playerName(db, x.id, lang)}</strong> <span>{cost(db, game, x.id).points}</span></li>)}</ul>
      <p className="fam-status foot-radar-note">{t('foot.radar.note')}</p>
    </>
  );
}
