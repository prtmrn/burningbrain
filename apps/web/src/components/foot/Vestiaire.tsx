'use client';

// foot/Vestiaire.tsx — Le Vestiaire : le club se devine par ceux qui y sont passés.
import { catLabel, playerName } from '../../foot/db';
import { CLUES, createVestiaire, type Locker } from '../../foot/vestiaire';
import { RoundGame } from './Rounds';

export function Vestiaire() {
  return (
    <RoundGame<Locker>
      id="foot-vestiaire"
      clues={CLUES}
      create={createVestiaire}
      prompt={({ db, lang, t, game }, r) => (
        <>
          <h1>{t('foot.vestiaire.lead')}</h1>
          <ol className="env-clues" aria-live="polite">
            {r.players.map((id, i) => {
              const visible = i < game.shown || game.choice !== null;
              return <li key={id} className={visible ? 'shown' : undefined}>{visible ? playerName(db, id, lang) : <span aria-hidden="true">?</span>}</li>;
            })}
          </ol>
        </>
      )}
      options={({ db, lang }, r) => r.clubs.map((c) => catLabel(db, c, lang))}
    />
  );
}
