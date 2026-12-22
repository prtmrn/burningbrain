'use client';

// ─────────────────────────────────────────────────────────────
// Infiltre.tsx — L'Infiltré, à plusieurs sur un seul téléphone : joueurs,
// distribution secrète des mots, indices à voix haute, vote, révélation.
// Un mot n'apparaît qu'après un geste de son propriétaire, jamais au
// rechargement de la page.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState, type FormEvent } from 'react';
import { GameBar } from './GameBar';
import { useT } from '../i18n';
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
  speakingOrder,
  wordOf,
  type Game,
} from '../infiltre/game';
import { fitNames, loadInfiltre, saveInfiltre, type InfiltreSave } from '../state/infiltre-store';

export function Infiltre() {
  const [t, lang] = useT();
  const [save, setSave] = useState<InfiltreSave | null>(null);
  useEffect(() => {
    const loaded = loadInfiltre();
    const wanted = Number(new URLSearchParams(window.location.search).get('joueurs'));
    // Une partie en cours reprend ; une partie finie laisse place au nombre annoncé sur l'accueil.
    const resume = loaded.game !== null && (loaded.game.phase !== 'end' || !wanted);
    setSave(resume ? loaded : { ...loaded, game: null, names: fitNames(loaded.names, wanted) });
  }, []);
  useEffect(() => {
    if (save) saveInfiltre(save);
  }, [save]);

  const game = save?.game ?? null;
  // Chaque étape commence en haut de l'écran, même après une longue liste.
  useEffect(() => {
    window.scrollTo(0, 0); // sans le renvoyer : Chrome y met une promesse, que React refuse
  }, [game?.phase, game?.dealIndex, game?.round]);
  if (!save) return null;

  const setGame = (g: Game | null): void => setSave({ ...save, game: g });
  const start = (): void => {
    const names = save.names.map((n, i) => n.trim() || t('inf.player', { n: i + 1 }));
    const { pair, seen } = drawPair(PAIRS[lang], save.seen[lang] ?? []);
    setSave({
      ...save,
      seen: { ...save.seen, [lang]: seen },
      game: createGame(names, save.infiltres, save.amnesique, pair),
    });
  };

  return (
    <>
      <GameBar icon="infiltre" title={t('inf.title')} {...(game && game.phase !== 'deal' && game.phase !== 'end' ? { subtitle: t('inf.round', { n: game.round }) } : {})} />
      <main className="summary panel-screen infiltre" data-testid={`inf-${game?.phase ?? 'setup'}`}>
        {!game && <Setup save={save} onChange={setSave} onStart={start} />}
        {game?.phase === 'deal' && (
          <SecretWord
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
        {game?.phase === 'clues' && <Clues key={game.round} game={game} onVote={() => setGame({ ...game, phase: 'vote' })} />}
        {game?.phase === 'vote' && <Vote game={game} onOut={(i) => setGame(eliminate(game, i))} onTie={() => setGame(nextRound(game))} />}
        {game?.phase === 'reveal' && <Reveal game={game} onGuess={(w) => setGame(guessWord(game, w))} onNext={() => setGame(nextRound(game))} />}
        {game?.phase === 'end' && <End game={game} onReplay={start} onPlayers={() => setGame(null)} />}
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

function Setup({ save, onChange, onStart }: { save: InfiltreSave; onChange(s: InfiltreSave): void; onStart(): void }) {
  const [t] = useT();
  const { names } = save;
  const setup = clampSetup(names.length, save.infiltres, save.amnesique);
  const max = maxIntrus(names.length);
  const typed = names.map((n) => n.trim().toLowerCase()).filter(Boolean);
  const duplicate = new Set(typed).size !== typed.length;
  const setNames = (next: string[]): void => onChange({ ...save, names: next });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!duplicate) onStart();
      }}
    >
      <h1>{t('inf.title')}</h1>
      <p>{t('inf.lead')}</p>
      <details className="inf-rules">
        <summary>{t('inf.rules')}</summary>
        <ol>
          {[1, 2, 3, 4].map((n) => (
            <li key={n}>{t(`inf.rule.${n}`)}</li>
          ))}
        </ol>
      </details>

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
                onChange={(e) => setNames(names.map((n, k) => (k === i ? e.target.value : n)))}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return;
                  e.preventDefault(); // Entrée passe au nom suivant, sans lancer la partie
                  e.currentTarget.closest('li')?.nextElementSibling?.querySelector('input')?.focus();
                }}
              />
              {names.length > MIN_PLAYERS && (
                <button type="button" className="secondary" aria-label={t('inf.remove', { name: name.trim() || t('inf.player', { n: i + 1 }) })} onClick={() => setNames(names.filter((_, k) => k !== i))}>
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
        {names.length < MAX_PLAYERS && (
          <button type="button" className="secondary" onClick={() => setNames([...names, ''])} data-testid="inf-add">
            {t('inf.add')}
          </button>
        )}
      </section>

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
      <button type="submit" className="big" disabled={duplicate} data-testid="inf-start">{t('inf.start')}</button>
    </form>
  );
}

/** Passage du téléphone, puis le mot, caché dès que le joueur a fini. */
function SecretWord({ game, player, doneLabel, onDone }: { game: Game; player: number; doneLabel: string; onDone(): void }) {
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
        <button type="button" className="big" onClick={() => setShown(true)} data-testid="inf-show">{t('inf.show')}</button>
      </>
    );
  }
  return (
    <>
      <p className="lead">{word === null ? t('inf.yourRole') : t('inf.yourWord')}</p>
      <p className="inf-word" data-testid="inf-word">{word ?? t('inf.role.amnesique')}</p>
      <p>{word === null ? t('inf.amnesique.hint') : t('inf.word.hint')}</p>
      <button type="button" className="big" onClick={onDone} data-testid="inf-hide">{doneLabel}</button>
    </>
  );
}

function Clues({ game, onVote }: { game: Game; onVote(): void }) {
  const [t] = useT();
  const [peek, setPeek] = useState<number | null>(null);
  if (peek !== null) return <SecretWord game={game} player={peek} doneLabel={t('inf.hide')} onDone={() => setPeek(null)} />;
  const order = speakingOrder(game);
  return (
    <>
      <h1>{t('inf.clues.title')}</h1>
      <p>{t('inf.clues.body')}</p>
      <ol className="inf-order">
        {order.map((i) => (
          <li key={i}>{game.players[i]!.name}</li>
        ))}
      </ol>
      <button type="button" className="big" onClick={onVote} data-testid="inf-to-vote">{t('inf.toVote')}</button>
      <details className="inf-rules">
        <summary>{t('inf.forgot')}</summary>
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

function End({ game, onReplay, onPlayers }: { game: Game; onReplay(): void; onPlayers(): void }) {
  const [t] = useT();
  return (
    <>
      <h1 data-testid="inf-winner">{t(`inf.win.${game.winner}`)}</h1>
      <dl className="inf-words">
        <div><dt>{t('inf.word.civil')}</dt><dd>{game.civilWord}</dd></div>
        <div><dt>{t('inf.word.infiltre')}</dt><dd>{game.infiltreWord}</dd></div>
      </dl>
      <table className="ranking">
        <tbody>
          {game.players.map((p) => (
            <tr key={p.name} className={p.role === 'civil' ? undefined : 'me'}>
              <td>{p.name}</td>
              <td>{t(`inf.role.${p.role}`)}</td>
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
