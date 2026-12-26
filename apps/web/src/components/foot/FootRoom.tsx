'use client';

// ─────────────────────────────────────────────────────────────
// foot/FootRoom.tsx — un salon FootyBrain : l'hôte choisit le jeu, puis chacun
// joue le même tirage sur son appareil, ou chacun son tour sur la même partie.
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import Link from 'next/link';
import { mulberry32 } from '@hotbrain/engine';
import { useT } from '../../i18n';
import type { Db } from '../../foot/db';
import { FOOT_MINUTES, FOOT_ROOM, SHARED, canStart, isShared, type RoomGame } from '../../foot/list';
import * as bombe from '../../foot/bombe';
import * as draft from '../../foot/draft';
import * as encheres from '../../foot/encheres';
import * as infiltre from '../../foot/infiltre';
import * as loto from '../../foot/loto';
import * as morpion from '../../foot/morpion';
import * as passe from '../../foot/passe';
import { FOOT_GROUP } from '../../games';
import type { Rng } from '../../party/draw';
import type { RoomState } from '../MultiRoom';
import { GameArt } from '../GameArt';
import { GameBar } from '../GameBar';
import { ShareButton } from '../ShareButton';
import { DraftTable } from './Draft';
import { BombeTable } from './FootBombe';
import { EncheresTable } from './FootEncheres';
import { FootGame } from './FootGame';
import { InfiltreTable } from './FootInfiltre';
import { LotoTable } from './Loto';
import { MorpionTable, type Table } from './Morpion';
import { PasseTable } from './Passe';
import { RoomContext, Timer, WithDb, type Room } from './Shell';

interface Props {
  state: RoomState;
  /** Horloge du serveur moins la nôtre. */
  offset: number;
  error: string | null;
  post(path: string, body: Record<string, unknown>): Promise<unknown>;
  refresh(): void;
}

export default function FootRoom({ state, offset, error, post, refresh }: Props) {
  const [t] = useT();
  const { phase, code, isHost, players } = state;
  const foot = state.foot!;
  const [mine, setMine] = useState<{ key: string; score: number; done: boolean } | null>(null);
  const key = `${code}:${foot.seed}`;
  const onScore = useCallback((score: number, done: boolean) => setMine({ key, score, done }), [key]);

  // Envoie nos points tant que le serveur n'a pas les mêmes : un envoi perdu repart à la lecture suivante.
  const known = state.ranking.find((r) => r.playerId === state.me);
  const now = mine?.key === key ? mine : null;
  useEffect(() => {
    if (phase.kind === 'answering' && now && known && !known.done && (known.score !== now.score || now.done)) void post('foot', { do: 'score', score: now.score, done: now.done });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, state]);

  const id = `foot-${foot.game}`;
  const title = t('multi.room', { code });
  const alert = error && <p className="feedback rejected" role="alert">{error}</p>;

  if (phase.kind === 'lobby') return <Lobby state={state} alert={alert} post={post} />;
  if (phase.kind === 'countdown')
    return (
      <>
        <GameBar icon={id} title={t(`game.${id}`)} subtitle={title} />
        <main className="summary panel-screen foot-room-wait" data-testid="multi-countdown">
          {alert}
          <GameArt id={id} />
          <h1>{t(`game.${id}`)}</h1>
          <p className="lead">{describe(t, foot.game, players.length)}</p>
          <p>{t('foot.room.countdown')}</p>
          <Timer until={phase.startsAt - offset} onEnd={refresh} />
        </main>
      </>
    );

  const closed = phase.kind === 'done';
  const shared = isShared(foot.game, players.length);
  const end = closed && (
    <div className="fam-actions foot-room-end">
      {isHost ? <button type="button" onClick={() => void post('replay', {})} data-testid="multi-replay">{t('foot.room.again')}</button> : <p className="fam-status">{t('foot.room.host')}</p>}
      <Link href="/foot" className="btn secondary">{t('foot.room.leave')}</Link>
    </div>
  );
  const timer = phase.kind === 'answering' && <Timer until={phase.endsAt - offset} onEnd={refresh} />;

  if (shared)
    return (
      <WithDb id={id}>
        {(db) => (
          <>
            <GameBar icon={id} title={t(`game.${id}`)} subtitle={title} />
            <main className="fam foot" data-testid={`${id}-${closed ? 'end' : 'play'}`}>
              {alert}
              <div className="foot-room-top">{timer}</div>
              <Together key={key} db={db} state={state} closed={closed} post={post} end={end} />
            </main>
          </>
        )}
      </WithDb>
    );

  const [first, second] = state.ranking;
  const tie = first && second && first.score === second.score;
  const top = (
    <div className="foot-room-top">
      {alert}
      {timer}
      {closed && first && first.score > 0 && <p className="lead" data-testid="multi-winner">{t('multi.winner', { name: first.name })}{tie && ` ${t('foot.room.tie')}`}</p>}
      <ol className="mp-ranking" data-testid="multi-ranking">
        {state.ranking.map((r) => (
          <li key={r.playerId} className={r.playerId === state.me ? 'me' : undefined}>{r.name} <strong>{r.score}</strong>{r.done && !closed && <span aria-label={t('foot.room.done')}> ✓</span>}</li>
        ))}
      </ol>
      {now?.done && !closed && <p className="fam-status" role="status">{t('foot.room.wait')}</p>}
      {end}
    </div>
  );
  const room: Room = { key, seed: foot.seed!, lang: foot.lang, title, closed, top, onScore };
  return (
    <RoomContext.Provider value={room}>
      <FootGame key={key} id={foot.game} />
    </RoomContext.Provider>
  );
}

type T = ReturnType<typeof useT>[0];
/** Phrase du jeu tel qu'il se jouera à ce nombre. */
function describe(t: T, game: RoomGame, players: number): string {
  const id = `foot-${game}`;
  const group = isShared(game, players) && FOOT_GROUP.find((g) => g.id === id)?.desc;
  return t(group || `game.${id}.desc`);
}

function Lobby({ state, alert, post }: { state: RoomState; alert: ReactNode; post: Props['post'] }) {
  const [t] = useT();
  const { code, isHost, players } = state;
  const foot = state.foot!;
  // Le choix s'affiche tout de suite ; le départ attend que le serveur l'ait.
  const [want, setWant] = useState<{ game: RoomGame; minutes: number } | null>(null);
  const { game, minutes } = want ?? foot;
  const setup = async (next: { game: RoomGame; minutes: number }): Promise<void> => {
    setWant(next);
    if (!(await post('foot', { do: 'setup', ...next }))) setWant(null);
  };
  useEffect(() => {
    if (want && want.game === foot.game && want.minutes === foot.minutes) setWant(null);
  }, [want, foot.game, foot.minutes]);
  const no = !canStart(game, players.length);
  const [min, max] = SHARED[game] ?? [0, 0];
  const mode = isShared(game, players.length) ? 'foot.room.shared' : 'foot.room.same';
  return (
    <>
      <GameBar icon="multi" title={t('multi.room', { code })} subtitle={t('multi.online')} />
      <main className="foot-lobby" data-testid="multi-lobby">
        <section>
          {alert}
          <p className="muted">{t('multi.code')}</p>
          <h1 className="room-code">{code}</h1>
          <ShareButton text={t('multi.invite.text', { site: 'FootyBrain', code, url: `${window.location.origin}/foot/salon/${code}` })} label={t('multi.invite')} className="secondary" />
          <h2>{t('multi.players', { n: players.length })}</h2>
          <ul className="found-list" data-testid="multi-players">
            {players.map((p) => <li key={p.id} className="sheet-chip">{p.name}{p.id === state.me ? t('multi.you') : ''}</li>)}
          </ul>
        </section>
        <section>
          <div className="foot-room-pick">
            <GameArt id={`foot-${game}`} />
            <div>
              <h2>{t(`game.foot-${game}`)}</h2>
              <p>{describe(t, game, players.length)}</p>
              <p>{no && min < max ? t('foot.room.need', { min, max }) : t(no ? 'foot.room.two' : mode)}</p>
            </div>
          </div>
          {isHost ? (
            <>
              <div className="foot-room-minutes" role="radiogroup" aria-label={t('foot.room.minutes')}>
                <span>{t('foot.room.minutes')}</span>
                {FOOT_MINUTES.map((m) => (
                  <button key={m} type="button" role="radio" aria-checked={m === minutes} className={`choice${m === minutes ? ' on' : ''}`} onClick={() => void setup({ game, minutes: m })}>{m} min</button>
                ))}
              </div>
              <div className="foot-room-games" role="radiogroup" aria-label={t('foot.room.game')}>
                {FOOT_ROOM.map((g) => (
                  <button key={g} type="button" role="radio" aria-checked={g === game} className={`choice${g === game ? ' on' : ''}`} onClick={() => void setup({ game: g, minutes: g === 'draft' ? 20 : minutes })} data-testid={`room-${g}`}>
                    {t(`game.foot-${g}`)}
                  </button>
                ))}
              </div>
              <div className="foot-bottom">
                <button type="button" className="big" disabled={want !== null || no} onClick={() => void post('start', {})} data-testid="multi-start">{t('multi.start')}</button>
              </div>
            </>
          ) : (
            <p className="fam-status" role="status">{t('multi.waiting')}</p>
          )}
        </section>
      </main>
    </>
  );
}

// ── Une seule partie pour tous, chacun son tour ──

interface Shared<G> {
  create(db: Db, names: string[], rng: Rng): G;
  isOver(g: G): boolean;
  Table: ComponentType<Table<G>>;
}
const shared = <G,>(s: Shared<G>): Shared<{ turn: number }> => s as unknown as Shared<{ turn: number }>;
const TABLES: Partial<Record<RoomGame, Shared<{ turn: number }>>> = {
  morpion: shared<morpion.Game>({ create: morpion.createGame, isOver: morpion.isOver, Table: MorpionTable }),
  loto: shared<loto.Game>({ create: loto.createGame, isOver: loto.isOver, Table: LotoTable }),
  passe: shared<passe.Duel>({ create: passe.createDuel, isOver: passe.isDuelOver, Table: PasseTable }),
  bombe: shared<bombe.Game>({ create: bombe.createGame, isOver: bombe.isOver, Table: BombeTable }),
  encheres: shared<encheres.Game>({ create: encheres.createGame, isOver: encheres.isOver, Table: EncheresTable }),
  infiltre: shared<infiltre.Game>({ create: infiltre.createGame, isOver: infiltre.isOver, Table: InfiltreTable }),
  draft: shared<draft.Game>({ create: draft.createGame, isOver: draft.isOver, Table: DraftTable }),
};

function Together({ db, state, closed, post, end }: { db: Db; state: RoomState; closed: boolean; post: Props['post']; end: ReactNode }) {
  const [t] = useT();
  const { players, me } = state;
  const { game: id, seed, board } = state.foot!;
  const { create, isOver, Table } = TABLES[id]!;
  const start = useMemo(() => ({ move: 0, game: create(db, players.map((p) => p.name), mulberry32(seed!)) }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const server = (board as { move: number; game: { turn: number } } | null) ?? start;
  // Notre coup s'affiche avant la réponse du serveur ; refusé, il s'efface.
  const [local, setLocal] = useState<typeof start | null>(null);
  const { move, game } = local && local.move > server.move ? local : server;
  const mine = players[game.turn]?.id === me;
  // Plusieurs coups de suite (Enchères) partent l'un après l'autre : le serveur les veut dans l'ordre.
  const sent = useRef<Promise<unknown>>(Promise.resolve());
  const play = async (next: { turn: number }): Promise<void> => {
    setLocal({ move: move + 1, game: next });
    const mail = sent.current.then(() => post('foot', { do: 'board', move: move + 1, turn: next.turn, game: next, over: isOver(next) }));
    sent.current = mail;
    if (!(await mail)) setLocal(null);
  };
  return (
    <>
      {!closed && !isOver(game) && <p className={`foot-room-turn${mine ? ' on' : ''}`} role="status">{t(mine ? 'foot.room.you' : 'foot.room.other', { name: players[game.turn]?.name ?? '' })}</p>}
      <Table db={db} game={game} setGame={(g) => void play(g)} end={end} watch={!mine} me={players.findIndex((p) => p.id === me)} closed={closed} />
    </>
  );
}
