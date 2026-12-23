// ─────────────────────────────────────────────────────────────
// express.ts — questions légères (La Bombe, À l'envers), produites par
// scripts/build-content.mjs dans public/content/express-<langue>.v1.json.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';
import type { Lang } from './i18n';

export interface ExpressPrompt {
  id: string;
  text: string;
  /** Assez facile et assez fournie pour La Bombe. */
  easy: boolean;
  /** Cinq paliers, du plus rare au plus connu, 1 à 3 réponses chacun. */
  clues: string[][];
  /** Questions trop proches pour servir de mauvaise réponse. */
  near: number[];
}

/** null pendant le chargement, 'error' si le fichier est injoignable. */
export function useExpress(lang: Lang): ExpressPrompt[] | null | 'error' {
  const [loaded, setLoaded] = useState<{ lang: Lang; prompts: ExpressPrompt[] | 'error' } | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`/content/express-${lang}.v1.json`)
      .then((r) => (r.ok ? (r.json() as Promise<ExpressPrompt[]>) : Promise.reject(new Error(String(r.status)))))
      .then((prompts) => live && setLoaded({ lang, prompts }))
      .catch(() => live && setLoaded({ lang, prompts: 'error' }));
    return () => {
      live = false;
    };
  }, [lang]);
  return loaded?.lang === lang ? loaded.prompts : null;
}
