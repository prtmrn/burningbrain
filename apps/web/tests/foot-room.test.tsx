// @vitest-environment jsdom
// Salons FootyBrain : réglages, points, partie commune ; et chaque jeu tient dans un salon, même arrêté au début.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { mulberry32 } from '@hotbrain/engine';
import { GET } from '../src/app/api/multi/rooms/[code]/route';
import { POST } from '../src/app/api/multi/rooms/[code]/foot/route';
import { joinRoom, replayRoom, startRoom } from '../src/server/multi/room';
import { createFootRoom } from '../src/server/multi/foot';
import { buildDb } from '../src/foot/db';
import { FOOT_SOLO, isShared } from '../src/foot/list';
import * as loto from '../src/foot/loto';
import { RoomContext, type Room } from '../src/components/foot/Shell';
import { FootGame } from '../src/components/foot/FootGame';

vi.mock('next/navigation', () => ({ usePathname: () => '/foot/salon/AAAAA', useRouter: () => ({}) }));
const raw = readFileSync(join(process.cwd(), 'public/content/foot/players.v1.json'), 'utf8');
const db = buildDb(JSON.parse(raw));

const params = (code: string) => ({ params: Promise.resolve({ code }) });
const state = async (code: string, id: string): Promise<any> => (await GET(new Request(`http://salon.test/x?player=${id}`), params(code))).json();
const post = async (code: string, playerId: string, body: object): Promise<any> => (await POST(new Request('http://salon.test/x', { method: 'POST', body: JSON.stringify({ playerId, ...body }) }), params(code))).json();
const later = (ms: number): void => void vi.setSystemTime(Date.now() + ms);

describe('serveur', () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ['Date'], now: 1_000_000 }));
  afterEach(() => void vi.useRealTimers());

  async function room(game: string): Promise<{ code: string; host: string; guest: string }> {
    const { code, playerId: host } = await createFootRoom('Ana', 'fr');
    const joined = await joinRoom(code, 'Bob', 'en');
    if ('error' in joined) throw new Error(joined.error);
    expect(await post(code, joined.playerId, { do: 'setup', game, minutes: 3 })).toHaveProperty('error');
    expect(await post(code, host, { do: 'setup', game: 'cameleon', minutes: 3 })).toHaveProperty('error');
    expect(await post(code, host, { do: 'setup', game, minutes: 3 })).toEqual({ ok: true });
    expect((await state(code, host)).foot.seed).toBeNull();
    expect(await startRoom(code, host, '')).toEqual({ ok: true });
    later(5_500);
    return { code, host, guest: joined.playerId };
  }

  it('chacun sa partie : points, égalité au plus rapide, fin quand tous ont fini, puis revanche', async () => {
    const { code, host, guest } = await room('quiz');
    const s = await state(code, host);
    expect([s.phase.kind, typeof s.foot.seed, JSON.stringify(s).includes(guest)]).toEqual(['answering', 'number', false]);
    await post(code, guest, { do: 'score', score: 4, done: false });
    later(2_000);
    await post(code, host, { do: 'score', score: 4, done: true });
    await post(code, host, { do: 'score', score: 10, done: true }); // partie finie : trop tard
    for (const bad of [-1, 1.5, 1e6, '4']) expect(await post(code, guest, { do: 'score', score: bad })).toHaveProperty('error');
    expect((await state(code, host)).ranking.map((r: any) => [r.name, r.score, r.done])).toEqual([['Bob', 4, false], ['Ana', 4, true]]);
    await post(code, guest, { do: 'score', score: 5, done: true });
    expect((await state(code, guest)).phase.kind).toBe('done');
    expect(await replayRoom(code, host)).toEqual({ ok: true });
    const again = await state(code, guest);
    expect([again.phase.kind, again.foot.game, again.ranking.every((r: any) => r.score === 0)]).toEqual(['lobby', 'quiz', true]);
  });

  it('partie commune : celui que le tirage désigne commence, même si ce n’est pas l’hôte', async () => {
    const { code, host, guest } = await room('bombe');
    const g = { turn: 1 };
    expect(await post(code, guest, { do: 'board', move: 2, turn: 1, game: g })).toHaveProperty('error');
    expect(await post(code, guest, { do: 'board', move: 1, turn: 1, game: g })).toEqual({ ok: true });
    expect(await post(code, host, { do: 'board', move: 2, turn: 0, game: g })).toHaveProperty('error');
    expect(await post(code, guest, { do: 'board', move: 2, turn: 0, game: g })).toEqual({ ok: true });
  });

  it('partie commune : chacun son tour, un coup à la fois', async () => {
    const { code, host, guest } = await room('loto');
    const s = await state(code, guest);
    expect(s.players.map((p: any) => p.name)).toEqual(['Ana', 'Bob']);
    let game = loto.createGame(db, ['Ana', 'Bob'], mulberry32(s.foot.seed));
    const move = (n: number) => ({ do: 'board', move: n, turn: game.turn, game, over: loto.isOver(game) });
    game = loto.play(db, game, null);
    expect(await post(code, host, move(1))).toEqual({ ok: true });
    expect(await post(code, host, move(2))).toHaveProperty('error');
    expect(await post(code, guest, move(1))).toHaveProperty('error');
    expect((await state(code, guest)).foot.board.game.turn).toBe(1);
    game = loto.play(db, game, null);
    expect(await post(code, guest, { ...move(2), over: true })).toEqual({ ok: true });
    expect((await state(code, host)).phase.kind).toBe('done');
  });

  it('le Morpion attend deux joueurs', async () => {
    const { code, playerId } = await createFootRoom('Ana', 'fr');
    await post(code, playerId, { do: 'setup', game: 'morpion', minutes: 5 });
    expect(await startRoom(code, playerId, '')).toHaveProperty('error');
    expect([isShared('loto', 4), isShared('loto', 5), isShared('quiz', 2)]).toEqual([true, false, false]);
  });
});

describe('écrans', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    vi.stubGlobal('fetch', async () => new Response(raw));
    vi.stubGlobal('scrollTo', () => undefined);
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });
  it.each(Object.values(FOOT_SOLO).flat())('%s : points envoyés, et réponses montrées si le temps finit', async (id) => {
    const onScore = vi.fn();
    const room = (closed: boolean): Room => ({ key: `AAAAA:7:${id}`, seed: 7, lang: 'fr', title: 'Salon', closed, top: null, onScore });
    const ui = (closed: boolean) => createElement(RoomContext.Provider, { value: room(closed) }, createElement(FootGame, { id }));
    const { rerender } = render(ui(false));
    await screen.findByTestId(`foot-${id}-play`, {}, { timeout: 5_000 });
    await waitFor(() => expect(onScore).toHaveBeenLastCalledWith(0, false));
    rerender(ui(true));
    expect((await screen.findByTestId(`foot-${id}-end`)).textContent).not.toMatch(/undefined|NaN/);
  });
});
