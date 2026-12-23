'use client';

// ─────────────────────────────────────────────────────────────
// Loup.tsx — Loup-garou sans meneur. La nuit, chacun reçoit le téléphone et
// touche un nom, villageois compris : le même geste pour tous.
// ─────────────────────────────────────────────────────────────
import { useState } from 'react';
import { Party, Pass, PickPlayer } from './Party';
import { useT } from '../i18n';
import { MAX_PLAYERS, MIN_PLAYERS, act, alive, banish, createGame, next, targets, type Game } from '../loup/game';

export function Loup() {
  const [t] = useT();
  return (
    <Party<Game>
      id="loup"
      min={MIN_PLAYERS}
      max={MAX_PLAYERS}
      rules={5}
      create={(names, seen) => ({ game: createGame(names), seen })}
      isOver={(g) => g.phase === 'end'}
      step={(g) => (g.phase === 'night' ? `night-${g.turn}` : g.phase)}
      round={(g) => t('loup.night', { n: g.night })}
    >
      {({ game, setGame, end }) => {
        const names = game.players.map((p) => p.name);
        const last = game.last === null ? null : game.players[game.last]!;
        const onNext = <button type="button" className="big" onClick={() => setGame(next(game))} data-testid="loup-next">{t('inf.next')}</button>;
        switch (game.phase) {
          case 'night':
            return (
              <Pass key={`${game.night}-${game.turn}`} name={names[game.turn]!} show={t('loup.show')}>
                <Night game={game} onAct={(i) => setGame(act(game, i))} />
              </Pass>
            );
          case 'dawn':
            return (
              <>
                <p className="lead">{t('loup.dawn')}</p>
                <h1 className="inf-name" data-testid="loup-victim">{last!.name}</h1>
                <p>{t('loup.killed', { role: t(`loup.role.${last!.role}`) })}</p>
                {onNext}
              </>
            );
          case 'debate':
            return <Debate game={game} onBanish={(i) => setGame(banish(game, i))} />;
          case 'verdict':
            return last ? (
              <>
                <p className="lead">{t('inf.reveal.was', { name: last.name })}</p>
                <h1 className="inf-name">{t(`loup.role.${last.role}`)}</h1>
                <p>{t(last.role === 'loup' ? 'loup.verdict.loup' : 'loup.verdict.innocent')}</p>
                {onNext}
              </>
            ) : (
              <>
                <h1>{t('loup.verdict.none')}</h1>
                <p>{t('loup.verdict.none.body')}</p>
                {onNext}
              </>
            );
          case 'end':
            return (
              <>
                <h1 data-testid="loup-winner">{t(`loup.win.${game.winner}`)}</h1>
                <table className="ranking">
                  <tbody>
                    {game.players.map((p) => (
                      <tr key={p.name} className={p.role === 'loup' ? 'me' : undefined}>
                        <td>{p.name}</td>
                        <td>{t(`loup.role.${p.role}`)}</td>
                        <td>{t(p.out ? 'bom.out' : 'loup.alive')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {end}
              </>
            );
        }
      }}
    </Party>
  );
}

function Night({ game, onAct }: { game: Game; onAct(i: number | null): void }) {
  const [t] = useT();
  const names = game.players.map((p) => p.name);
  const { role } = game.players[game.turn]!;
  const pack = game.players.flatMap((p, i) => (p.role === 'loup' && !p.out && i !== game.turn ? [p.name] : []));
  const among = targets(game);
  // Un loup servi avant a proposé une victime : elle est déjà touchée, à confirmer ou à changer.
  const [pick, setPick] = useState<number | null>(role === 'loup' ? game.target : null);
  const [looked, setLooked] = useState(false);
  const submit = (): void => (role === 'voyante' && !looked && pick !== null ? setLooked(true) : onAct(pick));

  return (
    <>
      <p className="lead">{t('inf.yourRole')}</p>
      <h1 data-testid="loup-role">{t(`loup.role.${role}`)}</h1>
      {role === 'loup' && pack.length > 0 && <p>{t('loup.pack', { names: pack.join(', ') })}</p>}
      {looked ? (
        <p className="inf-word" data-testid="loup-vision">{t('loup.vision', { name: names[pick!]!, role: t(`loup.role.${game.players[pick!]!.role}`) })}</p>
      ) : (
        <>
          <p>{t(among.length === 0 ? 'loup.seenAll' : `loup.act.${role}`)}</p>
          <PickPlayer label={t(`loup.act.${role}`)} players={names} among={among} value={pick} onPick={setPick} />
          {role === 'voyante' && game.seen.length > 0 && (
            <p className="muted">{t('loup.known', { list: game.seen.map((i) => `${names[i]} (${t(`loup.role.${game.players[i]!.role}`)})`).join(', ') })}</p>
          )}
        </>
      )}
      <button type="button" className="big" disabled={pick === null && among.length > 0} onClick={submit} data-testid="loup-act">
        {role === 'voyante' && !looked && among.length > 0 ? t('loup.look') : t('loup.done')}
      </button>
    </>
  );
}

function Debate({ game, onBanish }: { game: Game; onBanish(i: number | null): void }) {
  const [t] = useT();
  const [pick, setPick] = useState<number | null>(null);
  return (
    <>
      <h1>{t('loup.debate')}</h1>
      <p>{t('inf.vote.body')}</p>
      <PickPlayer label={t('loup.debate')} players={game.players.map((p) => p.name)} among={alive(game)} value={pick} onPick={setPick} />
      <button type="button" className="big" disabled={pick === null} onClick={() => onBanish(pick)} data-testid="loup-banish">
        {pick === null ? t('inf.vote.pick') : t('inf.vote.out', { name: game.players[pick]!.name })}
      </button>
      <p><button type="button" className="secondary" onClick={() => onBanish(null)} data-testid="loup-tie">{t('loup.tie')}</button></p>
    </>
  );
}
