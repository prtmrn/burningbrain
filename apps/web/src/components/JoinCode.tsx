'use client';
// JoinCode.tsx — entrer dans un salon avec son code.
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useSite } from '../hooks/useSite';
import { useT } from '../i18n';

export function JoinCode() {
  const [t] = useT();
  const router = useRouter();
  const base = useSite() === 'foot' ? '/foot/salon' : '/multi';
  const [code, setCode] = useState('');
  const join = (e: FormEvent): void => {
    e.preventDefault();
    if (code.trim().length === 5) router.push(`${base}/${code.trim()}`);
  };
  return (
    <form className="hub-code" onSubmit={join}>
      <label htmlFor="room-code">{t('hub.code')}</label>
      <input id="room-code" type="text" value={code} maxLength={5} autoComplete="off" autoCapitalize="characters" onChange={(e) => setCode(e.target.value.toUpperCase())} data-testid="multi-code" />
      <button type="submit" className="secondary" disabled={code.trim().length !== 5} data-testid="multi-join">{t('multi.join')}</button>
    </form>
  );
}
