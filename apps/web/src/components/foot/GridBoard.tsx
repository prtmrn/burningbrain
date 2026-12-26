'use client';

// ─────────────────────────────────────────────────────────────
// foot/GridBoard.tsx — grille 3 × 3 de critères et saisie d'une case, partagées
// par La Grille et le Morpion.
// ─────────────────────────────────────────────────────────────
import { useState, type CSSProperties, type ReactNode } from 'react';
import { useT } from '../../i18n';
import { catLabel, fits, inLang, playerName, type Db, type Player } from '../../foot/db';
import { cellCats, fitsCell, ideas, type Grid } from '../../foot/grid';
import { PlayerInput } from './Shell';

const SOFT = '\u00AD';
/** « Mönchengladbach » : césure possible entre deux consonnes, au plus près du milieu. Les navigateurs ne coupent pas les noms propres. */
function hyphenate(word: string): string {
  if (word.length <= 12) return word;
  const cuts = [...word.matchAll(/[aeiouyà-æè-ïò-öù-ü][^aeiouyà-æè-ïò-öù-ü\W](?=[^aeiouyà-æè-ïò-öù-ü\W])/gi)].map((m) => m.index + 2);
  const at = cuts.sort((a, b) => Math.abs(a - word.length / 2) - Math.abs(b - word.length / 2))[0];
  return at ? word.slice(0, at) + SOFT + word.slice(at) : word;
}

export const soft = (text: string): string => text.split(/(?<=[\s-])/).map(hyphenate).join('');

/** Texte réduit pour que son mot le plus long tienne dans la case (voir .foot-fit). */
export function Fit({ children }: { children: string }) {
  const text = soft(children);
  const longest = Math.max(...text.split(/[\s\-\u00AD]/).map((w) => w.length));
  return <span className="foot-fit" style={{ '--letters': longest } as CSSProperties}>{text}</span>;
}

/** « Kanté ne va pas avec : Juventus ». */
export function useMismatch(db: Db): (id: number, cats: readonly string[]) => string {
  const [t, lang] = useT();
  return (id, cats) => t('foot.grille.no', { name: playerName(db, id, lang), cats: cats.filter((c) => !fits(db.byId.get(id)!, c)).map((c) => catLabel(db, c, lang)).join(', ') });
}

export interface Cell {
  id: number;
  /** Signe et nom du propriétaire, au Morpion. */
  mark?: string;
  className?: string;
}

interface Props {
  db: Db;
  grid: Grid;
  cells: readonly (Cell | null)[];
  /** Absent : grille à regarder. */
  play?: {
    can(cell: number): boolean;
    /** Null si la case se referme, sinon le message à montrer. */
    answer(cell: number, p: Player): string | null;
  } | undefined;
  /** Sous la grille, ou à côté sur grand écran. */
  children?: ReactNode;
}

export function GridBoard({ db, grid, cells, play, children }: Props) {
  const [t, lang] = useT();
  const [open, setOpen] = useState<number | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const label = (c: string): string => catLabel(db, c, lang);
  const title = (i: number): string => cellCats(grid, i).map(label).join(' + ');
  const select = (i: number | null): void => {
    setOpen(i);
    setNote(null);
  };
  const cell = (i: number) => {
    const c = cells[i];
    const name = c && playerName(db, c.id, lang);
    return (
      <button key={i} type="button" className={`foot-cell ${c ? `taken ${c.className ?? ''}` : ''}${open === i ? ' open' : ''}`} disabled={!play?.can(i)} onClick={() => select(i)} aria-label={`${title(i)}, ${name ? `${name}${c.mark ? `, ${c.mark}` : ''}` : t('foot.grille.empty')}`} data-testid="foot-cell">
        {name && <Fit>{name}</Fit>}
        {c?.mark && <small>{c.mark}</small>}
      </button>
    );
  };
  return (
    <div className={`foot-duo${play && open !== null ? ' asking' : ''}`}>
      <div className="foot-grid">
        <span />
        {grid.cols.map((c) => <div key={c} className="foot-crit"><Fit>{label(c)}</Fit></div>)}
        {grid.rows.map((r, y) => [<div key={r} className="foot-crit"><Fit>{label(r)}</Fit></div>, cell(y * 3), cell(y * 3 + 1), cell(y * 3 + 2)])}
      </div>
      <div className="foot-side">
        {play && open !== null ? (
          <>
            <h2 data-testid="foot-asked">{title(open)}</h2>
            <PlayerInput
              key={open}
              db={db}
              prefer={(p) => fitsCell(db, grid, open, p.id)}
              onPick={(p) => {
                const message = play.answer(open, p);
                setNote(message);
                if (message === null) setOpen(null);
              }}
            />
            {note && <p className="fam-status" role="status">{note}</p>}
            <button type="button" className="secondary" onClick={() => select(null)}>{t('foot.grille.back')}</button>
          </>
        ) : children}
      </div>
    </div>
  );
}

/** Fin de partie : deux joueurs connus pour chaque case vide. */
export function Ideas({ db, grid, cells, used }: { db: Db; grid: Grid; cells: readonly unknown[]; used: readonly number[] }) {
  const [t, lang] = useT();
  const empty = cells.flatMap((c, i) => (c === null ? [i] : []));
  if (!empty.length) return null;
  return (
    <>
      <p className="fam-status">{t('foot.grille.ideas')}</p>
      <ul className="foot-list" data-testid="foot-ideas">
        {empty.map((i) => (
          <li key={i}>
            <span>{cellCats(grid, i).map((c) => catLabel(db, c, lang)).join(' + ')}</span>
            <span>{ideas(db, grid, i, used).map((p) => inLang(p.name, lang)).join(', ')}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
