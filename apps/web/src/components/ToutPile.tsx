'use client';

// ─────────────────────────────────────────────────────────────
// ToutPile.tsx — Tout pile : une question chiffrée. Seul (partie du jour ou
// libre), ou à plusieurs avec ?joueurs=N : chacun répond sans voir les autres.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState, type FormEvent } from 'react';
import { GameBar } from './GameBar';
import { Party, Ranking, leaders } from './Party';
import { ShareButton } from './ShareButton';
import { resetLabel } from './GamePlay';
import { usePuzzle } from '../hooks/usePuzzle';
import { useT, type Lang } from '../i18n';
import { draw } from '../party/draw';
import { toutpileStore } from '../state/puzzle-store';
import { QUESTIONS } from '../toutpile/questions';
import { MAX_PLAYERS, MAX_SCORE, MIN_PLAYERS, ROUNDS, answer, answerOf, createGame, dailyGame, isOver, next, revealed, soloGame, totals, type Game } from '../toutpile/game';

export function ToutPile() {
  const [group, setGroup] = useState<boolean | null>(null);
  useEffect(() => setGroup(new URLSearchParams(window.location.search).has('joueurs')), []);
  return group === null ? null : group ? <Group /> : <Solo />;
}

export const number = (n: number, lang: Lang): string => new Intl.NumberFormat(lang).format(n);
const question = (g: Game, round: number, lang: Lang): string => QUESTIONS[g.questions[round]!]!.text[lang];

function Solo() {
  const [t, lang] = useT();
  const puzzle = usePuzzle(toutpileStore, lang, { daily: dailyGame, free: () => soloGame(Math.random), isOver });
  if (!puzzle) return null;
  const { game, free, day, setGame } = puzzle;
  const score = t('env.score', { n: totals(game)[0]!, max: MAX_SCORE });
  const points = game.points[game.round]?.[0] ?? 0;
  return (
    <>
      <GameBar icon="toutpile" title={t('game.toutpile')} subtitle={free ? t('fam.free') : t('fam.day', { day })} right={!isOver(game) && <span className="round-pill">{game.round + 1}/{ROUNDS}</span>} />
      {isOver(game) ? (
        <main className="fam" data-testid="toutpile-end">
          <h1>{score}</h1>
          <ol className="env-recap">
            {game.questions.map((q, i) => (
              <li key={q}><span>{question(game, i, lang)} <b>{number(answerOf(game, i), lang)}</b></span><strong className={game.points[i]![0] ? undefined : 'zero'}>{game.points[i]![0]}</strong></li>
            ))}
          </ol>
          {!free && <p className="fam-status">{resetLabel(Date.now(), lang)}</p>}
          <div className="fam-actions">
            {!free && <ShareButton text={`${t('game.toutpile')} · ${t('fam.day', { day })}\n${score}\n${window.location.origin}/toutpile`} />}
            <button type="button" className={free ? '' : 'secondary'} onClick={puzzle.next} data-testid="toutpile-again">{t('env.again')}</button>
          </div>
        </main>
      ) : (
        <main className="fam tp" data-testid="toutpile-play">
          <h1 className="tp-question">{question(game, game.round, lang)}</h1>
          {revealed(game) ? (
            <>
              <p className="tp-answer" data-testid="toutpile-answer">{number(answerOf(game), lang)}</p>
              <p className="fam-status" role="status">
                {t('toutpile.yours', { n: number(game.answers[0]!, lang) })} <strong>{t(game.answers[0] === answerOf(game) ? 'toutpile.exact' : points === 1 ? 'env.right.one' : points > 0 ? 'toutpile.points' : 'env.wrong', { n: points })}</strong>
              </p>
              <div className="fam-actions"><button type="button" onClick={() => setGame(next(game))} data-testid="toutpile-next">{t(game.round + 1 === ROUNDS ? 'env.finish' : 'env.next')}</button></div>
            </>
          ) : (
            <>
              <AnswerForm key={game.round} onAnswer={(n) => setGame(answer(game, n))} />
              <p className="fam-status">{t('toutpile.scale')}</p>
            </>
          )}
        </main>
      )}
    </>
  );
}

function Group() {
  const [t, lang] = useT();
  return (
    <Party<Game>
      id="toutpile"
      min={MIN_PLAYERS}
      max={MAX_PLAYERS}
      rules={3}
      create={(names, seen) => {
        const d = draw(QUESTIONS.map((_, i) => i), String, seen, ROUNDS);
        return { game: createGame(names, d.items), seen: d.seen };
      }}
      isOver={isOver}
      step={(g) => (isOver(g) ? 'end' : revealed(g) ? 'reveal' : 'answer')}
      round={(g) => `${Math.min(g.round + 1, ROUNDS)}/${ROUNDS}`}
    >
      {({ game, setGame, end }) => {
        const scores = totals(game);
        if (isOver(game))
          return (
            <>
              <p className="lead">{t('party.winner')}</p>
              <h1 className="inf-name">{leaders(game.players, scores)}</h1>
              <Ranking players={game.players} scores={scores} />
              {end}
            </>
          );
        const truth = answerOf(game);
        if (!revealed(game))
          return (
            <>
              <h1 className="bom-category">{question(game, game.round, lang)}</h1>
              <p className="lead" data-testid="toutpile-turn">{t('party.turn', { name: game.players[game.answers.length]! })}</p>
              <AnswerForm key={`${game.round}-${game.answers.length}`} onAnswer={(n) => setGame(answer(game, n))} />
              <p>{t('toutpile.hidden')}</p>
            </>
          );
        const gains = game.points[game.round]!;
        return (
          <>
            <h1 className="bom-category">{question(game, game.round, lang)}</h1>
            <p className="tp-answer" data-testid="toutpile-answer">{number(truth, lang)}</p>
            <ul className="bom-lives">
              {game.players.map((p, i) => i).sort((a, b) => Math.abs(game.answers[a]! - truth) - Math.abs(game.answers[b]! - truth)).map((i) => (
                <li key={game.players[i]} className={gains[i] ? 'win' : undefined}><span>{game.players[i]}</span><span>{number(game.answers[i]!, lang)}</span></li>
              ))}
            </ul>
            <Ranking players={game.players} scores={scores} gains={gains} />
            <button type="button" className="big" onClick={() => setGame(next(game))} data-testid="toutpile-next">{t('inf.next')}</button>
          </>
        );
      }}
    </Party>
  );
}

function AnswerForm({ onAnswer }: { onAnswer(n: number): void }) {
  const [t] = useT();
  const [draft, setDraft] = useState('');
  const digits = draft.replace(/\D/g, '');
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        if (digits) onAnswer(Number(digits));
      }}
    >
      <div className="answer-row">
        {/* Les séparateurs de milliers sont acceptés et ignorés. */}
        <input type="text" inputMode="numeric" value={draft} maxLength={12} autoFocus autoComplete="off" onChange={(e) => setDraft(e.target.value.replace(/[^\d\s.,]/g, ''))} placeholder={t('toutpile.placeholder')} aria-label={t('toutpile.placeholder')} data-testid="toutpile-input" />
        <button type="submit" className="answer-submit" disabled={!digits} data-testid="toutpile-send">{t('fam.submit')}</button>
      </div>
    </form>
  );
}
