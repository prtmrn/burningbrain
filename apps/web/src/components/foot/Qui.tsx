'use client';

// foot/Qui.tsx — Qui est-ce ? : huit essais, chacun comparé au joueur caché. PlayerCard sert aussi aux autres jeux du lot.
import { useState } from 'react';
import { useT, type Lang } from '../../i18n';
import { TAGS, clubName, inLang, nationName, playerName, type Db, type Player } from '../../foot/db';
import { TRIES, clues, createGame, found, guess, isOver, lastClub, type Game } from '../../foot/qui';
import { PlayerInput, SoloGame, type Play, type T } from './Shell';

export function Qui() {
  return (
    <SoloGame<Game>
      id="foot-qui"
      create={(db, _lang, rng) => createGame(db, rng)}
      isOver={isOver}
      points={(g) => (found(g) ? TRIES + 1 - g.guesses.length : 0)}
      score={({ t, game }) => (found(game) ? foundIn(t, game.guesses.length) : t('foot.devine.lost'))}
      pill={({ game }) => `${game.guesses.length + 1}/${TRIES}`}
      recap={(p) => (
        <>
          <PlayerCard db={p.db} id={p.game.secret} />
          <Tried {...p} />
        </>
      )}
    >
      {(p) => <Board {...p} />}
    </SoloGame>
  );
}

export const foundIn = (t: T, n: number): string => t(n === 1 ? 'foot.devine.won.one' : 'foot.devine.won', { n });

/** « 2003–2009 », « 2003 », « depuis 2023 », rien si l'année est inconnue. */
export const years = (t: T, from: number, to: number): string => (!from ? '' : to === 9999 ? t('foot.devine.since', { year: from }) : from === to ? String(from) : `${from}–${to}`);

/** Le joueur à la fin d'une partie : nom, sélection, poste, année, clubs. */
export function PlayerCard({ db, id }: { db: Db; id: number }) {
  const [t, lang] = useT();
  const p = db.byId.get(id)!;
  return (
    <>
      <h2 className="foot-devine-name" data-testid="foot-answer">{inLang(p.name, lang)}</h2>
      <p className="fam-status">{nationName(db, p.nation, lang)}, {t(`foot.devine.pos.${p.pos}`).toLowerCase()}, {p.born}</p>
      <ol className="foot-list">
        {p.clubs.map(([c, from, to], i) => <li key={i}><span>{clubName(db, c, lang)}</span><span>{years(t, from, to)}</span></li>)}
      </ol>
    </>
  );
}

function Board(play: Play<Game>) {
  const { db, t, game, setGame } = play;
  const [again, setAgain] = useState(false);
  return (
    <>
      <h1>{t('foot.qui.lead')}</h1>
      <PlayerInput
        db={db}
        prefer={(p) => p.id === game.secret}
        onPick={(p) => {
          setAgain(game.guesses.includes(p.id));
          setGame(guess(game, p.id));
        }}
      />
      <p className="fam-status" role="status">{again ? t('foot.already') : !game.guesses.length && t('foot.qui.how')}</p>
      <Tried {...play} />
      <div className="fam-actions foot-bottom">
        <button type="button" className="secondary" onClick={() => window.confirm(t('foot.giveUp.confirm')) && setGame({ ...game, gaveUp: true })} data-testid="foot-give-up">{t('foot.giveUp')}</button>
      </div>
    </>
  );
}

function Tried({ db, lang, t, game }: Play<Game>) {
  const secret = db.byId.get(game.secret)!;
  return (
    <ol className="foot-qui-list">
      {[...game.guesses].reverse().map((id) => (
        <li key={id} data-testid="qui-guess">
          <strong>{playerName(db, id, lang)}</strong>
          <Cells db={db} lang={lang} t={t} tried={db.byId.get(id)!} secret={secret} />
        </li>
      ))}
    </ol>
  );
}

function Cells({ db, lang, t, tried, secret }: { db: Db; lang: Lang; t: T; tried: Player; secret: Player }) {
  const c = clues(tried, secret);
  const last = lastClub(tried);
  const common = c.clubs.length ? c.clubs.map((x) => clubName(db, x, lang)) : c.leagues.map((x) => inLang(TAGS[x]!, lang));
  const cell = (key: string, mark: 'yes' | 'near' | 'no', value: string) => (
    <div className={mark}>
      <dt>{t(`foot.qui.${key}`)}</dt>
      <dd>{value} <b role="img" aria-label={t(`foot.qui.${mark}`)}>{{ yes: '✓', near: '≈', no: '✗' }[mark]}</b></dd>
    </div>
  );
  return (
    <dl>
      {cell('nation', c.nation ? 'yes' : 'no', nationName(db, tried.nation, lang))}
      {cell('pos', c.pos ? 'yes' : 'no', t(`foot.devine.pos.${tried.pos}`))}
      {cell('born', c.born === 'same' ? 'yes' : 'no', c.born === 'same' ? String(tried.born) : `${tried.born}, ${t(`foot.qui.${c.born}`)}`)}
      {cell('last', c.last ? 'yes' : 'no', last === undefined ? '?' : clubName(db, last, lang))}
      {cell(c.clubs.length ? 'clubs' : c.leagues.length ? 'leagues' : 'common', c.clubs.length ? 'yes' : c.leagues.length ? 'near' : 'no', common.join(', ') || t('foot.qui.none'))}
    </dl>
  );
}
