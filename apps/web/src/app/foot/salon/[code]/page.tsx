import { MultiRoom } from '../../../../components/MultiRoom';
import { FOOT_METADATA } from '../../../../foot/metadata';

export const metadata = FOOT_METADATA;

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  return <MultiRoom code={(await params).code} />;
}
