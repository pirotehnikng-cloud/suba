import type { AppSettings, Subscription } from '../types';
import { convertCurrency, effectivePrice } from './currency';
import type { Translations } from './i18n';

function escapeCsv(value: string | number | boolean | undefined): string {
  const str = String(value ?? '');
  if (/[",\n;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportSubscriptionsCsv(
  subscriptions: Subscription[],
  settings: AppSettings,
  t: Translations,
): void {
  const headers = [
    'Name',
    'Price',
    'Your Share',
    'Split',
    'Currency',
    `Converted (${settings.baseCurrency})`,
    'Cycle',
    'Next Billing Date',
    'Category',
    'Status',
    'Trial',
    'Reminder Days',
    'Payment Method',
    'Note',
  ];

  const rows = subscriptions.map((sub) => {
    const share = effectivePrice(sub);
    const converted = convertCurrency(share, sub.currency, settings.baseCurrency, settings.rates);
    return [
      escapeCsv(sub.name),
      escapeCsv(sub.price.toFixed(2)),
      escapeCsv(share.toFixed(2)),
      escapeCsv(sub.splitCount && sub.splitCount > 1 ? sub.splitCount : 1),
      escapeCsv(sub.currency),
      escapeCsv(converted.toFixed(2)),
      escapeCsv(t.cycles[sub.cycle]),
      escapeCsv(sub.nextBillingDate),
      escapeCsv(t.categories[sub.category]),
      escapeCsv(sub.status === 'active' ? t.active : t.paused),
      escapeCsv(sub.isTrial ? 'Yes' : 'No'),
      escapeCsv(sub.reminderDays),
      escapeCsv(sub.paymentMethod ?? ''),
      escapeCsv(sub.note ?? ''),
    ].join(',');
  });

  // Add UTF-8 BOM so Microsoft Excel renders Cyrillic cleanly.
  const csvContent = `\uFEFF${[headers.join(','), ...rows].join('\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `suba-subscriptions-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function escapeIcs(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function rruleForCycle(cycle: Subscription['cycle'], customIntervalDays?: number): string {
  switch (cycle) {
    case 'weekly':
      return 'FREQ=WEEKLY';
    case 'monthly':
      return 'FREQ=MONTHLY';
    case 'quarterly':
      return 'FREQ=MONTHLY;INTERVAL=3';
    case 'yearly':
      return 'FREQ=YEARLY';
    case 'custom':
      return `FREQ=DAILY;INTERVAL=${Math.max(1, customIntervalDays || 30)}`;
  }
}

export function exportSubscriptionsIcs(subscriptions: Subscription[], t: Translations): void {
  const active = subscriptions.filter((s) => s.status === 'active');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Suba//Subscription Manager//EN',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:Suba Subscriptions',
  ];

  for (const sub of active) {
    const dt = sub.nextBillingDate.replace(/-/g, '');
    const share = effectivePrice(sub);
    const summary = `${sub.name} — ${share.toFixed(2)} ${sub.currency}`;
    const descParts = [t.categories[sub.category]];
    if (sub.isTrial) descParts.push('Trial');
    if (sub.paymentMethod) descParts.push(sub.paymentMethod);
    if (sub.note) descParts.push(sub.note);

    lines.push(
      'BEGIN:VEVENT',
      `UID:${sub.id}@suba.app`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${dt}`,
      `RRULE:${rruleForCycle(sub.cycle, sub.customIntervalDays)}`,
      `SUMMARY:${escapeIcs(summary)}`,
      `DESCRIPTION:${escapeIcs(descParts.join(' • '))}`,
      'END:VEVENT',
    );
  }

  lines.push('END:VCALENDAR');

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `suba-renewals-${new Date().toISOString().slice(0, 10)}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}
