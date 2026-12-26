'use client';

// foot/VraiFaux.tsx — Vrai ou faux : soixante secondes d'affirmations.
import { TROPHIES, catLabel, playerName, type Db } from '../../foot/db';
import { answer, begin, createGame, finish, isOver, worth, type Claim, type Game } from '../../foot/vraifaux';
import type { Lang } from '../../i18n';
import { SoloGame, Start, Timer, type T } from './Shell';

function says(db: Db, lang: Lang, t: T, { cat }: Claim): string {
  const x = catLabel(db, cat, lang);
  if (cat[0] !== 't') return t(`foot.vraifaux.${cat[0]}`, { x });
  return TROPHIES.includes(cat.slice(2)) ? x : t('foot.vraifaux.l', { x });
}

export function VraiFaux() {
  return (
    <SoloGame<Game>
      id="foot-vraifaux"
      create={(db, _lang, rng) => createGame(db, rng)}
      isOver={isOver}
      points={(g) => g.score}
      score={({ t, game }) => t(game.score === 1 ? 'foot.vraifaux.score.one' : 'foot.vraifaux.score', { n: game.score })}
      recap={({ db, lang, t, game }) => (
        <>
          <p className="lead" data-testid="foot-best">{t('foot.vraifaux.best', { n: game.best })}</p>
          {game.errors.length > 0 && <h2>{t('foot.vraifaux.errors')}</h2>}
          <ul className="foot-list">
            {game.errors.map((i) => {
              const c = game.claims[i]!;
              return <li key={i}><span><strong>{playerName(db, c.player, lang)}</strong><br />{says(db, lang, t, c)}</span><strong>{t(c.truth ? 'foot.vraifaux.true' : 'foot.vraifaux.false')}</strong></li>;
            })}
          </ul>
        </>
      )}
    >
      {({ db, lang, t, game, setGame }) => {
        if (game.until === null)
          return (
            <>
              <h1>{t('foot.vraifaux.lead')}</h1>
              <Start how={t('foot.vraifaux.how')} onStart={() => setGame(begin(game, Date.now()))} />
            </>
          );
        const c = game.claims[game.at]!;
        const reply = (truth: boolean): void => setGame(answer(game, truth, Date.now()));
        const missed = game.errors.at(-1) === game.at - 1;
        return (
          <div className="foot-vraifaux">
            <Timer until={game.until} onEnd={() => setGame(finish(game))} />
            <div className="foot-vraifaux-claim" aria-live="polite">
              <h1 data-testid="foot-claim">{playerName(db, c.player, lang)}</h1>
              <p>{says(db, lang, t, c)}</p>
            </div>
            <div className="env-options" role="group" aria-label={t('foot.choix.options')}>
              <button type="button" className="secondary" onClick={() => reply(true)} data-testid="foot-true">{t('foot.vraifaux.true')}</button>
              <button type="button" className="secondary" onClick={() => reply(false)} data-testid="foot-false">{t('foot.vraifaux.false')}</button>
            </div>
            <p className="fam-status" role="status" data-testid="foot-status">
              {game.at > 0 && <strong>{missed ? t('foot.vraifaux.wrong') : t('foot.vraifaux.right', { n: worth(game.streak - 1) })}</strong>}
            </p>
            <p className="fam-status">{t('foot.vraifaux.state', { n: game.score, s: game.streak })}</p>
          </div>
        );
      }}
    </SoloGame>
  );
}
