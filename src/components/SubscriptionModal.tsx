import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { BillingCycle, Category, Currency, Subscription } from '../types';
import { CURRENCIES } from '../lib/currency';
import { todayISO } from '../lib/dates';
import type { Translations } from '../lib/i18n';
import { COLOR_SWATCHES, SERVICE_PRESETS } from '../lib/presets';
import { findBrandMatch, ServiceIcon } from './ServiceIcon';

interface SubscriptionModalProps {
  open: boolean;
  initial?: Subscription | null;
  defaultCurrency: Currency;
  t: Translations;
  onClose: () => void;
  onSave: (data: Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => void;
}

const CATEGORIES: Category[] = [
  'streaming',
  'music',
  'cloud',
  'productivity',
  'ai',
  'gaming',
  'utilities',
  'health',
  'education',
  'other',
];

const CYCLES: BillingCycle[] = ['weekly', 'monthly', 'quarterly', 'yearly', 'custom'];

export function SubscriptionModal({
  open,
  initial,
  defaultCurrency,
  t,
  onClose,
  onSave,
}: SubscriptionModalProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState<Currency>(defaultCurrency);
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const [customIntervalDays, setCustomIntervalDays] = useState('30');
  const [annualComparePrice, setAnnualComparePrice] = useState('');
  const [nextBillingDate, setNextBillingDate] = useState(todayISO());
  const [category, setCategory] = useState<Category>('other');
  const [reminderDays, setReminderDays] = useState('3');
  const [isTrial, setIsTrial] = useState(false);
  const [splitCount, setSplitCount] = useState('1');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [cancelUrl, setCancelUrl] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [note, setNote] = useState('');
  const [color, setColor] = useState('#0F2A22');

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setName(initial.name);
      setPrice(String(initial.price));
      setCurrency(initial.currency);
      setCycle(initial.cycle);
      setCustomIntervalDays(String(initial.customIntervalDays || 30));
      setAnnualComparePrice('');
      setNextBillingDate(initial.nextBillingDate);
      setCategory(initial.category);
      setReminderDays(String(initial.reminderDays));
      setIsTrial(Boolean(initial.isTrial));
      setSplitCount(String(initial.splitCount && initial.splitCount > 1 ? initial.splitCount : 1));
      setPaymentMethod(initial.paymentMethod ?? '');
      setCancelUrl(initial.cancelUrl ?? '');
      setTagsInput((initial.tags ?? []).join(', '));
      setNote(initial.note ?? '');
      setColor(initial.color);
    } else {
      setName('');
      setPrice('');
      setCurrency(defaultCurrency);
      setCycle('monthly');
      setCustomIntervalDays('30');
      setAnnualComparePrice('');
      setNextBillingDate(todayISO());
      setCategory('streaming');
      setReminderDays('3');
      setIsTrial(false);
      setSplitCount('1');
      setPaymentMethod('');
      setCancelUrl('');
      setTagsInput('');
      setNote('');
      setColor('#0F2A22');
    }
  }, [open, initial, defaultCurrency]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = parseFloat(price.replace(',', '.'));
    if (!name.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) return;

    const tags = tagsInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    let priceHistory = initial?.priceHistory;
    if (initial && (initial.price !== numericPrice || initial.currency !== currency)) {
      priceHistory = [
        ...(initial.priceHistory ?? []),
        {
          price: initial.price,
          currency: initial.currency,
          changedAt: new Date().toISOString(),
        },
      ].slice(-10);
    }

    onSave(
      {
        name: name.trim(),
        price: numericPrice,
        currency,
        cycle,
        customIntervalDays:
          cycle === 'custom' ? Math.max(1, parseInt(customIntervalDays, 10) || 30) : undefined,
        nextBillingDate,
        category,
        status: initial?.status ?? 'active',
        color,
        reminderDays: Math.max(0, parseInt(reminderDays, 10) || 0),
        isTrial: isTrial || undefined,
        splitCount: Math.max(1, parseInt(splitCount, 10) || 1),
        paymentMethod: paymentMethod.trim() || undefined,
        cancelUrl: cancelUrl.trim() || undefined,
        tags: tags.length > 0 ? tags : undefined,
        priceHistory,
        note: note.trim() || undefined,
      },
      initial?.id,
    );
    onClose();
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
          <h2 className="text-lg font-semibold text-pine-950 dark:text-cream-100">
            {initial ? t.editSubscription : t.addSubscription}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-xl p-2 text-pine-700 transition hover:bg-cream-200 dark:text-cream-300 dark:hover:bg-pine-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!initial && (
          <div className="mb-5">
            <div className="mb-2 text-xs font-medium uppercase tracking-wide text-pine-600 dark:text-cream-300/70">
              {t.quickPresets}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SERVICE_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    setName(preset.name);
                    setCategory(preset.category);
                    setColor(preset.color);
                    setCurrency(preset.defaultCurrency);
                    setPrice(String(preset.defaultPrice));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-cream-300 bg-white py-1 pl-1.5 pr-2.5 text-xs font-medium text-pine-900 transition hover:border-terracotta-500 dark:border-pine-700 dark:bg-pine-800 dark:text-cream-100 dark:hover:border-terracotta-400"
                >
                  <ServiceIcon name={preset.name} color={preset.color} size="sm" />
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">{t.nameLabel}</label>
            <div className="flex items-center gap-3">
              <ServiceIcon name={name || 'S'} color={color} size="md" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  const next = e.target.value;
                  setName(next);
                  const matched = findBrandMatch(next);
                  if (matched?.color && !initial) {
                    setColor(matched.color);
                  }
                }}
                placeholder={t.namePlaceholder}
                className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-terracotta-500 focus:ring-2 focus:ring-terracotta-500/20 dark:border-pine-700 dark:bg-pine-950"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium">{t.priceLabel}</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="9.99"
                className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-terracotta-500 focus:ring-2 focus:ring-terracotta-500/20 dark:border-pine-700 dark:bg-pine-950"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">{t.currencyLabel}</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-terracotta-500 dark:border-pine-700 dark:bg-pine-950"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium">{t.cycleLabel}</label>
              <select
                value={cycle}
                onChange={(e) => setCycle(e.target.value as BillingCycle)}
                className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-terracotta-500 dark:border-pine-700 dark:bg-pine-950"
              >
                {CYCLES.map((c) => (
                  <option key={c} value={c}>
                    {t.cycles[c]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">{t.nextBillingLabel}</label>
              <input
                type="date"
                required
                value={nextBillingDate}
                onChange={(e) => setNextBillingDate(e.target.value)}
                className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-terracotta-500 dark:border-pine-700 dark:bg-pine-950"
              />
            </div>
          </div>

          {cycle === 'custom' && (
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                {t.daysBefore === 'дн.' ? 'Интервал (каждые N дней)' : 'Repeat every N days'}
              </label>
              <input
                type="number"
                min="1"
                max="3650"
                required
                value={customIntervalDays}
                onChange={(e) => setCustomIntervalDays(e.target.value)}
                className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-terracotta-500 dark:border-pine-700 dark:bg-pine-950"
              />
            </div>
          )}

          {cycle === 'monthly' && parseFloat(price.replace(',', '.')) > 0 && (
            <div className="rounded-xl border border-cream-200 bg-cream-100/70 p-3 text-xs dark:border-pine-700 dark:bg-pine-950/60">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">
                  {t.daysBefore === 'дн.'
                    ? 'Калькулятор годового тарифа:'
                    : 'Annual plan savings check:'}
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={annualComparePrice}
                  onChange={(e) => setAnnualComparePrice(e.target.value)}
                  placeholder={
                    t.daysBefore === 'дн.' ? 'Цена за год?' : 'Annual price?'
                  }
                  className="w-32 rounded-lg border border-cream-300 bg-white px-2.5 py-1 text-xs dark:border-pine-700 dark:bg-pine-900"
                />
              </div>
              {(() => {
                const m = parseFloat(price.replace(',', '.'));
                const y = parseFloat(annualComparePrice.replace(',', '.'));
                if (!y || y <= 0 || !m || m <= 0) return null;
                const diff = m * 12 - y;
                const pct = Math.round((diff / (m * 12)) * 100);
                if (diff <= 0) {
                  return (
                    <div className="mt-1.5 text-pine-600 dark:text-cream-300/70">
                      {t.daysBefore === 'дн.'
                        ? 'Помесячная оплата не дороже годовой.'
                        : 'Monthly is not more expensive than annual.'}
                    </div>
                  );
                }
                return (
                  <div className="mt-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                    {t.daysBefore === 'дн.'
                      ? `Экономия за год: ${diff.toFixed(2)} ${currency} (${pct}%)`
                      : `Yearly savings: ${diff.toFixed(2)} ${currency} (${pct}%)`}
                  </div>
                );
              })()}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium">{t.categoryLabel}</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-terracotta-500 dark:border-pine-700 dark:bg-pine-950"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categories[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">{t.reminderLabel}</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={reminderDays}
                  onChange={(e) => setReminderDays(e.target.value)}
                  className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-terracotta-500 dark:border-pine-700 dark:bg-pine-950"
                />
                <span className="shrink-0 text-sm text-pine-600 dark:text-cream-300/70">
                  {t.daysBefore}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 items-end gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                {t.daysBefore === 'дн.' ? 'Делить на (чел.)' : 'Split between'}
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={splitCount}
                onChange={(e) => setSplitCount(e.target.value)}
                className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-terracotta-500 dark:border-pine-700 dark:bg-pine-950"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm font-medium dark:border-pine-700 dark:bg-pine-950">
              <input
                type="checkbox"
                checked={isTrial}
                onChange={(e) => setIsTrial(e.target.checked)}
                className="h-4 w-4 rounded accent-terracotta-500"
              />
              <span>{t.daysBefore === 'дн.' ? 'Пробный период' : 'Free trial'}</span>
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">{t.colorLabel}</label>
            <div className="flex flex-wrap gap-2">
              {COLOR_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setColor(swatch)}
                  className={`h-7 w-7 rounded-full transition ${
                    color === swatch
                      ? 'scale-110 ring-2 ring-terracotta-500 ring-offset-2 dark:ring-offset-pine-900'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: swatch }}
                  aria-label={swatch}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">{t.paymentMethodLabel}</label>
              <input
                type="text"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                placeholder={t.paymentMethodPlaceholder}
                className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-terracotta-500 dark:border-pine-700 dark:bg-pine-950"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                {t.daysBefore === 'дн.' ? 'Теги (через запятую)' : 'Tags (comma-separated)'}
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder={t.daysBefore === 'дн.' ? 'Работа, Семья...' : 'Work, Family...'}
                className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-terracotta-500 dark:border-pine-700 dark:bg-pine-950"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              {t.daysBefore === 'дн.' ? 'Ссылка на управление / отмену' : 'Cancel / manage URL'}
            </label>
            <input
              type="url"
              value={cancelUrl}
              onChange={(e) => setCancelUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-terracotta-500 dark:border-pine-700 dark:bg-pine-950"
            />
          </div>

          {initial?.priceHistory && initial.priceHistory.length > 0 && (
            <div className="rounded-xl border border-cream-200 bg-cream-100/70 p-3 text-xs dark:border-pine-700 dark:bg-pine-950/60">
              <div className="mb-1 font-semibold">
                {t.daysBefore === 'дн.' ? 'История изменения цен' : 'Price history'}
              </div>
              <div className="space-y-0.5 text-pine-700 dark:text-cream-300/80">
                {initial.priceHistory
                  .slice()
                  .reverse()
                  .map((entry, idx) => (
                    <div key={`${entry.changedAt}-${idx}`}>
                      {entry.price} {entry.currency} — {entry.changedAt.slice(0, 10)}
                    </div>
                  ))}
              </div>
            </div>
          )}

          {initial?.paymentLog && initial.paymentLog.length > 0 && (
            <div className="rounded-xl border border-cream-200 bg-cream-100/70 p-3 text-xs dark:border-pine-700 dark:bg-pine-950/60">
              <div className="mb-1 font-semibold">
                {t.daysBefore === 'дн.' ? 'Журнал оплат' : 'Payment history'}
              </div>
              <div className="space-y-0.5 text-pine-700 dark:text-cream-300/80">
                {initial.paymentLog
                  .slice()
                  .reverse()
                  .slice(0, 6)
                  .map((entry, idx) => (
                    <div key={`${entry.paidAt}-${idx}`}>
                      ✓ {entry.paidAt} — {entry.price} {entry.currency}
                    </div>
                  ))}
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium">{t.noteLabel}</label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.notePlaceholder}
              className="w-full resize-none rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-terracotta-500 dark:border-pine-700 dark:bg-pine-950"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-cream-300 px-4 py-2.5 text-sm font-medium text-pine-800 transition hover:bg-cream-200 dark:border-pine-700 dark:text-cream-200 dark:hover:bg-pine-800"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-terracotta-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-terracotta-600"
            >
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
