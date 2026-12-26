// POST /api/multi/rooms — crée un salon (l'appelant en devient l'hôte).
import { isDifficultyChoice, type DifficultyChoice } from '@hotbrain/engine';
import { createRoom } from '../../../../server/multi/room';
import { createFootRoom } from '../../../../server/multi/foot';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const THEMES = ['general', 'geography', 'entertainment', 'history', 'arts-literature', 'science-nature', 'sports-leisure'];

export async function POST(req: Request): Promise<Response> {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: 'Requête invalide' }, { status: 400 });
  const name = typeof body['name'] === 'string' ? body['name'] : '';
  const theme = typeof body['theme'] === 'string' ? body['theme'] : 'general';
  const rounds = Number(body['rounds'] ?? 7);
  const roundSec = Number(body['roundSec'] ?? 30);
  const lang = typeof body['lang'] === 'string' && ['fr', 'en', 'es'].includes(body['lang']) ? body['lang'] : 'fr';
  if (body['mode'] === 'foot') {
    try {
      return Response.json(await createFootRoom(name, lang));
    } catch (e) {
      return Response.json({ error: e instanceof Error ? e.message : 'Erreur' }, { status: 500 });
    }
  }
  const mode = body['mode'] === 'brain' ? 'brain' : 'hot';
  const brainGoal = Number(body['brainGoal'] ?? 500);
  const showScores = body['showScores'] === true;
  const difficulty: DifficultyChoice = isDifficultyChoice(body['difficulty']) ? body['difficulty'] : 'auto';
  if (mode === 'brain' && ![100, 200, 300, 500, 750, 1000].includes(brainGoal)) {
    return Response.json({ error: 'Objectif invalide' }, { status: 400 });
  }
  if (!THEMES.includes(theme)) return Response.json({ error: 'Thème inconnu' }, { status: 400 });
  if (![3, 5, 7, 10].includes(rounds) || ![0, 15, 30, 45, 60].includes(roundSec)) {
    return Response.json({ error: 'Réglages invalides' }, { status: 400 });
  }
  try {
    const out = await createRoom({
      name,
      lang,
      theme,
      rounds,
      roundSec,
      origin: new URL(req.url).origin,
      mode,
      brainGoal,
      showScores,
      difficulty,
    });
    return Response.json(out);
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : 'Erreur' }, { status: 500 });
  }
}
