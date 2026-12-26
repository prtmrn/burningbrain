'use client';

// Cameleon.tsx — Le Caméléon : grille commune, mot secret, vote, dernière chance.
import { useState } from 'react';
import { Party, Pass, PickPlayer, Ranking } from './Party';
import { useT, type Lang } from '../i18n';
import { draw } from '../party/draw';
import { GRIDS, type Grid } from '../cameleon/grids';
import { MAX_PLAYERS, MIN_PLAYERS, accuse, chameleonWins, createGame, dealNext, guessWord, speakingOrder, type Game } from '../cameleon/game';

/** `grids` : autres grilles pour une variante du jeu, qui a alors son propre `id` (textes, sauvegarde). */
export function Cameleon({ id = 'cameleon', grids = GRIDS }: { id?: string; grids?: Record<Lang, readonly Grid[]> }) {
  const [t, lang] = useT();
  return (
    <Party<Game>
      id={id}
      min={MIN_PLAYERS}
      max={MAX_PLAYERS}
      rules={4}
      create={(names, seen, previous) => {
        const d = draw(grids[lang], (g) => g.title, seen, 1);
        return { game: createGame(names, d.items[0]!, previous?.scores), seen: d.seen };
      }}
      isOver={(g) => g.phase === 'reveal'}
      step={(g) => (g.phase === 'deal' ? `deal-${g.dealIndex}` : g.phase)}
    >
      {({ game, setGame, end }) => {
        const { players, grid } = game;
        const who = players[game.chameleon]!;
        switch (game.phase) {
          case 'deal':
            return (
              <Pass key={game.dealIndex} name={players[game.dealIndex]!} show={t('cameleon.show')}>
                <Card game={game} player={game.dealIndex} />
                <button type="button" className="big" onClick={() => setGame(dealNext(game))} data-testid="party-hide">
                  {game.dealIndex + 1 < players.length ? t('inf.deal.next', { name: players[game.dealIndex + 1]! }) : t('inf.deal.last')}
                </button>
              </Pass>
            );
          case 'clues':
            return <Clues game={game} onVote={() => setGame({ ...game, phase: 'vote' })} />;
          case 'vote':
            return <Vote game={game} onAccuse={(i) => setGame(accuse(game, i))} />;
          case 'guess':
            return (
              <>
                <p className="lead">{t('cameleon.caught')}</p>
                <h1>{t('cameleon.guess', { name: who })}</h1>
                <Words game={game} onPick={(i) => setGame(guessWord(game, i))} />
              </>
            );
          case 'reveal':
            return (
              <>
                <p className="lead">{t('cameleon.was', { name: who })}</p>
                <h1 data-testid="cameleon-result">{t(chameleonWins(game) ? 'cameleon.wins' : 'cameleon.loses')}</h1>
                <p>{t(game.accused !== game.chameleon ? 'cameleon.escaped' : chameleonWins(game) ? 'cameleon.guessed' : 'cameleon.missed', { word: grid.words[game.guess ?? game.word]! })}</p>
                <p>{t('cameleon.word')} <strong>{grid.words[game.word]}</strong></p>
                <Ranking players={players} scores={game.scores} />
                {end}
              </>
            );
        }
      }}
    </Party>
  );
}

function Card({ game, player }: { game: Game; player: number }) {
  const [t] = useT();
  const blind = player === game.chameleon;
  return (
    <>
      <p className="lead">{t(blind ? 'inf.yourRole' : 'cameleon.secret')}</p>
      <h1 data-testid="cameleon-card">{blind ? t('cameleon.role') : game.grid.words[game.word]}</h1>
      <Words game={game} {...(blind ? {} : { mark: game.word })} />
      <p>{t(blind ? 'cameleon.blind' : 'inf.word.hint')}</p>
    </>
  );
}

function Words({ game, mark, onPick }: { game: Game; mark?: number; onPick?(i: number): void }) {
  return (
    <section className="cam" aria-label={game.grid.title}>
      <h2>{game.grid.title}</h2>
      <ul>
        {game.grid.words.map((w, i) => (
          <li key={w} className={i === mark ? 'on' : undefined}>
            {onPick ? <button type="button" className="secondary" onClick={() => onPick(i)} data-testid="cameleon-word">{w}</button> : w}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Clues({ game, onVote }: { game: Game; onVote(): void }) {
  const [t] = useT();
  const [peek, setPeek] = useState<number | null>(null);
  if (peek !== null)
    return (
      <Pass name={game.players[peek]!} show={t('cameleon.show')}>
        <Card game={game} player={peek} />
        <button type="button" className="big" onClick={() => setPeek(null)}>{t('inf.hide')}</button>
      </Pass>
    );
  const order = speakingOrder(game);
  return (
    <>
      <h1>{t('inf.clues.title')}</h1>
      <p>{t('cameleon.clues', { names: order.map((i) => game.players[i]).join(', ') })}</p>
      <Words game={game} />
      <button type="button" className="big" onClick={onVote} data-testid="cameleon-vote">{t('inf.toVote')}</button>
      <details className="inf-rules">
        <summary>{t('inf.forgot')}</summary>
        <div className="inf-choices">
          {order.map((i) => <button key={i} type="button" className="secondary" onClick={() => setPeek(i)}>{game.players[i]}</button>)}
        </div>
      </details>
    </>
  );
}

function Vote({ game, onAccuse }: { game: Game; onAccuse(i: number): void }) {
  const [t] = useT();
  const [pick, setPick] = useState<number | null>(null);
  return (
    <>
      <h1>{t('cameleon.vote')}</h1>
      <p>{t('cameleon.vote.body')}</p>
      <PickPlayer label={t('cameleon.vote')} players={game.players} among={speakingOrder(game)} value={pick} onPick={setPick} />
      <button type="button" className="big" disabled={pick === null} onClick={() => pick !== null && onAccuse(pick)} data-testid="cameleon-accuse">
        {pick === null ? t('inf.vote.pick') : t('cameleon.accuse', { name: game.players[pick]! })}
      </button>
    </>
  );
}
