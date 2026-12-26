// GameRow.tsx — une ligne de menu : illustration, nom du jeu, phrase courte, actions à droite.
import type { ReactNode } from 'react';
import { GameArt } from './GameArt';

export function GameRow({ art, title, desc, note, children, testId }: { art?: string; title: ReactNode; desc: string; note?: ReactNode; children: ReactNode; testId?: string }) {
  return (
    <li className="game-row" data-testid={testId}>
      {art && <GameArt id={art} />}
      <div className="game-row-text">
        <h3>{title}</h3>
        <p>{desc}</p>
        {note && <p className="note">{note}</p>}
      </div>
      <div className="game-row-actions">{children}</div>
    </li>
  );
}
