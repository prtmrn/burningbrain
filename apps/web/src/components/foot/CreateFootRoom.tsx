'use client';
// foot/CreateFootRoom.tsx — créer un salon FootyBrain, ou en rejoindre un. Le jeu se choisit ensuite, dans le salon.
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useT } from '../../i18n';
import { errorText } from '../../i18n/errors';
import { saveMulti } from '../../state/multi-store';
import { GameBar } from '../GameBar';
import { JoinCode } from '../JoinCode';

export function CreateFootRoom() {
  const router = useRouter();
  const [t, lang] = useT();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const create = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await fetch('/api/multi/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'foot', name, lang }) });
      const j = (await r.json()) as { code?: string; playerId?: string; error?: string };
      if (j.code && j.playerId) {
        saveMulti(j.code, { playerId: j.playerId, name: name.trim() });
        router.push(`/foot/salon/${j.code}`);
        return;
      }
      setError(errorText(j.error, lang) ?? t('multi.error.create'));
    } catch {
      setError(t('multi.error.create'));
    }
    setBusy(false);
  };
  return (
    <>
      <GameBar icon="multi" title={t('foot.room.title')} />
      <main className="hub foot-room-create" data-testid="multi-home">
        <h1>{t('multi.create.title')}</h1>
        <p className="lead">{t('foot.room.lead')}</p>
        <form onSubmit={create}>
          <label className="field">
            <span>{t('multi.name')}</span>
            <input type="text" value={name} maxLength={20} required onChange={(e) => setName(e.target.value)} data-testid="multi-name" />
          </label>
          <button type="submit" className="big" disabled={busy || name.trim() === ''} data-testid="multi-create">{t('multi.create')}</button>
        </form>
        {error && <p className="feedback rejected" role="alert">{error}</p>}
        <JoinCode />
      </main>
    </>
  );
}
