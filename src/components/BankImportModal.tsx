import { useRef, useState } from 'react';
import { Check, FileUp, ShieldCheck, X } from 'lucide-react';
import type { Currency, Language, Subscription } from '../types';
import { parseBankStatementCsv, type BankCandidate } from '../lib/bankImport';
import { formatMoney } from '../lib/currency';
import { advanceDate } from '../lib/dates';
import type { Translations } from '../lib/i18n';
import { ServiceIcon } from './ServiceIcon';

interface BankImportModalProps {
  open: boolean;
  defaultCurrency: Currency;
  language: Language;
  t: Translations;
  onClose: () => void;
  onImportSubscriptions: (items: Subscription[]) => void;
}

export function BankImportModal({
  open,
  defaultCurrency,
  language,
  t,
  onClose,
  onImportSubscriptions,
}: BankImportModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [candidates, setCandidates] = useState<BankCandidate[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [fileName, setFileName] = useState<string | null>(null);
  const isRu = language === 'ru';

  if (!open) return null;

  const handleFile = async (file: File) => {
    const text = await file.text();
    const parsed = parseBankStatementCsv(text, defaultCurrency);
    setCandidates(parsed);
    setFileName(file.name);
    // Pre-select transactions that occurred 2+ times
    const recurringIds = parsed.filter((c) => c.occurrences >= 2).map((c) => c.id);
    setSelected(new Set(recurringIds.length > 0 ? recurringIds : parsed.slice(0, 5).map((c) => c.id)));
  };

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleConfirm = () => {
    const now = new Date().toISOString();
    const items: Subscription[] = candidates
      .filter((c) => selected.has(c.id))
      .map((c) => ({
        id: crypto.randomUUID(),
        name: c.name,
        price: c.price,
        currency: c.currency,
        cycle: c.cycle,
        nextBillingDate: advanceDate(c.lastDate, c.cycle),
        category: c.category,
        status: 'active',
        color: c.color,
        reminderDays: 3,
        createdAt: now,
        updatedAt: now,
      }));
    if (items.length > 0) {
      onImportSubscriptions(items);
    }
    setCandidates([]);
    setSelected(new Set());
    setFileName(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-pine-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-cream-300 bg-cream-50 p-6 shadow-2xl dark:border-pine-800 dark:bg-pine-900 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {isRu ? 'Импорт из банковской выписки (CSV)' : 'Import from bank statement (CSV)'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-pine-700 transition hover:bg-cream-200 dark:text-cream-300 dark:hover:bg-pine-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>
            {isRu
              ? 'Файл обрабатывается 100% локально на твоём устройстве и никуда не отправляется.'
              : 'Your statement is parsed 100% locally on your device and never uploaded.'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-cream-300 bg-white px-4 py-6 text-sm font-medium transition hover:border-terracotta-500 dark:border-pine-700 dark:bg-pine-950"
        >
          <FileUp className="h-5 w-5 text-terracotta-500" />
          <span>
            {fileName
              ? fileName
              : isRu
                ? 'Выбрать CSV-выписку (Сбер, Т-Банк, Альфа, Revolut...)'
                : 'Choose CSV file (bank export)'}
          </span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = '';
          }}
        />

        {candidates.length > 0 && (
          <div className="mt-4 space-y-3">
            <div className="text-xs font-medium text-pine-600 dark:text-cream-300/70">
              {isRu
                ? `Найдено транзакций: ${candidates.length}. Повторяющиеся отмечены автоматически.`
                : `Found ${candidates.length} charges. Recurring ones are pre-selected.`}
            </div>

            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {candidates.map((c) => {
                const isChecked = selected.has(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggle(c.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border px-3 py-2.5 text-left transition ${
                      isChecked
                        ? 'border-terracotta-500 bg-terracotta-500/5'
                        : 'border-cream-200 bg-white dark:border-pine-800 dark:bg-pine-950'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          isChecked
                            ? 'border-terracotta-500 bg-terracotta-500 text-white'
                            : 'border-cream-300 dark:border-pine-700'
                        }`}
                      >
                        {isChecked && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <ServiceIcon name={c.name} color={c.color} size="sm" />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold">{c.name}</div>
                        <div className="text-[11px] text-pine-600 dark:text-cream-300/70">
                          {t.cycles[c.cycle]} • {c.occurrences}× • {c.lastDate}
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 pl-2 text-xs font-bold">
                      {formatMoney(c.price, c.currency, language)}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-cream-300 px-4 py-2 text-xs font-medium dark:border-pine-700"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                disabled={selected.size === 0}
                onClick={handleConfirm}
                className="rounded-xl bg-terracotta-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-terracotta-600 disabled:opacity-50"
              >
                {isRu ? `Добавить (${selected.size})` : `Import (${selected.size})`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
