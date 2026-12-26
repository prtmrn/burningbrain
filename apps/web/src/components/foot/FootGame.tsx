'use client';

// foot/FootGame.tsx — charge le jeu demandé, et lui seul.
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { FootPage } from '../../foot/list';

const GAMES: Record<FootPage, ComponentType> = {
  grille: dynamic(() => import('./Grille').then((m) => m.Grille)),
  qui: dynamic(() => import('./Qui').then((m) => m.Qui)),
  carriere: dynamic(() => import('./Carriere').then((m) => m.Carriere)),
  nom: dynamic(() => import('./Nom').then((m) => m.Nom)),
  top10: dynamic(() => import('./Top10').then((m) => m.Top10)),
  onze: dynamic(() => import('./Onze').then((m) => m.Onze)),
  loto: dynamic(() => import('./Loto').then((m) => m.Loto)),
  mines: dynamic(() => import('./Mines').then((m) => m.Mines)),
  liste: dynamic(() => import('./Liste').then((m) => m.Liste)),
  radar: dynamic(() => import('./Radar').then((m) => m.Radar)),
  affiche: dynamic(() => import('./Affiche').then((m) => m.Affiche)),
  passe: dynamic(() => import('./Passe').then((m) => m.Passe)),
  chauffe: dynamic(() => import('./Chauffe').then((m) => m.Chauffe)),
  intrus: dynamic(() => import('./Intrus').then((m) => m.Intrus)),
  vestiaire: dynamic(() => import('./Vestiaire').then((m) => m.Vestiaire)),
  cinq: dynamic(() => import('./Cinq').then((m) => m.Cinq)),
  vraifaux: dynamic(() => import('./VraiFaux').then((m) => m.VraiFaux)),
  quiz: dynamic(() => import('./Quiz').then((m) => m.Quiz)),
  morpion: dynamic(() => import('./Morpion').then((m) => m.Morpion)),
  mercato: dynamic(() => import('./Mercato').then((m) => m.Mercato)),
  familles: dynamic(() => import('./FootFamilles').then((m) => m.FootFamilles)),
  ordre: dynamic(() => import('./Ordre').then((m) => m.Ordre)),
  plusmoins: dynamic(() => import('./PlusMoins').then((m) => m.PlusMoins)),
  bombe: dynamic(() => import('./FootBombe').then((m) => m.FootBombe)),
  encheres: dynamic(() => import('./FootEncheres').then((m) => m.FootEncheres)),
  infiltre: dynamic(() => import('./FootInfiltre').then((m) => m.FootInfiltre)),
  draft: dynamic(() => import('./Draft').then((m) => m.Draft)),
  cameleon: dynamic(() => import('./FootCameleon').then((m) => m.FootCameleon)),
};

export function FootGame({ id }: { id: FootPage }) {
  const Game = GAMES[id];
  return <Game />;
}
