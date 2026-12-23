'use client';

// ─────────────────────────────────────────────────────────────
// Mystere.tsx — Mot mystère : proposer des mots, se laisser guider par leur
// proximité de sens. Les rangs du mot caché sont téléchargés à l'ouverture.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState, type FormEvent } from 'react';
import { GameBar } from './GameBar';
import { ShareButton } from './ShareButton';
import { resetLabel } from './GamePlay';
import { usePuzzle } from '../hooks/usePuzzle';
import { useT, type Lang } from '../i18n';
import { mystereStore } from '../state/puzzle-store';
import { SECRETS, createGame, dailyGame, found, guess, heat, hint, hints, isOver, lexicon, tries, type Lexicon } from '../mystere/game';

const file = async (lang: Lang, name: string | number): Promise<string> => {
  const r = await fetch(`/content/mystere/${lang}/${name}.txt`);
  if (!r.ok) throw new Error(String(r.status));
  return r.text();
};

export function Mystere() {
  const [t, lang] = useT();
  const puzzle = usePuzzle(mystereStore, lang, {
    daily: (day) => dailyGame(lang, day),
    free: () => createGame(Math.floor(Math.random() * SECRETS[lang])),
    isOver,
  });
  const secret = puzzle?.game.secret;
  const id = `${lang}-${secret}`;
  const [loaded, setLoaded] = useState<{ id: string; lex: Lexicon | null } | null>(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<{ word: string; why: 'unknown' | 'already' } | null>(null);

  useEffect(() => {
    if (secret === undefined) return;
    let live = true;
    Promise.all([file(lang, secret), file(lang, 'mots')]).then(
      ([near, words]) => live && setLoaded({ id, lex: lexicon(near, words) }),
      () => live && setLoaded({ id, lex: null }),
    );
    return () => {
      live = false;
    };
  }, [id, lang, secret]);

  if (!puzzle) return null;
  const { game, free, day, setGame } = puzzle;
  const lex = loaded?.id === id ? loaded.lex : undefined;
  const last = game.guesses.at(-1);
  const sorted = [...game.guesses].sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity) || 0);
  const submit = (e: FormEvent): void => {
    e.preventDefault();
    if (!lex) return;
    const r = guess(game, lex, draft);
    setError(r.error ? { word: draft.trim(), why: r.error } : null);
    if (r.error !== 'unknown') setDraft('');
    if (!r.error) setGame(r.game);
  };
  const score = found(game) ? t('mystere.score', { n: tries(game), hints: hints(game) }) : t('mystere.lost');
  const row = (g: (typeof sorted)[number]) => (
    <li key={g.word} className={`${heat(g.rank)}${g === last ? ' last' : ''}`}>
      <span>{g.word}{g.hint && <small> {t('mystere.hinted')}</small>}</span>
      <span>{t(`mystere.${heat(g.rank)}`)}{g.rank ? ` · ${g.rank}` : ''}</span>
    </li>
  );

  return (
    <>
      <GameBar icon="mystere" title={t('game.mystere')} subtitle={free ? t('fam.free') : t('fam.day', { day })} />
      {lex === undefined || lex === null ? (
        <main className="fam"><p className="fam-status" role="status">{t(lex === null ? 'express.error' : 'express.loading')}</p></main>
      ) : isOver(game) ? (
        <main className="fam" data-testid="mystere-end">
          <p className="lead">{t('mystere.was')}</p>
          <h1 className="tp-answer">{lex.near[0]}</h1>
          <p className="fam-status"><strong>{score}</strong></p>
          <p className="fam-status">{t('mystere.near', { words: lex.near.slice(1, 9).join(', ') })}</p>
          {!free && <p className="fam-status">{resetLabel(Date.now(), lang)}</p>}
          <div className="fam-actions">
            {!free && <ShareButton text={`${t('game.mystere')} · ${t('fam.day', { day })}\n${score}\n${window.location.origin}/mystere`} />}
            <button type="button" className={free ? '' : 'secondary'} onClick={() => { setError(null); puzzle.next(); }} data-testid="mystere-again">{t('env.again')}</button>
          </div>
        </main>
      ) : (
        <main className="fam" data-testid="mystere-play">
          <h1>{t('mystere.lead')}</h1>
          <form onSubmit={submit}>
            <div className="answer-row">
              <input type="text" value={draft} maxLength={30} autoFocus autoComplete="off" autoCapitalize="none" onChange={(e) => setDraft(e.target.value)} placeholder={t('mystere.placeholder')} aria-label={t('mystere.placeholder')} data-testid="mystere-input" />
              <button type="submit" className="answer-submit" disabled={draft.trim() === ''}>{t('fam.submit')}</button>
            </div>
          </form>
          <p className="fam-status" role="status" data-testid="mystere-status">{error ? t(`mystere.${error.why}`, { word: error.word }) : last ? <><strong>{last.word}</strong> : {t(`mystere.say.${heat(last.rank)}`)}</> : t('mystere.how')}</p>
          <ol className="mys-list">{sorted.map(row)}</ol>
          <div className="fam-actions">
            <button type="button" className="secondary" onClick={() => { setError(null); setDraft(''); setGame(hint(game, lex)); }} data-testid="mystere-hint">{t('mystere.hint')}</button>
            <button type="button" className="secondary" onClick={() => window.confirm(t('mystere.giveUp.confirm')) && setGame({ ...game, gaveUp: true })} data-testid="mystere-give-up">{t('mystere.giveUp')}</button>
          </div>
        </main>
      )}
    </>
  );
}
