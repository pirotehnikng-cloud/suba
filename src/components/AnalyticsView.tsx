import { useMemo } from 'react';
import { AlertTriangle, TrendingUp } from 'lucide-react';
import type { Category, Currency, ExchangeRates, Language, Subscription } from '../types';
import {
  CATEGORY_COLORS,
  convertCurrency,
  effectivePrice,
  formatMoney,
  toMonthlyAmount,
  toYearlyAmount,
} from '../lib/currency';
import type { Translations } from '../lib/i18n';
import { ServiceIcon } from './ServiceIcon';

interface AnalyticsViewProps {
  subscriptions: Subscription[];
  baseCurrency: Currency;
  rates: ExchangeRates;
  language: Language;
  monthlyBudget?: number;
  t: Translations;
  onSelectSubscription: (sub: Subscription) => void;
  onOpenSettings: () => void;
}

export function AnalyticsView({
  subscriptions,
  baseCurrency,
  rates,
  language,
  monthlyBudget,
  t,
  onSelectSubscription,
  onOpenSettings,
}: AnalyticsViewProps) {
  const isRu = language === 'ru';

  const stats = useMemo(() => {
    const active = subscriptions.filter((s) => s.status === 'active');
    let monthlyTotal = 0;
    let yearlyTotal = 0;
    let trialCount = 0;
    const byCategory = new Map<Category, number>();
    const byCurrency = new Map<Currency, number>();

    const topItems = active.map((sub) => {
      const share = effectivePrice(sub);
      const monthly = convertCurrency(
        toMonthlyAmount(share, sub.cycle),
        sub.currency,
        baseCurrency,
        rates,
      );
      const yearly = convertCurrency(
        toYearlyAmount(share, sub.cycle),
        sub.currency,
        baseCurrency,
        rates,
      );
      monthlyTotal += monthly;
      yearlyTotal += yearly;
      if (sub.isTrial) trialCount += 1;
      byCategory.set(sub.category, (byCategory.get(sub.category) ?? 0) + monthly);
      byCurrency.set(sub.currency, (byCurrency.get(sub.currency) ?? 0) + monthly);
      return { sub, monthly, yearly };
    });

    const categories = Array.from(byCategory.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([cat, value]) => ({
        category: cat,
        value,
        pct: monthlyTotal > 0 ? (value / monthlyTotal) * 100 : 0,
      }));

    const currencies = Array.from(byCurrency.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([currency, value]) => ({
        currency,
        value,
        pct: monthlyTotal > 0 ? (value / monthlyTotal) * 100 : 0,
      }));

    topItems.sort((a, b) => b.yearly - a.yearly);

    return {
      monthlyTotal,
      yearlyTotal,
      trialCount,
      categories,
      currencies,
      topFive: topItems.slice(0, 5),
    };
  }, [subscriptions, baseCurrency, rates]);

  const budgetPct =
    monthlyBudget && monthlyBudget > 0 ? (stats.monthlyTotal / monthlyBudget) * 100 : 0;
  const overBudget = budgetPct > 100;
  const nearBudget = budgetPct >= 80 && budgetPct <= 100;

  return (
    <div className="space-y-4">
      {/* Monthly budget bar */}
      <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-sm dark:border-pine-800 dark:bg-pine-900">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold">
              {isRu ? 'Месячный лимит бюджета' : 'Monthly budget limit'}
            </h3>
            <p className="text-xs text-pine-600 dark:text-cream-300/70">
              {monthlyBudget && monthlyBudget > 0
                ? `${formatMoney(stats.monthlyTotal, baseCurrency, language)} / ${formatMoney(monthlyBudget, baseCurrency, language)} (${Math.round(budgetPct)}%)`
                : isRu
                  ? 'Лимит не задан — можно указать в настройках'
                  : 'No limit set — configure it in Settings'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="rounded-xl border border-cream-300 px-3 py-1.5 text-xs font-medium transition hover:border-terracotta-500 dark:border-pine-700"
          >
            {monthlyBudget && monthlyBudget > 0
              ? isRu
                ? 'Изменить'
                : 'Edit'
              : isRu
                ? 'Задать лимит'
                : 'Set limit'}
          </button>
        </div>

        {monthlyBudget && monthlyBudget > 0 && (
          <div className="space-y-2">
            <div className="h-3 w-full overflow-hidden rounded-full bg-cream-200 dark:bg-pine-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  overBudget
                    ? 'bg-red-500'
                    : nearBudget
                      ? 'bg-amber-500'
                      : 'bg-terracotta-500'
                }`}
                style={{ width: `${Math.min(100, budgetPct)}%` }}
              />
            </div>
            {overBudget && (
              <div className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                <AlertTriangle className="h-3.5 w-3.5" />
                {isRu
                  ? `Превышение на ${formatMoney(stats.monthlyTotal - monthlyBudget, baseCurrency, language)}`
                  : `Over budget by ${formatMoney(stats.monthlyTotal - monthlyBudget, baseCurrency, language)}`}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Category breakdown */}
        <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-sm dark:border-pine-800 dark:bg-pine-900">
          <h3 className="mb-4 text-sm font-semibold">
            {isRu ? 'Расходы по категориям (в мес.)' : 'Spending by category (monthly)'}
          </h3>
          {stats.categories.length === 0 ? (
            <p className="text-sm text-pine-600 dark:text-cream-300/70">
              {isRu ? 'Нет активных подписок' : 'No active subscriptions'}
            </p>
          ) : (
            <div className="space-y-3">
              {stats.categories.map(({ category, value, pct }) => (
                <div key={category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{t.categories[category]}</span>
                    <span className="text-pine-600 dark:text-cream-300/80">
                      {formatMoney(value, baseCurrency, language)} • {Math.round(pct)}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-cream-200 dark:bg-pine-800">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(3, pct)}%`,
                        backgroundColor: CATEGORY_COLORS[category] || '#DE6E46',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Currency breakdown */}
        <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-sm dark:border-pine-800 dark:bg-pine-900">
          <h3 className="mb-4 text-sm font-semibold">
            {isRu ? 'По валютам списаний (в мес.)' : 'By billing currency (monthly)'}
          </h3>
          {stats.currencies.length === 0 ? (
            <p className="text-sm text-pine-600 dark:text-cream-300/70">
              {isRu ? 'Нет активных подписок' : 'No active subscriptions'}
            </p>
          ) : (
            <div className="space-y-3">
              {stats.currencies.map(({ currency, value, pct }) => (
                <div key={currency} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold">{currency}</span>
                    <span className="text-pine-600 dark:text-cream-300/80">
                      {formatMoney(value, baseCurrency, language)} • {Math.round(pct)}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-cream-200 dark:bg-pine-800">
                    <div
                      className="h-full rounded-full bg-pine-900 dark:bg-cream-200"
                      style={{ width: `${Math.max(3, pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {stats.trialCount > 0 && (
            <div className="mt-5 rounded-2xl bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
              {isRu
                ? `Активных пробных периодов: ${stats.trialCount}`
                : `Active free trials: ${stats.trialCount}`}
            </div>
          )}
        </div>
      </div>

      {/* Top 5 yearly */}
      <div className="rounded-3xl border border-cream-300 bg-white p-5 shadow-sm dark:border-pine-800 dark:bg-pine-900">
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-terracotta-500" />
          <h3 className="text-sm font-semibold">
            {isRu ? 'Топ-5 самых дорогих в год' : 'Top 5 highest yearly cost'}
          </h3>
        </div>
        {stats.topFive.length === 0 ? (
          <p className="text-sm text-pine-600 dark:text-cream-300/70">
            {isRu ? 'Нет активных подписок' : 'No active subscriptions'}
          </p>
        ) : (
          <div className="space-y-2">
            {stats.topFive.map(({ sub, monthly, yearly }, index) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => onSelectSubscription(sub)}
                className="flex w-full items-center justify-between rounded-2xl border border-cream-200 px-3.5 py-2.5 text-left transition hover:border-terracotta-500 dark:border-pine-800 dark:hover:border-terracotta-500"
              >
                <div className="flex items-center gap-3">
                  <span className="w-4 text-center text-xs font-bold text-pine-600/70 dark:text-cream-300/60">
                    {index + 1}
                  </span>
                  <ServiceIcon name={sub.name} color={sub.color} size="md" />
                  <div>
                    <div className="text-sm font-semibold">{sub.name}</div>
                    <div className="text-xs text-pine-600 dark:text-cream-300/70">
                      {t.categories[sub.category]}
                      {sub.splitCount && sub.splitCount > 1 ? ` • ÷${sub.splitCount}` : ''}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold">
                    {formatMoney(yearly, baseCurrency, language)}
                    <span className="text-xs font-normal text-pine-600 dark:text-cream-300/60">
                      {' '}
                      {t.perYear}
                    </span>
                  </div>
                  <div className="text-xs text-pine-600 dark:text-cream-300/70">
                    {formatMoney(monthly, baseCurrency, language)} {t.perMonth}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
