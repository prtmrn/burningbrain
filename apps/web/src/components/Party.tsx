'use client';

// ─────────────────────────────────────────────────────────────
// Party.tsx — coque commune des jeux à plusieurs sur un seul téléphone : noms,
// règles, reprise de la partie, arrêt. Chaque jeu fournit ses étapes.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState, type ReactNode } from 'react';
import { GameBar } from './GameBar';
import { PlayerNames, hasDuplicate } from './PlayerNames';
import { useT } from '../i18n';
import { fitNames } from '../state/infiltre-store';
import { loadNames, loadParty, saveNames, saveParty, type PartySave } from '../state/party-store';

export interface Step<G> {
  game: G;
  setGame(g: G): void;
  /** Nouvelle partie avec les mêmes joueurs. */
  replay(): void;
  /** Boutons de fin : rejouer, changer les joueurs. */
  end: ReactNode;
}

export interface PartyProps<G> {
  /** Préfixe des textes et clé de sauvegarde. */
  id: string;
  min: number;
  max: number;
  /** Nombre de lignes de règles (`<id>.rule.1`…). */
  rules: number;
  create(names: string[], seen: string[], previous: G | null): { game: G; seen: string[] };
  isOver(g: G): boolean;
  /** Étape affichée : quand elle change, l'écran repart du haut. */
  step(g: G): string;
  /** Repère dans la barre du haut : « 2/7 ». */
  round?(g: G): string;
  children(p: Step<G>): ReactNode;
}

/** Entre `min` et `max` joueurs ; les noms en trop pour ce jeu restent retenus pour les autres. */
function fit(names: string[], wanted: number, min: number, max: number): string[] {
  const n = Number.isInteger(wanted) && wanted >= min && wanted <= max ? wanted : Math.min(max, Math.max(min, names.length));
  return fitNames(names, n, min, max).slice(0, max);
}

export function Party<G>({ id, min, max, rules, create, isOver, step, round, children }: PartyProps<G>) {
  const [t, lang] = useT();
  const [names, setNames] = useState<string[]>([]);
  const [save, setSave] = useState<PartySave<G> | null>(null);

  useEffect(() => {
    const s = loadParty<G>(id);
    setNames(fit(loadNames(), Number(new URLSearchParams(window.location.search).get('joueurs')), min, max));
    setSave(s.game !== null && s.lang === lang && !isOver(s.game) ? s : { ...s, game: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  useEffect(() => {
    if (save) saveParty(id, save);
  }, [id, save]);

  const game = save?.game ?? null;
  const at = game && step(game);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [at]);
  if (!save) return null;

  const duplicate = hasDuplicate(names);
  const start = (): void => {
    saveNames([...names, ...loadNames().slice(max)]);
    const players = names.map((n, i) => n.trim() || t('inf.player', { n: i + 1 }));
    const next = create(players, save.seen[lang] ?? [], game);
    setSave({ lang, seen: { ...save.seen, [lang]: next.seen }, game: next.game });
  };
  const stop = (): void => setSave({ ...save, game: null });
  const end = (
    <footer className="end-actions">
      <button type="button" onClick={start} data-testid="party-replay">{t('summary.replay')}</button>
      <button type="button" className="secondary" onClick={stop}>{t('inf.change')}</button>
    </footer>
  );

  return (
    <>
      <GameBar icon={id} title={t(`game.${id}`)} right={game && round && <span className="round-pill">{round(game)}</span>} />
      <main className="summary panel-screen infiltre" data-testid={game ? `${id}-${at}` : `${id}-setup`}>
        {!game ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!duplicate) start();
            }}
          >
            <h1>{t(`game.${id}`)}</h1>
            <p>{t(`game.${id}.desc`)}</p>
            <details className="inf-rules">
              <summary>{t('inf.rules')}</summary>
              <ol>{Array.from({ length: rules }, (_, i) => <li key={i}>{t(`${id}.rule.${i + 1}`)}</li>)}</ol>
            </details>
            <PlayerNames names={names} min={min} max={max} onChange={setNames} />
            {duplicate && <p className="feedback rejected" role="alert">{t('inf.duplicate')}</p>}
            <button type="submit" className="big" disabled={duplicate} data-testid="party-start">{t('party.start')}</button>
          </form>
        ) : (
          <>
            {children({ game, setGame: (g) => setSave({ ...save, game: g }), replay: start, end })}
            {!isOver(game) && (
              <p className="inf-quit">
                <button type="button" className="secondary" onClick={() => window.confirm(t('inf.quit.confirm')) && stop()} data-testid="party-quit">{t('inf.quit')}</button>
              </p>
            )}
          </>
        )}
      </main>
    </>
  );
}

/** Passage du téléphone : le contenu secret ne se montre qu'au geste du joueur. À monter avec une `key` par joueur. */
export function Pass({ name, show, children }: { name: string; show: string; children: ReactNode }) {
  const [t] = useT();
  const [open, setOpen] = useState(false);
  if (open) return <>{children}</>;
  return (
    <>
      <p className="lead">{t('inf.pass')}</p>
      <h1 className="inf-name">{name}</h1>
      <p>{t('inf.pass.alone')}</p>
      <button type="button" className="big" onClick={() => setOpen(true)} data-testid="party-show">{show}</button>
    </>
  );
}

/** Classement, du plus au moins de points. `gains` : points de la manche. */
export function Ranking({ players, scores, gains }: { players: readonly string[]; scores: readonly number[]; gains?: readonly number[] }) {
  const [t] = useT();
  return (
    <table className="ranking">
      <tbody>
        {players.map((_, i) => i).sort((a, b) => scores[b]! - scores[a]!).map((i) => (
          <tr key={players[i]} className={scores[i]! > 0 && scores[i] === Math.max(...scores) ? 'me' : undefined}>
            <td>{players[i]}</td>
            {gains && <td>{gains[i]! > 0 ? `+${gains[i]}` : ''}</td>}
            <td>{t('inf.points', { n: scores[i]! })}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Nom du gagnant, ou des ex æquo. */
export const leaders = (players: readonly string[], scores: readonly number[]): string => players.filter((_, i) => scores[i] === Math.max(...scores)).join(', ');

/** Choix d'un joueur parmi plusieurs. */
export function PickPlayer({ label, players, among, value, onPick }: { label: string; players: readonly string[]; among: readonly number[]; value: number | null; onPick(i: number): void }) {
  return (
    <div className="inf-choices" role="radiogroup" aria-label={label}>
      {among.map((i) => (
        <button key={i} type="button" role="radio" aria-checked={value === i} className={`choice${value === i ? ' on' : ''}`} onClick={() => onPick(i)} data-testid="party-pick">{players[i]}</button>
      ))}
    </div>
  );
}
