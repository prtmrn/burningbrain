// Jeux à secrets : rien ne s'affiche avant le geste du joueur, même après un rechargement.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Cameleon } from '../src/components/Cameleon';
import { Loup } from '../src/components/Loup';
import { Onde } from '../src/components/Onde';
import { loadParty, saveNames } from '../src/state/party-store';
import type { Game as CameleonGame } from '../src/cameleon/game';

const text = (): string => document.querySelector('main')!.textContent!;
const click = (id: string): void => void fireEvent.click(screen.getByTestId(id));

beforeEach(() => {
  window.localStorage.clear();
  vi.stubGlobal('scrollTo', () => undefined);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('Caméléon : le mot n\'apparaît que sur la carte ouverte', () => {
  render(<Cameleon />);
  click('party-start');
  const g = loadParty<CameleonGame>('cameleon').game!;
  const word = g.grid.words[g.word]!;
  for (let i = 0; i < g.players.length; i++) {
    expect(text()).not.toContain(word);
    click('party-show');
    expect(screen.getByTestId('cameleon-card').textContent === word).toBe(i !== g.chameleon);
    cleanup();
    render(<Cameleon />);
    expect(screen.queryByTestId('cameleon-card')).toBeNull();
    click('party-show');
    click('party-hide');
  }
  expect(screen.getByTestId('cameleon-clues').querySelector('.on')).toBeNull();
});

it('Loup-garou : le rôle se cache quand le téléphone passe, jusqu\'à l\'aube', () => {
  saveNames(['', '', '', '', '', '', '']);
  render(<Loup />);
  click('party-start');
  for (let i = 0; i < 7; i++) {
    expect(screen.queryByTestId('loup-role')).toBeNull();
    click('party-show');
    fireEvent.click(screen.getAllByTestId('party-pick')[0]!);
    click('loup-act');
    if (screen.queryByTestId('loup-vision')) click('loup-act');
  }
  expect(screen.getByTestId('loup-victim')).toBeInTheDocument();
});

it('Longueur d\'onde : la cible disparaît pendant que le groupe cherche', () => {
  render(<Onde />);
  click('party-start');
  expect(document.querySelector('.onde-band')).toBeNull();
  click('party-show');
  expect(document.querySelector('.onde-band')).not.toBeNull();
  click('onde-hide');
  expect(document.querySelector('.onde-band')).toBeNull();
  click('onde-reveal');
  expect(document.querySelector('.onde-band')).not.toBeNull();
});
