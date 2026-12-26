'use client';

// ─────────────────────────────────────────────────────────────
// Infiltre.tsx — L'Infiltré, à plusieurs sur un seul téléphone : joueurs,
// distribution secrète des mots, indices à voix haute, vote, révélation.
// Un mot n'apparaît qu'après un geste de son propriétaire, jamais au
// rechargement de la page.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState, type FormEvent } from 'react';
import { GameBar } from './GameBar';
import { PlayerNames, hasDuplicate } from './PlayerNames';
import { useT, type Lang } from '../i18n';
import { PAIRS } from '../infiltre/pairs';
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  clampSetup,
  createGame,
  dealNext,
  drawPair,
  eliminate,
  guessWord,
  maxIntrus,
  nextRound,
  points,
  speakingOrder,
  wordOf,
  type Game,
  type Pair,
} from '../infiltre/game';
import { fitNames, loadInfiltre, saveInfiltre, type InfiltreSave } from '../state/infiltre-store';

/** `id` et `pairs` : une variante du jeu, avec ses mots, ses règles et sa sauvegarde. */
export function Infiltre({ id = 'infiltre', pairs = PAIRS }: { id?: string; pairs?: Record<Lang, readonly Pair[]> }) {
  const [t, lang] = useT();
  const [save, setSave] = useState<InfiltreSave | null>(null);
  useEffect(() => {
    const loaded = loadInfiltre(id);
    const wanted = Number(new URLSearchParams(window.location.search).get('joueurs'));
    // Une partie en cours reprend ; une partie finie laisse place à la liste des joueurs.
    const resume = loaded.game !== null && loaded.game.phase !== 'end';
    setSave(resume ? loaded : { ...loaded, game: null, names: fitNames(loaded.names, wanted) });
  }, [id]);
  useEffect(() => {
    if (save) saveInfiltre(save, id);
  }, [id, save]);

  const game = save?.game ?? null;
  // Chaque étape commence en haut de l'écran, même après une longue liste.
  useEffect(() => {
    window.scrollTo(0, 0); // sans le renvoyer : Chrome y met une promesse, que React refuse
  }, [game?.phase, game?.dealIndex, game?.round]);
  if (!save) return null;

  const setGame = (g: Game | null): void => {
    const scores = { ...save.scores };
    if (g?.phase === 'end' && game?.phase !== 'end') points(g).forEach((n, i) => (scores[g.players[i]!.name] = (scores[g.players[i]!.name] ?? 0) + n));
    setSave({ ...save, game: g, scores });
  };
  const start = (): void => {
    const names = save.names.map((n, i) => n.trim() || t('inf.player', { n: i + 1 }));
    const { pair, seen } = drawPair(pairs[lang], save.seen[lang] ?? []);
    setSave({
      ...save,
      seen: { ...save.seen, [lang]: seen },
      game: createGame(names, save.infiltres, save.amnesique, pair),
    });
  };

  return (
    <>
      <GameBar icon={id} title={t(`game.${id}`)} {...(game && game.phase !== 'deal' && game.phase !== 'end' ? { subtitle: t('inf.round', { n: game.round }) } : {})} />
      <main className="summary panel-screen infiltre" data-testid={`inf-${game?.phase ?? 'setup'}`}>
        {!game && <Setup id={id} save={save} onChange={setSave} onStart={start} />}
        {game?.phase === 'deal' && (
          <SecretWord
            id={id}
            key={game.dealIndex}
            game={game}
            player={game.dealIndex}
            doneLabel={
              game.dealIndex + 1 < game.players.length
                ? t('inf.deal.next', { name: game.players[game.dealIndex + 1]!.name })
                : t('inf.deal.last')
            }
            onDone={() => setGame(dealNext(game))}
          />
        )}
        {game?.phase === 'clues' && <Clues id={id} key={game.round} game={game} onVote={() => setGame({ ...game, phase: 'vote' })} />}
        {game?.phase === 'vote' && <Vote game={game} onOut={(i) => setGame(eliminate(game, i))} onTie={() => setGame(nextRound(game))} />}
        {game?.phase === 'reveal' && <Reveal game={game} onGuess={(w) => setGame(guessWord(game, w))} onNext={() => setGame(nextRound(game))} />}
        {game?.phase === 'end' && <End id={id} game={game} scores={save.scores} onReplay={start} onPlayers={() => setSave({ ...save, game: null, scores: {} })} />}
        {game && game.phase !== 'end' && (
          <p className="inf-quit">
            <button type="button" className="secondary" onClick={() => window.confirm(t('inf.quit.confirm')) && setGame(null)} data-testid="inf-quit">
              {t('inf.quit')}
            </button>
          </p>
        )}
      </main>
    </>
  );
}

/** Au foot, on dit « joueur » là où L'Infiltré dit « mot ». */
const own = (id: string, key: string): string => `${id === 'infiltre' ? 'inf' : id}.${key}`;

function Setup({ id, save, onChange, onStart }: { id: string; save: InfiltreSave; onChange(s: InfiltreSave): void; onStart(): void }) {
  const [t] = useT();
  const { names } = save;
  const setup = clampSetup(names.length, save.infiltres, save.amnesique);
  const max = maxIntrus(names.length);
  const duplicate = hasDuplicate(names);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!duplicate) onStart();
      }}
    >
      <h1>{t(`game.${id}`)}</h1>
      <p>{t(`${id === 'infiltre' ? 'inf' : id}.lead`)}</p>
      <details className="inf-rules">
        <summary>{t('inf.rules')}</summary>
        <ol>
          {[1, 2, 3, 4].map((n) => (
            <li key={n}>{t(`${id === 'infiltre' ? 'inf' : id}.rule.${n}`)}</li>
          ))}
        </ol>
      </details>

      <PlayerNames names={names} min={MIN_PLAYERS} max={MAX_PLAYERS} onChange={(next) => onChange({ ...save, names: next })} />

      {max > 1 && (
        <section className="setup-group">
          <h2>{t('inf.count')}</h2>
          <div className="choice-row" role="radiogroup" aria-label={t('inf.count')}>
            {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
              <button key={n} type="button" role="radio" aria-checked={setup.infiltres === n} className={`choice${setup.infiltres === n ? ' on' : ''}`} onClick={() => onChange({ ...save, infiltres: n })}>
                {n}
              </button>
            ))}
          </div>
          <label className="field multi-check">
            <input type="checkbox" checked={setup.amnesique} disabled={setup.infiltres >= max} onChange={(e) => onChange({ ...save, amnesique: e.target.checked })} data-testid="inf-amnesique" />
            <span>{t('inf.amnesique.option')}</span>
          </label>
          <p className="muted">{t('inf.amnesique.help')}</p>
        </section>
      )}

      {duplicate && <p className="feedback rejected" role="alert">{t('inf.duplicate')}</p>}
      <button type="submit" className="big" disabled={duplicate} data-testid="inf-start">{t(own(id, 'start'))}</button>
    </form>
  );
}

/** Passage du téléphone, puis le mot, caché dès que le joueur a fini. */
function SecretWord({ id, game, player, doneLabel, onDone }: { id: string; game: Game; player: number; doneLabel: string; onDone(): void }) {
  const [t] = useT();
  const [shown, setShown] = useState(false);
  const name = game.players[player]!.name;
  const word = wordOf(game, player);
  if (!shown) {
    return (
      <>
        <p className="lead">{t('inf.pass')}</p>
        <h1 className="inf-name">{name}</h1>
        <p>{t('inf.pass.alone')}</p>
        <button type="button" className="big" onClick={() => setShown(true)} data-testid="inf-show">{t(own(id, 'show'))}</button>
      </>
    );
  }
  return (
    <>
      <p className="lead">{word === null ? t('inf.yourRole') : t(own(id, 'yourWord'))}</p>
      <p className="inf-word" data-testid="inf-word">{word ?? t('inf.role.amnesique')}</p>
      <p>{word === null ? t('inf.amnesique.hint') : t(own(id, 'word.hint'))}</p>
      <button type="button" className="big" onClick={onDone} data-testid="inf-hide">{doneLabel}</button>
    </>
  );
}

function Clues({ id, game, onVote }: { id: string; game: Game; onVote(): void }) {
  const [t] = useT();
  const [peek, setPeek] = useState<number | null>(null);
  if (peek !== null) return <SecretWord id={id} game={game} player={peek} doneLabel={t('inf.hide')} onDone={() => setPeek(null)} />;
  const order = speakingOrder(game);
  return (
    <>
      <h1>{t('inf.clues.title')}</h1>
      <p>{t(own(id, 'clues.body'))}</p>
      <ol className="inf-order">
        {order.map((i) => (
          <li key={i}>{game.players[i]!.name}</li>
        ))}
      </ol>
      <button type="button" className="big" onClick={onVote} data-testid="inf-to-vote">{t('inf.toVote')}</button>
      <details className="inf-rules">
        <summary>{t(own(id, 'forgot'))}</summary>
        <div className="inf-choices">
          {order.map((i) => (
            <button key={i} type="button" className="secondary" onClick={() => setPeek(i)}>{game.players[i]!.name}</button>
          ))}
        </div>
      </details>
    </>
  );
}

function Vote({ game, onOut, onTie }: { game: Game; onOut(i: number): void; onTie(): void }) {
  const [t] = useT();
  const [pick, setPick] = useState<number | null>(null);
  return (
    <>
      <h1>{t('inf.vote.title')}</h1>
      <p>{t('inf.vote.body')}</p>
      <div className="inf-choices" role="radiogroup" aria-label={t('inf.vote.title')}>
        {speakingOrder(game).map((i) => (
          <button key={i} type="button" role="radio" aria-checked={pick === i} className={`choice${pick === i ? ' on' : ''}`} onClick={() => setPick(i)} data-testid="inf-suspect">
            {game.players[i]!.name}
          </button>
        ))}
      </div>
      <button type="button" className="big" disabled={pick === null} onClick={() => pick !== null && onOut(pick)} data-testid="inf-eliminate">
        {pick === null ? t('inf.vote.pick') : t('inf.vote.out', { name: game.players[pick]!.name })}
      </button>
      <p>
        <button type="button" className="secondary" onClick={onTie} data-testid="inf-tie">{t('inf.vote.tie')}</button>
      </p>
    </>
  );
}

function Reveal({ game, onGuess, onNext }: { game: Game; onGuess(w: string): void; onNext(): void }) {
  const [t] = useT();
  const [draft, setDraft] = useState('');
  const p = game.players[game.lastOut ?? 0]!;
  const guessing = p.role === 'amnesique' && game.guess === null;
  return (
    <>
      <p className="lead">{t('inf.reveal.was', { name: p.name })}</p>
      <h1 className={`inf-name ${p.role}`} data-testid="inf-role">{t(`inf.role.${p.role}`)}</h1>
      {guessing ? (
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            onGuess(draft);
          }}
        >
          <p>{t('inf.guess.body', { name: p.name })}</p>
          <div className="answer-row">
            <input type="text" value={draft} maxLength={40} onChange={(e) => setDraft(e.target.value)} placeholder={t('inf.guess.placeholder')} aria-label={t('inf.guess.placeholder')} autoComplete="off" data-testid="inf-guess" />
            <button type="submit" className="answer-submit" disabled={draft.trim() === ''}>{t('inf.guess.submit')}</button>
          </div>
        </form>
      ) : (
        <>
          <p>{game.guess !== null ? t('inf.guess.wrong', { word: game.guess }) : t(`inf.reveal.${p.role}`)}</p>
          <button type="button" className="big" onClick={onNext} data-testid="inf-next">{t('inf.next')}</button>
        </>
      )}
    </>
  );
}

function End({ id, game, scores, onReplay, onPlayers }: { id: string; game: Game; scores: Record<string, number>; onReplay(): void; onPlayers(): void }) {
  const [t] = useT();
  return (
    <>
      <h1 data-testid="inf-winner">{t(`inf.win.${game.winner}`)}</h1>
      <dl className="inf-words">
        <div><dt>{t(own(id, 'word.civil'))}</dt><dd>{game.civilWord}</dd></div>
        <div><dt>{t(own(id, 'word.infiltre'))}</dt><dd>{game.infiltreWord}</dd></div>
      </dl>
      <table className="ranking">
        <tbody>
          {[...game.players].sort((a, b) => (scores[b.name] ?? 0) - (scores[a.name] ?? 0)).map((p) => (
            <tr key={p.name} className={p.role === 'civil' ? undefined : 'me'}>
              <td>{p.name}</td>
              <td>{t(`inf.role.${p.role}`)}</td>
              <td>{t('inf.points', { n: scores[p.name] ?? 0 })}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <footer className="end-actions">
        <button type="button" onClick={onReplay} data-testid="inf-replay">{t('summary.replay')}</button>
        <button type="button" className="secondary" onClick={onPlayers}>{t('inf.change')}</button>
      </footer>
    </>
  );
}
