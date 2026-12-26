import { describe, expect, it } from 'vitest';
import { advanceDate, getBillingOccurrencesInMonth } from '../dates';

describe('date helpers', () => {
  it('advances dates by standard and custom cycles', () => {
    expect(advanceDate('2026-01-15', 'weekly')).toBe('2026-01-22');
    expect(advanceDate('2026-01-15', 'monthly')).toBe('2026-02-15');
    expect(advanceDate('2026-01-15', 'quarterly')).toBe('2026-04-15');
    expect(advanceDate('2026-01-15', 'yearly')).toBe('2027-01-15');
    expect(advanceDate('2026-01-01', 'custom', 45)).toBe('2026-02-15');
  });

  it('finds all custom interval occurrences inside a given month', () => {
    const dates = getBillingOccurrencesInMonth('2026-03-01', 'custom', 2026, 2, 14);
    expect(dates).toEqual(['2026-03-01', '2026-03-15', '2026-03-29']);
  });
});
