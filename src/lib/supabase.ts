import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type {
  AppSettings,
  BillingCycle,
  Category,
  Currency,
  ExchangeRates,
  PaymentLogEntry,
  PriceHistoryEntry,
  Subscription,
  SubscriptionStatus,
} from '../types';
import { decryptPayload, deriveEncryptionKey, encryptPayload } from './crypto';
import { DEFAULT_RATES } from './currency';

// Official Suba Supabase project (eu-central-1).
// Publishable keys are safe in client apps; row access is enforced strictly by Postgres RLS.
// Sensitive subscription fields are additionally encrypted client-side with AES-256-GCM.
const SUPABASE_URL =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ||
  'https://qfyfilqevsludcszbqvy.supabase.co';
const SUPABASE_PUBLISHABLE_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  'sb_publishable_Alz38LrZUnWuaxKe50elOw_2C5CqdwK';

let cachedClient: SupabaseClient | null = null;
let encryptionKey: CryptoKey | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        storageKey: 'suba:supabase-auth',
      },
    });
  }
  return cachedClient;
}

export async function unlockEncryptionKey(password: string, userId: string): Promise<void> {
  encryptionKey = await deriveEncryptionKey(password, userId);
}

export function hasEncryptionKey(): boolean {
  return encryptionKey !== null;
}

export function clearEncryptionKey(): void {
  encryptionKey = null;
}

interface EncryptedSubscriptionFields {
  name: string;
  price: number;
  currency: Currency;
  cycle: BillingCycle;
  customIntervalDays?: number;
  nextBillingDate: string;
  category: Category;
  status: SubscriptionStatus;
  color: string;
  reminderDays: number;
  isTrial?: boolean;
  splitCount?: number;
  paymentMethod?: string;
  cancelUrl?: string;
  tags?: string[];
  priceHistory?: PriceHistoryEntry[];
  paymentLog?: PaymentLogEntry[];
  note?: string;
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
  encrypted_payload: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

async function rowToSubscription(
  row: RemoteSubscriptionRow,
  key: CryptoKey,
): Promise<{ sub: Subscription; needsReencrypt: boolean }> {
  if (row.encrypted_payload) {
    const fields = await decryptPayload<EncryptedSubscriptionFields>(row.encrypted_payload, key);
    return {
      sub: {
        id: row.id,
        ...fields,
        deletedAt: row.deleted_at ?? undefined,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      },
      needsReencrypt: false,
    };
  }

  // Legacy plaintext row fallback: migrate cleanly to encrypted on next push.
  return {
    sub: {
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
      deletedAt: row.deleted_at ?? undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    },
    needsReencrypt: true,
  };
}

async function subscriptionToRow(
  sub: Subscription,
  userId: string,
  key: CryptoKey,
): Promise<RemoteSubscriptionRow> {
  const fields: EncryptedSubscriptionFields = {
    name: sub.name,
    price: sub.price,
    currency: sub.currency,
    cycle: sub.cycle,
    customIntervalDays: sub.customIntervalDays,
    nextBillingDate: sub.nextBillingDate,
    category: sub.category,
    status: sub.status,
    color: sub.color,
    reminderDays: sub.reminderDays,
    isTrial: sub.isTrial,
    splitCount: sub.splitCount,
    paymentMethod: sub.paymentMethod,
    cancelUrl: sub.cancelUrl,
    tags: sub.tags,
    priceHistory: sub.priceHistory,
    paymentLog: sub.paymentLog,
    note: sub.note,
  };
  const encryptedPayload = await encryptPayload(fields, key);

  // Plaintext columns are scrubbed to neutral placeholders so Supabase stores only ciphertext.
  // Status stays in the check-constrained set ('active' | 'paused'); real status lives inside encrypted_payload.
  return {
    id: sub.id,
    user_id: userId,
    name: 'Encrypted',
    price: 0,
    currency: 'USD',
    cycle: 'monthly',
    next_billing_date: '2000-01-01',
    category: 'other',
    status: 'active',
    color: '#102A21',
    reminder_days: 0,
    payment_method: null,
    note: null,
    encrypted_payload: encryptedPayload,
    deleted_at: sub.deletedAt ?? null,
    created_at: sub.createdAt,
    updated_at: sub.updatedAt,
  };
}

export async function getCurrentUser(): Promise<User | null> {
  const client = getSupabaseClient();
  const { data } = await client.auth.getUser();
  return data.user ?? null;
}

/**
 * Two-way encrypted merge by updatedAt timestamp.
 */
export async function syncWithSupabase(
  localSubs: Subscription[],
  localSettings: AppSettings,
): Promise<{ subscriptions: Subscription[]; settings?: Partial<AppSettings>; user: User }> {
  if (!encryptionKey) {
    throw new Error('LOCKED');
  }
  const key = encryptionKey;
  const client = getSupabaseClient();

  const { data: userData, error: userErr } = await client.auth.getUser();
  if (userErr || !userData.user) throw new Error('Not signed in');
  const user = userData.user;

  // 1. Pull and decrypt remote subscriptions
  const { data: remoteRows, error: pullErr } = await client
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.id);

  if (pullErr) throw pullErr;

  const remoteMap = new Map<string, Subscription>();
  const reencryptIds = new Set<string>();

  for (const row of (remoteRows ?? []) as RemoteSubscriptionRow[]) {
    const { sub, needsReencrypt } = await rowToSubscription(row, key);
    remoteMap.set(sub.id, sub);
    if (needsReencrypt) reencryptIds.add(sub.id);
  }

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
      if (reencryptIds.has(id)) toPush.push(rem);
    } else if (loc && rem) {
      if (new Date(loc.updatedAt).getTime() >= new Date(rem.updatedAt).getTime()) {
        merged.push(loc);
        if (loc.updatedAt !== rem.updatedAt || reencryptIds.has(id)) {
          toPush.push(loc);
        }
      } else {
        merged.push(rem);
        if (reencryptIds.has(id)) toPush.push(rem);
      }
    }
  }

  // 2. Encrypt and push newer/local-only/legacy subscriptions
  if (toPush.length > 0) {
    const rows = await Promise.all(toPush.map((s) => subscriptionToRow(s, user.id, key)));
    const { error: pushErr } = await client
      .from('subscriptions')
      .upsert(rows, { onConflict: 'id' });
    if (pushErr) throw pushErr;
  }

  // 3. Sync basic UI preferences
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
      language:
        remoteSettings.language === 'ru' || remoteSettings.language === 'en'
          ? remoteSettings.language
          : localSettings.language,
      baseCurrency: remoteSettings.base_currency as Currency,
      theme:
        remoteSettings.theme === 'dark' || remoteSettings.theme === 'light'
          ? remoteSettings.theme
          : localSettings.theme,
      rates: {
        ...DEFAULT_RATES,
        ...((remoteSettings.rates as Partial<ExchangeRates>) ?? {}),
      },
    };
  }

  return { subscriptions: merged, settings: mergedSettings, user };
}

export async function pushSingleSubscription(sub: Subscription): Promise<void> {
  if (!encryptionKey) return;
  const user = await getCurrentUser();
  if (!user) return;
  const client = getSupabaseClient();
  const row = await subscriptionToRow(sub, user.id, encryptionKey);
  await client.from('subscriptions').upsert(row, { onConflict: 'id' });
}

export async function deleteRemoteSubscription(sub: Subscription): Promise<void> {
  if (!encryptionKey) return;
  const user = await getCurrentUser();
  if (!user) return;
  const client = getSupabaseClient();
  const row = await subscriptionToRow(sub, user.id, encryptionKey);
  await client.from('subscriptions').upsert(row, { onConflict: 'id' });
}

export async function pushRemoteSettings(settings: AppSettings): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  const client = getSupabaseClient();
  await client.from('user_settings').upsert({
    user_id: user.id,
    language: settings.language,
    base_currency: settings.baseCurrency,
    theme: settings.theme,
    rates: settings.rates,
    updated_at: new Date().toISOString(),
  });
}
