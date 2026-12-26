'use client';
// SiteHome.tsx — accueil commun à BoilingBrain et FootyBrain. Il reste en place quand on passe
// de l'un à l'autre : seuls le dessin, le nom et la liste des jeux changent.
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { SITES, useSite } from '../hooks/useSite';
import { useT } from '../i18n';
import { LanguageSwitch } from './LanguageSwitch';
import { Mascot, SiteIcon } from './Mascot';

export function SiteHome({ children }: { children: ReactNode }) {
  const [t] = useT();
  const site = useSite();
  const other = site === 'foot' ? 'brain' : 'foot';
  // Rien ne bouge à l'arrivée sur la page, seulement quand on change de site.
  const [first] = useState(site);
  const [moved, setMoved] = useState(false);
  if (site !== first && !moved) setMoved(true);
  return (
    <main className={`start${moved ? ' moved' : ''}`} data-testid={site === 'foot' ? 'foot-hub' : 'home'}>
      <header className="start-hero">
        <Link href={SITES[other].home} scroll={false} className="site-switch" aria-label={t('site.switch', { site: SITES[other].name })} data-testid="site-switch">
          <SiteIcon site={other} />
          <span>{SITES[other].name}</span>
        </Link>
        <Mascot site={site} />
        <h1 className="logo" aria-label={SITES[site].name}>
          <b key={site}>{SITES[site].word}</b><span>BRAIN</span>
        </h1>
        <p className="tagline">{t(site === 'foot' ? 'foot.tagline' : 'home.tagline')}</p>
        <LanguageSwitch />
      </header>
      {children}
    </main>
  );
}
