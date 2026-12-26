'use client';

// ─────────────────────────────────────────────────────────────
// MultiRoom.tsx — un salon en ligne : lobby, compte à rebours, manches
// synchrones, saisie jugée par le serveur, classement final. L'heure est
// celle du serveur (décalage mesuré à chaque réponse d'état). Chaque joueur
// voit les questions et son interface dans sa propre langue.
// ─────────────────────────────────────────────────────────────
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { GameBar } from './GameBar';
import { ShareButton } from './ShareButton';
import { HeatBar } from './HeatBar';
import { PixelWorld } from './PixelWorld';
import { Thermometer } from './Thermometer';
import { brainTemp, maxHeat, worldTemp } from '../pixelworld/stages';
import { storedMuted, useSoundPref } from '../hooks/useSoundPref';
import { CountdownBar } from './CountdownBar';
import { BrainMeter } from './BrainMeter';
import { formatPercent, percentOf } from '../percent';
import { loadMulti, saveMulti, type MultiMe } from '../state/multi-store';
import { MAX_TEMPERATURE, TIER_ICONS } from '../content';
import { useT, useLang, type Lang } from '../i18n';
import { errorText } from '../i18n/errors';
import { isShared, type RoomGame } from '../foot/list';
import { SITES, useSite } from '../hooks/useSite';

const FootRoom = dynamic(() => import('./foot/FootRoom'));

type Phase =
  | { kind: 'lobby' }
  | { kind: 'countdown'; startsAt: number }
  | { kind: 'preview'; round: number; endsAt: number }
  | { kind: 'answering'; round: number; endsAt: number }
  | { kind: 'done' };

export interface RoomState {
  now: number;
  code: string;
  theme: string;
  rounds: number;
  roundSec: number;
  roundMs?: number;
  ceiling?: number | null;
  isHost: boolean;
  /** Mon identifiant public dans ce salon. */
  me: string | null;
  phase: Phase;
  players: { id: string; name: string }[];
  ranking: { playerId: string; name: string; score: number; answers: number; done?: boolean }[];
  current: { round: number; text: string } | null;
  mine: Record<string, { answer: string; tier: string; score: number }>;
  reveal: { round: number; text: string; entries: { answer: string; tier: string }[] }[] | null;
  mode?: 'hot' | 'brain' | 'foot';
  /** Salon FootyBrain. `seed` : après le coup d'envoi seulement. */
  foot?: { game: RoomGame; minutes: number; lang: Lang; seed: number | null; board: { move: number; turn: number; game: unknown } | null };
  brainGoal?: number;
  showScores?: boolean;
  winnerId?: string | null;
  myAnswers?: { round: number; answer: string; tier: string; score: number }[];
  goalFirstId?: string | null;
  bonusUsedBy?: string | null;
  bonusUntil?: number | null;
  pass?: { count: number; mine: boolean } | null;
  flags?: { id: string; round: number; name: string; input: string; status: 'open' | 'accepted' | 'refused'; yes: number; no: number; myVote: boolean | null; mine: boolean }[];
}

interface Verdict {
  kind: string;
  answer?: string;
  score?: number;
  round: number;
}

const VERDICT_KEY: Record<string, string> = {
  already: 'multi.v.already',
  duplicate: 'multi.v.duplicate',
  rejected: 'multi.v.rejected',
  late: 'multi.v.late',
  waiting: 'multi.v.waiting',
  ended: 'multi.v.ended',
  unknown: 'multi.v.unknown',
};

const THEME_NAMES: Record<string, Record<Lang, string>> = {
  general: { fr: 'Général', en: 'General', es: 'General' },
  geography: { fr: 'Géographie', en: 'Geography', es: 'Geografía' },
  entertainment: { fr: 'Divertissement', en: 'Entertainment', es: 'Entretenimiento' },
  history: { fr: 'Histoire', en: 'History', es: 'Historia' },
  'arts-literature': { fr: 'Arts & Littérature', en: 'Arts & Literature', es: 'Artes y Literatura' },
  'science-nature': { fr: 'Sciences & Nature', en: 'Science & Nature', es: 'Ciencia y Naturaleza' },
  'sports-leisure': { fr: 'Sports & Loisirs', en: 'Sports & Leisure', es: 'Deportes y Ocio' },
};

const POLL_MS: Record<Phase['kind'], number> = { lobby: 2000, countdown: 2500, preview: 3000, answering: 1500, done: 5000 };

/** Délai avant la prochaine lecture : le rythme de la phase, sans dépasser son échéance. */
function nextPollMs(s: RoomState): number {
  const p = s.phase;
  const end = p.kind === 'countdown' ? p.startsAt : p.kind === 'preview' || p.kind === 'answering' ? p.endsAt : Infinity;
  // Foot, chacun sa partie : seul le classement bouge, on lit moins souvent.
  const every = p.kind === 'answering' && s.foot && !isShared(s.foot.game, s.players.length) ? 2500 : POLL_MS[p.kind];
  return Math.max(250, Math.min(every, end - s.now + 50));
}

export function MultiRoom({ code }: { code: string }) {
  const C = code.toUpperCase();
  const [t] = useT();
  const [lang] = useLang();
  const router = useRouter();
  const site = useSite();
  const [me, setMe] = useState<MultiMe | null>(null);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<RoomState | null>(null);
  const [offset, setOffset] = useState(0);
  const [clock, setClock] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);
  const [joinName, setJoinName] = useState('');
  const [draft, setDraft] = useState('');
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [lastRejected, setLastRejected] = useState<string | null>(null);

  useEffect(() => {
    setMe(loadMulti(C));
    setReady(true);
  }, [C]);

  // Interrogation du serveur, tant qu'un joueur est identifié. `refresh` relit
  // tout de suite après une action ; seule la lecture la plus récente compte.
  const refresh = useRef<() => void>(() => {});
  useEffect(() => {
    if (!me) return;
    let latest = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const poll = async (): Promise<void> => {
      const mine = ++latest;
      clearTimeout(timer);
      let wait = 2000;
      try {
        const r = await fetch(`/api/multi/rooms/${C}?player=${encodeURIComponent(me.playerId)}`, {
          cache: 'no-store',
          signal: AbortSignal.timeout(8000),
        });
        if (mine !== latest) return;
        if (r.status === 404) {
          setError(t('multi.not.found'));
          return; // salon expiré : inutile d'insister
        }
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = (await r.json()) as RoomState;
        if (mine !== latest) return;
        setState(j);
        setOffset(j.now - Date.now());
        setError(null);
        wait = nextPollMs(j);
      } catch {
        if (mine !== latest) return;
        setError(t('multi.connection.lost'));
      }
      timer = setTimeout(poll, wait);
    };
    refresh.current = () => void poll();
    void poll();
    return () => {
      latest = -1;
      clearTimeout(timer);
      refresh.current = () => {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [C, me]);

  // Horloge locale pour les compte à rebours (rafraîchie 4 fois par seconde).
  // Les écrans du foot ont leur propre chrono : inutile de les redessiner à ce rythme.
  const foot = state?.mode === 'foot';
  useEffect(() => {
    if (foot) return;
    const id = setInterval(() => setClock(Date.now()), 250);
    return () => clearInterval(id);
  }, [foot]);
  // Code entré sur l'autre site : on passe du bon côté.
  useEffect(() => {
    if (state && foot !== (site === 'foot')) router.replace(foot ? `/foot/salon/${C}` : `/multi/${C}`);
  }, [state, foot, site, router, C]);

  // Un nouveau round remet à zéro le retour de saisie et le brouillon.
  const roundKey = state && (state.phase.kind === 'preview' || state.phase.kind === 'answering') ? state.phase.round : -1;
  useEffect(() => {
    setVerdict(null);
    setDraft('');
  }, [roundKey]);

  const [soundOff, toggleSound] = useSoundPref(storedMuted());
  if (!ready) return null;

  /** Envoie une action ; null si le serveur refuse ou si le réseau lâche (message affiché). */
  async function postJson<T>(path: string, body: unknown): Promise<T | null> {
    try {
      const r = await fetch(`/api/multi/rooms/${C}/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(8000),
      });
      const j = (await r.json()) as T & { error?: string };
      if (r.ok) {
        refresh.current();
        return j;
      }
      setError(errorText(j.error, lang) ?? t('multi.error.join'));
    } catch {
      setError(t('multi.connection.lost'));
    }
    return null;
  }

  async function joinAsNew(e: FormEvent): Promise<void> {
    e.preventDefault();
    const j = await postJson<{ playerId: string }>('join', { name: joinName, lang });
    if (!j) return;
    const rec = { playerId: j.playerId, name: joinName.trim() };
    saveMulti(C, rec);
    setError(null);
    setMe(rec);
  }

  async function start(): Promise<void> {
    if (me) await postJson('start', { playerId: me.playerId });
  }

  async function submit(e: FormEvent): Promise<void> {
    e.preventDefault();
    if (!me || !state || state.phase.kind !== 'answering' || draft.trim() === '') return;
    const round = state.phase.round;
    const v = await postJson<Omit<Verdict, 'round'>>('answer', { playerId: me.playerId, input: draft });
    if (!v) return; // la saisie reste dans le champ : le joueur peut renvoyer
    setVerdict({ ...v, round });
    setLastRejected(v.kind === 'rejected' ? draft : null);
    if (v.kind === 'accept') setDraft('');
  }

  async function flagRejected(): Promise<void> {
    if (!me || !lastRejected) return;
    if (await postJson('flag', { playerId: me.playerId, input: lastRejected })) setLastRejected(null);
  }

  async function voteFlag(id: string, accept: boolean): Promise<void> {
    if (!me) return;
    await postJson(`flags/${encodeURIComponent(id)}/vote`, { playerId: me.playerId, accept });
  }

  async function passQuestion(): Promise<void> {
    if (!me) return;
    await postJson('pass', { playerId: me.playerId });
  }

  async function replay(): Promise<void> {
    if (!me) return;
    await postJson('replay', { playerId: me.playerId });
  }

  async function activateBonus(): Promise<void> {
    if (!me) return;
    await postJson('bonus', { playerId: me.playerId });
  }

  const themeName = (id: string): string => THEME_NAMES[id]?.[lang] ?? id;
  const bar = (
    <GameBar
      icon="multi"
      title={t('multi.room', { code: C })}
      subtitle={state ? themeName(state.theme) : t('multi.online')}
      soundOff={soundOff}
      onToggleSound={toggleSound}
    />
  );

  if (!me) {
    return (
      <>
        {bar}
        <main className="summary panel-screen" data-testid="multi-join-form">
          <h1>{t('multi.join.room', { code: C })}</h1>
          <form onSubmit={joinAsNew}>
            <label className="field">
              <span>{t('multi.name')}</span>
              <input type="text" value={joinName} maxLength={20} onChange={(e) => setJoinName(e.target.value)} required />
            </label>
            <button type="submit" className="big" disabled={joinName.trim() === ''}>{t('multi.enter')}</button>
          </form>
          {error && <p className="feedback rejected" role="alert">{error}</p>}
        </main>
      </>
    );
  }

  if (!state) {
    return (
      <>
        {bar}
        <main className="summary panel-screen">
          <p>{error ?? t('multi.connecting')}</p>
        </main>
      </>
    );
  }

  if (state.foot) return <FootRoom state={state} offset={offset} error={error} post={(path, body) => postJson(path, { playerId: me.playerId, ...body })} refresh={() => refresh.current()} />;

  const serverNow = clock + offset;
  const secs = (ms: number): number => Math.max(0, Math.ceil(ms / 1000));
  const phase = state.phase;
  const mineFound = state.current ? state.mine[state.current.round] : undefined;
  const myTotal = (state.myAnswers ?? []).reduce((acc, a) => acc + a.score, 0);
  const brainUnlimited = state.mode === 'brain' && state.roundSec === 0;
  const ceilingTotal = state.ceiling ?? 0;
  const pctOfTotal = (pts: number): number => percentOf(pts, ceilingTotal);
  const isBrain = state.mode === 'brain';
  const inGame = phase.kind !== 'lobby' && phase.kind !== 'done';
  // Boiling : le score est la température ; Brain : elle monte avec les neurones
  const temp = isBrain
    ? brainTemp(myTotal, state.brainGoal ?? 500, brainUnlimited ? state.rounds : undefined)
    : state.ranking.find((r) => r.playerId === state.me)?.score ?? 0;
  const maxTemp = isBrain ? MAX_TEMPERATURE : maxHeat(state.rounds);

  return (
    <>
      {bar}
      <PixelWorld temp={isBrain ? temp : worldTemp(temp, state.rounds)} muted={soundOff} />
      <div className={inGame ? 'session' : undefined}>
      <main className="summary" data-testid="multi-room">
        {error && <p className="feedback rejected" role="alert">{error}</p>}
        {inGame && <HeatBar score={temp} max={maxTemp} />}

        {phase.kind === 'lobby' && (
          <section data-testid="multi-lobby">
            <p className="muted">{t('multi.code')}</p>
            <h1 className="room-code">{C}</h1>
            <ShareButton
              text={t('multi.invite.text', { site: SITES.brain.name, code: C, url: `${window.location.origin}/multi/${C}` })}
              label={t('multi.invite')}
              className="secondary"
            />
            <p className="muted">
              {t(isBrain ? 'mode.brain' : 'mode.boiling')} · {themeName(state.theme)} · {t('multi.lobby.settings', { n: state.rounds, time: state.roundSec === 0 ? t('setup.unlimited').toLowerCase() : t('setup.seconds', { s: state.roundSec }) })}
            </p>
            <h2>{t('multi.players', { n: state.players.length })}</h2>
            <ul className="found-list" data-testid="multi-players">
              {state.players.map((p) => (
                <li key={p.id} className="sheet-chip">{p.name}{p.id === state.me ? t('multi.you') : ''}</li>
              ))}
            </ul>
            {state.isHost ? (
              <button type="button" className="big" onClick={start} data-testid="multi-start">{t('multi.start')}</button>
            ) : (
              <p className="muted">{t('multi.waiting')}</p>
            )}
          </section>
        )}

        {phase.kind === 'countdown' && (
          <section className="panel-screen" data-testid="multi-countdown">
            <h1>{t('multi.countdown', { s: secs(phase.startsAt - serverNow) })}</h1>
          </section>
        )}

        {phase.kind === 'preview' && state.current && (
          <section data-testid="multi-preview">
            <p className="prompt-label">{t('multi.question', { n: state.current.round + 1, total: state.rounds })}</p>
            <h2 className="prompt-text">{state.current.text}</h2>
            <p className="muted">{t('multi.prepare', { s: secs(phase.endsAt - serverNow) })}</p>
          </section>
        )}

        {phase.kind === 'answering' && state.current && state.mode === 'brain' && (
          <section data-testid="multi-answering">
            <p className="prompt-label">{t('multi.question', { n: state.current.round + 1, total: state.rounds })}{state.roundSec === 0 && ` · ${t('setup.unlimited')}`}</p>
            {state.roundSec !== 0 && (
              <CountdownBar remainingMs={phase.endsAt - serverNow} totalMs={state.roundMs ?? state.roundSec * 1000} />
            )}
            {state.ranking.length > 0 && (
              <ol className="mp-ranking" data-testid="multi-ranking">
                {state.ranking.map((r) => (
                  <li key={r.playerId} className={r.playerId === state.me ? 'me' : undefined}><span>{r.name}</span> <strong>{brainUnlimited ? `${formatPercent(pctOfTotal(r.score), lang)} %` : r.score}</strong></li>
                ))}
              </ol>
            )}
            <h2 className="prompt-text">{state.current.text}</h2>
            <form onSubmit={submit} className="answer-row">
              <input
                type="text"
                value={draft}
                maxLength={256}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t('brain.placeholder')}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                data-testid="multi-input"
                autoFocus
              />
              <button type="submit" className="answer-submit" disabled={draft.trim() === ''} data-testid="multi-submit">
                {t('multi.submit')}
              </button>
            </form>
            {state.pass?.mine ? (
              <p className="feedback" data-testid="multi-passed">{t('multi.pass.waiting', { n: state.pass.count, total: state.players.length })}</p>
            ) : (
              <div className="skip-row"><button type="button" className="secondary" onClick={passQuestion} data-testid="multi-pass">{t('multi.pass')}</button></div>
            )}
            {verdict && verdict.round === state.current.round && VERDICT_KEY[verdict.kind] && (
              <p className="feedback rejected" role="status">{t(VERDICT_KEY[verdict.kind]!)}</p>
            )}
            <div className="found-list" aria-label={t('multi.brain.yours')}>
              {[...(state.myAnswers ?? [])].filter((a) => a.round === state.current!.round).reverse().map((a) => (
                <span key={a.answer} className="sheet-chip yours" title={t(`tier.${a.tier}`)}>
                  {TIER_ICONS[a.tier as keyof typeof TIER_ICONS]} {a.answer} <em>+{a.score}</em>
                </span>
              ))}
            </div>
            <BrainMeter
              value={brainUnlimited ? pctOfTotal(myTotal) : myTotal}
              goal={brainUnlimited ? 100 : state.brainGoal ?? 500}
              percent={brainUnlimited}
            />
          </section>
        )}

        {phase.kind === 'answering' && state.current && state.mode !== 'brain' && (
          <section data-testid="multi-answering">
            <p className="prompt-label">{t('multi.question', { n: state.current.round + 1, total: state.rounds })}{state.roundSec === 0 && ` · ${t('setup.unlimited')}`}</p>
            {state.roundSec !== 0 && (
              <CountdownBar remainingMs={phase.endsAt - serverNow} totalMs={state.roundMs ?? state.roundSec * 1000} />
            )}
            {state.ranking.length > 0 && (
              <ol className="mp-ranking" data-testid="multi-ranking">
                {state.ranking.map((r) => (
                  <li key={r.playerId} className={r.playerId === state.me ? 'me' : undefined}><span>{r.name}</span> <strong>{brainUnlimited ? `${formatPercent(pctOfTotal(r.score), lang)} %` : r.score}</strong></li>
                ))}
              </ol>
            )}
            <h2 className="prompt-text">{state.current.text}</h2>
            {mineFound ? (
              <p className="feedback accepted" data-testid="multi-found">
                {t('multi.found', { answer: mineFound.answer, score: mineFound.score })}
              </p>
            ) : (
              <form onSubmit={submit} className="answer-row">
                <input
                  type="text"
                  value={draft}
                  maxLength={256}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={t('multi.placeholder')}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  data-testid="multi-input"
                  autoFocus
                />
                <button type="submit" className="answer-submit" disabled={draft.trim() === ''} data-testid="multi-submit">
                  {t('multi.submit')}
                </button>
              </form>
            )}
            {!mineFound && (
              state.pass?.mine ? (
                <p className="feedback" data-testid="multi-passed">{t('multi.pass.waiting', { n: state.pass.count, total: state.players.length })}</p>
              ) : (
                <div className="skip-row"><button type="button" className="secondary" onClick={passQuestion} data-testid="multi-pass">{t('multi.pass')}</button></div>
              )
            )}
            {!mineFound && verdict && verdict.round === state.current.round && VERDICT_KEY[verdict.kind] && (
              <p className="feedback rejected" role="status">{t(VERDICT_KEY[verdict.kind]!)}</p>
            )}
          </section>
        )}

        {(() => {
          const firstName = state.goalFirstId ? state.players.find((p) => p.id === state.goalFirstId)?.name ?? '' : '';
          const bonusLeft = state.bonusUntil ? Math.max(0, Math.ceil((state.bonusUntil - serverNow) / 1000)) : 0;
          const bonusOpen = state.goalFirstId === state.me && !state.bonusUsedBy && phase.kind !== 'done' && phase.kind !== 'lobby';
          return (
            <div className="multi-extras">
              {firstName && <p className="muted" data-testid="multi-first">{t('multi.first', { name: firstName })}</p>}
              {bonusOpen && (
                <button type="button" className="big secondary" onClick={activateBonus} data-testid="multi-bonus">{t('multi.bonus')}</button>
              )}
              {state.bonusUsedBy && bonusLeft > 0 && <p className="lead" data-testid="multi-bonus-active">{t('multi.bonus.active', { s: bonusLeft })}</p>}
              {lastRejected && phase.kind === 'answering' && (
                <button type="button" className="secondary" onClick={flagRejected} data-testid="multi-flag">{t('multi.flag')}</button>
              )}
              {state.flags && state.flags.length > 0 && (
                <section data-testid="multi-flags" className="flags">
                  {state.flags.map((f) => (
                    <div key={f.id} className="flag-row">
                      <span>{t('multi.flag.review', { input: f.input, name: f.name })}</span>{' '}
                      {f.status === 'open' && !f.mine && f.myVote === null && (
                        <>
                          <button type="button" onClick={() => voteFlag(f.id, true)}>{t('multi.flag.accept')}</button>{' '}
                          <button type="button" className="secondary" onClick={() => voteFlag(f.id, false)}>{t('multi.flag.refuse')}</button>
                        </>
                      )}
                      {f.status === 'open' && (f.mine || f.myVote !== null) && <em>{t('multi.flag.open')} · {f.yes} / {f.no}</em>}
                      {f.status === 'accepted' && <strong>{t('multi.flag.accepted')}</strong>}
                      {f.status === 'refused' && <em>{t('multi.flag.refused')}</em>}
                    </div>
                  ))}
                </section>
              )}
            </div>
          );
        })()}

        {phase.kind === 'done' && (
          <section data-testid="multi-done">
            {/* Un vainqueur seulement s'il a marqué et qu'il est seul en tête. */}
            {state.winnerId && (state.ranking[0]?.score ?? 0) > (state.ranking[1]?.score ?? 0) && (
              <p className="lead" data-testid="multi-winner">
                {t('multi.winner', { name: state.ranking.find((r) => r.playerId === state.winnerId)?.name ?? '' })}
              </p>
            )}
            <h1>{t('multi.ranking')}</h1>
            <table className="ranking" data-testid="multi-ranking">
              <tbody>
                {state.ranking.map((row, i) => (
                  <tr key={row.playerId} className={row.playerId === state.me ? 'me' : undefined}>
                    <td>{i + 1}</td>
                    <td>{row.name}</td>
                    <td>{brainUnlimited ? `${formatPercent(pctOfTotal(row.score), lang)} %` : `${row.score} ${isBrain ? t('brain.summary.stats.unit') : '°C'}`}</td>
                    <td>{t('multi.found.count', { n: row.answers, s: row.answers > 1 ? 's' : '' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {state.reveal?.map((q) => (
              <article className="round-row" key={q.round}>
                <strong>{q.text}</strong>
                {state.mine[q.round] && <p className="muted">{t('multi.your.answer', { answer: state.mine[q.round]!.answer })}</p>}
                <details>
                  <summary className="muted">{t('multi.all.answers')}</summary>
                  <div className="sheet-reveal">
                    {q.entries.map((e) => (
                      <span key={e.answer} className="sheet-chip" title={t(`tier.${e.tier}`)}>
                        {TIER_ICONS[e.tier as keyof typeof TIER_ICONS]} {e.answer}
                      </span>
                    ))}
                  </div>
                </details>
              </article>
            ))}
            <footer className="end-actions">
              {state.isHost && (
                <button type="button" onClick={replay} data-testid="multi-replay">{t('multi.replay')}</button>
              )}
              <a href="/multi" className="btn secondary">{t('multi.back')}</a>
            </footer>
          </section>
        )}
      </main>
      {inGame && <Thermometer score={temp} max={maxTemp} />}
      </div>
    </>
  );
}
