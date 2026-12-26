'use client';
// foot/Mines.tsx — Terrain miné : garder les bons joueurs, éviter les autres.
import { catPhrase, playerName, type Db } from '../../foot/db';
import { createGame, hits, isOver, lives, touch, won, type Game } from '../../foot/mines';
import type { Lang } from '../../i18n';
import { SoloGame } from './Shell';

const Task = ({ db, cats, lang }: { db: Db; cats: string[]; lang: Lang }) => (
  <>
    {cats.map((c) => {
      const phrase = catPhrase(db, c, lang);
      return <strong key={c}>{phrase.charAt(0).toUpperCase() + phrase.slice(1)}</strong>;
    })}
  </>
);

export function Mines() {
  return (
    <SoloGame<Game>
      id="foot-mines"
      create={(db, _lang, rng) => createGame(db, rng)}
      isOver={isOver}
      points={(g) => hits(g).length + (won(g) ? lives(g) : 0)}
      score={({ t, game }) => (won(game) ? t('foot.mines.won', { n: lives(game) }) : t('foot.mines.lost', { n: hits(game).length, max: game.good.length }))}
      pill={({ game }) => `${hits(game).length}/${game.good.length}`}
      recap={({ db, lang, t, game }) => {
        const names = (ids: number[]): string => ids.map((id) => playerName(db, id, lang)).join(', ');
        const missed = game.good.filter((id) => !game.picked.includes(id));
        const wrong = game.picked.filter((id) => !game.good.includes(id));
        return (
          <>
            <div className="foot-mines-task"><Task db={db} cats={game.cats} lang={lang} /></div>
            {missed.length > 0 && (
              <>
                <p className="fam-status">{t('fam.missing')}</p>
                <ul className="foot-list foot-mines-missed" data-testid="foot-missed">{missed.map((id) => <li key={id}>{playerName(db, id, lang)}</li>)}</ul>
              </>
            )}
            {hits(game).length > 0 && <p className="fam-status">{t('foot.mines.found', { names: names(hits(game)) })}</p>}
            {wrong.length > 0 && <p className="fam-status">{t('foot.mines.wrong', { names: names(wrong) })}</p>}
          </>
        );
      }}
    >
      {({ db, lang, t, game, setGame }) => (
        <>
          <h1 className="foot-mines-task" data-testid="foot-task"><Task db={db} cats={game.cats} lang={lang} /></h1>
          <p className="fam-status" role="status">{t(game.cats.length === 2 ? 'foot.mines.find.two' : 'foot.mines.find', { n: game.good.length })} {t('foot.mines.lives', { n: lives(game) })}</p>
          <div className="env-options foot-mines-board">
            {game.board.map((id) => {
              const picked = game.picked.includes(id);
              const good = game.good.includes(id);
              return (
                <button key={id} type="button" className={`secondary${picked ? (good ? ' right' : ' wrong') : ''}`} disabled={picked} onClick={() => setGame(touch(game, id))} data-testid="foot-name">
                  {picked && (good ? '✓ ' : '✗ ')}{playerName(db, id, lang)}
                </button>
              );
            })}
          </div>
        </>
      )}
    </SoloGame>
  );
}
