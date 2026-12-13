import { isPermissionGranted, requestPermission, sendNotification } from '@tauri-apps/plugin-notification';
import type { Language, Subscription } from '../types';
import { effectivePrice, formatMoney } from './currency';
import { daysUntil, todayISO } from './dates';

const NOTIFIED_KEY = 'suba:notified:v1';

export function isTauriEnv(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export async function ensureNotificationPermission(): Promise<boolean> {
  try {
    if (isTauriEnv()) {
      let granted = await isPermissionGranted();
      if (!granted) {
        const perm = await requestPermission();
        granted = perm === 'granted';
      }
      return granted;
    }
    if ('Notification' in window) {
      if (Notification.permission === 'granted') return true;
      if (Notification.permission !== 'denied') {
        const perm = await Notification.requestPermission();
        return perm === 'granted';
      }
    }
  } catch {
    // ignore permission check errors
  }
  return false;
}

function loadNotifiedSet(): Set<string> {
  try {
    const raw = localStorage.getItem(NOTIFIED_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr) : new Set();
  } catch {
    return new Set();
  }
}

function saveNotifiedSet(set: Set<string>): void {
  const recent = Array.from(set).slice(-200);
  localStorage.setItem(NOTIFIED_KEY, JSON.stringify(recent));
}

async function deliver(title: string, body: string): Promise<void> {
  if (isTauriEnv()) {
    sendNotification({ title, body });
    return;
  }
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/logo.svg' });
  }
}

export async function checkAndNotifyUpcoming(
  subscriptions: Subscription[],
  language: Language,
): Promise<number> {
  const granted = await ensureNotificationPermission();
  if (!granted) return 0;

  const isRu = language === 'ru';
  const today = todayISO();
  const notified = loadNotifiedSet();
  let sentCount = 0;

  for (const sub of subscriptions) {
    if (sub.status !== 'active') continue;
    const days = daysUntil(sub.nextBillingDate);
    if (days > sub.reminderDays || days < 0) continue;

    const dedupeKey = `${today}:${sub.id}:${sub.nextBillingDate}`;
    if (notified.has(dedupeKey)) continue;

    const priceStr = formatMoney(effectivePrice(sub), sub.currency, language);
    const when =
      days === 0
        ? isRu
          ? 'сегодня'
          : 'today'
        : days === 1
          ? isRu
            ? 'завтра'
            : 'tomorrow'
          : isRu
            ? `через ${days} дн.`
            : `in ${days} days`;

    const title = sub.isTrial
      ? isRu
        ? `Пробный период: ${sub.name}`
        : `Free trial ending: ${sub.name}`
      : isRu
        ? `Скоро списание: ${sub.name}`
        : `Upcoming renewal: ${sub.name}`;

    const body = sub.isTrial
      ? isRu
        ? `Спишется ${priceStr} ${when} — успей отменить, если не нужно.`
        : `${priceStr} will be charged ${when}. Cancel if not needed.`
      : isRu
        ? `${priceStr} (${when}).`
        : `${priceStr} (${when}).`;

    await deliver(title, body);
    notified.add(dedupeKey);
    sentCount += 1;
  }

  if (sentCount > 0) {
    saveNotifiedSet(notified);
  }
  return sentCount;
}
