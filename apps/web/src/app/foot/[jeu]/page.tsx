import { FootGame } from '../../../components/foot/FootGame';
import { FOOT_PAGES, type FootPage } from '../../../foot/list';
import { FOOT_METADATA } from '../../../foot/metadata';

export const metadata = FOOT_METADATA;
export const dynamicParams = false;
export const generateStaticParams = () => FOOT_PAGES.map((jeu) => ({ jeu }));

export default async function Page({ params }: { params: Promise<{ jeu: FootPage }> }) {
  return <FootGame id={(await params).jeu} />;
}
