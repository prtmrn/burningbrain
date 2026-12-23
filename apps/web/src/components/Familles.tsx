'use client';

// ─────────────────────────────────────────────────────────────
// Familles.tsx — Les Familles : la grille du jour (/familles) ou une grille
// au hasard (/familles?libre=1). La partie en cours survit au rechargement.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';
import { dayNumber, fisherYatesShuffle } from '@hotbrain/engine';
import { hotbrainConfig } from '../config';
import { GameBar } from './GameBar';
import { ShareButton } from './ShareButton';
import { resetLabel } from './GamePlay';
import { useT, type Lang } from '../i18n';
import { POOL } from '../familles/pool';
import { MAX_MISTAKES, buildPuzzle, dailyPuzzle, isOver, isWon, newGame, remaining, submit, type Family, type Game, type Outcome } from '../familles/game';
import { loadFamilles, saveFamilles, type FamillesSave } from '../state/familles-store';

const freeGame = (lang: Lang): Game => newGame(buildPuzzle(POOL[lang], Math.random));

export function Familles() {
  const [t, lang] = useT();
  const [save, setSave] = useState<FamillesSave | null>(null);
  const [free, setFree] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [last, setLast] = useState<{ outcome: Outcome; n: number } | null>(null);
  const day = dayNumber(Date.now(), hotbrainConfig);

  // Reprend la grille en cours dans cette langue, ou en prépare une.
  useEffect(() => {
    const s = loadFamilles();
    const wantsFree = new URLSearchParams(window.location.search).has('libre');
    const daily = s.daily[lang]?.day === day ? s.daily[lang] : { day, game: newGame(dailyPuzzle(POOL[lang], day)) };
    const current = s.free[lang];
    setFree(wantsFree);
    setPicked([]);
    setLast(null);
    setSave({
      daily: { ...s.daily, [lang]: daily },
      free: wantsFree && (!current || isOver(current)) ? { ...s.free, [lang]: freeGame(lang) } : s.free,
    });
    // `day` n'est lu qu'à l'ouverture : passer minuit ne retire pas la grille en cours.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  useEffect(() => {
    if (save) saveFamilles(save);
  }, [save]);

  const game = free ? save?.free[lang] : save?.daily[lang]?.game;
  if (!save || !game) return null;

  const setGame = (g: Game): void =>
    setSave(free ? { ...save, free: { ...save.free, [lang]: g } } : { ...save, daily: { ...save.daily, [lang]: { ...save.daily[lang]!, game: g } } });
  const toggle = (w: string): void => {
    setLast(null);
    setPicked(picked.includes(w) ? picked.filter((p) => p !== w) : picked.length < 4 ? [...picked, w] : picked);
  };
  const check = (): void => {
    const r = submit(game, picked);
    setGame(r.game);
    setLast({ outcome: r.outcome, n: (last?.n ?? 0) + 1 });
    if (r.outcome === 'found' || isOver(r.game)) setPicked([]);
  };
  const next = (): void => {
    window.history.replaceState(null, '', '/familles?libre=1');
    setSave({ ...save, free: { ...save.free, [lang]: freeGame(lang) } });
    setFree(true);
    setPicked([]);
    setLast(null);
  };

  const over = isOver(game);
  const won = isWon(game);
  const found = game.found.map((l) => game.puzzle.groups[l - 1]!);
  const left = MAX_MISTAKES - game.missed.length;
  const dayShown = save.daily[lang]!.day;
  const message = last && last.outcome !== 'found' ? t(`fam.${last.outcome}`) : '';

  return (
    <>
      <GameBar icon="familles" title={t('fam.title')} subtitle={free ? t('fam.free') : t('fam.day', { day: dayShown })} />
      <main className="fam" data-testid={over ? 'fam-end' : 'fam-play'}>
        <h1>{over ? t(won ? 'fam.won' : 'fam.lost') : t('fam.lead')}</h1>
        {found.map((f) => (
          <Band key={f.level} family={f} />
        ))}
        {over && !won && (
          <>
            <p className="fam-status">{t('fam.missing')}</p>
            {game.puzzle.groups.filter((f) => !game.found.includes(f.level)).map((f) => (
              <Band key={f.level} family={f} missed />
            ))}
          </>
        )}
        {!over && (
          <>
            <div key={last && last.outcome !== 'found' ? last.n : 0} className={`fam-grid${message ? ' shake' : ''}`} lang={lang} role="group" aria-label={t('fam.lead')}>
              {remaining(game).map((w) => (
                <button key={w} type="button" className={`tile${picked.includes(w) ? ' on' : ''}${sizeOf(w)}`} aria-pressed={picked.includes(w)} disabled={picked.length === 4 && !picked.includes(w)} onClick={() => toggle(w)}>
                  {w}
                </button>
              ))}
            </div>
            <p className="fam-status" role="status" data-testid="fam-status">
              {message && <strong>{message} </strong>}
              {t(left === 1 ? 'fam.left.one' : 'fam.left', { n: left })}
            </p>
            <div className="fam-actions">
              <button type="button" className="secondary" onClick={() => setGame({ ...game, puzzle: { ...game.puzzle, words: fisherYatesShuffle(game.puzzle.words, Math.random) } })}>{t('fam.shuffle')}</button>
              <button type="button" className="secondary" disabled={picked.length === 0} onClick={() => { setPicked([]); setLast(null); }}>{t('fam.clear')}</button>
              <button type="button" disabled={picked.length !== 4} onClick={check} data-testid="fam-submit">{t('fam.submit')}</button>
            </div>
          </>
        )}
        {over && (
          <>
            <p className="fam-status" role="status">
              {t('fam.score', { found: found.length, missed: game.missed.length })}
              {!free && <> {resetLabel(Date.now(), lang)}</>}
            </p>
            <div className="fam-actions">
              {!free && (
                <ShareButton text={`${t('fam.title')} · ${t('fam.day', { day: dayShown })}\n${t('fam.score', { found: found.length, missed: game.missed.length })}\n${window.location.origin}/familles`} />
              )}
              <button type="button" className={free ? '' : 'secondary'} onClick={next} data-testid="fam-next">{t('fam.next')}</button>
            </div>
          </>
        )}
      </main>
    </>
  );
}

/** Taille du texte selon le mot le plus long, pour que tout tienne sur téléphone. */
function sizeOf(w: string): string {
  const longest = Math.max(...w.split(/[ -]/).map((p) => p.length));
  return longest >= 11 ? ' xs' : longest >= 9 ? ' sm' : '';
}

function Band({ family, missed = false }: { family: Family; missed?: boolean }) {
  return (
    <section className={`fam-band l${family.level}${missed ? ' missed' : ''}`} data-testid="fam-band">
      <h2>{family.title}</h2>
      <p>{family.words.join(', ')}</p>
    </section>
  );
}
