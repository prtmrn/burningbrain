'use client';

// foot/Ordre.tsx — Dans l'ordre : toucher les clubs d'un joueur du premier au dernier.
import { clubName, playerName } from '../../foot/db';
import { check, createGame, isOver, max, next, placed, toggle, total, type Career, type Game } from '../../foot/ordre';
import { SoloGame, type Play } from './Shell';

/** Le bon ordre, avec les années ; en retrait, ce qui était mal placé. */
function Right({ db, lang, career, picks }: { db: Play<Game>['db']; lang: Play<Game>['lang']; career: Career; picks: readonly number[] | undefined }) {
  return (
    <ol className="foot-list">
      {career.right.map(([club, year], i) => <li key={club} className={picks?.[i] === club ? 'good' : 'bad'}><span>{i + 1}. {clubName(db, club, lang)}</span><span>{year}</span></li>)}
    </ol>
  );
}

export function Ordre() {
  return (
    <SoloGame<Game>
      id="foot-ordre"
      create={(db, _lang, rng) => createGame(db, rng)}
      isOver={isOver}
      points={total}
      score={({ t, game }) => t('foot.choix.score', { n: total(game), max: max(game) })}
      pill={({ game }) => `${game.index + 1}/${game.careers.length}`}
      recap={({ db, lang, game }) => game.careers.map((c, i) => (
        <section key={c.player}>
          <h2 className="foot-ask">{playerName(db, c.player, lang)}</h2>
          <Right db={db} lang={lang} career={c} picks={game.answers[i]} />
        </section>
      ))}
    >
      {({ db, lang, t, game, setGame }) => {
        const c = game.careers[game.index]!;
        const n = placed(c, game.picks);
        return (
          <>
            <h1>{playerName(db, c.player, lang)}</h1>
            {game.done ? (
              <>
                <p className="lead" role="status" data-testid="foot-status">{t(n === c.right.length ? 'foot.ordre.perfect' : 'foot.ordre.some', { n, max: c.right.length })}</p>
                <Right db={db} lang={lang} career={c} picks={game.picks} />
              </>
            ) : (
              <>
                <p className="fam-status">{t('foot.ordre.how')}</p>
                <div className="foot-order" role="group" aria-label={t('foot.ordre.how')}>
                  {c.shown.map((club) => {
                    const at = game.picks.indexOf(club);
                    return (
                      <button key={club} type="button" className={`secondary${at < 0 ? '' : ' on'}`} aria-pressed={at >= 0} onClick={() => setGame(toggle(game, club))} data-testid="foot-club">
                        <b>{at < 0 ? '' : at + 1}</b> {clubName(db, club, lang)}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
            <div className="fam-actions foot-bottom">
              {game.done ? (
                <button key="next" type="button" autoFocus onClick={() => setGame(next(game))} data-testid="foot-next">{t(game.index + 1 === game.careers.length ? 'env.finish' : 'foot.choix.next')}</button>
              ) : (
                <button key="check" type="button" disabled={game.picks.length < c.right.length} onClick={() => setGame(check(game))} data-testid="foot-check">{t('fam.submit')}</button>
              )}
            </div>
          </>
        );
      }}
    </SoloGame>
  );
}
