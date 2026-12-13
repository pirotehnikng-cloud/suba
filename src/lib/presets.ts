import type { Category, Currency, Subscription } from '../types';
import { addDaysISO } from './dates';

export interface ServicePreset {
  name: string;
  category: Category;
  color: string;
  defaultCurrency: Currency;
  defaultPrice: number;
}

export const SERVICE_PRESETS: ServicePreset[] = [
  { name: 'Spotify', category: 'music', color: '#1DB954', defaultCurrency: 'USD', defaultPrice: 11.99 },
  { name: 'YouTube Premium', category: 'streaming', color: '#FF0000', defaultCurrency: 'USD', defaultPrice: 13.99 },
  { name: 'Netflix', category: 'streaming', color: '#E50914', defaultCurrency: 'USD', defaultPrice: 15.49 },
  { name: 'ChatGPT Plus', category: 'ai', color: '#10A37F', defaultCurrency: 'USD', defaultPrice: 20 },
  { name: 'Claude Pro', category: 'ai', color: '#D97757', defaultCurrency: 'USD', defaultPrice: 20 },
  { name: 'Gemini Advanced', category: 'ai', color: '#4F46E5', defaultCurrency: 'USD', defaultPrice: 19.99 },
  { name: 'iCloud+', category: 'cloud', color: '#228BE6', defaultCurrency: 'USD', defaultPrice: 2.99 },
  { name: 'Google One', category: 'cloud', color: '#4285F4', defaultCurrency: 'USD', defaultPrice: 1.99 },
  { name: 'Telegram Premium', category: 'productivity', color: '#2AABEE', defaultCurrency: 'RUB', defaultPrice: 299 },
  { name: 'Discord Nitro', category: 'gaming', color: '#5865F2', defaultCurrency: 'USD', defaultPrice: 9.99 },
  { name: 'Notion', category: 'productivity', color: '#2F3437', defaultCurrency: 'USD', defaultPrice: 10 },
  { name: 'Figma', category: 'productivity', color: '#1E1E1E', defaultCurrency: 'USD', defaultPrice: 15 },
  { name: 'GitHub Copilot', category: 'ai', color: '#24292F', defaultCurrency: 'USD', defaultPrice: 10 },
  { name: 'Яндекс Плюс', category: 'streaming', color: '#E06D44', defaultCurrency: 'RUB', defaultPrice: 399 },
  { name: 'Кинопоиск', category: 'streaming', color: '#FF5500', defaultCurrency: 'RUB', defaultPrice: 399 },
  { name: 'Ozon Premium', category: 'utilities', color: '#005BFF', defaultCurrency: 'RUB', defaultPrice: 199 },
  { name: 'СберПрайм', category: 'utilities', color: '#21A038', defaultCurrency: 'RUB', defaultPrice: 299 },
  { name: 'VK Музыка', category: 'music', color: '#0077FF', defaultCurrency: 'RUB', defaultPrice: 169 },
  { name: 'PlayStation Plus', category: 'gaming', color: '#00439C', defaultCurrency: 'EUR', defaultPrice: 8.99 },
  { name: 'Xbox Game Pass', category: 'gaming', color: '#107C10', defaultCurrency: 'USD', defaultPrice: 11.99 },
  { name: 'VPN', category: 'utilities', color: '#0F2A22', defaultCurrency: 'EUR', defaultPrice: 5 },
];

export const COLOR_SWATCHES = [
  '#0F2A22',
  '#E06D44',
  '#10B981',
  '#228BE6',
  '#6366F1',
  '#8B5CF6',
  '#D9480F',
  '#F59E0B',
  '#EC4899',
  '#475569',
];

export function createDemoSubscriptions(): Subscription[] {
  const now = new Date().toISOString();
  return [
    {
      id: crypto.randomUUID(),
      name: 'ChatGPT Plus',
      price: 20,
      currency: 'USD',
      cycle: 'monthly',
      nextBillingDate: addDaysISO(3),
      category: 'ai',
      status: 'active',
      color: '#0F2A22',
      reminderDays: 3,
      paymentMethod: 'Visa •• 4821',
      note: '',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      name: 'Spotify Duo',
      price: 11.99,
      currency: 'EUR',
      cycle: 'monthly',
      nextBillingDate: addDaysISO(9),
      category: 'music',
      status: 'active',
      color: '#10B981',
      reminderDays: 2,
      paymentMethod: 'Mastercard •• 1044',
      note: '',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      name: 'Яндекс Плюс',
      price: 399,
      currency: 'RUB',
      cycle: 'monthly',
      nextBillingDate: addDaysISO(14),
      category: 'streaming',
      status: 'active',
      color: '#E06D44',
      reminderDays: 2,
      paymentMethod: 'Мир •• 7710',
      note: '',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      name: 'iCloud+ 200 GB',
      price: 1490,
      currency: 'KZT',
      cycle: 'monthly',
      nextBillingDate: addDaysISO(21),
      category: 'cloud',
      status: 'active',
      color: '#228BE6',
      reminderDays: 3,
      paymentMethod: 'Kaspi •• 3390',
      note: '',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      name: 'GitHub Pro',
      price: 48,
      currency: 'USD',
      cycle: 'yearly',
      nextBillingDate: addDaysISO(5),
      category: 'productivity',
      status: 'active',
      color: '#6366F1',
      reminderDays: 7,
      paymentMethod: 'Visa •• 4821',
      note: 'Annual plan',
      createdAt: now,
      updatedAt: now,
    },
  ];
}
