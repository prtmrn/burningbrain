'use client';

// foot/Onze.tsx — Le Onze de départ : le terrain, puis l'écran d'un poste.
import { useState } from 'react';
import { compare, keyMarks } from '../../foot/letters';
import { TRIES, closed, createOnze, found, guess, lineupOf, onzeOver, points, starters, type Onze as Game } from '../../foot/onze';
import { Keyboard, Letters, SoloGame, type Play, type T } from './Shell';

export function Onze() {
  return (
    <SoloGame<Game>
      id="foot-onze"
      create={(_db, _lang, rng) => createOnze(rng)}
      isOver={onzeOver}
      points={points}
      score={({ t, game }) => t('foot.onze.score', { n: points(game) })}
      pill={({ game }) => `${points(game)}/11`}
      recap={(p) => (
        <>
          <Match {...p} />
          <Pitch {...p} />
          {points(p.game) < 11 && <p className="fam-status">{p.t('foot.onze.dashed')}</p>}
        </>
      )}
    >
      {(p) => <Board {...p} />}
    </SoloGame>
  );
}

function Match({ t, lang, game }: Play<Game>) {
  const l = lineupOf(game);
  const date = new Date(`${l.date}T12:00:00Z`).toLocaleDateString(lang, { dateStyle: 'long', timeZone: 'UTC' });
  return (
    <p className="foot-onze-match">
      <strong>{l.match[lang]}{l.pens && ` (${t('foot.onze.pens', { score: l.pens })})`}</strong>
      <span>{l.event[lang]}, {date}</span>
    </p>
  );
}

function postName(t: T, line: number, lines: number): string {
  return t(`foot.onze.${line === 0 ? 'goalkeeper' : line === 1 ? 'defender' : line === lines - 1 ? 'forward' : 'midfielder'}`);
}

/** Le terrain, attaque en haut. Sans `onPick`, c'est la fin : noms complets. */
function Pitch({ t, game, onPick, last }: Play<Game> & { onPick?(post: number): void; last?: number | null }) {
  const { lines } = lineupOf(game);
  let post = 0;
  const rows = lines.map((line, y) => (
    <div key={y}>
      {line.map((s) => {
        const i = post++;
        const label = postName(t, y, lines.length);
        const done = closed(game, i);
        const look = found(game, i) ? 'good' : done || !onPick ? 'bad' : '';
        if (!onPick || done) return <p key={i} className={look} data-testid="onze-done"><span className="foot-contenu-sr">{label} : </span>{onPick ? s.name : s.full}</p>;
        const tried = game.tries[i]!.length;
        return (
          <button key={i} type="button" className="secondary" autoFocus={i === last} onClick={() => onPick(i)} data-testid="onze-post">
            <span className="foot-contenu-sr">{label}, </span>
            {t('foot.onze.letters', { n: s.secret.length })}
            {tried > 0 && <small>{tried}/{TRIES}</small>}
          </button>
        );
      })}
    </div>
  ));
  return <div className="foot-onze-pitch" role="group" aria-label={t('foot.onze.pitch')}>{rows.reverse()}</div>;
}

function Board(p: Play<Game>) {
  const { t, lang, game, setGame } = p;
  const [post, setPost] = useState<number | null>(null);
  const [last, setLast] = useState<number | null>(null);
  if (post !== null) {
    return <Post {...p} post={post} onClose={() => { setLast(post); setPost(null); }} />;
  }
  const done = last !== null && closed(game, last);
  return (
    <>
      <h1>{t('foot.onze.team', { team: lineupOf(game).team[lang] })}</h1>
      <Match {...p} />
      <Pitch {...p} onPick={setPost} last={last} />
      <p className="fam-status" role="status">{done ? t(found(game, last) ? 'foot.onze.found' : 'foot.onze.missed', { name: starters(game)[last]!.full }) : t('foot.onze.how')}</p>
      <div className="fam-actions foot-bottom">
        <button type="button" className="secondary" onClick={() => window.confirm(t('foot.giveUp.confirm')) && setGame({ ...game, quit: true })}>{t('foot.giveUp')}</button>
      </div>
    </>
  );
}

function Post({ t, lang, game, setGame, post, onClose }: Play<Game> & { post: number; onClose(): void }) {
  const [word, setWord] = useState('');
  const [note, setNote] = useState('');
  const { lines, team } = lineupOf(game);
  const { secret } = starters(game)[post]!;
  const tries = game.tries[post]!;
  const ends = lines.map((_, y) => lines.slice(0, y + 1).flat().length);
  const type = (w: string): void => {
    setWord(w);
    setNote('');
  };
  const enter = (): void => {
    if (word.length < secret.length) return setNote(t('foot.onze.short', { n: secret.length }));
    if (tries.includes(word)) return setNote(t('foot.already'));
    const next = guess(game, post, word);
    type('');
    setGame(next);
    if (closed(next, post)) onClose();
  };
  return (
    <div className="foot-onze-post">
      <h1>{postName(t, ends.findIndex((n) => post < n), lines.length)}, {team[lang]}, {t('foot.onze.letters', { n: secret.length })}</h1>
      <p className="fam-status" role="status">{note || t('foot.onze.try', { n: tries.length + 1, max: TRIES })}</p>
      {Array.from({ length: TRIES }, (_, i) => (
        <Letters key={i} length={secret.length} word={tries[i] ?? (i === tries.length ? word : '')} {...(tries[i] && { marks: compare(tries[i], secret) })} />
      ))}
      <Keyboard marks={keyMarks(tries, secret)} onLetter={(l) => word.length < secret.length && type(word + l)} onDelete={() => type(word.slice(0, -1))} onEnter={enter} />
      <div className="fam-actions foot-bottom">
        <button type="button" className="secondary" onClick={onClose}>{t('foot.onze.back')}</button>
      </div>
    </div>
  );
}
