'use client';
// foot/Grille.tsx — La Grille : neuf cases en trois minutes.
import { inLang } from '../../foot/db';
import { cellCats } from '../../foot/grid';
import { answer, createGame, finish, found, isOver, start, type Game } from '../../foot/grille';
import { GridBoard, Ideas, useMismatch } from './GridBoard';
import { SoloGame, Start, Timer, type Play } from './Shell';

const shown = (g: Game) => g.cells.map((id) => (id === null ? null : { id }));

export function Grille() {
  return (
    <SoloGame<Game>
      id="foot-grille"
      create={(db, _lang, rng) => createGame(db, rng)}
      isOver={isOver}
      points={found}
      score={({ t, game }) => t('foot.grille.score', { n: found(game) })}
      pill={({ game }) => (game.until === null ? null : `${found(game)}/9`)}
      recap={({ db, game }) => (
        <>
          <GridBoard db={db} grid={game} cells={shown(game)} />
          <Ideas db={db} grid={game} cells={game.cells} used={game.cells.filter((id) => id !== null)} />
        </>
      )}
    >
      {(p) => (p.game.until === null ? <Start how={p.t('foot.grille.how')} onStart={() => p.setGame(start(p.game, Date.now()))} /> : <Board {...p} until={p.game.until} />)}
    </SoloGame>
  );
}

function Board({ db, lang, t, game, setGame, until }: Play<Game> & { until: number }) {
  const mismatch = useMismatch(db);
  return (
    <>
      <Timer until={until} onEnd={() => setGame(finish(game))} />
      <GridBoard
        db={db}
        grid={game}
        cells={shown(game)}
        play={{
          can: (i) => game.cells[i] === null,
          answer: (i, p) => {
            if (game.cells.includes(p.id)) return t('foot.grille.used', { name: inLang(p.name, lang) });
            const next = answer(db, game, i, p.id, Date.now());
            if (next === game) return mismatch(p.id, cellCats(game, i));
            setGame(next);
            return null;
          },
        }}
      >
        <p className="fam-status">{t('foot.grille.pick')}</p>
      </GridBoard>
    </>
  );
}
