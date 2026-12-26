import { useEffect, useRef, useState } from 'react';
import { Bell, CalendarPlus, Cloud, Download, FileSpreadsheet, KeyRound, Landmark, Lock, LogOut, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import { disable as disableAutostart, enable as enableAutostart, isEnabled as isAutostartEnabled } from '@tauri-apps/plugin-autostart';
import type { AppSettings, Currency, Language, Theme } from '../types';
import { hashPin } from '../lib/crypto';
import { CURRENCIES, fetchLiveRates } from '../lib/currency';
import type { Translations } from '../lib/i18n';
import { deleteSyncSecret, saveSyncSecret } from '../lib/keyring';
import { isTauriEnv } from '../lib/notifications';
import {
  clearEncryptionKey,
  getSupabaseClient,
  unlockEncryptionKey,
} from '../lib/supabase';

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  userEmail: string | null;
  userId: string | null;
  encryptionUnlocked: boolean;
  syncing: boolean;
  lastSyncedAt: string | null;
  t: Translations;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onExport: () => void;
  onExportCsv: () => void;
  onExportIcs: () => void;
  onImport: (file: File) => void;
  onOpenBankImport: () => void;
  onClearAll: () => void;
  onSyncNow: () => Promise<void>;
  onAuthChanged: () => Promise<void>;
}

export function SettingsModal({
  open,
  settings,
  userEmail,
  userId,
  encryptionUnlocked,
  syncing,
  lastSyncedAt,
  t,
  onClose,
  onUpdateSettings,
  onExport,
  onExportCsv,
  onExportIcs,
  onImport,
  onOpenBankImport,
  onClearAll,
  onSyncNow,
  onAuthChanged,
}: SettingsModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [rateMessage, setRateMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [awaitingOtp, setAwaitingOtp] = useState(false);
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [unlockPassword, setUnlockPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [syncMsg, setSyncMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [autostart, setAutostart] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState(settings.monthlyBudget ? String(settings.monthlyBudget) : '');
  const [newPin, setNewPin] = useState('');
  const [pinMsg, setPinMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setBudgetDraft(settings.monthlyBudget ? String(settings.monthlyBudget) : '');
    if (isTauriEnv()) {
      isAutostartEnabled()
        .then((enabled) => setAutostart(enabled))
        .catch(() => {});
    }
  }, [open, settings.monthlyBudget]);

  if (!open) return null;

  const isRu = settings.language === 'ru';

  const handleToggleAutostart = async () => {
    try {
      if (autostart) {
        await disableAutostart();
        setAutostart(false);
      } else {
        await enableAutostart();
        setAutostart(true);
      }
    } catch {
      // ignore on unsupported environments
    }
  };

  const handleRefreshRates = async () => {
    setRefreshing(true);
    setRateMessage(null);
    try {
      const rates = await fetchLiveRates();
      onUpdateSettings({ rates });
      setRateMessage({ kind: 'ok', text: t.ratesUpdated });
    } catch {
      setRateMessage({ kind: 'err', text: t.ratesError });
    } finally {
      setRefreshing(false);
    }
  };

  const handleAuth = async (mode: 'signin' | 'signup') => {
    if (!email.trim() || !password) return;
    const client = getSupabaseClient();

    setAuthBusy(true);
    setSyncMsg(null);
    try {
      if (mode === 'signup') {
        const { data, error } = await client.auth.signUp({ email: email.trim(), password });
        if (error) throw error;
        if (data.session && data.user) {
          await unlockEncryptionKey(password, data.user.id);
          if (settings.rememberSyncKey) {
            await saveSyncSecret(data.user.id, password);
          }
          await onAuthChanged();
          setPassword('');
          setAwaitingOtp(false);
          setOtpCode('');
          setSyncMsg({ kind: 'ok', text: t.authSignedIn });
        } else {
          setAwaitingOtp(true);
          setShowOtpInput(false);
          setOtpCode('');
          setSyncMsg({
            kind: 'ok',
            text: isRu
              ? 'Письмо отправлено. Подтверди почту по ссылке из письма, затем нажми «Я подтвердил(а) — Войти».'
              : 'Confirmation email sent. Click the link in the email, then press "I verified — Sign in".',
          });
        }
      } else {
        const { data, error } = await client.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        if (data.user) {
          await unlockEncryptionKey(password, data.user.id);
          if (settings.rememberSyncKey) {
            await saveSyncSecret(data.user.id, password);
          }
        }
        await onAuthChanged();
        setPassword('');
        setSyncMsg({ kind: 'ok', text: t.authSignedIn });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setSyncMsg({ kind: 'err', text: t.syncFailed(message) });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleUnlock = async () => {
    if (!userId || !unlockPassword) return;
    setAuthBusy(true);
    setSyncMsg(null);
    try {
      await unlockEncryptionKey(unlockPassword, userId);
      if (settings.rememberSyncKey) {
        await saveSyncSecret(userId, unlockPassword);
      }
      await onAuthChanged();
      setUnlockPassword('');
      setSyncMsg({ kind: 'ok', text: t.synced });
    } catch (err) {
      clearEncryptionKey();
      const message = err instanceof Error ? err.message : String(err);
      setSyncMsg({
        kind: 'err',
        text: isRu
          ? 'Неверный пароль для расшифровки данных'
          : `Could not decrypt data: ${message}`,
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyOtp = async () => {
    const token = otpCode.replace(/\D/g, '').trim();
    if (!email.trim() || token.length < 6) return;
    const client = getSupabaseClient();
    setAuthBusy(true);
    setSyncMsg(null);
    try {
      const { data, error } = await client.auth.verifyOtp({
        email: email.trim(),
        token,
        type: 'signup',
      });
      if (error) throw error;
      if (data.user && password) {
        await unlockEncryptionKey(password, data.user.id);
      }
      await onAuthChanged();
      setPassword('');
      setOtpCode('');
      setAwaitingOtp(false);
      setSyncMsg({ kind: 'ok', text: t.authSignedIn });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setSyncMsg({ kind: 'err', text: t.syncFailed(message) });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendOtp = async () => {
    if (!email.trim()) return;
    const client = getSupabaseClient();
    setAuthBusy(true);
    setSyncMsg(null);
    try {
      const { error } = await client.auth.resend({
        type: 'signup',
        email: email.trim(),
      });
      if (error) throw error;
      setSyncMsg({
        kind: 'ok',
        text: isRu ? 'Код отправлен повторно.' : 'Code resent.',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setSyncMsg({ kind: 'err', text: t.syncFailed(message) });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    clearEncryptionKey();
    if (userId) {
      await deleteSyncSecret(userId);
    }
    const client = getSupabaseClient();
    await client.auth.signOut();
    await onAuthChanged();
    setSyncMsg(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-pine-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-cream-300 bg-cream-50 p-6 shadow-2xl dark:border-pine-800 dark:bg-pine-900 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t.settings}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-xl p-2 text-pine-700 transition hover:bg-cream-200 dark:text-cream-300 dark:hover:bg-pine-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6">
          {/* General */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-pine-600 dark:text-cream-300/70">
              {t.generalSection}
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium">{t.languageLabel}</label>
                <select
                  value={settings.language}
                  onChange={(e) => onUpdateSettings({ language: e.target.value as Language })}
                  className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm dark:border-pine-700 dark:bg-pine-950"
                >
                  <option value="ru">Русский</option>
                  <option value="en">English</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">{t.baseCurrencyLabel}</label>
                <select
                  value={settings.baseCurrency}
                  onChange={(e) => onUpdateSettings({ baseCurrency: e.target.value as Currency })}
                  className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm dark:border-pine-700 dark:bg-pine-950"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">{t.themeLabel}</label>
                <select
                  value={settings.theme}
                  onChange={(e) => onUpdateSettings({ theme: e.target.value as Theme })}
                  className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm dark:border-pine-700 dark:bg-pine-950"
                >
                  <option value="light">{t.themeLight}</option>
                  <option value="dark">{t.themeDark}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">
                  {isRu ? `Месячный лимит (${settings.baseCurrency})` : `Monthly budget (${settings.baseCurrency})`}
                </label>
                <input
                  type="number"
                  min="0"
                  step="10"
                  value={budgetDraft}
                  onChange={(e) => {
                    const val = e.target.value;
                    setBudgetDraft(val);
                    const num = parseFloat(val);
                    onUpdateSettings({
                      monthlyBudget: !Number.isNaN(num) && num > 0 ? num : undefined,
                    });
                  }}
                  placeholder={isRu ? 'Без лимита' : 'No limit'}
                  className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm dark:border-pine-700 dark:bg-pine-950"
                />
              </div>

              <div className="flex flex-col justify-end gap-2">
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs font-medium dark:border-pine-700 dark:bg-pine-950">
                  <input
                    type="checkbox"
                    checked={settings.notificationsEnabled !== false}
                    onChange={(e) => onUpdateSettings({ notificationsEnabled: e.target.checked })}
                    className="h-3.5 w-3.5 accent-terracotta-500"
                  />
                  <Bell className="h-3.5 w-3.5 text-terracotta-500" />
                  <span>{isRu ? 'Уведомления' : 'Notifications'}</span>
                </label>
                {isTauriEnv() && (
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs font-medium dark:border-pine-700 dark:bg-pine-950">
                    <input
                      type="checkbox"
                      checked={autostart}
                      onChange={() => void handleToggleAutostart()}
                      className="h-3.5 w-3.5 accent-terracotta-500"
                    />
                    <span>{isRu ? 'Запуск с Windows' : 'Launch at startup'}</span>
                  </label>
                )}
              </div>
            </div>
          </section>

          {/* Encrypted Cloud Sync */}
          <section className="space-y-3 rounded-2xl border border-cream-300 bg-cream-100 p-4 dark:border-pine-700 dark:bg-pine-950/60">
            <div className="flex items-center gap-2">
              <Cloud className="h-4 w-4 text-terracotta-500" />
              <h3 className="text-sm font-semibold">{t.syncSection}</h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-terracotta-500/15 px-2 py-0.5 text-[11px] font-semibold text-terracotta-600 dark:text-terracotta-400">
                <Lock className="h-2.5 w-2.5" />
                {t.syncBadge}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-pine-700 dark:text-cream-300/80">
              {t.syncDesc}
            </p>

            {isTauriEnv() && (
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-cream-200 bg-white px-3 py-2 text-xs font-medium dark:border-pine-800 dark:bg-pine-900">
                <input
                  type="checkbox"
                  checked={Boolean(settings.rememberSyncKey)}
                  onChange={async (e) => {
                    const enabled = e.target.checked;
                    onUpdateSettings({ rememberSyncKey: enabled });
                    if (!enabled && userId) {
                      await deleteSyncSecret(userId);
                    }
                  }}
                  className="h-3.5 w-3.5 accent-terracotta-500"
                />
                <KeyRound className="h-3.5 w-3.5 text-terracotta-500" />
                <span>
                  {isRu
                    ? 'Запомнить ключ шифрования в системе (без повторного ввода пароля)'
                    : 'Remember encryption key in OS keychain'}
                </span>
              </label>
            )}

            {userEmail ? (
              <div className="space-y-2.5 pt-1">
                <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {t.signedInAs(userEmail)}
                  {lastSyncedAt && (
                    <span className="ml-2 font-normal text-pine-600 dark:text-cream-300/70">
                      • {isRu ? 'Обновлено' : 'Synced'}{' '}
                      {new Date(lastSyncedAt).toLocaleTimeString(isRu ? 'ru-RU' : 'en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                </div>

                {!encryptionUnlocked ? (
                  <div className="space-y-2">
                    <p className="text-xs text-pine-700 dark:text-cream-300/80">
                      {isRu
                        ? 'Введи пароль от аккаунта, чтобы разблокировать зашифрованную синхронизацию в этой сессии.'
                        : 'Enter your account password to unlock encrypted sync for this session.'}
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        value={unlockPassword}
                        onChange={(e) => setUnlockPassword(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') void handleUnlock();
                        }}
                        placeholder={t.passwordLabel}
                        className="flex-1 rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs dark:border-pine-700 dark:bg-pine-900"
                      />
                      <button
                        type="button"
                        disabled={authBusy || !unlockPassword}
                        onClick={() => void handleUnlock()}
                        className="rounded-xl bg-terracotta-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-terracotta-600 disabled:opacity-60"
                      >
                        {isRu ? 'Разблокировать' : 'Unlock'}
                      </button>
                    </div>
                  </div>
                ) : null}

                <div className="flex flex-wrap gap-2">
                  {encryptionUnlocked && (
                    <button
                      type="button"
                      disabled={syncing}
                      onClick={async () => {
                        setSyncMsg(null);
                        try {
                          await onSyncNow();
                          setSyncMsg({ kind: 'ok', text: t.synced });
                        } catch (err) {
                          const msg = err instanceof Error ? err.message : String(err);
                          setSyncMsg({ kind: 'err', text: t.syncFailed(msg) });
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-pine-900 px-3.5 py-2 text-xs font-semibold text-cream-100 transition hover:bg-pine-800 disabled:opacity-60 dark:bg-cream-200 dark:text-pine-950"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
                      {syncing ? t.syncing : t.syncNow}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-xs font-medium transition hover:border-pine-700 dark:border-pine-700 dark:bg-pine-800"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {t.signOut}
                  </button>
                </div>
              </div>
            ) : awaitingOtp ? (
              <div className="space-y-2.5 pt-1">
                <p className="text-xs leading-relaxed text-pine-700 dark:text-cream-300/80">
                  {isRu
                    ? `Мы отправили письмо на ${email}. Перейди по ссылке из письма, затем нажми кнопку ниже.`
                    : `We sent an email to ${email}. Click the confirmation link, then press the button below.`}
                </p>

                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void handleAuth('signin')}
                  className="w-full rounded-xl bg-terracotta-500 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-terracotta-600 disabled:opacity-60"
                >
                  {isRu ? 'Я подтвердил(а) — Войти' : 'I verified — Sign in'}
                </button>

                {showOtpInput && (
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={8}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') void handleVerifyOtp();
                      }}
                      placeholder="000000"
                      className="flex-1 rounded-xl border border-cream-300 bg-white px-3 py-2 text-center font-mono text-sm tracking-[0.25em] dark:border-pine-700 dark:bg-pine-900"
                    />
                    <button
                      type="button"
                      disabled={authBusy || otpCode.length < 6}
                      onClick={() => void handleVerifyOtp()}
                      className="rounded-xl bg-pine-900 px-3.5 py-2 text-xs font-semibold text-cream-100 transition hover:bg-pine-800 disabled:opacity-60 dark:bg-cream-200 dark:text-pine-950"
                    >
                      {isRu ? 'Подтвердить' : 'Verify'}
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void handleResendOtp()}
                    className="font-medium text-pine-700 hover:underline dark:text-cream-300"
                  >
                    {isRu ? 'Отправить ещё раз' : 'Resend email'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowOtpInput((v) => !v)}
                    className="text-pine-600 hover:underline dark:text-cream-300/70"
                  >
                    {isRu ? 'У меня есть код' : 'I have a code'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAwaitingOtp(false);
                      setShowOtpInput(false);
                      setOtpCode('');
                      setSyncMsg(null);
                    }}
                    className="text-pine-600 hover:underline dark:text-cream-300/70"
                  >
                    {isRu ? 'Назад' : 'Back'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 pt-1">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.emailLabel}
                    className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs dark:border-pine-700 dark:bg-pine-900"
                  />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') void handleAuth('signin');
                    }}
                    placeholder={t.passwordLabel}
                    className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs dark:border-pine-700 dark:bg-pine-900"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void handleAuth('signin')}
                    className="rounded-xl bg-terracotta-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-terracotta-600 disabled:opacity-60"
                  >
                    {t.signIn}
                  </button>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void handleAuth('signup')}
                    className="rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-xs font-medium transition hover:border-pine-700 disabled:opacity-60 dark:border-pine-700 dark:bg-pine-900"
                  >
                    {t.signUp}
                  </button>
                </div>
              </div>
            )}

            {syncMsg && (
              <p
                className={`text-xs font-medium ${
                  syncMsg.kind === 'ok'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-terracotta-600 dark:text-terracotta-400'
                }`}
              >
                {syncMsg.text}
              </p>
            )}
          </section>

          {/* Exchange Rates */}
          <section className="space-y-3 border-t border-cream-200 pt-5 dark:border-pine-800">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-pine-600 dark:text-cream-300/70">
                {t.ratesSection}
              </h3>
              <button
                type="button"
                onClick={handleRefreshRates}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 rounded-xl bg-pine-900 px-3 py-1.5 text-xs font-medium text-cream-100 transition hover:bg-pine-800 disabled:opacity-60 dark:bg-cream-200 dark:text-pine-950 dark:hover:bg-white"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? t.updatingRates : t.updateRates}
              </button>
            </div>
            <p className="text-xs text-pine-600 dark:text-cream-300/70">{t.ratesHint}</p>

            <div className="grid grid-cols-3 gap-2.5">
              {(['EUR', 'RUB', 'KZT'] as const).map((code) => (
                <div key={code}>
                  <label className="mb-1 block text-xs font-medium">1 USD = {code}</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={settings.rates[code]}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!Number.isNaN(val) && val > 0) {
                        onUpdateSettings({
                          rates: { ...settings.rates, [code]: val },
                        });
                      }
                    }}
                    className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm dark:border-pine-700 dark:bg-pine-950"
                  />
                </div>
              ))}
            </div>

            {rateMessage && (
              <p
                className={`text-xs font-medium ${
                  rateMessage.kind === 'ok'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-terracotta-600 dark:text-terracotta-400'
                }`}
              >
                {rateMessage.text}
              </p>
            )}
          </section>

          {/* Data & Backup */}
          <section className="space-y-3 border-t border-cream-200 pt-5 dark:border-pine-800">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-pine-600 dark:text-cream-300/70">
              {t.dataSection}
            </h3>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onExport}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-sm font-medium transition hover:border-pine-700 dark:border-pine-700 dark:bg-pine-800"
              >
                <Download className="h-4 w-4" />
                {t.exportJson}
              </button>

              <button
                type="button"
                onClick={onExportCsv}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-sm font-medium transition hover:border-pine-700 dark:border-pine-700 dark:bg-pine-800"
              >
                <FileSpreadsheet className="h-4 w-4" />
                {isRu ? 'Экспорт CSV' : 'Export CSV'}
              </button>

              <button
                type="button"
                onClick={onExportIcs}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-sm font-medium transition hover:border-pine-700 dark:border-pine-700 dark:bg-pine-800"
              >
                <CalendarPlus className="h-4 w-4" />
                {isRu ? 'Календарь .ics' : 'Calendar .ics'}
              </button>

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-sm font-medium transition hover:border-pine-700 dark:border-pine-700 dark:bg-pine-800"
              >
                <Upload className="h-4 w-4" />
                {t.importJson}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImport(file);
                  e.target.value = '';
                }}
              />

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBankImport();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-sm font-medium transition hover:border-terracotta-500 dark:border-pine-700 dark:bg-pine-800"
              >
                <Landmark className="h-4 w-4 text-terracotta-500" />
                {isRu ? 'Выписка банка (CSV)' : 'Bank CSV'}
              </button>

              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
              >
                <Trash2 className="h-4 w-4" />
                {t.clearAll}
              </button>
            </div>
          </section>

          {/* Optional PIN Lock */}
          <section className="space-y-2.5 border-t border-cream-200 pt-5 dark:border-pine-800">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-pine-600 dark:text-cream-300/70">
              {isRu ? 'Блокировка PIN-кодом' : 'App PIN lock'}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                placeholder={isRu ? '4–6 цифр' : '4–6 digits'}
                className="w-32 rounded-xl border border-cream-300 bg-white px-3 py-2 text-center font-mono text-sm tracking-widest dark:border-pine-700 dark:bg-pine-950"
              />
              <button
                type="button"
                disabled={newPin.length < 4}
                onClick={async () => {
                  const hashed = await hashPin(newPin);
                  onUpdateSettings({ pinHash: hashed });
                  setNewPin('');
                  setPinMsg(isRu ? 'PIN-код включён' : 'PIN lock enabled');
                }}
                className="rounded-xl bg-pine-900 px-3.5 py-2 text-xs font-semibold text-cream-100 disabled:opacity-50 dark:bg-cream-200 dark:text-pine-950"
              >
                {settings.pinHash
                  ? isRu
                    ? 'Сменить PIN'
                    : 'Change PIN'
                  : isRu
                    ? 'Установить PIN'
                    : 'Set PIN'}
              </button>
              {settings.pinHash && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ pinHash: undefined });
                    setPinMsg(isRu ? 'PIN-код отключён' : 'PIN lock disabled');
                  }}
                  className="rounded-xl border border-cream-300 px-3 py-2 text-xs font-medium dark:border-pine-700"
                >
                  {isRu ? 'Убрать' : 'Remove'}
                </button>
              )}
            </div>
            {pinMsg && <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{pinMsg}</p>}
          </section>
        </div>
      </div>
    </div>
  );
}
