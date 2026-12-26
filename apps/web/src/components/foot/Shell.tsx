'use client';

// ─────────────────────────────────────────────────────────────
// foot/Shell.tsx — coque des jeux de foot : base chargée, partie du jour ou
// libre, fin de partie, saisie d'un joueur, chronomètre, clavier.
// ─────────────────────────────────────────────────────────────
import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { fnv1a32, mulberry32, normalize } from '@hotbrain/engine';
import { GameBar } from '../GameBar';
import { ShareButton } from '../ShareButton';
import { resetLabel } from '../GamePlay';
import { usePuzzle } from '../../hooks/usePuzzle';
import { useT, type Lang } from '../../i18n';
import type { Rng } from '../../party/draw';
import { footStore, markFootDone } from '../../state/foot-store';
import { called, inLang, loadDb, nationName, search, type Db, type Player } from '../../foot/db';

export type T = (key: string, vars?: Record<string, string | number>) => string;

/** Attend la base des joueurs. */
export function WithDb({ id, children }: { id: string; children(db: Db): ReactNode }) {
  const [t] = useT();
  const [db, setDb] = useState<Db | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    loadDb().then((d) => live && setDb(d), () => live && setDb(null));
    return () => {
      live = false;
    };
  }, []);
  if (db) return <>{children(db)}</>;
  return (
    <>
      <GameBar icon={id} title={t(`game.${id}`)} />
      <main className="fam"><p className="fam-status" role="status">{t(db === null ? 'express.error' : 'express.loading')}</p></main>
    </>
  );
}

export interface Play<G> {
  db: Db;
  lang: Lang;
  t: T;
  game: G;
  setGame(g: G): void;
}

export interface SoloProps<G> {
  /** « foot-<jeu> » : textes `game.<id>`, sauvegarde. La page est /foot/<jeu>. */
  id: string;
  /** Doit donner la même partie pour le même `rng` : c'est elle qui fait la partie du jour. */
  create(db: Db, lang: Lang, rng: Rng): G;
  isOver(g: G): boolean;
  /** Titre de fin, repris dans le texte partagé : ne doit pas révéler la réponse. */
  score(p: Play<G>): string;
  /** Points dans un salon : le plus haut gagne. */
  points(g: G, db: Db): number;
  /** Repère dans la barre : « 2/8 ». */
  pill?(p: Play<G>): string | null;
  /** Fin de partie : les réponses. */
  recap(p: Play<G>): ReactNode;
  /** Écran de jeu. */
  children(p: Play<G>): ReactNode;
}

export function SoloGame<G>(props: SoloProps<G>) {
  const room = useContext(RoomContext);
  return <WithDb id={props.id}>{(db) => (room ? <InRoom {...props} db={db} room={room} /> : <Loaded {...props} db={db} />)}</WithDb>;
}

/** Partie jouée dans un salon : même tirage pour tous, points envoyés à chaque coup. */
export interface Room {
  /** Change à chaque partie : la sauvegarde suit. */
  key: string;
  seed: number;
  /** Langue du tirage, celle de l'hôte. */
  lang: Lang;
  title: string;
  closed: boolean;
  /** Chrono et classement, au-dessus du jeu. */
  top: ReactNode;
  onScore(score: number, done: boolean): void;
}
export const RoomContext = createContext<Room | null>(null);

const ROOM_KEY = 'footybrain:room';
function savedGame<G>(key: string): G | null {
  try {
    const s = JSON.parse(window.sessionStorage.getItem(ROOM_KEY) ?? 'null') as { key: string; game: G } | null;
    return s?.key === key ? s.game : null;
  } catch {
    return null;
  }
}

function InRoom<G>({ id, create, isOver, points, score, pill, recap, children, db, room }: SoloProps<G> & { db: Db; room: Room }) {
  const [t, lang] = useT();
  const [game, setGame] = useState<G>(() => savedGame<G>(room.key) ?? create(db, room.lang, mulberry32(room.seed)));
  useEffect(() => {
    try {
      window.sessionStorage.setItem(ROOM_KEY, JSON.stringify({ key: room.key, game }));
    } catch {
      /* stockage indisponible : la partie repart de zéro si la page se recharge */
    }
  }, [room.key, game]);
  const done = isOver(game);
  const over = done || room.closed;
  const n = points(game, db);
  const { onScore } = room;
  useEffect(() => onScore(n, done), [onScore, n, done]);
  useEffect(() => {
    if (over) window.scrollTo(0, 0);
  }, [over, room.closed]);
  const play: Play<G> = { db, lang, t, game, setGame };
  const label = !over && pill?.(play);
  return (
    <>
      <GameBar icon={id} title={t(`game.${id}`)} subtitle={room.title} right={label && <span className="round-pill">{label}</span>} />
      <main className="fam foot" data-testid={`${id}-${over ? 'end' : 'play'}`}>
        {room.top}
        {over ? (
          <>
            {done && <h1>{score(play)}</h1>}
            {recap(play)}
          </>
        ) : children(play)}
      </main>
    </>
  );
}

function Loaded<G>({ id, create, isOver, score, pill, recap, children, db }: SoloProps<G> & { db: Db }) {
  const [t, lang] = useT();
  const puzzle = usePuzzle<G>(footStore<G>(id), lang, {
    daily: (day) => create(db, lang, mulberry32(fnv1a32(`${id}-${day}`))),
    free: () => create(db, lang, Math.random),
    isOver,
  });
  const over = puzzle !== null && isOver(puzzle.game);
  const day = puzzle && !puzzle.free ? puzzle.day : null;
  useEffect(() => {
    if (over && day !== null) markFootDone(id, day);
  }, [id, over, day]);
  useEffect(() => {
    if (over) window.scrollTo(0, 0);
  }, [over]);
  if (!puzzle) return null;
  const { game, free, setGame } = puzzle;
  const play: Play<G> = { db, lang, t, game, setGame };
  const label = !over && pill?.(play);
  const path = `/foot/${id.replace('foot-', '')}`;
  return (
    <>
      <GameBar icon={id} title={t(`game.${id}`)} subtitle={free ? t('fam.free') : t('fam.day', { day: puzzle.day })} right={label && <span className="round-pill">{label}</span>} />
      {over ? (
        <main className="fam foot" data-testid={`${id}-end`}>
          <h1>{score(play)}</h1>
          {recap(play)}
          {!free && <p className="fam-status">{resetLabel(Date.now(), lang)}</p>}
          <div className="fam-actions foot-bottom">
            {!free && <ShareButton text={`${t(`game.${id}`)} · ${t('fam.day', { day: puzzle.day })}\n${score(play)}\n${window.location.origin}${path}`} />}
            <button type="button" className={free ? '' : 'secondary'} onClick={puzzle.next} data-testid="foot-again">{t('env.again')}</button>
          </div>
        </main>
      ) : (
        <main className="fam foot" data-testid={`${id}-play`}>{children(play)}</main>
      )}
    </>
  );
}

/** Écran d'avant un jeu chronométré : la règle, puis le bouton. */
export function Start({ how, onStart }: { how: string; onStart(): void }) {
  const [t] = useT();
  return (
    <div className="foot-start">
      <p className="lead">{how}</p>
      <button type="button" className="big" onClick={onStart} data-testid="foot-start">{t('foot.start')}</button>
    </div>
  );
}

/** Compte à rebours jusqu'à `until` (Date.now()). `onEnd` part une seule fois par `until`. */
export function Timer({ until, onEnd }: { until: number; onEnd(): void }) {
  const [left, setLeft] = useState(() => until - Date.now());
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    let done = false;
    const tick = (): void => {
      const ms = until - Date.now();
      setLeft(ms);
      if (ms <= 0 && !done) {
        done = true;
        end.current();
      }
    };
    tick();
    const h = setInterval(tick, 250);
    return () => clearInterval(h);
  }, [until]);
  const s = Math.max(0, Math.ceil(left / 1000));
  return <p className={`foot-timer${s <= 10 ? ' low' : ''}`} role="timer">{Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}</p>;
}

/**
 * Fin d'un tour chronométré, comptée sur l'appareil de celui qui joue : pas d'horloges à accorder.
 * Retenue le temps de la visite : recharger la page ne rend pas de temps.
 */
export function useDeadline(id: string, ms: number): number {
  return useMemo(() => {
    const until = Date.now() + ms;
    try {
      const old = JSON.parse(window.sessionStorage.getItem('footybrain:turn') ?? 'null') as { id: string; until: number } | null;
      if (old?.id === id) return old.until;
      window.sessionStorage.setItem('footybrain:turn', JSON.stringify({ id, until }));
    } catch {
      /* stockage indisponible : un rechargement rend le temps */
    }
    return until;
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * Saisie d'un joueur avec suggestions (nom, sélection, année). Entrée prend la première.
 * `prefer` : parmi des homonymes exacts (« Ronaldo »), préfère un joueur qui convient.
 */
export function PlayerInput({ db, onPick, prefer, exclude, disabled }: { db: Db; onPick(p: Player): void; prefer?(p: Player): boolean; exclude?: ReadonlySet<number>; disabled?: boolean }) {
  const [t, lang] = useT();
  const [text, setText] = useState('');
  const list = useId();
  const input = useRef<HTMLInputElement>(null);
  const found = search(db, text, 8).filter((p) => !exclude?.has(p.id)).slice(0, 5);
  const choose = (p: Player): void => {
    setText('');
    input.current?.focus();
    onPick(p);
  };
  const submit = (e: FormEvent): void => {
    e.preventDefault();
    const q = normalize(text);
    const p = found.find((x) => called(x, q) && prefer?.(x)) ?? found[0];
    if (p) choose(p);
  };
  return (
    <form className="foot-input" onSubmit={submit}>
      <div className="answer-row">
        <input ref={input} type="text" value={text} maxLength={40} autoFocus disabled={disabled} autoComplete="off" autoCorrect="off" spellCheck={false} onChange={(e) => setText(e.target.value)} placeholder={t('foot.player')} aria-label={t('foot.player')} aria-controls={list} data-testid="foot-input" />
        <button type="submit" className="answer-submit" disabled={disabled || !found.length}>{t('fam.submit')}</button>
      </div>
      <ul className="foot-found" id={list} aria-live="polite">
        {found.map((p) => (
          <li key={p.id}>
            <button type="button" className="secondary" onClick={() => choose(p)} data-testid="foot-suggestion">
              <strong>{inLang(p.name, lang)}</strong> <span>{nationName(db, p.nation, lang)}, {p.born}</span>
            </button>
          </li>
        ))}
        {normalize(text).length >= 3 && !found.length && <li className="fam-status">{t('foot.unknown')}</li>}
      </ul>
    </form>
  );
}

const ROWS: Record<Lang, string[]> = {
  fr: ['AZERTYUIOP', 'QSDFGHJKLM', 'WXCVBN'],
  en: ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'],
  es: ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'],
};
export type Mark = 'right' | 'present' | 'absent';

/** Clavier à l'écran, doublé du clavier de l'ordinateur. */
export function Keyboard({ marks, onLetter, onDelete, onEnter }: { marks: Readonly<Record<string, Mark>>; onLetter(l: string): void; onDelete(): void; onEnter(): void }) {
  const [t, lang] = useT();
  const act = useRef({ onLetter, onDelete, onEnter });
  act.current = { onLetter, onDelete, onEnter };
  useEffect(() => {
    const key = (e: KeyboardEvent): void => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter') {
        e.preventDefault(); // sinon Entrée « clique » aussi la dernière touche pressée à l'écran
        act.current.onEnter();
      } else if (e.key === 'Backspace') act.current.onDelete();
      else {
        const l = normalize(e.key).toUpperCase();
        if (/^[A-Z]$/.test(l)) act.current.onLetter(l);
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  return (
    <div className="foot-keys">
      {ROWS[lang].map((row, i) => (
        <div key={row}>
          {i === 2 && <button type="button" className="wide" onClick={onEnter}>{t('foot.enter')}</button>}
          {[...row].map((l) => <button key={l} type="button" className={marks[l] ?? ''} onClick={() => onLetter(l)}>{l}</button>)}
          {i === 2 && <button type="button" className="wide" onClick={onDelete} aria-label={t('fam.clear')}>←</button>}
        </div>
      ))}
    </div>
  );
}

/** Une ligne d'essai : lettres bien placées pleines, mal placées cerclées, absentes effacées. */
export function Letters({ word, marks, length }: { word: string; marks?: readonly Mark[]; length: number }) {
  return (
    <div className="foot-letters" style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 2.8rem))` }}>
      {Array.from({ length }, (_, i) => <span key={i} className={marks?.[i] ?? ''}>{word[i] ?? ''}</span>)}
    </div>
  );
}
