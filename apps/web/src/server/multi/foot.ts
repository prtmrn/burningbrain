// ─────────────────────────────────────────────────────────────
// server/multi/foot.ts — salons FootyBrain. Tout le monde reçoit la même graine,
// donc la même partie, et y joue sur son appareil : le serveur garde les points.
// Les jeux à tours (Morpion, Bombe, Draft…) partagent une seule partie, que le serveur garde aussi.
// shortcut: points et grille calculés chez le joueur (la base y est déjà), à juger ici si des salons publics arrivent
// ─────────────────────────────────────────────────────────────
import { FOOT_ROOM, FOOT_MINUTES, canStart, isShared, type RoomGame } from '../../foot/list';
import { getKv, hgetallJson, ROOM_TTL_S, type Kv } from './kv';
import { COUNTDOWN_MS, phaseAt } from './phase';
import { answersKey, forget, getMeta, getPlayers, openRoom, rand, saveMeta, type PlayerRec, type RoomMeta } from './room';

export interface FootRoom {
  game: RoomGame;
  minutes: number;
  seed: number;
  /** Langue de l'hôte : certains tirages en dépendent (le mot du Nom). */
  lang: string;
  /** Partie commune après `move` coups ; `turn` : place du joueur attendu. */
  board: { move: number; turn: number; game: unknown } | null;
}

/** Points d'un joueur : même forme utile que les autres réponses (`playerId`, `score`), pour le classement commun. */
export interface FootScore {
  playerId: string;
  score: number;
  done: boolean;
  /** Dernier progrès : à égalité, le plus rapide passe devant. */
  at: number;
}

type Result = { ok: true } | { error: string };
const MAX_BOARD = 8_000;
const INVALID = { error: 'Réglages invalides' };

const settings = (minutes: number) => ({ roundSec: minutes * 60, roundMs: minutes * 60_000 });

export function createFootRoom(name: string, lang: string): Promise<{ code: string; playerId: string }> {
  return openRoom(name, lang, { mode: 'foot', theme: 'general', rounds: 1, previewMs: 0, ...settings(10), foot: { game: 'quiz', minutes: 10, seed: 0, lang, board: null } });
}

/** L'hôte choisit le jeu et la durée, en salle d'attente. */
export async function setupFoot(code: string, playerId: string, game: unknown, minutes: unknown): Promise<Result> {
  const kv = getKv();
  const meta = await getMeta(kv, code);
  if (!meta?.foot) return { error: 'Salon introuvable' };
  if (meta.hostId !== playerId) return { error: "Seul l'hôte peut lancer la partie" };
  if (meta.startAt !== null) return { error: 'La partie a déjà commencé' };
  if (!FOOT_ROOM.includes(game as never) || !FOOT_MINUTES.includes(minutes as never)) return INVALID;
  await saveMeta(kv, { ...meta, ...settings(minutes as number), foot: { ...meta.foot, game: game as RoomGame, minutes: minutes as number } });
  return { ok: true };
}

/** Appelé par `startRoom`, qui a déjà vérifié l'hôte. */
export async function startFoot(kv: Kv, meta: RoomMeta, players: PlayerRec[]): Promise<Result> {
  if (!canStart(meta.foot!.game, players.length)) return { error: 'Nombre de joueurs impossible pour ce jeu' };
  await saveMeta(kv, { ...meta, startAt: Date.now() + COUNTDOWN_MS, foot: { ...meta.foot!, seed: Math.floor(rand() * 4294967296), board: null } });
  return { ok: true };
}

export const footScores = (kv: Kv, code: string): Promise<Record<string, FootScore>> => hgetallJson<FootScore>(kv, answersKey(code));

/** L'hôte d'abord, puis par ordre stable : les places sont les mêmes sur tous les écrans. */
export const seats = (meta: RoomMeta, players: PlayerRec[]): PlayerRec[] =>
  [...players].sort((a, b) => Number(b.id === meta.hostId) - Number(a.id === meta.hostId) || (a.id < b.id ? -1 : 1));

/** Un joueur envoie ses points ; la partie s'arrête quand tous ont fini. */
export async function reportScore(code: string, playerId: string, score: unknown, done: unknown): Promise<Result> {
  if (!Number.isInteger(score) || (score as number) < 0 || (score as number) > 1000) return INVALID;
  const kv = getKv();
  const meta = await getMeta(kv, code);
  if (!meta?.foot) return { error: 'Salon introuvable' };
  const players = await getPlayers(kv, meta.code);
  if (!players.some((p) => p.id === playerId)) return { error: 'Joueur inconnu' };
  if (phaseAt(meta, Date.now()).kind !== 'answering') return { error: 'La partie est terminée' };
  const before = (await footScores(kv, meta.code))[playerId];
  // Une partie finie ne se rejoue pas ; un envoi répété ne change pas l'heure.
  if (before?.done || (before?.score === score && done !== true)) return { ok: true };
  const rec: FootScore = { playerId, score: score as number, done: done === true, at: before && before.score === score ? before.at : Date.now() };
  await kv.cmd(['HSET', answersKey(meta.code), playerId, JSON.stringify(rec)]);
  await kv.cmd(['EXPIRE', answersKey(meta.code), ROOM_TTL_S]);
  forget(meta.code);
  if (rec.done) {
    const all = await footScores(kv, meta.code);
    if (players.every((p) => all[p.id]?.done)) await saveMeta(kv, { ...meta, endedAt: Date.now() });
  }
  return { ok: true };
}

/** Un coup sur la partie commune : refusé s'il ne suit pas le dernier connu, ou si ce n'est pas à ce joueur. */
export async function playBoard(code: string, playerId: string, { move, turn, game, over }: Record<string, unknown>): Promise<Result> {
  const kv = getKv();
  const meta = await getMeta(kv, code);
  if (!meta?.foot) return { error: 'Salon introuvable' };
  const players = seats(meta, await getPlayers(kv, meta.code));
  if (!isShared(meta.foot.game, players.length) || !players[turn as number] || typeof game !== 'object' || game === null || JSON.stringify(game).length > MAX_BOARD) return INVALID;
  if (phaseAt(meta, Date.now()).kind !== 'answering') return { error: 'La partie est terminée' };
  // Avant le premier coup, le serveur ne sait pas qui commence : le tirage est fait par les téléphones, le même pour tous.
  const last = meta.foot.board;
  if (move !== (last?.move ?? 0) + 1 || (last && players[last.turn]!.id !== playerId)) return { error: "Ce n'est pas ton tour" };
  await saveMeta(kv, { ...meta, endedAt: over === true ? Date.now() : null, foot: { ...meta.foot, board: { move, turn: turn as number, game } } });
  return { ok: true };
}
