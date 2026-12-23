'use client';

// ─────────────────────────────────────────────────────────────
// BrainSessionScreen.tsx — mode Brain (D-11) : 5 questions × 60 s, on donne
// un maximum de réponses ; chaque réponse acceptée rapporte ses points de
// rareté, les doublons sont ignorés. Fin : récolte (trouvées / manquées).
// ─────────────────────────────────────────────────────────────
import { useEffect } from 'react';
import { sheetCeiling, type BrainDiveState, type GameConfig, type LoadedBank, type TierId } from '@hotbrain/engine';
import { formatPercent, percentOf } from '../percent';
import type { DiveSession } from '../hooks/useDiveSession';
import { useSoundPref } from '../hooks/useSoundPref';
import { MAX_TEMPERATURE, TIER_ICONS, TIER_LABELS } from '../content';
import { BRAIN_GOAL, hotbrainConfig, isUnlimitedRound } from '../config';
import { playMiss, playTier } from '../sound';
import { PromptCard } from './PromptCard';
import { AnswerInput } from './AnswerInput';
import { CountdownBar } from './CountdownBar';
import { BrainMeter } from './BrainMeter';
import { GameBar } from './GameBar';
import { HeatBar } from './HeatBar';
import { PixelWorld } from './PixelWorld';
import { Thermometer } from './Thermometer';
import { brainTemp } from '../pixelworld/stages';
import { useT } from '../i18n';

export interface BrainSessionScreenProps {
  session: DiveSession;
  bank: LoadedBank;
  promptIds: string[];
  themeLabel: string;
  themeIcon: string;
  dayLabel: string;
  muted?: boolean;
  config?: GameConfig;
  onExit(): void;
  onReplay?(): void;
}

const TIER_ORDER: TierId[] = ['t6', 't5', 't4', 't3', 't2', 't1'];

export function BrainSessionScreen({
  session,
  bank,
  promptIds,
  themeLabel,
  themeIcon,
  dayLabel,
  muted = false,
  config = hotbrainConfig,
  onExit,
  onReplay,
}: BrainSessionScreenProps) {
  const [t, lang] = useT();
  const s = session.state as BrainDiveState | null;
  const [soundOff, toggleSound] = useSoundPref(muted);
  const phase = s?.phase;
  const fb = s?.lastFeedback ?? null;
  const banked = (s?.results ?? []).reduce((a, r) => a + r.score, 0);
  const live = (s?.currentAnswers ?? []).reduce((a, x) => a + x.score, 0);
  const total = banked + live;
  const lastAccepted = s?.currentAnswers[s.currentAnswers.length - 1];
  const goal = config.modes.brain.winScore ?? BRAIN_GOAL;
  const unlimited = isUnlimitedRound(config.modes.brain.roundMs);
  // partie finie : ses propres questions (rouverte plus tard, le tirage de promptIds a changé)
  const ceilingNow = (s?.phase === 'done' ? s.results.map((r) => r.promptId) : promptIds).reduce((a, id) => {
    const sh = bank.sheets.get(id);
    return a + (sh ? sheetCeiling(sh) : 0);
  }, 0);
  const pct = (pts: number): number => percentOf(pts, ceilingNow);
  const temp = brainTemp(total, goal, unlimited ? config.modes.brain.rounds : undefined);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--heat', String(Math.min(1, total / goal)));
    return () => {
      root.style.removeProperty('--heat');
    };
  }, [total]);

  // Son à chaque verdict (une fois par retour)
  useEffect(() => {
    if (!fb) return;
    if (fb.kind === 'accepted' && lastAccepted) playTier(Number(lastAccepted.tier.slice(1)) - 1, soundOff);
    else if (fb.kind === 'rejected') playMiss(soundOff);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fb?.at]);

  if (!s) return null;
  const cfg = config.modes.brain;
  const title = `${t('mode.brain')} · ${themeLabel}`;
  const bar = (
    <GameBar
      icon={themeIcon}
      title={title}
      subtitle={dayLabel}
      right={
        phase === 'listing' || phase === 'preview' ? (
          <span className="round-pill">
            {Math.min(s.roundIndex + 1, cfg.rounds)} / {cfg.rounds}
          </span>
        ) : undefined
      }
      soundOff={soundOff}
      onToggleSound={toggleSound}
    />
  );

  if (s.pausedAt !== undefined) {
    return (
      <>
        {bar}
        <main className="summary panel-screen" data-testid="paused">
          <h1>{t('pause.title')}</h1>
          <p>{t('pause.body')}</p>
          <button type="button" autoFocus onClick={session.resumePlay} data-testid="resume-button">
            {t('pause.resume')}
          </button>
        </main>
      </>
    );
  }

  if (phase === 'intro') {
    return (
      <>
        {bar}
        <PixelWorld temp={0} ambient={false} />
        <main className="summary panel-screen" data-testid="intro">
          <h1>{t('intro.brain.title')}</h1>
          <p className="lead">
            {isUnlimitedRound(cfg.roundMs)
              ? t('intro.brain.lead.unlimited', { n: cfg.rounds })
              : t('intro.brain.lead', { n: cfg.rounds, s: cfg.roundMs / 1000 })}
          </p>
          <p>
            {t(isUnlimitedRound(cfg.roundMs) ? 'intro.brain.body.unlimited' : 'intro.brain.body', { goal })}
          </p>
          {!isUnlimitedRound(cfg.roundMs) && <p className="muted">{t('intro.clock')}</p>}
          <button type="button" className="big" autoFocus onClick={session.startSession} data-testid="start-button">
            {t('intro.brain.start')}
          </button>
        </main>
      </>
    );
  }

  if (phase === 'done') {
    const found = s.results.reduce((a, r) => a + r.answersGiven.length, 0);
    const won = unlimited ? pct(banked) >= 100 : banked >= goal;
    return (
      <>
        {bar}
        <PixelWorld temp={temp} ambient={false} />
        <main className="summary" data-testid="brain-summary">
          <h1 className={`brain-verdict${won ? ' won' : ''}`} data-testid="brain-verdict">
            {won ? t('brain.won') : t('brain.notyet')}
          </h1>
          <p className="total brain-verdict" data-testid="brain-temperature">{temp} °C</p>
          <BrainMeter value={unlimited ? pct(banked) : banked} goal={unlimited ? 100 : goal} percent={unlimited} />
          <p className="lead">
            {t('brain.summary.stats', { found, pct: unlimited ? formatPercent(pct(banked), lang) : ceilingNow > 0 ? Math.round((100 * banked) / ceilingNow) : 0 })}
          </p>
          {s.results.map((r) => {
            const sheet = bank.sheets.get(r.promptId);
            const given = new Set(r.answersGiven.map((a) => a.answer));
            const missed = (sheet?.entries ?? []).filter((e) => !given.has(e.answer));
            return (
              <article className="round-row" key={r.promptId}>
                <div className="round-head">
                  <strong>{r.promptText}</strong>
                  <span className="tier-points">+{r.score} {t('brain.summary.stats.unit')}</span>
                </div>
                <div className="sheet-reveal">
                  {r.answersGiven.map((a) => (
                    <span key={a.answer} className="sheet-chip yours" title={TIER_LABELS[a.tier]}>
                      {TIER_ICONS[a.tier]} {a.answer}
                    </span>
                  ))}
                  {r.answersGiven.length === 0 && <span className="muted">{t('brain.summary.none')}</span>}
                </div>
                {missed.length > 0 && (
                  <details>
                    <summary className="muted">{t('brain.summary.missed', { n: missed.length })}</summary>
                    <div className="sheet-reveal">
                      {TIER_ORDER.flatMap((t) =>
                        missed
                          .filter((e) => e.tier === t)
                          .map((e) => (
                            <span key={e.answer} className="sheet-chip" title={TIER_LABELS[t]}>
                              {TIER_ICONS[t]} {e.answer}
                            </span>
                          )),
                      )}
                    </div>
                  </details>
                )}
              </article>
            );
          })}
          <footer className="end-actions">
            {onReplay && (
              <button
                type="button"
                onClick={() => {
                  session.clearAndExit();
                  onReplay();
                }}
                data-testid="replay-button"
              >
                {t(s.playKind === 'daily' ? 'home.classic' : 'summary.replay')}
              </button>
            )}
            <button
              type="button"
              className="secondary"
              onClick={() => {
                session.clearAndExit();
                onExit();
              }}
            >
              {t('summary.home')}
            </button>
          </footer>
        </main>
      </>
    );
  }

  const prompt = bank.prompts.find((p) => p.id === promptIds[s.roundIndex]);
  const age = fb ? session.now - fb.at : Infinity;
  const showFb = fb && (fb.kind === 'correction' || age < (fb.kind === 'accepted' ? 1_200 : 1_800));

  return (
    <>
      {bar}
      <PixelWorld temp={temp} muted={soundOff} />
      <div className="session brain-session" data-testid="session-root">
        <div className="session-main">
          <HeatBar score={temp} max={MAX_TEMPERATURE} />
          <div className="hud">
            <span className="score" data-testid="hud-score">{unlimited ? `${formatPercent(pct(total), lang)} %` : t('brain.hud', { total, goal })}</span>
            <span className="muted">{t('multi.found.count', { n: s.currentAnswers.length, s: s.currentAnswers.length > 1 ? 's' : '' })}</span>
          </div>
          <BrainMeter
            value={unlimited ? pct(total) : total}
            goal={unlimited ? 100 : goal}
            percent={unlimited}
            gain={fb && fb.kind === 'accepted' && fb.score ? { points: fb.score, key: fb.at } : undefined}
          />
          {prompt && (
            <PromptCard label={t('multi.question', { n: Math.min(s.roundIndex + 1, cfg.rounds), total: cfg.rounds })} text={prompt.text} />
          )}

          {phase === 'preview' && (
            <div data-testid="preview">
              <CountdownBar remainingMs={(s.previewEndsAt ?? 0) - session.now} totalMs={cfg.previewMs} />
              <p className="muted">{t('preview.brain')}</p>
            </div>
          )}

          {phase === 'listing' && (
            <div data-testid="listing">
              {isUnlimitedRound(cfg.roundMs) ? (
                <p className="muted" data-testid="brain-unlimited">{t('brain.unlimited')}</p>
              ) : (
                <CountdownBar remainingMs={(s.answerEndsAt ?? 0) - session.now} totalMs={cfg.roundMs} urgentBelowMs={10_000} />
              )}
              <div style={{ marginTop: '1rem' }}>
                <AnswerInput
                  value={s.draft ?? ''}
                  disabled={false}
                  maxLength={config.maxAnswerLength}
                  onChange={session.editDraft}
                  onSubmit={session.submit}
                  placeholder={t('brain.placeholder')}
                />
              </div>
              {showFb && fb && (
                <div className={`feedback ${fb.kind}`} role="status" data-testid={`listing-${fb.kind}`}>
                  {fb.kind === 'accepted' && <>{t('feedback.accepted.neurons', { input: fb.input, n: fb.score ?? 0 })}</>}
                  {fb.kind === 'duplicate' && <>{t('feedback.duplicate', { input: fb.input })}</>}
                  {fb.kind === 'rejected' && <>{t('feedback.notrecognised', { input: fb.input })}</>}
                  {fb.kind === 'correction' && (
                    <>
                      {t('feedback.correction.ask')} <strong>{fb.to}</strong> ?{' '}
                      <button type="button" onClick={session.applyCorrection} data-testid="apply-correction">
                        {t('feedback.correction.yes')}
                      </button>
                    </>
                  )}
                </div>
              )}
              <div className="found-list" aria-label={t('brain.found.aria')}>
                {[...s.currentAnswers].reverse().map((a) => (
                  <span key={a.answer} className="sheet-chip yours" title={TIER_LABELS[a.tier]}>
                    {TIER_ICONS[a.tier]} {a.answer} <em>+{a.score}</em>
                  </span>
                ))}
              </div>
              <div className="skip-row">
                <button type="button" className="secondary" onClick={session.abandonRound} data-testid="next-question">
                  {t('question.skip')}
                </button>
              </div>
            </div>
          )}
        </div>
        <Thermometer score={temp} max={MAX_TEMPERATURE} />
      </div>
    </>
  );
}
