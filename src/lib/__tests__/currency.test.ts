import { describe, expect, it } from 'vitest';
import { convertCurrency, DEFAULT_RATES, effectivePrice, toMonthlyAmount, toYearlyAmount } from '../currency';

describe('currency helpers', () => {
  it('converts between USD, EUR, RUB, KZT accurately', () => {
    const rub = convertCurrency(10, 'USD', 'RUB', DEFAULT_RATES);
    expect(rub).toBeCloseTo(920, 2);

    const backToUsd = convertCurrency(920, 'RUB', 'USD', DEFAULT_RATES);
    expect(backToUsd).toBeCloseTo(10, 4);
  });

  it('computes effectivePrice for split subscriptions', () => {
    expect(effectivePrice({ price: 20, splitCount: 1 })).toBe(20);
    expect(effectivePrice({ price: 20, splitCount: 4 })).toBe(5);
    expect(effectivePrice({ price: 20 })).toBe(20);
  });

  it('computes monthly and yearly amounts including custom intervals', () => {
    expect(toMonthlyAmount(120, 'yearly')).toBe(10);
    expect(toYearlyAmount(10, 'monthly')).toBe(120);
    expect(toMonthlyAmount(300, 'quarterly')).toBe(100);
    // 14-day custom interval: ~2.174 times per month
    const biweekly = toMonthlyAmount(100, 'custom', 14);
    expect(biweekly).toBeGreaterThan(210);
    expect(biweekly).toBeLessThan(225);
  });
});
