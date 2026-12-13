import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { AppSettings, BillingCycle, Category, Currency, ExchangeRates, Subscription, SubscriptionStatus } from '../types';
import { DEFAULT_RATES } from './currency';

const CONFIG_KEY = 'suba:supabase-config:v1';

// Public client defaults for the official Suba Supabase project (eu-central-1).
// Publishable keys are safe in client apps; row access is enforced strictly by Postgres RLS.
const DEFAULT_SUPABASE_URL = 'https://qfyfilqevsludcszbqvy.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_Alz38LrZUnWuaxKe50elOw_2C5CqdwK';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export function loadSupabaseConfig(): SupabaseConfig {
  const envUrl =
    (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || DEFAULT_SUPABASE_URL;
  const envKey =
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
    DEFAULT_SUPABASE_PUBLISHABLE_KEY;

  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SupabaseConfig>;
      return {
        url: parsed.url?.trim() || envUrl,
        anonKey: parsed.anonKey?.trim() || envKey,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { url: envUrl, anonKey: envKey };
}

export function saveSupabaseConfig(config: SupabaseConfig): void {
  localStorage.setItem(
    CONFIG_KEY,
    JSON.stringify({ url: config.url.trim(), anonKey: config.anonKey.trim() }),
  );
  cachedClient = null;
  cachedKey = '';
}

export function clearSupabaseConfig(): void {
  localStorage.removeItem(CONFIG_KEY);
  cachedClient = null;
  cachedKey = '';
}

let cachedClient: SupabaseClient | null = null;
let cachedKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const cfg = loadSupabaseConfig();
  if (!cfg.url || !cfg.anonKey) return null;
  const key = `${cfg.url}|${cfg.anonKey}`;
  if (cachedClient && cachedKey === key) return cachedClient;
  try {
    cachedClient = createClient(cfg.url, cfg.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        storageKey: 'suba:supabase-auth',
      },
    });
    cachedKey = key;
    return cachedClient;
  } catch {
    return null;
  }
}

interface RemoteSubscriptionRow {
  id: string;
  user_id: string;
  name: string;
  price: number | string;
  currency: string;
  cycle: string;
  next_billing_date: string;
  category: string;
  status: string;
  color: string;
  reminder_days: number;
  payment_method: string | null;
  note: string | null;
  created_at: string;
  updated_at: string;
}

function rowToSubscription(row: RemoteSubscriptionRow): Subscription {
  return {
    id: row.id,
    name: row.name,
    price: Number(row.price),
    currency: row.currency as Currency,
    cycle: row.cycle as BillingCycle,
    nextBillingDate: row.next_billing_date,
    category: row.category as Category,
    status: row.status as SubscriptionStatus,
    color: row.color || '#102A21',
    reminderDays: row.reminder_days ?? 3,
    paymentMethod: row.payment_method ?? undefined,
    note: row.note ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function subscriptionToRow(sub: Subscription, userId: string): RemoteSubscriptionRow {
  return {
    id: sub.id,
    user_id: userId,
    name: sub.name,
    price: sub.price,
    currency: sub.currency,
    cycle: sub.cycle,
    next_billing_date: sub.nextBillingDate,
    category: sub.category,
    status: sub.status,
    color: sub.color,
    reminder_days: sub.reminderDays,
    payment_method: sub.paymentMethod ?? null,
    note: sub.note ?? null,
    created_at: sub.createdAt,
    updated_at: sub.updatedAt,
  };
}

export async function getCurrentUser(): Promise<User | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data } = await client.auth.getUser();
  return data.user ?? null;
}

/**
 * Two-way merge by updatedAt timestamp:
 * - Remote items missing locally are pulled down.
 * - Local items missing remotely are pushed up.
 * - Conflicting IDs keep the record with the newer updatedAt.
 */
export async function syncWithSupabase(
  localSubs: Subscription[],
  localSettings: AppSettings,
): Promise<{ subscriptions: Subscription[]; settings?: Partial<AppSettings>; user: User }> {
  const client = getSupabaseClient();
  if (!client) throw new Error('Supabase is not configured');

  const { data: userData, error: userErr } = await client.auth.getUser();
  if (userErr || !userData.user) throw new Error('Not signed in');
  const user = userData.user;

  // 1. Pull remote subscriptions
  const { data: remoteRows, error: pullErr } = await client
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.id);

  if (pullErr) throw pullErr;

  const remoteSubs = ((remoteRows ?? []) as RemoteSubscriptionRow[]).map(rowToSubscription);
  const remoteMap = new Map(remoteSubs.map((s) => [s.id, s]));
  const localMap = new Map(localSubs.map((s) => [s.id, s]));

  const merged: Subscription[] = [];
  const toPush: Subscription[] = [];
  const allIds = new Set<string>([...remoteMap.keys(), ...localMap.keys()]);

  for (const id of allIds) {
    const loc = localMap.get(id);
    const rem = remoteMap.get(id);
    if (loc && !rem) {
      merged.push(loc);
      toPush.push(loc);
    } else if (!loc && rem) {
      merged.push(rem);
    } else if (loc && rem) {
      if (new Date(loc.updatedAt).getTime() >= new Date(rem.updatedAt).getTime()) {
        merged.push(loc);
        if (loc.updatedAt !== rem.updatedAt) {
          toPush.push(loc);
        }
      } else {
        merged.push(rem);
      }
    }
  }

  // 2. Push newer/local-only subscriptions
  if (toPush.length > 0) {
    const rows = toPush.map((s) => subscriptionToRow(s, user.id));
    const { error: pushErr } = await client
      .from('subscriptions')
      .upsert(rows, { onConflict: 'id' });
    if (pushErr) throw pushErr;
  }

  // 3. Push current settings (last-write-wins)
  const { data: remoteSettings } = await client
    .from('user_settings')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  let mergedSettings: Partial<AppSettings> | undefined;
  if (!remoteSettings) {
    await client.from('user_settings').upsert({
      user_id: user.id,
      language: localSettings.language,
      base_currency: localSettings.baseCurrency,
      theme: localSettings.theme,
      rates: localSettings.rates,
      updated_at: new Date().toISOString(),
    });
  } else {
    mergedSettings = {
      language: (remoteSettings.language === 'ru' || remoteSettings.language === 'en'
        ? remoteSettings.language
        : localSettings.language),
      baseCurrency: remoteSettings.base_currency as Currency,
      theme: (remoteSettings.theme === 'dark' || remoteSettings.theme === 'light'
        ? remoteSettings.theme
        : localSettings.theme),
      rates: {
        ...DEFAULT_RATES,
        ...((remoteSettings.rates as Partial<ExchangeRates>) ?? {}),
      },
    };
  }

  return { subscriptions: merged, settings: mergedSettings, user };
}

export async function pushSingleSubscription(sub: Subscription): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  const user = await getCurrentUser();
  if (!user) return;
  await client.from('subscriptions').upsert(subscriptionToRow(sub, user.id), { onConflict: 'id' });
}

export async function deleteRemoteSubscription(id: string): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  const user = await getCurrentUser();
  if (!user) return;
  await client.from('subscriptions').delete().eq('id', id).eq('user_id', user.id);
}

export async function pushRemoteSettings(settings: AppSettings): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  const user = await getCurrentUser();
  if (!user) return;
  await client.from('user_settings').upsert({
    user_id: user.id,
    language: settings.language,
    base_currency: settings.baseCurrency,
    theme: settings.theme,
    rates: settings.rates,
    updated_at: new Date().toISOString(),
  });
}
