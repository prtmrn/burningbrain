'use client';

// foot/FootBombe.tsx — La Bombe foot : taper un joueur passé par le club, et la bombe passe au suivant.
import { useEffect, useRef, useState } from 'react';
import { useT } from '../../i18n';
import { MAX_PLAYERS, MIN_PLAYERS, createGame, example, explode, isOver, light, say, type Game } from '../../foot/bombe';
import { clubName, fits, playerName, type Db } from '../../foot/db';
import { BombArt } from '../Bombe';
import { leaders } from '../Party';
import type { Table } from './Morpion';
import { PartyTable } from './PartyTable';
import { Lives } from './Passe';
import { PlayerInput, useDeadline } from './Shell';

export function FootBombe() {
  return <PartyTable<Game> id="foot-bombe" min={MIN_PLAYERS} max={MAX_PLAYERS} rules={4} create={createGame} isOver={isOver} step={(g) => (isOver(g) ? 'end' : g.phase)} Table={BombeTable} />;
}

export function BombeTable({ db, game, setGame, end, watch, closed }: Table<Game>) {
  const [t, lang] = useT();
  const club = clubName(db, Number(game.clubs[0]!.slice(2)), lang);
  if (isOver(game) || closed)
    return (
      <>
        <p className="lead">{t('party.winner')}</p>
        <h1 className="inf-name" data-testid="foot-winner">{leaders(game.players, game.lives)}</h1>
        <Last db={db} game={game} />
        <Lives game={game} />
        {end}
      </>
    );
  const turn = <p className={`lead foot-turn seat${game.turn}`} data-testid="foot-turn">{t('party.turn', { name: game.players[game.turn]! })}</p>;
  if (game.phase === 'ready')
    return (
      <>
        {game.last && <h1 className="bom-boom">{t('bom.boom')}</h1>}
        <Last db={db} game={game} />
        {turn}
        <p>{t('foot.bombe.ready')}</p>
        <button type="button" className="big" disabled={watch} onClick={() => setGame(light(game))} data-testid="foot-light">{t('bom.light')}</button>
        <Lives game={game} />
      </>
    );
  return (
    <>
      {turn}
      <h1 className="foot-ask" data-testid="foot-club">{t('foot.bombe.lead', { club })}</h1>
      <Lit key={`${game.turn}-${game.named.length}`} db={db} game={game} setGame={setGame} watch={watch} />
      <Last db={db} game={game} />
    </>
  );
}

function Lit({ db, game, setGame, watch }: Pick<Table<Game>, 'db' | 'game' | 'setGame' | 'watch'>) {
  const [t] = useT();
  const [beat, setBeat] = useState(0);
  const [again, setAgain] = useState(false);
  const until = useDeadline(`${game.clubs[0]}-${game.fuse}-${game.turn}-${game.named.length}`, game.fuse);
  const boom = useRef(() => undefined as void);
  boom.current = () => setGame(explode(db, game));
  // La bombe bat de plus en plus vite. En ligne, seul celui qui la tient la fait exploser.
  useEffect(() => {
    const left = until - Date.now();
    if (left <= 0) {
      if (!watch) boom.current();
      return;
    }
    const id = setTimeout(() => setBeat(beat + 1), Math.min(left, 250 + 750 * Math.min(1, left / 45_000)));
    return () => clearTimeout(id);
  }, [beat, until, watch]);
  return (
    <>
      {!watch && (
        <PlayerInput
          db={db}
          prefer={(p) => !game.named.includes(p.id) && fits(p, game.clubs[0]!)}
          onPick={(p) => {
            const next = say(db, game, p.id, until - Date.now());
            setAgain(next === game);
            if (next !== game) setGame(next);
          }}
        />
      )}
      {again && <p className="fam-status" role="status">{t('foot.already')}</p>}
      <BombArt key={beat} />
    </>
  );
}

function Last({ db, game }: { db: Db; game: Game }) {
  const [t, lang] = useT();
  if (!game.last) return null;
  const { player, id, cat, ok } = game.last;
  const club = clubName(db, Number(cat.slice(2)), lang);
  const could = id === null ? example(db, game, cat) : undefined;
  return (
    <p className="fam-status" role="status" data-testid="foot-status">
      {id !== null
        ? t(ok ? 'foot.bombe.ok' : 'foot.bombe.no', { name: playerName(db, id, lang), club })
        : <><strong>{t('foot.passe.life', { name: game.players[player]! })}</strong> {could && t('foot.passe.could', { a: playerName(db, could.id, lang), club })}</>}
    </p>
  );
}
