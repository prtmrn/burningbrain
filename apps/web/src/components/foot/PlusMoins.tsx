'use client';

// foot/PlusMoins.tsx — Plus ou moins : une série de duels, arrêtée à la première erreur.
import { playerName } from '../../foot/db';
import { choose, createGame, isOver, next, points, value, type Duel, type Game } from '../../foot/plusmoins';
import { SoloGame, type Play } from './Shell';

const ASK = { age: 'foot.plusmoins.age', clubs: 'foot.plusmoins.ask.clubs' };

/** « 1972 », « 5 clubs ». */
const label = ({ db, t }: Play<Game>, d: Duel, i: number): string => {
  const n = value(db.byId.get(d.pair[i]!)!, d.ask);
  return d.ask === 'age' ? t('foot.plusmoins.born', { n }) : t(n === 1 ? 'foot.plusmoins.club' : 'foot.plusmoins.clubs', { n });
};

export function PlusMoins() {
  return (
    <SoloGame<Game>
      id="foot-plusmoins"
      create={(db, _lang, rng) => createGame(db, rng)}
      isOver={isOver}
      points={points}
      score={({ t, game }) => t(points(game) === 1 ? 'foot.plusmoins.score.one' : 'foot.plusmoins.score', { n: points(game) })}
      recap={(p) => (
        <ul className="foot-list">
          {p.game.duels.slice(0, p.game.at + (p.game.choice === null ? 0 : 1)).reverse().map((d) => (
            <li key={d.pair.join()}>
              <span><small className="foot-note">{p.t(ASK[d.ask])}</small><strong>{playerName(p.db, d.pair[d.answer], p.lang)}</strong> {label(p, d, d.answer)}</span>
              <span>{playerName(p.db, d.pair[1 - d.answer]!, p.lang)}<br />{label(p, d, 1 - d.answer)}</span>
            </li>
          ))}
        </ul>
      )}
    >
      {(p) => {
        const { db, lang, t, game, setGame } = p;
        const d = game.duels[game.at]!;
        const done = game.choice !== null;
        return (
          <>
            <h1 className="foot-ask">{t(ASK[d.ask])}</h1>
            <div className="foot-versus" role="group" aria-label={t('foot.choix.options')}>
              {d.pair.map((id, i) => (
                <button key={id} type="button" className={`secondary${done && i === d.answer ? ' right' : ''}`} disabled={done} onClick={() => setGame(choose(game, i as 0 | 1))} data-testid="foot-option">
                  <strong>{playerName(db, id, lang)}</strong>
                  <span>{done ? label(p, d, i) : '?'}</span>
                </button>
              ))}
            </div>
            <p className="fam-status" role="status">{done ? <strong>{t('foot.plusmoins.right')}</strong> : t('foot.plusmoins.how')}</p>
            <p className="lead">{t('foot.plusmoins.streak', { n: points(game) })}</p>
            <div className="fam-actions foot-bottom">
              {done && <button type="button" autoFocus onClick={() => setGame(next(game))} data-testid="foot-next">{t('foot.choix.next')}</button>}
            </div>
          </>
        );
      }}
    </SoloGame>
  );
}
