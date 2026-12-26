'use client';

// foot/Liste.tsx — La Liste : le plus de joueurs possible sur un sujet en 100 secondes.
import { useState } from 'react';
import { playerName } from '../../foot/db';
import { answer, createGame, finish, missed, right, start, type Game } from '../../foot/liste';
import { subjectLabel } from '../../foot/sujets';
import { PlayerInput, SoloGame, Start, Timer, type Play } from './Shell';

const count = ({ t, game }: Play<Game>): string => t(game.found.length === 1 ? 'foot.liste.score.one' : 'foot.liste.score', { n: game.found.length });

export function Liste() {
  return (
    <SoloGame<Game> id="foot-liste" create={(db, _, rng) => createGame(db, rng)} isOver={(g) => g.done} points={(g) => g.found.length} score={count} pill={(p) => (p.game.until === null ? null : String(p.game.found.length))} recap={(p) => <Recap {...p} />}>
      {(p) => <Board {...p} />}
    </SoloGame>
  );
}

function Board(p: Play<Game>) {
  const { db, lang, t, game, setGame } = p;
  const [already, setAlready] = useState(false);
  if (game.until === null) {
    return (
      <>
        <h1>{t('game.foot-liste')}</h1>
        <Start how={t('foot.liste.how')} onStart={() => setGame(start(game, Date.now()))} />
      </>
    );
  }
  const pick = (id: number): void => {
    const next = answer(db, game, id, Date.now());
    setAlready(next === game);
    if (next !== game) setGame(next);
  };
  const { last } = game;
  return (
    <>
      <h1>{subjectLabel(db, game.cats, lang)}</h1>
      <Timer until={game.until} onEnd={() => setGame(finish(game))} />
      <PlayerInput db={db} onPick={(x) => pick(x.id)} prefer={(x) => right(game, x) && !game.found.includes(x.id)} />
      <p className="fam-status" role="status">
        {already ? t('foot.already') : last ? <><strong>{playerName(db, last.id, lang)}</strong> · {t(last.ok ? 'foot.liste.right' : 'foot.liste.wrong')}</> : t('foot.liste.hint')}
      </p>
      <ul className="foot-liste-found">{[...game.found].reverse().map((id) => <li key={id}>{playerName(db, id, lang)}</li>)}</ul>
    </>
  );
}

function Recap({ db, lang, t, game }: Play<Game>) {
  const left = missed(db, game);
  return (
    <>
      <p className="lead">{subjectLabel(db, game.cats, lang)}</p>
      <p className="fam-status">{t(left.length ? 'foot.liste.missed' : 'foot.liste.all')}</p>
      <ul className="foot-liste-found">{left.map((p) => <li key={p.id}>{playerName(db, p.id, lang)}</li>)}</ul>
      <p className="fam-status">{t('foot.source')}</p>
    </>
  );
}
