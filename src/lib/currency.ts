import type { BillingCycle, Category, Currency, ExchangeRates } from '../types';

export const CURRENCIES: Currency[] = ['USD', 'EUR', 'RUB', 'KZT'];

export const CURRENCY_META: Record<Currency, { symbol: string; label: string; decimals: number }> = {
  USD: { symbol: '$', label: 'US Dollar', decimals: 2 },
  EUR: { symbol: '€', label: 'Euro', decimals: 2 },
  RUB: { symbol: '₽', label: 'Russian Ruble', decimals: 0 },
  KZT: { symbol: '₸', label: 'Kazakhstani Tenge', decimals: 0 },
};

// Sensible offline defaults (units per 1 USD)
export const DEFAULT_RATES: ExchangeRates = {
  USD: 1,
  EUR: 0.92,
  RUB: 92,
  KZT: 495,
  updatedAt: undefined,
};

export function convertCurrency(
  amount: number,
  from: Currency,
  to: Currency,
  rates: ExchangeRates,
): number {
  if (from === to) return amount;
  const fromRate = rates[from] || 1;
  const toRate = rates[to] || 1;
  const inUsd = amount / fromRate;
  return inUsd * toRate;
}

export function effectivePrice(sub: { price: number; splitCount?: number }): number {
  const split = sub.splitCount && sub.splitCount > 1 ? sub.splitCount : 1;
  return sub.price / split;
}

export function toMonthlyAmount(
  price: number,
  cycle: BillingCycle,
  customIntervalDays?: number,
): number {
  switch (cycle) {
    case 'weekly':
      return (price * 52) / 12;
    case 'monthly':
      return price;
    case 'quarterly':
      return price / 3;
    case 'yearly':
      return price / 12;
    case 'custom': {
      const days = Math.max(1, customIntervalDays || 30);
      return (price * (365.25 / 12)) / days;
    }
  }
}

export function toYearlyAmount(
  price: number,
  cycle: BillingCycle,
  customIntervalDays?: number,
): number {
  return toMonthlyAmount(price, cycle, customIntervalDays) * 12;
}

export function formatMoney(amount: number, currency: Currency, locale: string): string {
  const { decimals } = CURRENCY_META[currency];
  return new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : 'en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

export async function fetchLiveRates(): Promise<ExchangeRates> {
  const response = await fetch('https://open.er-api.com/v6/latest/USD');
  if (!response.ok) {
    throw new Error('Failed to fetch exchange rates');
  }
  const data = (await response.json()) as { rates?: Record<string, number> };
  const r = data.rates;
  if (!r || !r.EUR || !r.RUB || !r.KZT) {
    throw new Error('Incomplete exchange rate response');
  }
  return {
    USD: 1,
    EUR: Number(r.EUR.toFixed(4)),
    RUB: Number(r.RUB.toFixed(2)),
    KZT: Number(r.KZT.toFixed(2)),
    updatedAt: new Date().toISOString(),
  };
}

export const CATEGORY_COLORS: Record<Category, string> = {
  streaming: '#E06D44',
  music: '#10B981',
  cloud: '#3B82F6',
  productivity: '#6366F1',
  ai: '#0EA5E9',
  gaming: '#8B5CF6',
  utilities: '#F59E0B',
  health: '#EC4899',
  education: '#14B8A6',
  other: '#64748B',
};
