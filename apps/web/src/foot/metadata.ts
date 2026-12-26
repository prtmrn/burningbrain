import type { Metadata } from 'next';

const title = 'FootyBrain';
const description = 'Vingt-huit jeux de football : joueurs, clubs et titres.';
export const FOOT_METADATA: Metadata = { title, description, openGraph: { title, description, siteName: title, locale: 'fr_FR', type: 'website' } };
