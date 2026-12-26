'use client';

// foot/Draft.tsx — Le Draft : un joueur à la fois, chaque club une seule fois dans son équipe.
import { useState } from 'react';
import { useT } from '../../i18n';
import { clubName, playerName, type Db, type Player } from '../../foot/db';
import { FORMATION, LINES, MAX_PLAYERS, MIN_PLAYERS, SIZE, choose, clubsFor, createGame, isOver, lineOf, points, refusal, titles, type Game } from '../../foot/draft';
import { Ranking, leaders } from '../Party';
import type { Table } from './Morpion';
import { PartyTable } from './PartyTable';
import { PlayerInput } from './Shell';

export function Draft() {
  return <PartyTable<Game> id="foot-draft" min={MIN_PLAYERS} max={MAX_PLAYERS} rules={5} create={createGame} isOver={isOver} step={(g) => (isOver(g) ? 'end' : 'play')} Table={DraftTable} />;
}

export function DraftTable({ db, game, setGame, end, watch, closed }: Table<Game>) {
  const [t] = useT();
  const scores = points(db, game);
  if (isOver(game) || closed)
    return (
      <>
        <p className="lead">{t('party.winner')}</p>
        <h1 className="inf-name" data-testid="foot-winner">{leaders(game.players, scores)}</h1>
        <Ranking players={game.players} scores={scores} />
        {end}
        {game.players.map((n, i) => <section key={i}><h2 className={`foot-ask foot-turn seat${i}`}>{n}</h2><Team db={db} game={game} seat={i} /></section>)}
      </>
    );
  return (
    <>
      <h1 className={`foot-ask foot-turn seat${game.turn}`} data-testid="foot-turn">{t('party.turn', { name: game.players[game.turn]! })}</h1>
      {!watch && <Choose key={game.teams.flat().length} db={db} game={game} setGame={setGame} />}
      <Team db={db} game={game} seat={game.turn} />
      <ul className="foot-seats">{game.players.map((n, i) => <li key={i} className={`seat${i}`}>{n} <strong>{scores[i]}</strong> <small>({game.teams[i]!.length}/{SIZE})</small></li>)}</ul>
    </>
  );
}

/** Le joueur, puis le club sous lequel il entre dans l'équipe. */
function Choose({ db, game, setGame }: Pick<Table<Game>, 'db' | 'game' | 'setGame'>) {
  const [t, lang] = useT();
  const [player, setPlayer] = useState<Player | null>(null);
  const [no, setNo] = useState<string | null>(null);
  const take = (p: Player): void => {
    const why = refusal(db, game, p);
    setNo(why && t(`foot.draft.no.${why}`, { name: playerName(db, p.id, lang), pos: t(`foot.draft.line.${p.pos}`) }));
    const clubs = clubsFor(game, p);
    if (why) return;
    if (clubs.length === 1) setGame(choose(db, game, p.id, clubs[0]!));
    else setPlayer(p);
  };
  if (player)
    return (
      <div className="foot-draft-club">
        <p>{t('foot.draft.club', { name: playerName(db, player.id, lang) })}</p>
        <div className="foot-room-games" role="group" aria-label={t('foot.draft.club', { name: playerName(db, player.id, lang) })}>
          {clubsFor(game, player).map((c) => <button key={c} type="button" className="choice" onClick={() => setGame(choose(db, game, player.id, c))} data-testid="foot-club">{clubName(db, c, lang)}</button>)}
        </div>
        <button type="button" className="secondary foot-passe-skip" onClick={() => setPlayer(null)}>{t('foot.draft.other')}</button>
      </div>
    );
  return (
    <>
      <PlayerInput db={db} onPick={take} prefer={(p) => refusal(db, game, p) === null} />
      <p className="fam-status" role="status" data-testid="foot-status">{no ?? t('foot.draft.how')}</p>
    </>
  );
}

function Team({ db, game, seat }: { db: Db; game: Game; seat: number }) {
  const [t, lang] = useT();
  return (
    <dl className="foot-team">
      {LINES.map((pos) => {
        const line = lineOf(db, game.teams[seat]!, pos);
        return (
          <div key={pos}>
            <dt>{t(`foot.draft.line.${pos}`)} <span>{line.length}/{FORMATION[pos]}</span></dt>
            <dd>{line.map(({ id, club }) => <span key={id}>{playerName(db, id, lang)} <small>{clubName(db, club, lang)}</small> <b>{titles(db.byId.get(id)!).length}</b></span>)}</dd>
          </div>
        );
      })}
    </dl>
  );
}
