'use client';

import { useT } from '../i18n';

// ─────────────────────────────────────────────────────────────
// ShareButton.tsx — copie de la thermo-colonne anti-spoiler (§C.4)
// ─────────────────────────────────────────────────────────────
import { useState } from 'react';

export interface ShareButtonProps {
  text: string;
  /** Autre libellé que « Partager mon score ». */
  label?: string;
  className?: string;
}

export function ShareButton({ text, label, className }: ShareButtonProps) {
  const [t] = useT();
  const [copied, setCopied] = useState(false);

  const copy = async (): Promise<void> => {
    // Sur téléphone, la feuille de partage du système (Messages, WhatsApp…).
    if (typeof navigator.share === 'function' && window.matchMedia?.('(pointer: coarse)').matches) {
      try {
        await navigator.share({ text });
        return;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return; // partage annulé
      }
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Repli : textarea + execCommand (vieux navigateurs / permissions)
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2_000);
  };

  return (
    <button type="button" className={className} onClick={copy} data-testid="share-button">
      {copied ? t('share.copied') : label ?? t('share.button')}
    </button>
  );
}
