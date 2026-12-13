import { useState } from 'react';
import { Lock } from 'lucide-react';
import type { Language } from '../types';
import { hashPin } from '../lib/crypto';
import { SubaLogo } from './SubaLogo';

interface PinLockScreenProps {
  pinHash: string;
  language: Language;
  onUnlock: () => void;
}

export function PinLockScreen({ pinHash, language, onUnlock }: PinLockScreenProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const isRu = language === 'ru';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin) return;
    const hashed = await hashPin(pin);
    if (hashed === pinHash) {
      setError(false);
      onUnlock();
    } else {
      setError(true);
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-cream-100 p-4 dark:bg-pine-950">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="w-full max-w-xs rounded-3xl border border-cream-300 bg-white p-7 text-center shadow-xl dark:border-pine-800 dark:bg-pine-900"
      >
        <SubaLogo className="mx-auto mb-3 h-14 w-14 shadow-sm" />
        <h1 className="text-lg font-bold tracking-tight">Suba</h1>
        <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-pine-600 dark:text-cream-300/70">
          <Lock className="h-3.5 w-3.5 text-terracotta-500" />
          {isRu ? 'Введи PIN-код для входа' : 'Enter PIN to unlock'}
        </p>

        <input
          type="password"
          inputMode="numeric"
          autoFocus
          maxLength={6}
          value={pin}
          onChange={(e) => {
            setPin(e.target.value.replace(/\D/g, ''));
            if (error) setError(false);
          }}
          placeholder="••••"
          className={`mt-5 w-full rounded-2xl border bg-cream-50 px-4 py-3 text-center font-mono text-xl tracking-[0.4em] outline-none transition dark:bg-pine-950 ${
            error
              ? 'border-red-500 ring-2 ring-red-500/20'
              : 'border-cream-300 focus:border-terracotta-500 dark:border-pine-700'
          }`}
        />

        {error && (
          <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
            {isRu ? 'Неверный PIN-код' : 'Incorrect PIN'}
          </p>
        )}

        <button
          type="submit"
          disabled={pin.length < 4}
          className="mt-4 w-full rounded-2xl bg-terracotta-500 py-2.5 text-sm font-semibold text-white transition hover:bg-terracotta-600 disabled:opacity-50"
        >
          {isRu ? 'Разблокировать' : 'Unlock'}
        </button>
      </form>
    </div>
  );
}
