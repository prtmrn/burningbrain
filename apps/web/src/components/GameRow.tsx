// GameRow.tsx — une ligne de menu : nom du jeu, phrase courte, actions à droite.
import type { ReactNode } from 'react';

export function GameRow({ title, desc, note, children, testId }: { title: ReactNode; desc: string; note?: ReactNode; children: ReactNode; testId?: string }) {
  return (
    <li className="game-row" data-testid={testId}>
      <div className="game-row-text">
        <h3>{title}</h3>
        <p>{desc}</p>
        {note && <p className="note">{note}</p>}
      </div>
      <div className="game-row-actions">{children}</div>
    </li>
  );
}
