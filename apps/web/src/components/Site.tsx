'use client';
// Site.tsx — pose data-site autour des pages : la couleur d'accent en dépend.
import type { ReactNode } from 'react';
import { useSite } from '../hooks/useSite';

export function Site({ children }: { children: ReactNode }) {
  return <div data-site={useSite()}>{children}</div>;
}
