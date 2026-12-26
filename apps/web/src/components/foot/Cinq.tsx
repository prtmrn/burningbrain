'use client';

// foot/Cinq.tsx — Le Cinq : former l'équipe qui a le plus de liens.
import { catLabel, playerName, type Db } from '../../foot/db';
import { POSTS, best, choose, createGame, isOver, links, points, type Game } from '../../foot/cinq';
import { useT } from '../../i18n';
import { SoloGame } from './Shell';

export function Cinq() {
  return (
    <SoloGame<Game>
      id="foot-cinq"
      create={(db, _lang, rng) => createGame(db, rng)}
      isOver={isOver}
      points={(g, db) => points(links(db, g.picks))}
      score={({ db, t, game }) => t('foot.choix.score', { n: points(links(db, game.picks)), max: best(db, game.offers).points })}
      pill={({ game }) => `${game.picks.length + 1}/${POSTS.length}`}
      recap={({ db, t, game }) => {
        const top = best(db, game.offers);
        return (
          <>
            <Team db={db} team={game.picks} />
            <Links db={db} team={game.picks} />
            {points(links(db, game.picks)) === top.points ? (
              <p className="lead">{t('foot.cinq.perfect')}</p>
            ) : (
              <>
                <h2>{t('foot.cinq.best', { n: top.points })}</h2>
                <Team db={db} team={top.team} />
                <Links db={db} team={top.team} />
              </>
            )}
          </>
        );
      }}
    >
      {({ db, lang, t, game, setGame }) => {
        const post = game.picks.length;
        return (
          <>
            <h1>{t(`foot.cinq.pick.${post}`)}</h1>
            <div className="env-options" role="group" aria-label={t('foot.choix.options')}>
              {game.offers[post]!.map((id) => <button key={id} type="button" className="secondary" onClick={() => setGame(choose(game, id))} data-testid="foot-option">{playerName(db, id, lang)}</button>)}
            </div>
            <Team db={db} team={game.picks} />
            <p className="fam-status" role="status" data-testid="foot-status">{post < 2 ? t('foot.cinq.rule') : t('foot.cinq.total', { n: points(links(db, game.picks)) })}</p>
            <Links db={db} team={game.picks} />
          </>
        );
      }}
    </SoloGame>
  );
}

function Team({ db, team }: { db: Db; team: readonly number[] }) {
  const [t, lang] = useT();
  return (
    <ol className="foot-cinq-team">
      {POSTS.map((pos, i) => <li key={i} className={team[i] ? 'on' : undefined}><small>{t(`foot.cinq.${pos}`)}</small>{team[i] ? playerName(db, team[i], lang) : '?'}</li>)}
    </ol>
  );
}

function Links({ db, team }: { db: Db; team: readonly number[] }) {
  const [t, lang] = useT();
  return (
    <ul className="foot-list foot-cinq-links">
      {links(db, team).sort((x, y) => y.points - x.points).map((l) => (
        <li key={`${l.a}-${l.b}`}>
          <span>{playerName(db, l.a, lang)} + {playerName(db, l.b, lang)}<small>{t(`foot.cinq.link.${l.points}`, { x: catLabel(db, l.cat, lang) })}</small></span>
          <strong>{l.points}</strong>
        </li>
      ))}
    </ul>
  );
}
