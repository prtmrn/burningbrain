'use client';

// PlayerNames.tsx — liste des joueurs d'un jeu sur un seul téléphone.
import { useT } from '../i18n';

/** Deux joueurs du même nom : on ne saurait plus qui est qui. */
export function hasDuplicate(names: readonly string[]): boolean {
  const typed = names.map((n) => n.trim().toLowerCase()).filter(Boolean);
  return new Set(typed).size !== typed.length;
}

export function PlayerNames({ names, min, max, onChange }: { names: string[]; min: number; max: number; onChange(names: string[]): void }) {
  const [t] = useT();
  return (
    <section className="setup-group">
      <h2>{t('inf.players', { n: names.length })}</h2>
      <ul className="inf-names">
        {names.map((name, i) => (
          <li key={i}>
            <input
              type="text"
              value={name}
              maxLength={16}
              placeholder={t('inf.player', { n: i + 1 })}
              aria-label={t('inf.player', { n: i + 1 })}
              autoComplete="off"
              onChange={(e) => onChange(names.map((n, k) => (k === i ? e.target.value : n)))}
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return;
                e.preventDefault(); // Entrée passe au nom suivant, sans lancer la partie
                e.currentTarget.closest('li')?.nextElementSibling?.querySelector('input')?.focus();
              }}
            />
            {names.length > min && (
              <button type="button" className="secondary" aria-label={t('inf.remove', { name: name.trim() || t('inf.player', { n: i + 1 }) })} onClick={() => onChange(names.filter((_, k) => k !== i))}>
                ×
              </button>
            )}
          </li>
        ))}
      </ul>
      {names.length < max && (
        <button type="button" className="secondary" onClick={() => onChange([...names, ''])} data-testid="inf-add">
          {t('inf.add')}
        </button>
      )}
    </section>
  );
}
