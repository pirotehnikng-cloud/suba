import type { BillingCycle, Category, Currency } from '../types';
import { findBrandMatch } from '../components/ServiceIcon';

export interface BankCandidate {
  id: string;
  name: string;
  price: number;
  currency: Currency;
  cycle: BillingCycle;
  lastDate: string;
  occurrences: number;
  category: Category;
  color: string;
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseDateToken(raw: string): string | null {
  const s = raw.trim().replace(/['"]/g, '');
  // YYYY-MM-DD
  let m = s.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (m) {
    return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  }
  // DD.MM.YYYY or DD/MM/YYYY
  m = s.match(/(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
  if (m) {
    return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  }
  return null;
}

function parseAmountToken(raw: string): number | null {
  const cleaned = raw
    .replace(/\s+/g, '')
    .replace(/[₽$€₸]/g, '')
    .replace(/(RUB|USD|EUR|KZT)/gi, '')
    .replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const num = parseFloat(cleaned);
  return Number.isNaN(num) ? null : num;
}

function detectCurrency(raw: string, fallback: Currency): Currency {
  const upper = raw.toUpperCase();
  if (upper.includes('USD') || raw.includes('$')) return 'USD';
  if (upper.includes('EUR') || raw.includes('€')) return 'EUR';
  if (upper.includes('KZT') || raw.includes('₸')) return 'KZT';
  if (upper.includes('RUB') || upper.includes('RUR') || raw.includes('₽')) return 'RUB';
  return fallback;
}

function normalizeMerchant(raw: string): string {
  return raw
    .replace(/\d{2,}/g, '')
    .replace(/[*#•]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function inferCategory(name: string): Category {
  const low = name.toLowerCase();
  if (/(spotify|music|музыка|tidal|apple music)/.test(low)) return 'music';
  if (/(netflix|youtube|кинопоиск|twitch|ivi|okko)/.test(low)) return 'streaming';
  if (/(chatgpt|openai|claude|gemini|midjourney|copilot|cursor)/.test(low)) return 'ai';
  if (/(icloud|google one|dropbox|onedrive|yandex disk)/.test(low)) return 'cloud';
  if (/(playstation|xbox|steam|discord|nintendo)/.test(low)) return 'gaming';
  if (/(telegram|notion|figma|adobe|github)/.test(low)) return 'productivity';
  if (/(ozon|сбер|vpn|мтс|билайн|мегафон)/.test(low)) return 'utilities';
  return 'other';
}

/**
 * Parses a bank statement CSV locally in the browser and detects recurring charges.
 */
export function parseBankStatementCsv(
  text: string,
  defaultCurrency: Currency = 'RUB',
): BankCandidate[] {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const first = lines[0];
  const semiCount = (first.match(/;/g) ?? []).length;
  const commaCount = (first.match(/,/g) ?? []).length;
  const delimiter = semiCount >= commaCount ? ';' : ',';

  const groups = new Map<
    string,
    {
      displayName: string;
      price: number;
      currency: Currency;
      dates: string[];
    }
  >();

  // Skip header if it doesn't contain a date
  const startIdx = parseDateToken(first) ? 0 : 1;

  for (let i = startIdx; i < lines.length; i += 1) {
    const cols = splitCsvLine(lines[i], delimiter);
    if (cols.length < 2) continue;

    let dateIso: string | null = null;
    let amount: number | null = null;
    let currency: Currency = defaultCurrency;
    let bestText = '';

    for (const col of cols) {
      if (!dateIso) {
        const d = parseDateToken(col);
        if (d) {
          dateIso = d;
          continue;
        }
      }
      const amt = parseAmountToken(col);
      if (amt !== null && amt !== 0) {
        // Prefer negative charges if present, or positive amounts when bank lists expenses positively
        if (amount === null || amt < 0) {
          amount = Math.abs(amt);
          currency = detectCurrency(col, currency);
        }
        continue;
      }
      if (col.length > bestText.length && !/^(RUB|USD|EUR|KZT)$/i.test(col)) {
        bestText = col;
      } else {
        currency = detectCurrency(col, currency);
      }
    }

    if (!dateIso || !amount || !bestText) continue;

    const cleanName = normalizeMerchant(bestText);
    if (!cleanName || cleanName.length < 2) continue;
    const key = `${cleanName.toLowerCase()}|${amount.toFixed(2)}|${currency}`;

    const existing = groups.get(key);
    if (existing) {
      existing.dates.push(dateIso);
    } else {
      groups.set(key, {
        displayName: cleanName.slice(0, 48),
        price: Number(amount.toFixed(2)),
        currency,
        dates: [dateIso],
      });
    }
  }

  const candidates: BankCandidate[] = [];
  for (const [, g] of groups) {
    const sortedDates = Array.from(new Set(g.dates)).sort();
    let cycle: BillingCycle = 'monthly';
    if (sortedDates.length >= 2) {
      const d1 = new Date(sortedDates[sortedDates.length - 2]).getTime();
      const d2 = new Date(sortedDates[sortedDates.length - 1]).getTime();
      const diffDays = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
      if (diffDays <= 10) cycle = 'weekly';
      else if (diffDays >= 75 && diffDays <= 105) cycle = 'quarterly';
      else if (diffDays >= 330) cycle = 'yearly';
    }

    const brand = findBrandMatch(g.displayName);
    candidates.push({
      id: `${g.displayName}-${g.price}-${g.currency}`,
      name: g.displayName,
      price: g.price,
      currency: g.currency,
      cycle,
      lastDate: sortedDates[sortedDates.length - 1],
      occurrences: g.dates.length,
      category: inferCategory(g.displayName),
      color: brand?.color || '#102A21',
    });
  }

  // Recurring charges (2+ occurrences) first, then highest price
  candidates.sort((a, b) => {
    if (a.occurrences !== b.occurrences) return b.occurrences - a.occurrences;
    return b.price - a.price;
  });

  return candidates;
}
