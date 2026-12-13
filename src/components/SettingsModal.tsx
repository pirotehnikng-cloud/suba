import { useEffect, useRef, useState } from 'react';
import { Cloud, Download, LogOut, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import type { AppSettings, Currency, Language, Theme } from '../types';
import { CURRENCIES, fetchLiveRates } from '../lib/currency';
import type { Translations } from '../lib/i18n';
import {
  clearSupabaseConfig,
  getSupabaseClient,
  loadSupabaseConfig,
  saveSupabaseConfig,
} from '../lib/supabase';

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  userEmail: string | null;
  syncing: boolean;
  t: Translations;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onClearAll: () => void;
  onSyncNow: () => Promise<void>;
  onAuthChanged: () => Promise<void>;
}

export function SettingsModal({
  open,
  settings,
  userEmail,
  syncing,
  t,
  onClose,
  onUpdateSettings,
  onExport,
  onImport,
  onClearAll,
  onSyncNow,
  onAuthChanged,
}: SettingsModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [rateMessage, setRateMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Supabase config & auth state
  const [sbUrl, setSbUrl] = useState('');
  const [sbKey, setSbKey] = useState('');
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [syncMsg, setSyncMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    const cfg = loadSupabaseConfig();
    setSbUrl(cfg.url);
    setSbKey(cfg.anonKey);
    setSyncMsg(null);
  }, [open]);

  if (!open) return null;

  const isConfigured = Boolean(sbUrl.trim() && sbKey.trim());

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

  const handleSaveConfig = () => {
    saveSupabaseConfig({ url: sbUrl, anonKey: sbKey });
    setSyncMsg({ kind: 'ok', text: t.configSaved });
  };

  const handleClearConfig = () => {
    clearSupabaseConfig();
    setSbUrl('');
    setSbKey('');
    setSyncMsg(null);
  };

  const handleAuth = async (mode: 'signin' | 'signup') => {
    if (!email.trim() || !password) return;
    saveSupabaseConfig({ url: sbUrl, anonKey: sbKey });
    const client = getSupabaseClient();
    if (!client) {
      setSyncMsg({ kind: 'err', text: t.syncFailed('Invalid Supabase URL or key') });
      return;
    }

    setAuthBusy(true);
    setSyncMsg(null);
    try {
      if (mode === 'signup') {
        const { error } = await client.auth.signUp({ email: email.trim(), password });
        if (error) throw error;
        setSyncMsg({ kind: 'ok', text: t.authCheckEmail });
      } else {
        const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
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

  const handleSignOut = async () => {
    const client = getSupabaseClient();
    if (client) {
      await client.auth.signOut();
    }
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
          </section>

          {/* Supabase Cloud Sync */}
          <section className="space-y-3 rounded-2xl border border-cream-300 bg-cream-100 p-4 dark:border-pine-700 dark:bg-pine-950/60">
            <div className="flex items-center gap-2">
              <Cloud className="h-4 w-4 text-terracotta-500" />
              <h3 className="text-sm font-semibold">{t.syncSection}</h3>
              <span className="rounded-full bg-terracotta-500/15 px-2 py-0.5 text-[11px] font-semibold text-terracotta-600 dark:text-terracotta-400">
                {userEmail ? t.cloudBadge : t.syncBadge}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-pine-700 dark:text-cream-300/80">
              {t.syncDesc}
            </p>

            {userEmail ? (
              <div className="space-y-2.5 pt-1">
                <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {t.signedInAs(userEmail)}
                </div>
                <div className="flex flex-wrap gap-2">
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
            ) : (
              <div className="space-y-3 pt-1">
                {isConfigured && (
                  <div className="space-y-2">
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
                        placeholder={t.passwordLabel}
                        className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs dark:border-pine-700 dark:bg-pine-900"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={authBusy}
                          onClick={() => handleAuth('signin')}
                          className="rounded-xl bg-terracotta-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-terracotta-600 disabled:opacity-60"
                        >
                          {t.signIn}
                        </button>
                        <button
                          type="button"
                          disabled={authBusy}
                          onClick={() => handleAuth('signup')}
                          className="rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-xs font-medium transition hover:border-pine-700 disabled:opacity-60 dark:border-pine-700 dark:bg-pine-900"
                        >
                          {t.signUp}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowServerConfig((v) => !v)}
                        className="text-[11px] font-medium text-pine-600 underline-offset-2 hover:underline dark:text-cream-300/70"
                      >
                        {settings.language === 'ru' ? 'Свой сервер' : 'Custom server'}
                      </button>
                    </div>
                  </div>
                )}

                {(!isConfigured || showServerConfig) && (
                  <div className="grid grid-cols-1 gap-2 border-t border-cream-200 pt-3 dark:border-pine-800">
                    <input
                      type="url"
                      value={sbUrl}
                      onChange={(e) => setSbUrl(e.target.value)}
                      placeholder="https://xxxx.supabase.co"
                      aria-label={t.supabaseUrlLabel}
                      className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs dark:border-pine-700 dark:bg-pine-900"
                    />
                    <input
                      type="password"
                      value={sbKey}
                      onChange={(e) => setSbKey(e.target.value)}
                      placeholder={t.supabaseAnonKeyLabel}
                      aria-label={t.supabaseAnonKeyLabel}
                      className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs dark:border-pine-700 dark:bg-pine-900"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleSaveConfig}
                        disabled={!isConfigured}
                        className="rounded-xl bg-pine-900 px-3 py-1.5 text-xs font-medium text-cream-100 disabled:opacity-50 dark:bg-cream-200 dark:text-pine-950"
                      >
                        {t.saveSupabaseConfig}
                      </button>
                      {isConfigured && (
                        <button
                          type="button"
                          onClick={handleClearConfig}
                          className="rounded-xl border border-cream-300 bg-white px-3 py-1.5 text-xs font-medium dark:border-pine-700 dark:bg-pine-900"
                        >
                          {t.clearSupabaseConfig}
                        </button>
                      )}
                    </div>
                  </div>
                )}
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
                onClick={onClearAll}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
              >
                <Trash2 className="h-4 w-4" />
                {t.clearAll}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
