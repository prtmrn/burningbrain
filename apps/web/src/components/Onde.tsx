'use client';

// Onde.tsx — Même longueur d'onde : cible secrète, indice, curseur commun.
import { Party, Pass } from './Party';
import { useT } from '../i18n';
import { draw } from '../party/draw';
import { SCALES, type Scale } from '../onde/scales';
import { BANDS, MAX_PLAYERS, MAX_POINTS, MIN_PLAYERS, canChange, changeScale, createGame, gained, guide, next, roundsFor, scalesFor, total, type Game } from '../onde/game';

export function Onde() {
  const [t, lang] = useT();
  return (
    <Party<Game>
      id="onde"
      min={MIN_PLAYERS}
      max={MAX_PLAYERS}
      rules={4}
      create={(names, seen) => {
        const d = draw(SCALES[lang], (s) => s.join('/'), seen, scalesFor(names.length));
        return { game: createGame(names, d.items), seen: d.seen };
      }}
      isOver={(g) => g.phase === 'end'}
      step={(g) => (g.phase === 'end' ? 'end' : `${g.phase}-${g.points.length}`)}
      round={(g) => `${Math.min(g.points.length + 1, roundsFor(g.players.length))}/${roundsFor(g.players.length)}`}
    >
      {({ game, setGame, end }) => {
        const scale = game.scales[0]!;
        if (game.phase === 'secret')
          return (
            <Pass key={game.points.length} name={guide(game)} show={t('onde.show')}>
              <h1>{t('onde.secret')}</h1>
              <Dial scale={scale} target={game.target} />
              <p>{t('onde.clue')}</p>
              <button type="button" className="big" onClick={() => setGame({ ...game, phase: 'guess' })} data-testid="onde-hide">{t('onde.hide')}</button>
              {canChange(game) && <p><button type="button" className="secondary" onClick={() => setGame(changeScale(game))}>{t('onde.change')}</button></p>}
            </Pass>
          );
        if (game.phase === 'guess')
          return (
            <>
              <p className="lead">{t('onde.guide', { name: guide(game) })}</p>
              <h1>{t('onde.guess')}</h1>
              <Dial scale={scale} cursor={game.cursor} onMove={(cursor) => setGame({ ...game, cursor })} />
              <p>{t('onde.debate')}</p>
              <button type="button" className="big" onClick={() => setGame({ ...game, phase: 'reveal' })} data-testid="onde-reveal">{t('onde.reveal')}</button>
            </>
          );
        if (game.phase === 'reveal')
          return (
            <>
              <h1 data-testid="onde-gain">{t(gained(game) === 0 ? 'onde.gain.zero' : 'onde.gain', { n: gained(game) })}</h1>
              <Dial scale={scale} target={game.target} cursor={game.cursor} />
              <p>{t('onde.total', { n: total(game) + gained(game) })}</p>
              <button type="button" className="big" onClick={() => setGame(next(game))} data-testid="onde-next">{t('inf.next')}</button>
            </>
          );
        const max = game.points.length * MAX_POINTS;
        const share = total(game) / max;
        return (
          <>
            <p className="lead">{t('onde.group')}</p>
            <h1>{t('env.score', { n: total(game), max })}</h1>
            <p>{t(share >= 0.75 ? 'onde.end.3' : share >= 0.5 ? 'onde.end.2' : 'onde.end.1')}</p>
            {end}
          </>
        );
      }}
    </Party>
  );
}

/** Échelle : la cible est une bande dégradée, le curseur un trait que l'on déplace. */
function Dial({ scale, target, cursor, onMove }: { scale: Scale; target?: number; cursor?: number; onMove?(n: number): void }) {
  const [t] = useT();
  return (
    <div className="onde">
      <div className="onde-ends"><strong>{scale[0]}</strong><strong>{scale[1]}</strong></div>
      <div className="onde-bar">
        {target !== undefined &&
          [...BANDS].reverse().map((b, i) => {
            const from = Math.max(0, target - b);
            return <span key={b} className={`onde-band b${i + 1}`} style={{ left: `${from}%`, width: `${Math.min(100, target + b) - from}%` }} />;
          })}
        {target !== undefined && <span className="onde-target" style={{ left: `${target}%` }} />}
        {cursor !== undefined && !onMove && <span className="onde-cursor" style={{ left: `${cursor}%` }} />}
        {onMove && <input type="range" min={0} max={100} value={cursor} onChange={(e) => onMove(Number(e.target.value))} aria-label={t('onde.aria', { left: scale[0], right: scale[1] })} data-testid="onde-range" />}
      </div>
    </div>
  );
}
