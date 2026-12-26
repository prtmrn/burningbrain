'use client';

// foot/Intrus.tsx — L'Intrus : cinq joueurs, un de trop.
import { catLabel, playerName } from '../../foot/db';
import { createIntrus, type Odd } from '../../foot/intrus';
import { RoundGame } from './Rounds';

export function Intrus() {
  return (
    <RoundGame<Odd>
      id="foot-intrus"
      create={createIntrus}
      prompt={({ t }) => <h1>{t('foot.intrus.lead')}</h1>}
      options={({ db, lang }, r) => r.players.map((id) => playerName(db, id, lang))}
      note={({ db, lang, t }, r) => t('foot.intrus.link', { x: r.link.map((c) => catLabel(db, c, lang)).join(' + ') })}
    />
  );
}
