'use client';

// foot/FootFamilles.tsx — Les Familles foot : l'écran des Familles, avec des joueurs.
import { createGame, points } from '../../foot/familles';
import { isOver, isWon, type Game } from '../../familles/game';
import { FamillesBoard, FamillesResult } from '../Familles';
import { SoloGame } from './Shell';

export function FootFamilles() {
  return (
    <SoloGame<Game>
      id="foot-familles"
      create={createGame}
      isOver={isOver}
      points={points}
      score={({ t, game }) => t(isWon(game) ? 'fam.won' : 'fam.lost')}
      pill={({ game }) => `${game.found.length}/4`}
      recap={({ t, game }) => (
        <>
          <FamillesResult game={game} />
          <p className="fam-status">{t('fam.score', { found: game.found.length, missed: game.missed.length })}</p>
        </>
      )}
    >
      {({ t, game, setGame }) => (
        <>
          <h1>{t('foot.familles.lead')}</h1>
          <FamillesBoard game={game} setGame={setGame} label={t('foot.familles.lead')} />
        </>
      )}
    </SoloGame>
  );
}
