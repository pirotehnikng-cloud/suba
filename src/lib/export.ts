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
