'use client';
// useSite.ts — BoilingBrain ou FootyBrain, selon l'adresse : tout /foot est FootyBrain.
import { usePathname } from 'next/navigation';

export type Site = 'brain' | 'foot';
export const SITES: Record<Site, { name: string; word: string; home: string }> = {
  brain: { name: 'BoilingBrain', word: 'BOILING', home: '/' },
  foot: { name: 'FootyBrain', word: 'FOOTY', home: '/foot' },
};

export const useSite = (): Site => (/^\/foot(\/|$)/.test(usePathname() ?? '') ? 'foot' : 'brain');
