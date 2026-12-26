import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../styles/tokens.css';
import '../styles/foot/base.css';
import '../styles/foot/contenu.css';
import '../styles/foot/devine.css';
import '../styles/foot/grilles.css';
import '../styles/foot/listes.css';
import '../styles/foot/choix.css';
import '../styles/foot/suite.css';
import '../styles/sites.css';
import { Site } from '../components/Site';

export const metadata: Metadata = {
  metadataBase: new URL('https://boilingbrain.vercel.app'),
  title: 'BoilingBrain',
  description: 'Le quiz quotidien qui fait monter le mercure.',
  openGraph: {
    title: 'BoilingBrain',
    description: 'Une question, une réponse : plus elle est rare, plus ton cerveau brûle.',
    siteName: 'BoilingBrain',
    locale: 'fr_FR',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  // Ajouté à l'écran d'accueil d'un iPhone, le site s'ouvre en plein écran.
  appleWebApp: { capable: true, title: 'BoilingBrain', statusBarStyle: 'black' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0e0e10' };

// Daltonien / basse-énergie appliqués AVANT hydratation (spec §A.6) :
// script inline bloquant lisant hotbrain:prefs:v1 ; parse invalide → rien.
const PRE_HYDRATION = `(function(){try{var raw=window.localStorage.getItem('hotbrain:prefs:v1');if(!raw)return;var env=JSON.parse(raw);var p=env&&typeof env==='object'&&env.data?env.data:env;if(p){if(p.colorblind)document.documentElement.classList.add('colorblind');if(p.lowPower)document.documentElement.classList.add('low-power');}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bungee&family=Chakra+Petch:wght@400;500;600;700&display=swap"
        />
        <script dangerouslySetInnerHTML={{ __html: PRE_HYDRATION }} />
      </head>
      <body><Site>{children}</Site></body>
    </html>
  );
}
