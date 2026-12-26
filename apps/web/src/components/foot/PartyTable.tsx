'use client';

// foot/PartyTable.tsx — un jeu commun sur un seul téléphone : la même table que dans un salon, qu'on se passe.
import type { ComponentType } from 'react';
import type { Db } from '../../foot/db';
import { Party } from '../Party';
import type { Table } from './Morpion';
import { WithDb } from './Shell';

interface Props<G> {
  id: string;
  min: number;
  max: number;
  rules: number;
  create(db: Db, names: string[]): G;
  isOver(g: G): boolean;
  step(g: G): string;
  round?(g: G): string;
  Table: ComponentType<Table<G>>;
}

export function PartyTable<G>({ create, Table, ...party }: Props<G>) {
  return (
    <WithDb id={party.id}>
      {(db) => (
        <Party<G> {...party} create={(names, seen) => ({ game: create(db, names), seen })}>
          {({ game, setGame, end }) => <Table db={db} game={game} setGame={setGame} end={end} />}
        </Party>
      )}
    </WithDb>
  );
}
