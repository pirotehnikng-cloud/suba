import type { BillingCycle } from '../types';

export function todayISO(): string {
  const now = new Date();
  return toISODate(now);
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function advanceDate(
  iso: string,
  cycle: BillingCycle,
  customIntervalDays?: number,
): string {
  const date = parseISODate(iso);
  switch (cycle) {
    case 'weekly':
      date.setDate(date.getDate() + 7);
      break;
    case 'monthly':
      date.setMonth(date.getMonth() + 1);
      break;
    case 'quarterly':
      date.setMonth(date.getMonth() + 3);
      break;
    case 'yearly':
      date.setFullYear(date.getFullYear() + 1);
      break;
    case 'custom':
      date.setDate(date.getDate() + Math.max(1, customIntervalDays || 30));
      break;
  }
  return toISODate(date);
}

/**
 * Ensures nextBillingDate is today or in the future by stepping forward by billing cycle.
 */
export function normalizeUpcomingDate(
  iso: string,
  cycle: BillingCycle,
  customIntervalDays?: number,
): string {
  const today = parseISODate(todayISO());
  let current = iso;
  let guard = 0;
  while (parseISODate(current) < today && guard < 120) {
    current = advanceDate(current, cycle, customIntervalDays);
    guard += 1;
  }
  return current;
}

export function daysUntil(iso: string): number {
  const today = parseISODate(todayISO());
  const target = parseISODate(iso);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatShortDate(iso: string, language: 'ru' | 'en'): string {
  const date = parseISODate(iso);
  return new Intl.DateTimeFormat(language === 'ru' ? 'ru-RU' : 'en-US', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function addDaysISO(days: number): string {
  const date = parseISODate(todayISO());
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

export function getMonthDaysGrid(year: number, month: number): Array<{ date: Date; inMonth: boolean }> {
  const firstOfMonth = new Date(year, month, 1);
  // Monday-first grid (0 = Mon ... 6 = Sun)
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - startOffset);
  const cells: Array<{ date: Date; inMonth: boolean }> = [];
  for (let i = 0; i < 42; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    cells.push({ date: d, inMonth: d.getMonth() === month });
  }
  return cells;
}

export function getBillingOccurrencesInMonth(
  startIso: string,
  cycle: BillingCycle,
  year: number,
  month: number,
  customIntervalDays?: number,
): string[] {
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0);
  const results: string[] = [];
  const stepDays = Math.max(1, customIntervalDays || 30);

  let cursor = parseISODate(startIso);
  // Step backward if the anchor is after this month
  let guard = 0;
  while (cursor > monthEnd && guard < 120) {
    const prev = new Date(cursor);
    if (cycle === 'weekly') prev.setDate(prev.getDate() - 7);
    if (cycle === 'monthly') prev.setMonth(prev.getMonth() - 1);
    if (cycle === 'quarterly') prev.setMonth(prev.getMonth() - 3);
    if (cycle === 'yearly') prev.setFullYear(prev.getFullYear() - 1);
    if (cycle === 'custom') prev.setDate(prev.getDate() - stepDays);
    cursor = prev;
    guard += 1;
  }

  // Step forward until past monthEnd
  guard = 0;
  while (cursor <= monthEnd && guard < 200) {
    if (cursor >= monthStart && cursor <= monthEnd) {
      results.push(toISODate(cursor));
    }
    const next = new Date(cursor);
    if (cycle === 'weekly') next.setDate(next.getDate() + 7);
    if (cycle === 'monthly') next.setMonth(next.getMonth() + 1);
    if (cycle === 'quarterly') next.setMonth(next.getMonth() + 3);
    if (cycle === 'yearly') next.setFullYear(next.getFullYear() + 1);
    if (cycle === 'custom') next.setDate(next.getDate() + stepDays);
    cursor = next;
    guard += 1;
  }
  return results;
}
