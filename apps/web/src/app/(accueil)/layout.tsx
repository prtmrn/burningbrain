import type { ReactNode } from 'react';
import { SiteHome } from '../../components/SiteHome';

export default function Layout({ children }: { children: ReactNode }) {
  return <SiteHome>{children}</SiteHome>;
}
