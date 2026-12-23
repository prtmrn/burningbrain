'use client';

// ─────────────────────────────────────────────────────────────
// HeatBar.tsx — thermomètre horizontal, affiché sur mobile à la place du
// thermomètre vertical (masqué par CSS sous 720 px).
// ─────────────────────────────────────────────────────────────

import { useT } from '../i18n';

export function HeatBar({ score, max }: { score: number; max: number }) {
  const [t] = useT();
  const ratio = Math.max(0, Math.min(1, score / max));
  return (
    <div className="heat-bar" data-testid="heat-bar" role="img" aria-label={t('heat.aria', { score, max })}>
      <div className="heat-bar-track">
        <div className="heat-bar-fill" style={{ width: `${ratio * 100}%` }} />
      </div>
      <span className="heat-bar-label">{score} / {max} °C</span>
    </div>
  );
}
