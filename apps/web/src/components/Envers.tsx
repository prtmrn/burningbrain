'use client';

// ─────────────────────────────────────────────────────────────
// Envers.tsx — À l'envers : les réponses d'abord, la question ensuite.
// ─────────────────────────────────────────────────────────────
import { GameBar } from './GameBar';
import { ShareButton } from './ShareButton';
import { resetLabel } from './GamePlay';
import { useExpress, type ExpressPrompt } from '../express';
import { usePuzzle } from '../hooks/usePuzzle';
import { useT } from '../i18n';
import { enversStore } from '../state/puzzle-store';
import { CLUES, MAX_SCORE, ROUNDS, choose, createGame, dailyGame, isOver, next, reveal, stake, total } from '../envers/game';

export function Envers() {
  const [t, lang] = useT();
  const prompts = useExpress(lang);
  if (prompts === null || prompts === 'error')
    return (
      <>
        <GameBar icon="envers" title={t('env.title')} />
        <main className="fam"><p className="fam-status" role="status">{t(prompts === null ? 'express.loading' : 'express.error')}</p></main>
      </>
    );
  return <Play key={lang} prompts={prompts} />;
}

function Play({ prompts }: { prompts: ExpressPrompt[] }) {
  const [t, lang] = useT();
  const puzzle = usePuzzle(enversStore, lang, {
    daily: (day) => dailyGame(prompts, day),
    free: () => createGame(prompts, Math.random),
    isOver,
  });
  if (!puzzle) return null;
  const { game, free, day, setGame } = puzzle;
  const q = game.questions[game.index];
  const score = t('env.score', { n: total(game), max: MAX_SCORE });
  const last = game.points.at(-1);

  return (
    <>
      <GameBar icon="envers" title={t('env.title')} subtitle={free ? t('fam.free') : t('fam.day', { day })} right={q && <span className="round-pill">{game.index + 1}/{ROUNDS}</span>} />
      {q ? (
        <main className="fam" data-testid="env-play">
          <h1>{t('env.lead')}</h1>
          <ol className="env-clues" aria-live="polite">
            {Array.from({ length: CLUES }, (_, i) => {
              const visible = i < game.shown || game.choice !== null;
              return <li key={`${game.index}-${i}`} className={visible ? 'shown' : undefined}>{visible ? q.clues[i] : <span aria-hidden="true">?</span>}</li>;
            })}
          </ol>
          <div className="env-options" role="group" aria-label={t('env.lead')}>
            {q.options.map((o, i) => (
              <button
                key={o}
                type="button"
                className={`secondary${game.choice === null ? '' : i === q.answer ? ' right' : i === game.choice ? ' wrong' : ''}`}
                disabled={game.choice !== null}
                onClick={() => setGame(choose(game, i))}
                data-testid="env-option"
              >
                {o}
              </button>
            ))}
          </div>
          <p className="fam-status" role="status" data-testid="env-status">
            {game.choice === null ? t(stake(game) === 1 ? 'env.stake.one' : 'env.stake', { n: stake(game) }) : <strong>{last === 0 ? t('env.wrong') : t(last === 1 ? 'env.right.one' : 'env.right', { n: last! })}</strong>}
          </p>
          <div className="fam-actions">
            {game.choice === null ? (
              <button type="button" className="secondary" disabled={game.shown === CLUES} onClick={() => setGame(reveal(game))} data-testid="env-reveal">{t('env.reveal')}</button>
            ) : (
              <button type="button" onClick={() => setGame(next(game))} data-testid="env-next">{t(game.index + 1 === ROUNDS ? 'env.finish' : 'env.next')}</button>
            )}
          </div>
        </main>
      ) : (
        <main className="fam" data-testid="env-end">
          <h1>{score}</h1>
          <ol className="env-recap">
            {game.questions.map((x, i) => (
              <li key={x.options[x.answer]}><span>{x.options[x.answer]}</span><strong className={game.points[i] ? undefined : 'zero'}>{game.points[i]}</strong></li>
            ))}
          </ol>
          {!free && <p className="fam-status">{resetLabel(Date.now(), lang)}</p>}
          <div className="fam-actions">
            {!free && <ShareButton text={`${t('env.title')} · ${t('fam.day', { day })}\n${score}\n${window.location.origin}/envers`} />}
            <button type="button" className={free ? '' : 'secondary'} onClick={puzzle.next} data-testid="env-again">{t('env.again')}</button>
          </div>
        </main>
      )}
    </>
  );
}
