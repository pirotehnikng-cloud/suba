import type { AppDataBackup, AppSettings, Language, Subscription } from '../types';
import { DEFAULT_RATES } from './currency';
import { createDemoSubscriptions } from './presets';

const SUBS_KEY = 'suba:subscriptions:v1';
const SETTINGS_KEY = 'suba:settings:v1';

export function detectLanguage(): Language {
  if (typeof navigator === 'undefined') return 'en';
  return navigator.language.toLowerCase().startsWith('ru') ? 'ru' : 'en';
}

export function getDefaultSettings(): AppSettings {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const language = detectLanguage();
  return {
    language,
    baseCurrency: language === 'ru' ? 'RUB' : 'USD',
    theme: prefersDark ? 'dark' : 'light',
    rates: { ...DEFAULT_RATES },
    monthlyBudget: undefined,
    notificationsEnabled: true,
    privacyMode: false,
    pinHash: undefined,
    rememberSyncKey: false,
  };
}

/**
 * Local-first storage repository.
 * Phase 2 (Supabase sync) can implement the same interface and sync deltas in the background.
 */
export const localStore = {
  loadSubscriptions(): Subscription[] {
    try {
      const raw = localStorage.getItem(SUBS_KEY);
      if (raw === null) {
        const seeded = createDemoSubscriptions();
        localStorage.setItem(SUBS_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Subscription[]) : [];
    } catch {
      return [];
    }
  },

  saveSubscriptions(items: Subscription[]): void {
    localStorage.setItem(SUBS_KEY, JSON.stringify(items));
  },

  loadSettings(): AppSettings {
    const fallback = getDefaultSettings();
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      return {
        language: parsed.language === 'ru' || parsed.language === 'en' ? parsed.language : fallback.language,
        baseCurrency: parsed.baseCurrency ?? fallback.baseCurrency,
        theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : fallback.theme,
        rates: {
          ...DEFAULT_RATES,
          ...(parsed.rates ?? {}),
        },
        monthlyBudget:
          typeof parsed.monthlyBudget === 'number' && parsed.monthlyBudget > 0
            ? parsed.monthlyBudget
            : undefined,
        notificationsEnabled:
          typeof parsed.notificationsEnabled === 'boolean'
            ? parsed.notificationsEnabled
            : true,
        privacyMode: Boolean(parsed.privacyMode),
        pinHash: typeof parsed.pinHash === 'string' && parsed.pinHash ? parsed.pinHash : undefined,
        rememberSyncKey: Boolean(parsed.rememberSyncKey),
      };
    } catch {
      return fallback;
    }
  },

  saveSettings(settings: AppSettings): void {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },

  exportBackup(subscriptions: Subscription[], settings: AppSettings): AppDataBackup {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      subscriptions,
    };
  },

  parseBackup(jsonText: string): { subscriptions: Subscription[]; settings?: Partial<AppSettings> } {
    const data = JSON.parse(jsonText) as Partial<AppDataBackup> | Subscription[];
    if (Array.isArray(data)) {
      return { subscriptions: data };
    }
    if (!data || !Array.isArray(data.subscriptions)) {
      throw new Error('Invalid backup format');
    }
    return {
      subscriptions: data.subscriptions,
      settings: data.settings,
    };
  },
};
