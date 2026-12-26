import { FootGame } from '../../../components/foot/FootGame';
import { FOOT_PAGES, type FootPage } from '../../../foot/list';

export const dynamicParams = false;
export const generateStaticParams = () => FOOT_PAGES.map((jeu) => ({ jeu }));

export default async function Page({ params }: { params: Promise<{ jeu: FootPage }> }) {
  return <FootGame id={(await params).jeu} />;
}
