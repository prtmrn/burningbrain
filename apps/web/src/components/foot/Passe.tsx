'use client';

// ─────────────────────────────────────────────────────────────
// foot/Passe.tsx — Une-deux : relier deux joueurs par leurs coéquipiers, seul ;
// ou à plusieurs avec ?joueurs=N, chacun cite un coéquipier du dernier nommé.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';
import type { Lang } from '../../i18n';
import { useT } from '../../i18n';
import { clubName, playerName, type Db } from '../../foot/db';
import { MAX_PLAYERS, MIN_PLAYERS, MISSES, back, common, createDuel, createGame, example, giveUp, isDuelOver, isOver, isWon, pass, say, type Duel, type Game } from '../../foot/passe';
import { Party, leaders } from '../Party';
import type { Table } from './Morpion';
import { PlayerInput, SoloGame, WithDb, type Play } from './Shell';

export function Passe() {
  const [group, setGroup] = useState<boolean | null>(null);
  useEffect(() => setGroup(new URLSearchParams(window.location.search).has('joueurs')), []);
  return group === null ? null : group ? <Group /> : <Solo />;
}

// ── Seul ──

function Solo() {
  return (
    <SoloGame<Game>
      id="foot-passe"
      create={(db, _, rng) => createGame(db, rng)}
      isOver={isOver}
      points={(g) => (isWon(g) ? Math.max(1, 100 - 10 * (g.chain.length - g.best.length) - 5 * g.misses.length) : 0)}
      score={({ t, game }) => (isWon(game) ? t('foot.passe.won', { n: game.chain.length - 1 }) : t('foot.passe.lost'))}
      recap={(p) => <Recap {...p} />}
    >
      {(p) => <Board {...p} />}
    </SoloGame>
  );
}

/** Un joueur par ligne, avec le club partagé avec le précédent. */
function Chain({ db, lang, ids }: { db: Db; lang: Lang; ids: readonly number[] }) {
  return (
    <ol className="foot-list">
      {ids.map((id, i) => {
        const club = i > 0 && common(db.byId.get(ids[i - 1]!)!, db.byId.get(id)!);
        return <li key={id}><strong>{playerName(db, id, lang)}</strong> <span>{club !== false && club !== null && clubName(db, club, lang)}</span></li>;
      })}
    </ol>
  );
}

function Board({ db, lang, t, game, setGame }: Play<Game>) {
  const [already, setAlready] = useState(false);
  const last = game.chain.at(-1)!;
  const name = (id: number): string => playerName(db, id, lang);
  const play = (next: Game): void => {
    setAlready(next === game);
    if (next !== game) setGame(next);
  };
  const miss = game.misses.at(-1);
  const left = MISSES - game.misses.length;
  return (
    <>
      <h1>{t('foot.passe.goal', { a: name(game.chain[0]!), b: name(game.to) })}</h1>
      <p className="fam-status">{t('foot.passe.how')}</p>
      <p className="lead">{t('foot.passe.mate', { name: name(last) })}</p>
      <PlayerInput db={db} onPick={(x) => play(pass(db, game, x.id))} prefer={(x) => !game.chain.includes(x.id) && common(db.byId.get(last)!, x) !== null} />
      <p className="fam-status" role="status">
        {already ? t('foot.already') : miss?.[0] === last && t('foot.passe.wrong', { a: name(miss[1]), b: name(last) })} {t(left === 1 ? 'fam.left.one' : 'fam.left', { n: left })}
      </p>
      <Chain db={db} lang={lang} ids={game.chain} />
      <div className="fam-actions foot-bottom">
        <button type="button" className="secondary" disabled={game.chain.length < 2} onClick={() => play(back(game))} data-testid="passe-back">{t('foot.passe.back')}</button>
        <button type="button" className="secondary" onClick={() => window.confirm(t('foot.giveUp.confirm')) && setGame(giveUp(game))} data-testid="passe-quit">{t('foot.giveUp')}</button>
      </div>
    </>
  );
}

function Recap({ db, lang, t, game }: Play<Game>) {
  const name = (id: number): string => playerName(db, id, lang);
  const matched = isWon(game) && game.chain.length === game.best.length;
  return (
    <>
      <p className="lead">{t('foot.passe.goal', { a: name(game.chain[0]!), b: name(game.to) })}</p>
      {game.chain.length > 1 && <><p className="fam-status">{t('foot.passe.yours')}</p><Chain db={db} lang={lang} ids={game.chain} /></>}
      <p className="fam-status">{t(matched ? 'foot.passe.matched' : 'foot.passe.best', { n: game.best.length - 1 })}</p>
      <Chain db={db} lang={lang} ids={game.best} />
      <p className="fam-status">{t('foot.source')}</p>
    </>
  );
}

// ── À plusieurs ──

function Group() {
  return (
    <WithDb id="foot-passe">
      {(db) => (
        // Identifiant à part : le solo garde déjà sa partie sous « foot-passe ».
        <Party<Duel> id="foot-passe-groupe" min={MIN_PLAYERS} max={MAX_PLAYERS} rules={4} create={(names, seen) => ({ game: createDuel(db, names), seen })} isOver={isDuelOver} step={(g) => (isDuelOver(g) ? 'end' : 'play')}>
          {(p) => <PasseTable db={db} {...p} />}
        </Party>
      )}
    </WithDb>
  );
}

export function PasseTable({ db, game, setGame, end, watch, closed }: Table<Duel>) {
  const [t, lang] = useT();
  if (!isDuelOver(game) && !closed) return <Turn db={db} lang={lang} game={game} setGame={setGame} watch={watch} />;
  return (
    <>
      <p className="lead">{t('party.winner')}</p>
      <h1 className="inf-name">{leaders(game.players, game.lives)}</h1>
      <LastSay db={db} lang={lang} game={game} />
      <Lives game={game} />
      {end}
    </>
  );
}

function Turn({ db, lang, game, setGame, watch }: { db: Db; lang: Lang; game: Duel; setGame(g: Duel): void; watch?: boolean | undefined }) {
  const [t] = useT();
  const [already, setAlready] = useState(false);
  const of = game.named.at(-1)!;
  const play = (id: number | null): void => {
    const next = say(db, game, id);
    setAlready(next === game);
    if (next !== game) setGame(next);
  };
  return (
    <>
      <p className={`lead foot-turn seat${game.turn}`} data-testid="passe-turn">{t('party.turn', { name: game.players[game.turn]! })}</p>
      <h1 className="foot-passe-name">{t('foot.passe.mate', { name: playerName(db, of, lang) })}</h1>
      {!watch && <PlayerInput db={db} onPick={(x) => play(x.id)} prefer={(x) => !game.named.includes(x.id) && common(db.byId.get(of)!, x) !== null} />}
      {already ? <p className="fam-status" role="status">{t('foot.already')}</p> : <LastSay db={db} lang={lang} game={game} />}
      <p><button type="button" disabled={watch} className="secondary foot-passe-skip" onClick={() => play(null)} data-testid="passe-skip">{t('foot.passe.skip')}</button></p>
      <Lives game={game} />
    </>
  );
}

function LastSay({ db, lang, game }: { db: Db; lang: Lang; game: Duel }) {
  const [t] = useT();
  if (!game.last) return null;
  const { player, id, before, ok } = game.last;
  const name = (x: number): string => playerName(db, x, lang);
  const club = (a: number, b: number): string => clubName(db, common(db.byId.get(a)!, db.byId.get(b)!)!, lang);
  if (ok) return <p className="fam-status" role="status">{t('foot.passe.link', { a: name(before), b: name(id!), club: club(before, id!) })}</p>;
  const could = example(db, game, before);
  return (
    <p className="fam-status" role="status">
      {id !== null && t('foot.passe.wrong', { a: name(id), b: name(before) })} <strong>{t('foot.passe.life', { name: game.players[player]! })}</strong>{' '}
      {could && t('foot.passe.could', { a: name(could.id), club: club(could.id, before) })}
    </p>
  );
}

export function Lives({ game }: { game: Pick<Duel, 'players' | 'lives'> }) {
  const [t] = useT();
  return (
    <ul className="foot-list foot-passe-lives">
      {game.players.map((name, i) => {
        const n = game.lives[i]!;
        return <li key={i} className={n ? `seat${i}` : 'bad'}><strong>{name}</strong> <span>{t(n === 0 ? 'foot.passe.out' : n === 1 ? 'foot.passe.lives.one' : 'foot.passe.lives', { n })}</span></li>;
      })}
    </ul>
  );
}
