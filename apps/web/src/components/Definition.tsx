'use client';

// Definition.tsx — Fausse définition : écrire en secret, voter en secret, révéler.
import { useState } from 'react';
import { Party, Pass, Ranking, leaders } from './Party';
import { useT } from '../i18n';
import { draw } from '../party/draw';
import { WORDS } from '../definition/words';
import { MAX_PLAYERS, MIN_PLAYERS, ROUNDS, TRUTH, WORDS_PER_GAME, canChange, changeWord, createGame, definition, nextRound, vote, write, type Game } from '../definition/game';

export function Definition() {
  const [t, lang] = useT();
  return (
    <Party<Game>
      id="definition"
      min={MIN_PLAYERS}
      max={MAX_PLAYERS}
      rules={4}
      create={(names, seen) => {
        const d = draw(WORDS[lang], (w) => w[0], seen, WORDS_PER_GAME);
        return { game: createGame(names, d.items), seen: d.seen };
      }}
      isOver={(g) => g.phase === 'end'}
      step={(g) => (g.phase === 'write' || g.phase === 'vote' ? `${g.phase}-${g.turn}` : g.phase)}
      round={(g) => `${g.round}/${ROUNDS}`}
    >
      {({ game, setGame, end }) => {
        const word = game.words[0]![0];
        const name = game.players[game.turn]!;
        switch (game.phase) {
          case 'write':
            return (
              <Pass key={`${game.round}-${game.turn}`} name={name} show={t('definition.show')}>
                <Write word={word} onWrite={(text) => setGame(write(game, text))} />
                {canChange(game) && <p><button type="button" className="secondary" onClick={() => setGame(changeWord(game))} data-testid="definition-change">{t('definition.change')}</button></p>}
              </Pass>
            );
          case 'vote':
            return (
              <Pass key={`${game.round}-v${game.turn}`} name={name} show={t('definition.toVote')}>
                <p className="lead">{t('definition.vote')}</p>
                <h1>{word}</h1>
                <div className="def-list">
                  {game.order.map((a) => (
                    <button key={a} type="button" className="secondary" disabled={a === game.turn} onClick={() => setGame(vote(game, a))} data-testid="definition-vote">
                      {definition(game, a)}
                      {a === game.turn && <small>{t('definition.yours')}</small>}
                    </button>
                  ))}
                </div>
              </Pass>
            );
          case 'reveal':
            return (
              <>
                <h1>{word}</h1>
                <ul className="def-list">
                  {[...game.order].sort((a) => (a === TRUTH ? -1 : 0)).map((a) => {
                    const fans = game.players.filter((_, i) => game.votes[i] === a);
                    return (
                      <li key={a} className={a === TRUTH ? 'truth' : undefined}>
                        {definition(game, a)}
                        <small>
                          {a === TRUTH ? t('definition.truth') : t('definition.by', { name: game.players[a]! })}
                          {fans.length > 0 && ` · ${t(a === TRUTH ? 'definition.found' : 'definition.fooled', { names: fans.join(', ') })}`}
                        </small>
                      </li>
                    );
                  })}
                </ul>
                <Ranking players={game.players} scores={game.scores} />
                <button type="button" className="big" onClick={() => setGame(nextRound(game))} data-testid="definition-next">{t('inf.next')}</button>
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

function Write({ word, onWrite }: { word: string; onWrite(text: string): void }) {
  const [t] = useT();
  const [draft, setDraft] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onWrite(draft);
      }}
    >
      <p className="lead">{t('definition.write')}</p>
      <h1 data-testid="definition-word">{word}</h1>
      <textarea value={draft} maxLength={120} rows={3} onChange={(e) => setDraft(e.target.value)} placeholder={t('definition.placeholder')} aria-label={t('definition.placeholder')} data-testid="definition-text" />
      <p className="muted">{t('definition.tip')}</p>
      <button type="submit" className="big" disabled={draft.trim() === ''} data-testid="definition-send">{t('definition.send')}</button>
    </form>
  );
}
