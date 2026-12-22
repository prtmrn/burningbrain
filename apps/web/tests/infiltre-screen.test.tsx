// L'Infiltré à l'écran : un mot ne se montre qu'à la demande, jamais au rechargement.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Infiltre } from '../src/components/Infiltre';
import { loadInfiltre } from '../src/state/infiltre-store';

beforeEach(() => {
  window.localStorage.clear();
  vi.stubGlobal('scrollTo', () => Promise.resolve()); // comme Chrome
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('chaque mot reste caché jusqu\'au geste du joueur, même après un rechargement', () => {
  render(<Infiltre />);
  fireEvent.click(screen.getByTestId('inf-start'));
  const game = loadInfiltre().game!;
  const text = (): string => document.querySelector('main')!.textContent!;
  const hidden = (): void => {
    expect(text()).not.toContain(game.civilWord);
    expect(text()).not.toContain(game.infiltreWord);
  };
  hidden();
  fireEvent.click(screen.getByTestId('inf-show'));
  expect(screen.getByTestId('inf-word')).toBeInTheDocument();

  cleanup();
  render(<Infiltre />); // rechargement pendant que le mot est affiché
  hidden();
  for (let i = 0; i < game.players.length; i++) {
    fireEvent.click(screen.getByTestId('inf-show'));
    fireEvent.click(screen.getByTestId('inf-hide'));
    hidden();
  }
  expect(screen.getByTestId('inf-clues')).toBeInTheDocument();
});
