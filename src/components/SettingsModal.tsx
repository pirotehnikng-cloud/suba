import { useRef, useState } from 'react';
import { Cloud, Download, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import type { AppSettings, Currency, Language, Theme } from '../types';
import { CURRENCIES, fetchLiveRates } from '../lib/currency';
import type { Translations } from '../lib/i18n';

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  t: Translations;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onClearAll: () => void;
}

export function SettingsModal({
  open,
  settings,
  t,
  onClose,
  onUpdateSettings,
  onExport,
  onImport,
  onClearAll,
}: SettingsModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [rateMessage, setRateMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  if (!open) return null;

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

          {/* Cloud sync placeholder */}
          <section className="rounded-2xl border border-cream-300 bg-cream-100 p-4 dark:border-pine-700 dark:bg-pine-950/60">
            <div className="mb-1.5 flex items-center gap-2">
              <Cloud className="h-4 w-4 text-terracotta-500" />
              <h3 className="text-sm font-semibold">{t.syncSection}</h3>
              <span className="rounded-full bg-terracotta-500/15 px-2 py-0.5 text-[11px] font-semibold text-terracotta-600 dark:text-terracotta-400">
                {t.syncBadge}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-pine-700 dark:text-cream-300/80">
              {t.syncDesc}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
