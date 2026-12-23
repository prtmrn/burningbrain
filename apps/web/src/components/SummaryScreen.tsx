'use client';

// ─────────────────────────────────────────────────────────────
// SummaryScreen.tsx — écran de fin = RÉVÉLATION (game-loop reco 5)
// Score total °C, verdict par bande, récapitulatif des 7 rounds,
// révélation des réponses acceptées par prompt, partage thermo-colonne,
// streak. Percentile : placeholder M3 (refdist livrée au volet contenu).
// ─────────────────────────────────────────────────────────────
import type { AnswerSheet, HotCompletion, TierId } from '@hotbrain/engine';
import { worldTemp } from '../pixelworld/stages';
import { TIER_ICONS, buildShareText, verdictFor } from '../content';
import { useT, useLang } from '../i18n';
import { TierBadge } from './TierBadge';
import { ShareButton } from './ShareButton';
import { StreakBadge } from './StreakBadge';

const TIER_ORDER: TierId[] = ['t1', 't2', 't3', 't4', 't5', 't6'];

export interface SummaryScreenProps {
  completion: HotCompletion;
  sheets: Map<string, AnswerSheet>;
  streak: number;
  dayLabel: string;
  themeLabel: string;
  percentileText?: string;
  /** Décision backlog M2 : appelé quand le joueur quitte la synthèse —
   *  efface le dive 'done' puis navigue. */
  onExit(): void;
  replayLabel?: string;
  onReplay?(): void;
}

export function SummaryScreen({
  completion,
  sheets,
  streak,
  dayLabel,
  themeLabel,
  percentileText,
  onExit,
  replayLabel,
  onReplay,
}: SummaryScreenProps) {
  const [t, lang] = useT();
  const verdict = verdictFor(worldTemp(completion.score, completion.results.length));
  const shareText = buildShareText(completion, {
    lang,
    dayLabel,
    themeLabel,
    ...(percentileText !== undefined ? { percentileText } : {}),
  });

  return (
    <main className="summary" data-testid="summary">
      <header className="summary-head">
        <p className="muted">{t('summary.reached')}</p>
        <p className="total" data-testid="summary-score">
          {completion.score} °C
        </p>
        <p className="verdict-title" data-testid="summary-verdict">
          {TIER_ICONS[verdict.tier]} {t(`verdict.${verdict.tier}.title`)}
        </p>
        <p className="verdict-phrase">{t(`verdict.${verdict.tier}.phrase`)}</p>
        {percentileText !== undefined && (
          <p data-testid="summary-percentile">{percentileText}</p>
        )}
        {streak > 0 && <StreakBadge streak={streak} />}
      </header>

      <section aria-label={t('summary.rounds.aria')}>
        {completion.results.map((r, i) => {
          const sheet = sheets.get(r.promptId);
          const tierLabel = r.tier;
          return (
            <article className="round-row" key={r.promptId} data-testid={`round-row-${i}`}>
              <div className="round-head">
                <div>
                  <strong>{r.promptText}</strong>
                  <div className="muted">
                    {r.answer !== null
                      ? t('summary.yours', { answer: r.answer ?? '' })
                      : r.skipped
                        ? t('summary.skipped')
                        : r.rawAnswer
                        ? t('summary.timeout.raw', { raw: r.rawAnswer })
                        : t('summary.timeout')}
                  </div>
                </div>
                {tierLabel !== null ? (
                  <TierBadge tier={tierLabel} points={r.score} />
                ) : (
                  <span aria-label={t('summary.missed.aria')}>0 °C</span>
                )}
              </div>
              {sheet && (
                <details className="reveal-toggle" data-testid={`reveal-${i}`}>
                  <summary>{t('summary.reveal', { n: sheet.entries.length })}</summary>
                <div className="sheet-reveal" aria-label={t('summary.accepted.aria')}>
                  {TIER_ORDER.map((tier) =>
                    sheet.entries
                      .filter((e) => e.tier === tier)
                      .map((e) => (
                        <span
                          key={e.answer}
                          className={`sheet-chip${e.answer === r.answer ? ' yours' : ''}`}
                          title={`${t(`tier.${tier}`)} — ${tier.toUpperCase()}`}
                        >
                          {TIER_ICONS[tier]} {e.answer}
                        </span>
                      )),
                  )}
                </div>
                </details>
              )}
            </article>
          );
        })}
      </section>

      <footer className="end-actions">
        {onReplay && (
          <button type="button" onClick={onReplay} data-testid="replay-button">
            {replayLabel}
          </button>
        )}
        <ShareButton text={shareText} />
        <button type="button" className="secondary" onClick={onExit} data-testid="exit-summary">
          {t('summary.home')}
        </button>
      </footer>
      <pre data-testid="share-text" style={{ display: 'none' }}>
        {shareText}
      </pre>
    </main>
  );
}
