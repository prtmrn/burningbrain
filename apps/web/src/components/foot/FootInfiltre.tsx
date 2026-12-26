'use client';

// foot/FootInfiltre.tsx — L'Infiltré foot : sur un seul téléphone, les règles de L'Infiltré ; en ligne, chacun écrit ses indices puis vote.
import { useState } from 'react';
import { useT, type Lang } from '../../i18n';
import { FOOT_PAIRS, TOURS, accused, caught, clue, gives, isOver, vote, voting, wordOf, type Game } from '../../foot/infiltre';
import type { Pair } from '../../infiltre/game';
import { Infiltre } from '../Infiltre';
import { PickPlayer } from '../Party';
import type { Table } from './Morpion';

const PAIRS: Record<Lang, readonly Pair[]> = { fr: FOOT_PAIRS, en: FOOT_PAIRS, es: FOOT_PAIRS };
export const FootInfiltre = () => <Infiltre id="foot-infiltre" pairs={PAIRS} />;

export function InfiltreTable({ game, setGame, end, watch, closed, me = 0 }: Table<Game>) {
  const [t] = useT();
  if (isOver(game) || closed) {
    const out = isOver(game) ? accused(game) : null;
    return (
      <>
        <p className="lead">{t('foot.infiltre.was', { name: game.players[game.intruder]! })}</p>
        <h1 className="foot-ask" data-testid="foot-winner">{t(caught(game) && isOver(game) ? 'foot.infiltre.caught' : 'foot.infiltre.free')}</h1>
        {out !== null && out !== game.intruder && <p>{t('foot.infiltre.wrong', { name: game.players[out]! })}</p>}
        <dl className="inf-words">
          <div><dt>{t('foot.infiltre.all')}</dt><dd>{game.words[0]}</dd></div>
          <div><dt>{t('foot.infiltre.his')}</dt><dd>{game.words[1]}</dd></div>
        </dl>
        <ul className="foot-list">
          {game.players.map((n, i) => <li key={i}><span className={`foot-turn seat${i}`}>{n}</span><span>{game.votes[i] != null && t('foot.infiltre.voted', { name: game.players[game.votes[i]!]! })}</span></li>)}
        </ul>
        <Clues game={game} />
        {end}
      </>
    );
  }
  return (
    <>
      <p className="lead">{t('foot.infiltre.yours')}</p>
      <p className="inf-word foot-secret" data-testid="inf-word">{wordOf(game, me)}</p>
      {voting(game) ? <Vote key={game.turn} game={game} setGame={setGame} watch={watch} me={me} /> : <Say key={game.clues.length} game={game} setGame={setGame} watch={watch} />}
      <Clues game={game} />
    </>
  );
}

function Say({ game, setGame, watch }: Pick<Table<Game>, 'game' | 'setGame' | 'watch'>) {
  const [t] = useT();
  const [text, setText] = useState('');
  const bad = gives(game, game.turn, text);
  if (watch) return <p className="fam-status">{t('foot.infiltre.how')}</p>;
  return (
    <form
      className="foot-input"
      onSubmit={(e) => {
        e.preventDefault();
        const next = clue(game, text);
        if (next !== game) setGame(next);
      }}
    >
      <div className="answer-row">
        <input type="text" value={text} maxLength={30} autoFocus autoComplete="off" onChange={(e) => setText(e.target.value)} placeholder={t('foot.infiltre.clue')} aria-label={t('foot.infiltre.clue')} data-testid="foot-clue" />
        <button type="submit" className="answer-submit" disabled={text.trim() === '' || bad}>{t('fam.submit')}</button>
      </div>
      <p className="fam-status" role="status">{t(bad ? 'foot.infiltre.gives' : 'foot.infiltre.how')}</p>
    </form>
  );
}

function Vote({ game, setGame, watch, me }: Pick<Table<Game>, 'game' | 'setGame' | 'watch'> & { me: number }) {
  const [t] = useT();
  const [pick, setPick] = useState<number | null>(null);
  const cast = game.votes.filter((v) => v !== null).length;
  return (
    <>
      <h1 className="foot-ask">{t('foot.infiltre.who')}</h1>
      <p className="fam-status">{t('foot.infiltre.cast', { n: cast, max: game.players.length })}</p>
      {!watch && (
        <>
          <PickPlayer label={t('foot.infiltre.who')} players={game.players} among={game.players.flatMap((_, i) => (i === me ? [] : [i]))} value={pick} onPick={setPick} />
          <button type="button" className="big" disabled={pick === null} onClick={() => pick !== null && setGame(vote(game, pick))} data-testid="foot-vote">{t('foot.infiltre.vote')}</button>
        </>
      )}
    </>
  );
}

/** Une ligne par joueur, ses indices dans l'ordre. */
function Clues({ game }: { game: Game }) {
  return (
    <ul className="foot-list foot-clues" data-testid="foot-clues">
      {game.players.map((n, i) => {
        const said = game.clues.filter((c) => c.player === i).map((c) => c.text);
        return <li key={i}><span className={`foot-turn seat${i}`}>{n}</span><span>{Array.from({ length: TOURS }, (_, k) => said[k] ?? '…').join(', ')}</span></li>;
      })}
    </ul>
  );
}
