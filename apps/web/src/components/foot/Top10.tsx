'use client';

// foot/Top10.tsx — Top 10 : la question, la saisie, les cases.
import { useRef, useState, type FormEvent } from 'react';
import { inLang } from '../../foot/db';
import { ERRORS, answer, createTop, listOf, topOver, type Top } from '../../foot/top10';
import { SoloGame, type Play } from './Shell';

export function Top10() {
  return (
    <SoloGame<Top>
      id="foot-top10"
      create={(_db, _lang, rng) => createTop(rng)}
      isOver={topOver}
      points={(g) => g.found.length}
      score={({ t, game }) => t('foot.top10.score', { n: game.found.length, max: listOf(game).items.length })}
      pill={({ game }) => `${game.found.length}/${listOf(game).items.length}`}
      recap={(p) => (
        <>
          <p className="lead">{listOf(p.game).question[p.lang]}</p>
          <Cells {...p} all />
          {p.game.found.length < listOf(p.game).items.length && <p className="fam-status">{p.t('foot.top10.missed')}</p>}
        </>
      )}
    >
      {(p) => <Board {...p} />}
    </SoloGame>
  );
}

function Cells({ t, lang, game, all = false }: Play<Top> & { all?: boolean }) {
  return (
    <ol className="foot-top10" aria-label={t('foot.top10.list')}>
      {listOf(game).items.map((it, i) => {
        const has = game.found.includes(i);
        return (
          <li key={i} className={has ? 'good' : all ? 'bad' : ''} data-testid="top10-cell">
            {it.hint && <small>{it.hint}</small>}
            {has || all ? <strong>{inLang(it.name, lang)}</strong> : <><span className="foot-contenu-sr">{t('foot.top10.hidden')}</span><span aria-hidden="true">?</span></>}
          </li>
        );
      })}
    </ol>
  );
}

function Board(p: Play<Top>) {
  const { db, t, lang, game, setGame } = p;
  const [text, setText] = useState('');
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const { question, kind, items } = listOf(game);
  const left = ERRORS - game.wrong.length;
  const submit = (e: FormEvent): void => {
    e.preventDefault();
    const typed = text.trim();
    if (!typed) return;
    const r = answer(db, game, typed);
    const name = r.item === undefined ? typed : inLang(items[r.item]!.name, lang);
    setNote({ ok: r.verdict !== 'wrong', text: t(r.verdict === 'already' ? 'foot.already' : `foot.top10.${r.verdict}`, { name }) });
    // Un nom inconnu reste dans la case : il n'y a souvent qu'une lettre à corriger.
    if (r.verdict !== 'unknown') setText('');
    input.current?.focus();
    setGame(r.game);
  };
  return (
    <>
      <h1>{question[lang]}</h1>
      <form className="answer-row foot-input" onSubmit={submit}>
        <input ref={input} type="text" value={text} maxLength={40} autoFocus autoComplete="off" autoCorrect="off" spellCheck={false} onChange={(e) => setText(e.target.value)} placeholder={t(`foot.top10.${kind}`)} aria-label={t(`foot.top10.${kind}`)} data-testid="top10-input" />
        <button type="submit" className="answer-submit" disabled={!text.trim()}>{t('fam.submit')}</button>
      </form>
      <p className="fam-status" role="status" data-testid="top10-note">
        {note && <strong className={note.ok ? undefined : 'wrong'}>{note.text} </strong>}
        {t(left === 1 ? 'fam.left.one' : 'fam.left', { n: left })}
      </p>
      <Cells {...p} />
      <div className="fam-actions foot-bottom">
        <button type="button" className="secondary" onClick={() => window.confirm(t('foot.giveUp.confirm')) && setGame({ ...game, quit: true })}>{t('foot.giveUp')}</button>
      </div>
    </>
  );
}
