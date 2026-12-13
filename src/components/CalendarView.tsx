import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Currency, ExchangeRates, Language, Subscription } from '../types';
import { convertCurrency, formatMoney } from '../lib/currency';
import {
  formatShortDate,
  getBillingOccurrencesInMonth,
  getMonthDaysGrid,
  todayISO,
  toISODate,
} from '../lib/dates';
import type { Translations } from '../lib/i18n';

interface CalendarViewProps {
  subscriptions: Subscription[];
  baseCurrency: Currency;
  rates: ExchangeRates;
  language: Language;
  t: Translations;
  onSelectSubscription: (sub: Subscription) => void;
}

export function CalendarView({
  subscriptions,
  baseCurrency,
  rates,
  language,
  t,
  onSelectSubscription,
}: CalendarViewProps) {
  const now = new Date();
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selectedDay, setSelectedDay] = useState<string | null>(todayISO());

  const activeSubs = useMemo(
    () => subscriptions.filter((s) => s.status === 'active'),
    [subscriptions],
  );

  const { dayMap, monthTotal } = useMemo(() => {
    const map = new Map<string, Subscription[]>();
    let total = 0;

    for (const sub of activeSubs) {
      const dates = getBillingOccurrencesInMonth(
        sub.nextBillingDate,
        sub.cycle,
        cursor.year,
        cursor.month,
      );
      for (const iso of dates) {
        const list = map.get(iso) ?? [];
        list.push(sub);
        map.set(iso, list);
        total += convertCurrency(sub.price, sub.currency, baseCurrency, rates);
      }
    }
    return { dayMap: map, monthTotal: total };
  }, [activeSubs, cursor.year, cursor.month, baseCurrency, rates]);

  const cells = useMemo(
    () => getMonthDaysGrid(cursor.year, cursor.month),
    [cursor.year, cursor.month],
  );

  const monthLabel = new Intl.DateTimeFormat(language === 'ru' ? 'ru-RU' : 'en-US', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(cursor.year, cursor.month, 1));

  const today = todayISO();
  const selectedSubs = selectedDay ? dayMap.get(selectedDay) ?? [] : [];

  const shiftMonth = (delta: number) => {
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-cream-300 bg-white p-4 shadow-sm dark:border-pine-800 dark:bg-pine-900 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="rounded-xl border border-cream-300 p-2 transition hover:bg-cream-100 dark:border-pine-700 dark:hover:bg-pine-800"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h3 className="min-w-[160px] text-center text-base font-semibold capitalize">
              {monthLabel}
            </h3>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="rounded-xl border border-cream-300 p-2 transition hover:bg-cream-100 dark:border-pine-700 dark:hover:bg-pine-800"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="rounded-2xl bg-cream-100 px-3.5 py-2 text-sm dark:bg-pine-800">
            <span className="text-pine-600 dark:text-cream-300/70">{t.monthTotal}: </span>
            <span className="font-semibold">{formatMoney(monthTotal, baseCurrency, language)}</span>
          </div>
        </div>

        <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-medium text-pine-600 dark:text-cream-300/60">
          {t.weekdays.map((day) => (
            <div key={day} className="py-1">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {cells.map(({ date, inMonth }) => {
            const iso = toISODate(date);
            const items = dayMap.get(iso) ?? [];
            const isToday = iso === today;
            const isSelected = iso === selectedDay;

            return (
              <button
                key={iso}
                type="button"
                onClick={() => setSelectedDay(iso)}
                className={`flex min-h-[60px] flex-col items-start justify-between rounded-2xl border p-1.5 text-left transition sm:min-h-[76px] sm:p-2 ${
                  isSelected
                    ? 'border-terracotta-500 bg-terracotta-500/10'
                    : 'border-cream-200 hover:border-cream-300 dark:border-pine-800 dark:hover:border-pine-700'
                } ${inMonth ? '' : 'opacity-35'}`}
              >
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                    isToday
                      ? 'bg-pine-900 text-cream-100 dark:bg-terracotta-500 dark:text-white'
                      : ''
                  }`}
                >
                  {date.getDate()}
                </span>

                {items.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {items.slice(0, 4).map((sub) => (
                      <span
                        key={sub.id}
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: sub.color }}
                        title={sub.name}
                      />
                    ))}
                    {items.length > 4 && (
                      <span className="text-[10px] font-medium text-pine-600 dark:text-cream-300">
                        +{items.length - 4}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {selectedDay && (
        <div className="rounded-3xl border border-cream-300 bg-white p-4 shadow-sm dark:border-pine-800 dark:bg-pine-900 sm:p-5">
          <div className="mb-3 text-sm font-semibold">
            {formatShortDate(selectedDay, language)}
          </div>
          {selectedSubs.length === 0 ? (
            <p className="text-sm text-pine-600 dark:text-cream-300/70">{t.noPaymentsOnDay}</p>
          ) : (
            <div className="space-y-2">
              {selectedSubs.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onSelectSubscription(sub)}
                  className="flex w-full items-center justify-between rounded-2xl border border-cream-200 px-3.5 py-2.5 text-left transition hover:border-terracotta-500 dark:border-pine-800 dark:hover:border-terracotta-500"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-semibold text-white"
                      style={{ backgroundColor: sub.color }}
                    >
                      {sub.name.slice(0, 1).toUpperCase()}
                    </span>
                    <div>
                      <div className="text-sm font-semibold">{sub.name}</div>
                      <div className="text-xs text-pine-600 dark:text-cream-300/70">
                        {t.categories[sub.category]}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">
                      {formatMoney(sub.price, sub.currency, language)}
                    </div>
                    {sub.currency !== baseCurrency && (
                      <div className="text-xs text-pine-600 dark:text-cream-300/70">
                        ≈{' '}
                        {formatMoney(
                          convertCurrency(sub.price, sub.currency, baseCurrency, rates),
                          baseCurrency,
                          language,
                        )}
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
