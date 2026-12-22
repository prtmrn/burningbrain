// Multijoueur — un salon entier via les routes, sur le stockage mémoire : les ids
// secrets ne sortent jamais, et une rafale de lectures ne coûte qu'un passage.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from '../src/app/api/multi/rooms/[code]/route';
import { createRoom, flagAnswer, joinRoom, startRoom, submitAnswer, voteFlag } from '../src/server/multi/room';
import * as kvModule from '../src/server/multi/kv';

const ORIGIN = 'http://salon.test';
const read = (path: string): string => readFileSync(join(__dirname, '..', 'public', path), 'utf8');

async function state(code: string, player: string): Promise<{ raw: string; json: any }> {
  const res = await GET(new Request(`${ORIGIN}/api/multi/rooms/${code}?player=${player}`), { params: Promise.resolve({ code }) });
  const raw = await res.text();
  return { raw, json: JSON.parse(raw) };
}

describe('salon multijoueur', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: 1_000_000 });
    vi.stubGlobal('fetch', async (url: string) => new Response(read(new URL(url).pathname)));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  async function playing(): Promise<{ code: string; host: string; guest: string }> {
    const { code, playerId: host } = await createRoom({ name: 'Ana', lang: 'fr', theme: 'general', rounds: 3, roundSec: 30, origin: ORIGIN });
    const joined = await joinRoom(code, 'Bob');
    if ('error' in joined) throw new Error(joined.error);
    expect(await startRoom(code, host, ORIGIN)).toEqual({ ok: true });
    vi.setSystemTime(Date.now() + 5_000 + 3_000 + 500); // compte à rebours, aperçu, puis saisie
    return { code, host, guest: joined.playerId };
  }

  it("n'envoie jamais les ids secrets, et chacun se reconnaît à son id public", async () => {
    const { code, host, guest } = await playing();
    expect(await submitAnswer(code, guest, 'zzzxqy', ORIGIN)).toEqual({ kind: 'rejected' });
    expect(await flagAnswer(code, guest, 'zzzxqy')).toHaveProperty('ok', true);

    const seen = await state(code, host);
    expect(seen.raw).not.toContain(host);
    expect(seen.raw).not.toContain(guest);
    expect(seen.json.isHost).toBe(true);
    expect(seen.json.players.find((p: any) => p.id === seen.json.me).name).toBe('Ana');

    // L'id public d'un autre joueur ne permet pas d'agir à sa place.
    const bob = seen.json.players.find((p: any) => p.name === 'Bob').id;
    expect(await submitAnswer(code, bob, 'x', ORIGIN)).toEqual({ kind: 'unknown' });
    expect(await voteFlag(code, bob, seen.json.flags[0].id, true)).toHaveProperty('error');
  });

  it('un signalement accepté crédite une seule fois', async () => {
    const { code, host, guest } = await playing();
    await flagAnswer(code, guest, 'zzzxqy');
    const flag = (await state(code, host)).json.flags[0];
    expect(await voteFlag(code, host, flag.id, true)).toEqual({ ok: true });
    for (let i = 0; i < 3; i++) {
      vi.setSystemTime(Date.now() + 1_000);
      const { json } = await state(code, guest);
      expect(json.ranking.find((r: any) => r.playerId === json.me).score).toBe(25);
    }
  });

  it('dix lectures simultanées ne lisent le stockage qu\'une fois', async () => {
    const { code, host } = await playing();
    const cmd = vi.fn(kvModule.getKv().cmd);
    vi.spyOn(kvModule, 'getKv').mockReturnValue({ cmd });
    await Promise.all(Array.from({ length: 10 }, () => state(code, host)));
    expect(cmd.mock.calls.length).toBeLessThanOrEqual(5);
  });
});
