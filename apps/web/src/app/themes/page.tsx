'use client';

// ─────────────────────────────────────────────────────────────
// /themes — choix du thème (D-07, D-18). Un thème est jouable en illimité
// dès que sa banque est publiée (manifest) ; sinon « bientôt ».
// ─────────────────────────────────────────────────────────────
import Link from 'next/link';
import { useT } from '../../i18n';
import { useEffect, useState } from 'react';
import { THEMES } from '../../themes';
import { GameBar } from '../../components/GameBar';
import { GameRow } from '../../components/GameRow';

export default function ThemesPage() {
  const [tr, lang] = useT();
  const [available, setAvailable] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    let on = true;
    fetch('/content/manifest.json')
      .then((r) => (r.ok ? r.json() : {}))
      .then((m: Record<string, { prompts: number }>) => {
        if (on)
          setAvailable(Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v.prompts])));
      })
      .catch(() => {
        if (on) setAvailable({});
      });
    return () => {
      on = false;
    };
  }, []);

  return (
    <>
      <GameBar title={tr('themes.bar')} />
      <main className="hub" data-testid="themes">
        <h1>{tr('themes.title')}</h1>
        <ul className="game-list">
          {THEMES.map((t) => {
            const key = lang === 'fr' ? t.id : (t.id === 'general' ? `general-${lang}` : null);
            const n = key ? available?.[key] : undefined;
            const ready = n !== undefined && n >= 7;
            const hotHref = t.id === 'general' ? '/boiling/play' : `/themes/${t.id}`;
            const brainHref = t.id === 'general' ? '/brain/play' : `/themes/${t.id}/brain`;
            return (
              <GameRow
                key={t.id}
                testId={`theme-${t.id}`}
                title={<><span className="theme-mark" aria-hidden="true" style={{ background: t.accent }} /> {tr(`theme.${t.id}`)}</>}
                desc={tr(`theme.${t.id}.blurb`)}
                note={ready ? tr('themes.count', { n }) : available === null ? '…' : tr('themes.soon')}
              >
                {ready && (
                  <>
                    <Link href={hotHref} className="btn secondary">{tr('mode.boiling')}</Link>
                    <Link href={brainHref} className="btn secondary">{tr('mode.brain')}</Link>
                  </>
                )}
              </GameRow>
            );
          })}
        </ul>
      </main>
    </>
  );
}
