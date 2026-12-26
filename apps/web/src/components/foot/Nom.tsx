'use client';

// foot/Nom.tsx — Le Nom : un nom de famille caché, six essais.
import { useState } from 'react';
import { compare, keyMarks } from '../../foot/letters';
import { TRIES, createGame, found, guess, isOver, type Game } from '../../foot/nom';
import { PlayerCard, foundIn } from './Qui';
import { Keyboard, Letters, SoloGame, type Play } from './Shell';

export function Nom() {
  return (
    <SoloGame<Game>
      id="foot-nom"
      create={createGame}
      isOver={isOver}
      points={(g) => (found(g) ? TRIES + 1 - g.guesses.length : 0)}
      score={({ t, game }) => (found(game) ? foundIn(t, game.guesses.length) : t('foot.devine.lost'))}
      pill={({ game }) => `${game.guesses.length + 1}/${TRIES}`}
      recap={({ db, game }) => (
        <>
          <PlayerCard db={db} id={game.secret} />
          <Tried game={game} />
        </>
      )}
    >
      {(p) => <Board {...p} />}
    </SoloGame>
  );
}

const Tried = ({ game }: { game: Game }) => <>{game.guesses.map((w) => <Letters key={w} word={w} marks={compare(w, game.word)} length={game.word.length} />)}</>;

function Board({ t, game, setGame }: Play<Game>) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const length = game.word.length;
  const edit = (d: string): void => {
    setDraft(d.slice(0, length));
    setError(null);
  };
  const enter = (): void => {
    if (draft.length < length) return setError(t('foot.nom.short', { n: length }));
    if (game.guesses.includes(draft)) return setError(t('foot.already'));
    setGame(guess(game, draft));
    edit('');
  };
  return (
    <div className="foot-nom">
      <h1>{t('foot.nom.lead', { n: length })}</h1>
      <Tried game={game} />
      {Array.from({ length: TRIES - game.guesses.length }, (_, i) => <Letters key={i} word={i ? '' : draft} length={length} />)}
      <p className="fam-status" role="status">{error ?? t('foot.nom.how')}</p>
      <Keyboard marks={keyMarks(game.guesses, game.word)} onLetter={(l) => edit(draft + l)} onDelete={() => edit(draft.slice(0, -1))} onEnter={enter} />
    </div>
  );
}
