import { describe, expect, it } from 'vitest';
import { parseBankStatementCsv } from '../bankImport';

describe('bank statement CSV parser', () => {
  it('detects recurring subscriptions from semicolon-delimited Russian bank CSV', () => {
    const csv = [
      'Дата;Описание;Сумма;Валюта',
      '2026-10-05;Яндекс Плюс;-399;RUB',
      '2026-11-05;Яндекс Плюс;-399;RUB',
      '2026-11-12;Кофейня у дома;-250;RUB',
      '2026-11-20;Spotify;-11.99;USD',
    ].join('\n');

    const candidates = parseBankStatementCsv(csv, 'RUB');
    expect(candidates.length).toBe(3);
    expect(candidates[0].name).toBe('Яндекс Плюс');
    expect(candidates[0].occurrences).toBe(2);
    expect(candidates[0].price).toBe(399);
    expect(candidates[0].cycle).toBe('monthly');
  });
});
