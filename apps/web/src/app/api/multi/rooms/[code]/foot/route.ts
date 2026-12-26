// POST /api/multi/rooms/[code]/foot — salon FootyBrain : réglages de l'hôte, points d'un joueur, coup sur la partie commune.
import { playBoard, reportScore, setupFoot } from '../../../../../../server/multi/foot';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }): Promise<Response> {
  const { code } = await params;
  const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const id = typeof body['playerId'] === 'string' ? body['playerId'] : '';
  const out =
    body['do'] === 'setup' ? await setupFoot(code, id, body['game'], body['minutes'])
    : body['do'] === 'score' ? await reportScore(code, id, body['score'], body['done'])
    : body['do'] === 'board' ? await playBoard(code, id, body)
    : { error: 'Requête invalide' };
  return Response.json(out, { status: 'error' in out ? 400 : 200 });
}
