// GET /api/multi/rooms/[code]?player=ID — état du salon (phase, classement).
import { publicId, rankingOf, readRoom } from '../../../../../server/multi/room';
import { loadBank } from '../../../../../server/multi/bank';
import { phaseAt } from '../../../../../server/multi/phase';
import { seats, type FootScore } from '../../../../../server/multi/foot';
import { sheetCeiling } from '@hotbrain/engine';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }): Promise<Response> {
  const { code: raw } = await params;
  const code = raw.toUpperCase();
  const url = new URL(req.url);
  const playerId = url.searchParams.get('player') ?? '';
  const room = await readRoom(code);
  if (!room) return Response.json({ error: 'Salon introuvable' }, { status: 404 });
  const { meta, players, answers, flags, passed } = room;
  const now = Date.now();
  const phase = phaseAt(meta, now);
  // Les ids d'origine servent de mot de passe : seuls les ids publics sortent d'ici.
  const pub = (id: string | null | undefined): string | null => (id ? publicId(id) : null);
  if (meta.foot) {
    const { seed, ...foot } = meta.foot;
    const scores = answers as unknown as FootScore[];
    const ranking = players
      .map((p) => {
        const s = scores.find((x) => x.playerId === p.id);
        return { playerId: pub(p.id), name: p.name, score: s?.score ?? 0, done: s?.done === true, at: s?.at ?? 0 };
      })
      .sort((a, b) => b.score - a.score || a.at - b.at);
    return Response.json({
      now, code, theme: meta.theme, rounds: 1, roundSec: meta.roundSec, isHost: playerId === meta.hostId, me: pub(playerId), phase,
      players: seats(meta, players).map((p) => ({ id: pub(p.id), name: p.name })),
      ranking, mode: 'foot', current: null, mine: {}, reveal: null,
      // La graine donne la partie : pas avant le coup d'envoi.
      foot: { ...foot, seed: meta.startAt === null ? null : seed },
    });
  }
  const viewerLang = players.find((p) => p.id === playerId)?.lang ?? 'fr';
  const bank = await loadBank(meta.theme, url.origin, viewerLang);

  const promptOf = (round: number): string => {
    const id = meta.promptIds[round];
    return bank.prompts.find((p) => p.id === id)?.text ?? '';
  };

  const mine: Record<number, { answer: string; tier: string; score: number }> = {};
  for (const a of answers) {
    if (a.playerId === playerId) mine[a.round] = { answer: a.answer, tier: a.tier, score: a.score };
  }

  let current: { round: number; text: string } | null = null;
  if (phase.kind === 'preview' || phase.kind === 'answering') {
    current = { round: phase.round, text: promptOf(phase.round) };
  }
  const pass = phase.kind === 'answering' ? { count: passed.length, mine: passed.includes(playerId) } : null;
  const ranking = rankingOf(players, answers);

  let reveal: { round: number; text: string; entries: { answer: string; tier: string }[] }[] | null = null;
  if (phase.kind === 'done') {
    reveal = meta.promptIds.map((id, round) => {
      const sheet = bank.sheets.get(id);
      return {
        round,
        text: promptOf(round),
        entries: (sheet?.entries ?? []).map((e) => ({ answer: e.answer, tier: e.tier })),
      };
    });
  }

  return Response.json({
    now,
    code,
    theme: meta.theme,
    rounds: meta.rounds,
    roundSec: meta.roundSec,
    previewMs: meta.previewMs,
    roundMs: meta.roundMs,
    isHost: playerId === meta.hostId,
    me: pub(playerId),
    phase,
    players: players.map((p) => ({ id: pub(p.id), name: p.name })),
    mode: meta.mode === 'brain' ? 'brain' : 'hot',
    brainGoal: meta.brainGoal ?? 500,
    showScores: meta.showScores === true,
    goalFirstId: pub(meta.goalFirstId),
    bonusUsedBy: pub(meta.bonusUsedBy),
    bonusUntil: meta.bonusUntil ?? null,
    ceiling: meta.mode === 'brain'
      ? meta.promptIds.reduce((a, id) => {
          const sh = bank.sheets.get(id);
          return a + (sh ? sheetCeiling(sh) : 0);
        }, 0)
      : null,
    winnerId: phase.kind === 'done' ? pub(ranking[0]?.playerId) : null,
    flags: flags.map((f) => ({ id: pub(f.id), round: f.round, name: f.name, input: f.input, status: f.status, yes: Object.values(f.votes).filter(Boolean).length, no: Object.values(f.votes).filter((v) => !v).length, myVote: f.votes[playerId] ?? null, mine: f.playerId === playerId })),
    myAnswers: answers
      .filter((x) => x.playerId === playerId)
      .map((x) => ({ round: x.round, answer: x.answer, tier: x.tier, score: x.score }))
      .sort((x, y) => x.round - y.round),
    ranking: ranking
      .filter((r) => meta.mode !== 'brain' || meta.showScores === true || phase.kind === 'done' || r.playerId === playerId)
      .map((r) => ({ ...r, playerId: pub(r.playerId) })),
    current,
    pass,
    mine,
    reveal,
  });
}
