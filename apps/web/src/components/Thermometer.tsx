'use client';

// ─────────────────────────────────────────────────────────────
// Thermometer.tsx — jauge verticale ascendante (game-loop §A.0/§B.2)
// RÈGLE DURE : le palier n'est JAMAIS codé par la couleur seule — le tube
// porte un signal SYSTÉMIQUE (dégradé global), les paliers des icônes +
// labels (TierBadge). R5 : aucune couleur de thème ici.
// Étiquettes : placement écarté (thermo-layout) → plus de superposition.
// ─────────────────────────────────────────────────────────────
import { useEffect, useRef, useState } from 'react';
import { useT } from '../i18n';
import { MILESTONES } from '../content';
import { HEAT_EASING, MILESTONE_FLASH_MS } from '../motion';
import { formatDegrees, labelBottom } from '../thermo-layout';

export interface ThermometerProps {
  score: number;
  max: number;
  /** Durée de la montée (ms) — clamp(gain/450 °C·s⁻¹, 600, 2 400) en hot. */
  riseMs?: number;
}

export function Thermometer({ score, max, riseMs = 600 }: ThermometerProps) {
  const [t] = useT();
  const milestones = MILESTONES.map((m, i) => ({ ...m, label: t(`ms.${i}`) })).filter((m) => m.temperature <= max);
  const pct = Math.max(0, Math.min(100, (score / max) * 100));
  const prevScore = useRef(score);
  const [flash, setFlash] = useState<number | null>(null);

  // Micro-célébration au franchissement d'un jalon (800 ms)
  useEffect(() => {
    const crossed = MILESTONES.find(
      (m) => m.temperature <= max && prevScore.current < m.temperature && score >= m.temperature,
    );
    prevScore.current = score;
    if (!crossed) return;
    setFlash(crossed.temperature);
    const id = setTimeout(() => setFlash(null), MILESTONE_FLASH_MS);
    return () => clearTimeout(id);
  }, [score, max]);

  const heights = milestones.map((m) => (m.temperature / max) * 100);

  return (
    <div className="thermometer" data-testid="thermometer">
      <div className="thermo-col">
      <div
        className="thermo-tube"
        role="meter"
        aria-label={t('thermo.aria')}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={score}
        aria-valuetext={t('thermo.value', { score, max })}
      >
        <div
          className="thermo-mercury"
          data-testid="mercury"
          style={{
            height: `${pct}%`,
            transitionDuration: `${riseMs}ms`,
            transitionTimingFunction: HEAT_EASING,
          }}
        />
      </div>
      <div className="thermo-bulb" aria-hidden="true" />
      </div>
      <div className="thermo-scale">
        {milestones.map((m, i) => (
          <span
            key={m.temperature}
            className={[
              'thermo-milestone',
              score >= m.temperature ? 'reached' : '',
              flash === m.temperature ? 'flash' : '',
            ].join(' ')}
            style={{ bottom: labelBottom(heights, i) }}
          >
            {formatDegrees(m.temperature)}° {m.label}
          </span>
        ))}
      </div>
      <div className="thermo-score" data-testid="thermo-score">
        {score} °C
      </div>
    </div>
  );
}
