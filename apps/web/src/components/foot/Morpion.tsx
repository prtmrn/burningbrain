'use client';
// foot/Morpion.tsx — Morpion foot : deux joueurs, un téléphone, trois vols chacun.
import type { ReactNode } from 'react';
import { useT } from '../../i18n';
import { playerName, type Db } from '../../foot/db';
import { cellCats } from '../../foot/grid';
import { already, answer, canTake, createGame, isOver, line, pass, points, winner, type Game } from '../../foot/morpion';
import { Party } from '../Party';
import { GridBoard, Ideas, useMismatch } from './GridBoard';
import { WithDb } from './Shell';

const SIGNS = ['×', '○'];

export function Morpion() {
  return (
    <WithDb id="foot-morpion">
      {(db) => (
        <Party<Game>
          id="foot-morpion"
          min={2}
          max={2}
          rules={5}
          create={(names, seen, previous) => ({ game: createGame(db, names, Math.random, previous ? 1 - previous.first : 0), seen })}
          isOver={isOver}
          step={(g) => (isOver(g) ? 'end' : 'play')}
        >
          {(p) => <MorpionTable db={db} {...p} />}
        </Party>
      )}
    </WithDb>
  );
}

/** Ce qu'un jeu commun reçoit, sur un seul téléphone ou dans un salon. */
export interface Table<G> {
  db: Db;
  game: G;
  setGame(g: G): void;
  end: ReactNode;
  /** En ligne : c'est à un autre de jouer. */
  watch?: boolean | undefined;
  /** En ligne : notre place. */
  me?: number;
  /** En ligne : temps écoulé. */
  closed?: boolean;
}

export function MorpionTable({ db, game, setGame, end, watch, closed }: Table<Game>) {
  const [t, lang] = useT();
  const over = isOver(game) || closed === true;
  const row = line(game);
  const cells = game.cells.map((c, i) => c && { id: c.id, mark: `${SIGNS[c.by]} ${game.players[c.by]}`, className: `seat${c.by}${row?.includes(i) ? ' line' : ''}` });
  if (over) {
    const w = winner(game);
    return (
      <div className="foot-morpion">
        {w !== null && <p className="lead">{t('party.winner')}</p>}
        <h1 className="inf-name" data-testid="foot-winner">{w === null ? t('foot.morpion.tie') : game.players[w]}</h1>
        {!row && <p className="fam-status">{game.players.map((n, i) => `${n} (${points(game)[i]})`).join(', ')}</p>}
        <GridBoard db={db} grid={game} cells={cells} />
        <Ideas db={db} grid={game} cells={game.cells} used={game.used} />
        {end}
      </div>
    );
  }
  return (
    <div className="foot-morpion">
      <h1 className={`foot-turn seat${game.turn}`} data-testid="foot-turn">{SIGNS[game.turn]} {t('party.turn', { name: game.players[game.turn]! })}</h1>
      <GridBoard
        key={game.turn}
        db={db}
        grid={game}
        cells={cells}
        play={watch ? undefined : {
          can: (i) => canTake(game, i),
          answer: (i, p) => {
            if (already(game, i, p.id)) return t('foot.already');
            setGame(answer(db, game, i, p.id));
            return null;
          },
        }}
      >
        <Last db={db} game={game} name={game.last && playerName(db, game.last.id, lang)} />
        <p className="fam-status">{t('foot.morpion.steals', { n: game.steals[game.turn]! })}</p>
        <button type="button" className="secondary" disabled={watch} onClick={() => setGame(pass(game))} data-testid="foot-pass">{t('foot.morpion.pass')}</button>
      </GridBoard>
    </div>
  );
}

function Last({ db, game, name }: { db: Db; game: Game; name: string | null }) {
  const [t] = useT();
  const mismatch = useMismatch(db);
  const { last } = game;
  return (
    <p className="fam-status" role="status">
      {last ? (last.ok ? t('foot.morpion.ok', { name: name! }) : mismatch(last.id, cellCats(game, last.cell))) : game.passes ? t('foot.morpion.passed') : t('foot.grille.pick')}
    </p>
  );
}
