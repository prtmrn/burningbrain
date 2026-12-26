'use client';

// foot/Rounds.tsx — déroulé commun des jeux à manches : la question, les choix, la réponse, la suite.
import type { ReactNode } from 'react';
import type { Db } from '../../foot/db';
import { choose, isOver, max, next, reveal, stake, start, total, type Game, type Round } from '../../foot/rounds';
import type { Rng } from '../../party/draw';
import { SoloGame, type Play } from './Shell';

export type RoundPlay<R extends Round> = Play<Game<R>>;

interface Props<R extends Round> {
  id: string;
  clues?: number;
  create(db: Db, rng: Rng): R[];
  /** Titre de la manche, et ce qui va avec. */
  prompt(p: RoundPlay<R>, r: R): ReactNode;
  /** Textes des choix. */
  options(p: RoundPlay<R>, r: R): string[];
  /** Explication donnée après la réponse, et dans le récapitulatif. */
  note?(p: RoundPlay<R>, r: R): string;
}

export function RoundGame<R extends Round>({ id, clues, create, prompt, options, note }: Props<R>) {
  return (
    <SoloGame<Game<R>>
      id={id}
      create={(db, _lang, rng) => start(create(db, rng), clues)}
      isOver={isOver}
      points={total}
      score={({ t, game }) => t('foot.choix.score', { n: total(game), max: max(game) })}
      pill={({ game }) => `${game.index + 1}/${game.rounds.length}`}
      recap={(p) => (
        <ol className="env-recap">
          {p.game.rounds.map((r, i) => (
            <li key={i}>
              <span>{options(p, r)[r.answer]}{note && <small>{note(p, r)}</small>}</span>
              <strong className={p.game.points[i] ? undefined : 'zero'}>{p.game.points[i]}</strong>
            </li>
          ))}
        </ol>
      )}
    >
      {(p) => {
        const { t, game, setGame } = p;
        const r = game.rounds[game.index]!;
        const done = game.choice !== null;
        const labels = options(p, r);
        const won = game.points.at(-1)!;
        return (
          <div className={id}>
            {prompt(p, r)}
            <div className="env-options" role="group" aria-label={t('foot.choix.options')}>
              {labels.map((label, i) => (
                <button key={`${game.index}-${i}`} type="button" className={`secondary${!done ? '' : i === r.answer ? ' right' : i === game.choice ? ' wrong' : ''}`} disabled={done} onClick={() => setGame(choose(game, i))} data-testid="foot-option">
                  {label}
                </button>
              ))}
            </div>
            <p className="fam-status" role="status" data-testid="foot-status">
              {done ? (
                <>
                  <strong>{won ? t(won === 1 ? 'env.right.one' : 'env.right', { n: won }) : t('foot.choix.wrong', { x: labels[r.answer]! })}</strong>
                  {note && <> {note(p, r)}</>}
                </>
              ) : (
                game.clues > 1 && t(stake(game) === 1 ? 'env.stake.one' : 'env.stake', { n: stake(game) })
              )}
            </p>
            <div className="fam-actions foot-bottom">
              {done ? (
                <button key="next" type="button" autoFocus onClick={() => setGame(next(game))} data-testid="foot-next">{t(game.index + 1 === game.rounds.length ? 'env.finish' : 'foot.choix.next')}</button>
              ) : (
                game.clues > 1 && <button key="reveal" type="button" className="secondary" disabled={game.shown === game.clues} onClick={() => setGame(reveal(game))} data-testid="foot-reveal">{t('foot.vestiaire.reveal')}</button>
              )}
            </div>
          </div>
        );
      }}
    </SoloGame>
  );
}
