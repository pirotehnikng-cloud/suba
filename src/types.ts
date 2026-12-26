export type Currency = 'USD' | 'EUR' | 'RUB' | 'KZT';

export type Language = 'ru' | 'en';

export type Theme = 'light' | 'dark';

export type BillingCycle = 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';

export type SubscriptionStatus = 'active' | 'paused' | 'archived';

export type Category =
  | 'streaming'
  | 'music'
  | 'cloud'
  | 'productivity'
  | 'ai'
  | 'gaming'
  | 'utilities'
  | 'health'
  | 'education'
  | 'other';

export interface PriceHistoryEntry {
  price: number;
  currency: Currency;
  changedAt: string; // ISO string
}

export interface PaymentLogEntry {
  paidAt: string; // YYYY-MM-DD
  price: number;
  currency: Currency;
}

export interface Subscription {
  id: string;
  name: string;
  price: number;
  currency: Currency;
  cycle: BillingCycle;
  customIntervalDays?: number; // used when cycle === 'custom'
  nextBillingDate: string; // YYYY-MM-DD
  category: Category;
  status: SubscriptionStatus;
  color: string;
  reminderDays: number;
  isTrial?: boolean;
  splitCount?: number; // 1 = solo, 2+ = shared/family split
  paymentMethod?: string;
  cancelUrl?: string;
  tags?: string[];
  priceHistory?: PriceHistoryEntry[];
  paymentLog?: PaymentLogEntry[];
  note?: string;
  deletedAt?: string; // soft-delete tombstone (ISO) for offline sync
  createdAt: string;
  updatedAt: string;
}

export interface ExchangeRates {
  // Base is always USD: how many units of currency per 1 USD
  USD: number;
  EUR: number;
  RUB: number;
  KZT: number;
  updatedAt?: string;
}

export interface AppSettings {
  language: Language;
  baseCurrency: Currency;
  theme: Theme;
  rates: ExchangeRates;
  monthlyBudget?: number;
  notificationsEnabled?: boolean;
  privacyMode?: boolean;
  pinHash?: string; // SHA-256 hex digest (optional app lock)
  rememberSyncKey?: boolean; // Windows Credential Manager storage via Rust keyring
}

export interface AppDataBackup {
  version: 1;
  exportedAt: string;
  settings: AppSettings;
  subscriptions: Subscription[];
}
