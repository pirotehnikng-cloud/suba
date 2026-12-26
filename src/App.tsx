import { useEffect, useMemo, useRef, useState } from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import {
  Archive,
  ArchiveRestore,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Cloud,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Info,
  List,
  Moon,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sun,
  Trash2,
} from 'lucide-react';
import type { AppSettings, Category, Currency, Subscription } from './types';
import {
  convertCurrency,
  CURRENCIES,
  effectivePrice,
  formatMoney,
  toMonthlyAmount,
  toYearlyAmount,
} from './lib/currency';
import { advanceDate, daysUntil, formatShortDate, todayISO } from './lib/dates';
import { exportSubscriptionsCsv, exportSubscriptionsIcs } from './lib/export';
import { translations } from './lib/i18n';
import { loadSyncSecret } from './lib/keyring';
import { checkAndNotifyUpcoming, isTauriEnv } from './lib/notifications';
import { createDemoSubscriptions } from './lib/presets';
import { localStore } from './lib/storage';
import {
  deleteRemoteSubscription,
  getCurrentUser,
  hasEncryptionKey,
  pushRemoteSettings,
  pushSingleSubscription,
  syncWithSupabase,
  unlockEncryptionKey,
} from './lib/supabase';
import { AboutModal } from './components/AboutModal';
import { AnalyticsView } from './components/AnalyticsView';
import { BankImportModal } from './components/BankImportModal';
import { CalendarView } from './components/CalendarView';
import { PinLockScreen } from './components/PinLockScreen';
import { ServiceIcon } from './components/ServiceIcon';
import { SettingsModal } from './components/SettingsModal';
import { SubaLogo } from './components/SubaLogo';
import { SubscriptionModal } from './components/SubscriptionModal';

type ViewMode = 'list' | 'calendar' | 'analytics';
type StatusFilter = 'all' | 'active' | 'paused' | 'archived';
type SortMode = 'date' | 'price' | 'name';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => localStore.loadSettings());
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() =>
    localStore.loadSubscriptions(),
  );
  const [view, setView] = useState<ViewMode>('list');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | Category>('all');
  const [dueSoonOnly, setDueSoonOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortMode>('date');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Subscription | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [bankImportOpen, setBankImportOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [encryptionUnlocked, setEncryptionUnlocked] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [pinUnlocked, setPinUnlocked] = useState(() => !localStore.loadSettings().pinHash);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const lastFocusSyncRef = useRef(0);

  const t = translations[settings.language];
  const isRu = settings.language === 'ru';
  const money = (amount: number, currency: Currency = settings.baseCurrency) =>
    settings.privacyMode ? '••••' : formatMoney(amount, currency, settings.language);

  const runSync = async () => {
    setSyncing(true);
    try {
      const result = await syncWithSupabase(subscriptions, settings);
      setSubscriptions(result.subscriptions);
      if (result.settings) {
        setSettings((prev) => ({
          ...prev,
          ...result.settings,
          rates: { ...prev.rates, ...(result.settings?.rates ?? {}) },
        }));
      }
      setUserEmail(result.user.email ?? null);
      setUserId(result.user.id);
      setEncryptionUnlocked(true);
      setLastSyncedAt(new Date().toISOString());
      lastFocusSyncRef.current = Date.now();
    } finally {
      setSyncing(false);
    }
  };

  const refreshAuthAndSync = async () => {
    try {
      const user = await getCurrentUser();
      setUserEmail(user?.email ?? null);
      setUserId(user?.id ?? null);
      let unlocked = hasEncryptionKey();
      if (user && !unlocked && settings.rememberSyncKey) {
        const storedSecret = await loadSyncSecret(user.id);
        if (storedSecret) {
          await unlockEncryptionKey(storedSecret, user.id);
          unlocked = hasEncryptionKey();
        }
      }
      setEncryptionUnlocked(unlocked);
      if (user && unlocked) {
        await runSync();
      }
    } catch {
      // ignore offline auth errors
    }
  };

  useEffect(() => {
    void refreshAuthAndSync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Visible (non-deleted) subscriptions; soft-deleted tombstones remain in `subscriptions`
  // so offline deletions propagate safely to Supabase during the next sync.
  const visibleSubscriptions = useMemo(
    () => subscriptions.filter((s) => !s.deletedAt),
    [subscriptions],
  );

  // Run renewal notifications check on startup and every 6 hours while minimized to tray.
  useEffect(() => {
    if (settings.notificationsEnabled === false) return;
    void checkAndNotifyUpcoming(visibleSubscriptions, settings.language);
    const interval = window.setInterval(() => {
      void checkAndNotifyUpcoming(visibleSubscriptions, settings.language);
    }, 6 * 60 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, [visibleSubscriptions, settings.language, settings.notificationsEnabled]);

  useEffect(() => {
    localStore.saveSubscriptions(subscriptions);
  }, [subscriptions]);

  useEffect(() => {
    localStore.saveSettings(settings);
    const root = document.documentElement;
    root.classList.toggle('dark', settings.theme === 'dark');
    root.lang = settings.language;
    // Sync native Windows title bar theme inside Tauri v2.
    if (isTauriEnv()) {
      void getCurrentWindow()
        .setTheme(settings.theme === 'dark' ? 'dark' : 'light')
        .catch(() => {});
    }
  }, [settings]);

  // Keyboard shortcuts: Ctrl+N (add), Ctrl+F (search), Esc (close modals)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
        setSettingsOpen(false);
        setAboutOpen(false);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setEditing(null);
        setModalOpen(true);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setView('list');
        window.setTimeout(() => searchInputRef.current?.focus(), 20);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Auto-sync when window regains focus (throttled to 2 min)
  useEffect(() => {
    if (!encryptionUnlocked) return;
    const onFocus = () => {
      if (Date.now() - lastFocusSyncRef.current < 120_000) return;
      void runSync().catch(() => {});
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [encryptionUnlocked]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(id);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      if (userEmail) void pushRemoteSettings(next).catch(() => {});
      return next;
    });
  };

  const handleSaveSubscription = (
    data: Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string,
  ) => {
    const now = new Date().toISOString();
    if (existingId) {
      let updatedItem: Subscription | null = null;
      setSubscriptions((prev) =>
        prev.map((item) => {
          if (item.id !== existingId) return item;
          updatedItem = { ...item, ...data, updatedAt: now };
          return updatedItem;
        }),
      );
      if (userEmail && updatedItem) void pushSingleSubscription(updatedItem).catch(() => {});
    } else {
      const next: Subscription = {
        ...data,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };
      setSubscriptions((prev) => [next, ...prev]);
      if (userEmail) void pushSingleSubscription(next).catch(() => {});
    }
  };

  const handleTogglePause = (id: string) => {
    let updatedItem: Subscription | null = null;
    setSubscriptions((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        updatedItem = {
          ...item,
          status: item.status === 'active' ? 'paused' : 'active',
          updatedAt: new Date().toISOString(),
        };
        return updatedItem;
      }),
    );
    if (userEmail && updatedItem) void pushSingleSubscription(updatedItem).catch(() => {});
  };

  const handleAdvanceCycle = (id: string) => {
    let updatedItem: Subscription | null = null;
    const paidAt = todayISO();
    setSubscriptions((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextLog = [
          ...(item.paymentLog ?? []),
          { paidAt, price: effectivePrice(item), currency: item.currency },
        ].slice(-24);
        updatedItem = {
          ...item,
          nextBillingDate: advanceDate(item.nextBillingDate, item.cycle, item.customIntervalDays),
          paymentLog: nextLog,
          updatedAt: new Date().toISOString(),
        };
        return updatedItem;
      }),
    );
    if (userEmail && updatedItem) void pushSingleSubscription(updatedItem).catch(() => {});
    showToast(isRu ? 'Оплата зафиксирована в журнале' : 'Payment recorded in ledger');
  };

  const handleToggleArchive = (id: string) => {
    let updatedItem: Subscription | null = null;
    setSubscriptions((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        updatedItem = {
          ...item,
          status: item.status === 'archived' ? 'active' : 'archived',
          updatedAt: new Date().toISOString(),
        };
        return updatedItem;
      }),
    );
    if (userEmail && updatedItem) void pushSingleSubscription(updatedItem).catch(() => {});
  };

  const handleDuplicate = (sub: Subscription) => {
    const now = new Date().toISOString();
    const copy: Subscription = {
      ...sub,
      id: crypto.randomUUID(),
      name: `${sub.name} (${isRu ? 'копия' : 'copy'})`,
      createdAt: now,
      updatedAt: now,
    };
    setSubscriptions((prev) => [copy, ...prev]);
    if (userEmail) void pushSingleSubscription(copy).catch(() => {});
    showToast(isRu ? 'Подписка продублирована' : 'Subscription duplicated');
  };

  const handleDelete = (sub: Subscription) => {
    if (!window.confirm(t.deleteConfirm(sub.name))) return;
    const now = new Date().toISOString();
    const tombstone: Subscription = {
      ...sub,
      deletedAt: now,
      updatedAt: now,
    };
    setSubscriptions((prev) => prev.map((item) => (item.id === sub.id ? tombstone : item)));
    if (userEmail) void deleteRemoteSubscription(tombstone).catch(() => {});
  };

  const handleExport = () => {
    const backup = localStore.exportBackup(visibleSubscriptions, settings);
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `suba-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = localStore.parseBackup(text);
      setSubscriptions(parsed.subscriptions);
      if (parsed.settings) {
        setSettings((prev) => ({
          ...prev,
          ...parsed.settings,
          rates: { ...prev.rates, ...(parsed.settings?.rates ?? {}) },
        }));
      }
      showToast(t.importSuccess(parsed.subscriptions.length));
    } catch {
      showToast(t.importError);
    }
  };

  const handleClearAll = () => {
    if (!window.confirm(t.clearAllConfirm)) return;
    setSubscriptions([]);
  };

  const metrics = useMemo(() => {
    const active = visibleSubscriptions.filter((s) => s.status === 'active');
    let monthly = 0;
    let yearly = 0;
    let dueSoon = 0;

    for (const sub of active) {
      const share = effectivePrice(sub);
      monthly += convertCurrency(
        toMonthlyAmount(share, sub.cycle, sub.customIntervalDays),
        sub.currency,
        settings.baseCurrency,
        settings.rates,
      );
      yearly += convertCurrency(
        toYearlyAmount(share, sub.cycle, sub.customIntervalDays),
        sub.currency,
        settings.baseCurrency,
        settings.rates,
      );
      const d = daysUntil(sub.nextBillingDate);
      if (d >= 0 && d <= 7) dueSoon += 1;
    }

    return { monthly, yearly, activeCount: active.length, dueSoon };
  }, [visibleSubscriptions, settings.baseCurrency, settings.rates]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = visibleSubscriptions.filter((sub) => {
      if (statusFilter === 'all') {
        if (sub.status === 'archived') return false;
      } else if (sub.status !== statusFilter) {
        return false;
      }
      if (categoryFilter !== 'all' && sub.category !== categoryFilter) return false;
      if (dueSoonOnly) {
        if (sub.status !== 'active') return false;
        const d = daysUntil(sub.nextBillingDate);
        if (d < 0 || d > 7) return false;
      }
      if (
        q &&
        !sub.name.toLowerCase().includes(q) &&
        !(sub.note ?? '').toLowerCase().includes(q) &&
        !(sub.paymentMethod ?? '').toLowerCase().includes(q) &&
        !(sub.tags ?? []).some((tag) => tag.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (a.status !== b.status) return a.status === 'active' ? -1 : 1;
      if (sortBy === 'date') return a.nextBillingDate.localeCompare(b.nextBillingDate);
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      const aMonthly = convertCurrency(
        toMonthlyAmount(effectivePrice(a), a.cycle, a.customIntervalDays),
        a.currency,
        settings.baseCurrency,
        settings.rates,
      );
      const bMonthly = convertCurrency(
        toMonthlyAmount(effectivePrice(b), b.cycle, b.customIntervalDays),
        b.currency,
        settings.baseCurrency,
        settings.rates,
      );
      return bMonthly - aMonthly;
    });

    return list;
  }, [
    visibleSubscriptions,
    search,
    statusFilter,
    categoryFilter,
    dueSoonOnly,
    sortBy,
    settings.baseCurrency,
    settings.rates,
  ]);

  const cycleSuffix = (sub: Subscription) => {
    if (sub.cycle === 'weekly') return t.perWeek;
    if (sub.cycle === 'monthly') return t.perMonth;
    if (sub.cycle === 'quarterly') return t.perQuarter;
    if (sub.cycle === 'custom') return t.perCustom(sub.customIntervalDays || 30);
    return t.perYear;
  };

  const renderDueBadge = (sub: Subscription) => {
    if (sub.status === 'paused') {
      return (
        <span className="rounded-full bg-cream-200 px-2 py-0.5 text-xs font-medium text-pine-700 dark:bg-pine-800 dark:text-cream-300">
          {t.paused}
        </span>
      );
    }
    const d = daysUntil(sub.nextBillingDate);
    if (d < 0) {
      return (
        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-950/60 dark:text-red-300">
          {t.overdueDays(Math.abs(d))}
        </span>
      );
    }
    if (d === 0) {
      return (
        <span className="rounded-full bg-terracotta-500/15 px-2 py-0.5 text-xs font-semibold text-terracotta-600 dark:text-terracotta-400">
          {t.today}
        </span>
      );
    }
    if (d === 1) {
      return (
        <span className="rounded-full bg-terracotta-500/15 px-2 py-0.5 text-xs font-semibold text-terracotta-600 dark:text-terracotta-400">
          {t.tomorrow}
        </span>
      );
    }
    const urgent = d <= 3;
    return (
      <span
        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
          urgent
            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
            : 'bg-pine-50 text-pine-700 dark:bg-pine-800 dark:text-cream-300'
        }`}
      >
        {t.inDays(d)}
      </span>
    );
  };

  if (settings.pinHash && !pinUnlocked) {
    return (
      <PinLockScreen
        pinHash={settings.pinHash}
        language={settings.language}
        onUnlock={() => setPinUnlocked(true)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-cream-100 text-pine-950 dark:bg-pine-950 dark:text-cream-100">
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
        {/* Header */}
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SubaLogo className="h-10 w-10 shrink-0 shadow-sm" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight">{t.appName}</h1>
                {userEmail ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (!encryptionUnlocked) {
                        setSettingsOpen(true);
                        return;
                      }
                      void runSync()
                        .then(() => showToast(t.synced))
                        .catch((e) =>
                          showToast(t.syncFailed(e instanceof Error ? e.message : String(e))),
                        );
                    }}
                    title={encryptionUnlocked ? t.syncNow : t.settings}
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide transition ${
                      encryptionUnlocked
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-400 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border-amber-200 bg-amber-50 text-amber-700 hover:border-amber-400 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {syncing ? (
                      <RefreshCw className="h-2.5 w-2.5 animate-spin" />
                    ) : (
                      <Cloud className="h-2.5 w-2.5" />
                    )}
                    {encryptionUnlocked ? t.cloudBadge : 'AES-256'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(true)}
                    className="rounded-full border border-cream-300 bg-cream-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-pine-700 transition hover:border-terracotta-500 dark:border-pine-700 dark:bg-pine-900 dark:text-cream-300"
                  >
                    {t.localOnlyBadge}
                  </button>
                )}
              </div>
              <p className="text-xs text-pine-600 dark:text-cream-300/70">{t.tagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Base currency quick select */}
            <select
              value={settings.baseCurrency}
              onChange={(e) => updateSettings({ baseCurrency: e.target.value as Currency })}
              aria-label={t.baseCurrencyLabel}
              className="rounded-xl border border-cream-300 bg-white px-2.5 py-2 text-xs font-semibold outline-none transition hover:border-pine-700 dark:border-pine-700 dark:bg-pine-900"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {/* RU / EN switch */}
            <button
              type="button"
              onClick={() =>
                updateSettings({ language: settings.language === 'ru' ? 'en' : 'ru' })
              }
              className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs font-semibold uppercase transition hover:border-pine-700 dark:border-pine-700 dark:bg-pine-900"
            >
              {settings.language === 'ru' ? 'EN' : 'RU'}
            </button>

            {/* Privacy eye toggle */}
            <button
              type="button"
              onClick={() => updateSettings({ privacyMode: !settings.privacyMode })}
              aria-label={isRu ? 'Скрыть суммы' : 'Toggle privacy'}
              title={isRu ? 'Скрыть / показать суммы' : 'Hide / show amounts'}
              className="rounded-xl border border-cream-300 bg-white p-2 transition hover:border-pine-700 dark:border-pine-700 dark:bg-pine-900"
            >
              {settings.privacyMode ? (
                <EyeOff className="h-4 w-4 text-terracotta-500" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={() =>
                updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
              }
              aria-label={t.themeLabel}
              className="rounded-xl border border-cream-300 bg-white p-2 transition hover:border-pine-700 dark:border-pine-700 dark:bg-pine-900"
            >
              {settings.theme === 'dark' ? (
                <Sun className="h-4 w-4 text-cream-200" />
              ) : (
                <Moon className="h-4 w-4 text-pine-800" />
              )}
            </button>

            {/* About & updates */}
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              aria-label={settings.language === 'ru' ? 'О программе' : 'About'}
              title={settings.language === 'ru' ? 'О программе' : 'About'}
              className="rounded-xl border border-cream-300 bg-white p-2 transition hover:border-pine-700 dark:border-pine-700 dark:bg-pine-900"
            >
              <Info className="h-4 w-4" />
            </button>

            {/* Settings */}
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label={t.settings}
              className="rounded-xl border border-cream-300 bg-white p-2 transition hover:border-pine-700 dark:border-pine-700 dark:bg-pine-900"
            >
              <Settings className="h-4 w-4" />
            </button>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-500 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-terracotta-600"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">{t.addSubscription}</span>
            </button>
          </div>
        </header>

        {/* KPI Cards */}
        <section className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => setView('analytics')}
            className="rounded-3xl bg-pine-900 p-5 text-left text-cream-100 shadow-sm transition hover:bg-pine-800 dark:border dark:border-pine-800"
          >
            <div className="text-xs font-medium text-cream-300/80">{t.monthlySpend}</div>
            <div className="mt-2 text-2xl font-bold tracking-tight sm:text-[26px]">
              {money(metrics.monthly)}
            </div>
            {settings.monthlyBudget && settings.monthlyBudget > 0 && (
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-cream-100/20">
                <div
                  className={`h-full rounded-full ${
                    metrics.monthly > settings.monthlyBudget ? 'bg-red-400' : 'bg-terracotta-400'
                  }`}
                  style={{
                    width: `${Math.min(100, (metrics.monthly / settings.monthlyBudget) * 100)}%`,
                  }}
                />
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => setView('analytics')}
            className="rounded-3xl border border-cream-300 bg-white p-5 text-left shadow-sm transition hover:border-pine-600/40 dark:border-pine-800 dark:bg-pine-900"
          >
            <div className="text-xs font-medium text-pine-600 dark:text-cream-300/70">
              {t.yearlySpend}
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight sm:text-[26px]">
              {money(metrics.yearly)}
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setView('list');
              setDueSoonOnly(false);
              setStatusFilter((prev) => (prev === 'active' ? 'all' : 'active'));
            }}
            className={`rounded-3xl border p-5 text-left shadow-sm transition ${
              statusFilter === 'active' && !dueSoonOnly && view === 'list'
                ? 'border-terracotta-500 bg-terracotta-500/5'
                : 'border-cream-300 bg-white hover:border-pine-600/40 dark:border-pine-800 dark:bg-pine-900'
            }`}
          >
            <div className="text-xs font-medium text-pine-600 dark:text-cream-300/70">
              {t.activeCount}
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight sm:text-[26px]">
              {metrics.activeCount}
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setView('list');
              setDueSoonOnly((prev) => !prev);
            }}
            className={`rounded-3xl border p-5 text-left shadow-sm transition ${
              dueSoonOnly && view === 'list'
                ? 'border-terracotta-500 bg-terracotta-500/10'
                : 'border-cream-300 bg-white hover:border-terracotta-500/60 dark:border-pine-800 dark:bg-pine-900'
            }`}
          >
            <div className="text-xs font-medium text-pine-600 dark:text-cream-300/70">
              {t.dueSoon}
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span
                className={`text-2xl font-bold tracking-tight sm:text-[26px] ${
                  metrics.dueSoon > 0 ? 'text-terracotta-500' : ''
                }`}
              >
                {metrics.dueSoon}
              </span>
              <span className="hidden text-xs text-pine-600 dark:text-cream-300/60 sm:inline">
                {t.dueSoonHint}
              </span>
            </div>
          </button>
        </section>

        {/* Controls bar — balanced two-row grid so filters never awkwardly wrap */}
        <section className="mb-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 rounded-2xl border border-cream-300 bg-white p-1 dark:border-pine-800 dark:bg-pine-900">
              <button
                type="button"
                onClick={() => setView('list')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-medium transition ${
                  view === 'list'
                    ? 'bg-pine-900 text-cream-100 dark:bg-cream-200 dark:text-pine-950'
                    : 'text-pine-700 hover:bg-cream-100 dark:text-cream-300 dark:hover:bg-pine-800'
                }`}
              >
                <List className="h-4 w-4" />
                {t.listView}
              </button>
              <button
                type="button"
                onClick={() => setView('calendar')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-medium transition ${
                  view === 'calendar'
                    ? 'bg-pine-900 text-cream-100 dark:bg-cream-200 dark:text-pine-950'
                    : 'text-pine-700 hover:bg-cream-100 dark:text-cream-300 dark:hover:bg-pine-800'
                }`}
              >
                <CalendarDays className="h-4 w-4" />
                {t.calendarView}
              </button>
              <button
                type="button"
                onClick={() => setView('analytics')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-medium transition ${
                  view === 'analytics'
                    ? 'bg-pine-900 text-cream-100 dark:bg-cream-200 dark:text-pine-950'
                    : 'text-pine-700 hover:bg-cream-100 dark:text-cream-300 dark:hover:bg-pine-800'
                }`}
              >
                <BarChart3 className="h-4 w-4" />
                {isRu ? 'Аналитика' : 'Analytics'}
              </button>
            </div>
            {dueSoonOnly && view === 'list' && (
              <button
                type="button"
                onClick={() => setDueSoonOnly(false)}
                className="rounded-full bg-terracotta-500/15 px-3 py-1 text-xs font-semibold text-terracotta-600 transition hover:bg-terracotta-500/25 dark:text-terracotta-400"
              >
                {isRu ? 'Фильтр: ближайшие 7 дней ×' : 'Filter: due in 7 days ×'}
              </button>
            )}
          </div>

          {view === 'list' && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <div className="relative sm:col-span-5">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-pine-600/60 dark:text-cream-300/50" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full rounded-xl border border-cream-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-terracotta-500 dark:border-pine-800 dark:bg-pine-900"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm outline-none dark:border-pine-800 dark:bg-pine-900 sm:col-span-2"
              >
                <option value="all">{t.all}</option>
                <option value="active">{t.active}</option>
                <option value="paused">{t.paused}</option>
                <option value="archived">{isRu ? 'Архив' : 'Archived'}</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'all' | Category)}
                className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm outline-none dark:border-pine-800 dark:bg-pine-900 sm:col-span-3"
              >
                <option value="all">{t.allCategories}</option>
                {Object.entries(t.categories).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                aria-label={t.sortBy}
                className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm outline-none dark:border-pine-800 dark:bg-pine-900 sm:col-span-2"
              >
                <option value="date">{t.sortDate}</option>
                <option value="price">{t.sortPrice}</option>
                <option value="name">{t.sortName}</option>
              </select>
            </div>
          )}
        </section>

        {/* Main view */}
        {view === 'analytics' ? (
          <AnalyticsView
            subscriptions={visibleSubscriptions}
            baseCurrency={settings.baseCurrency}
            rates={settings.rates}
            language={settings.language}
            monthlyBudget={settings.monthlyBudget}
            privacyMode={settings.privacyMode}
            t={t}
            onSelectSubscription={(sub) => {
              setEditing(sub);
              setModalOpen(true);
            }}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : view === 'calendar' ? (
          <CalendarView
            subscriptions={visibleSubscriptions}
            baseCurrency={settings.baseCurrency}
            rates={settings.rates}
            language={settings.language}
            t={t}
            onSelectSubscription={(sub) => {
              setEditing(sub);
              setModalOpen(true);
            }}
          />
        ) : visibleSubscriptions.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-cream-300 bg-white/70 px-6 py-14 text-center dark:border-pine-700 dark:bg-pine-900/50">
            <SubaLogo className="mx-auto mb-4 h-12 w-12 opacity-90" />
            <h2 className="text-lg font-semibold">{t.noSubscriptionsTitle}</h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-pine-600 dark:text-cream-300/70">
              {t.noSubscriptionsDesc}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-terracotta-600"
              >
                <Plus className="h-4 w-4" />
                {t.addSubscription}
              </button>
              <button
                type="button"
                onClick={() => setSubscriptions(createDemoSubscriptions())}
                className="rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm font-medium transition hover:border-pine-700 dark:border-pine-700 dark:bg-pine-800"
              >
                {t.loadDemo}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((sub) => {
              const share = effectivePrice(sub);
              const converted = convertCurrency(
                share,
                sub.currency,
                settings.baseCurrency,
                settings.rates,
              );
              const isOverdue = sub.status === 'active' && daysUntil(sub.nextBillingDate) < 0;

              return (
                <article
                  key={sub.id}
                  className={`group flex flex-col gap-3 rounded-3xl border border-cream-300 bg-white p-4 shadow-sm transition hover:border-pine-600/30 dark:border-pine-800 dark:bg-pine-900 dark:hover:border-pine-600 sm:flex-row sm:items-center sm:justify-between ${
                    sub.status === 'paused' ? 'opacity-65' : ''
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <ServiceIcon name={sub.name} color={sub.color} size="md" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-[15px] font-semibold">{sub.name}</h3>
                        {sub.isTrial && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                            Trial
                          </span>
                        )}
                        {sub.splitCount && sub.splitCount > 1 && (
                          <span className="rounded-full bg-cream-200 px-2 py-0.5 text-[11px] font-medium text-pine-700 dark:bg-pine-800 dark:text-cream-300">
                            ÷{sub.splitCount}
                          </span>
                        )}
                        {renderDueBadge(sub)}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-pine-600 dark:text-cream-300/70">
                        <span>{t.categories[sub.category]}</span>
                        <span>•</span>
                        <span>{formatShortDate(sub.nextBillingDate, settings.language)}</span>
                        {sub.paymentMethod && (
                          <>
                            <span>•</span>
                            <span>{sub.paymentMethod}</span>
                          </>
                        )}
                        {sub.tags?.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-cream-200/80 px-1.5 py-0.5 text-[10px] font-medium text-pine-800 dark:bg-pine-800 dark:text-cream-300"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="text-left sm:text-right">
                      <div className="text-[15px] font-bold">
                        {money(share, sub.currency)}{' '}
                        <span className="text-xs font-normal text-pine-600 dark:text-cream-300/60">
                          {cycleSuffix(sub)}
                        </span>
                      </div>
                      {sub.currency !== settings.baseCurrency && (
                        <div className="text-xs text-pine-600 dark:text-cream-300/70">
                          ≈ {money(converted)}
                        </div>
                      )}
                      {sub.priceHistory && sub.priceHistory.length > 0 && !settings.privacyMode && (
                        <div className="text-[10px] text-pine-600/80 dark:text-cream-300/60">
                          {isRu ? 'было' : 'was'}{' '}
                          {formatMoney(
                            sub.priceHistory[sub.priceHistory.length - 1].price,
                            sub.priceHistory[sub.priceHistory.length - 1].currency,
                            settings.language,
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-0.5">
                      {sub.cancelUrl && (
                        <a
                          href={sub.cancelUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={isRu ? 'Управление / отмена' : 'Manage / cancel'}
                          className="rounded-xl p-2 text-pine-600 transition hover:bg-cream-200 dark:text-cream-300 dark:hover:bg-pine-800"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                      {(isOverdue || sub.status === 'active') && (
                        <button
                          type="button"
                          onClick={() => handleAdvanceCycle(sub.id)}
                          title={t.markPaid}
                          className={`rounded-xl p-2 transition ${
                            isOverdue
                              ? 'text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/50'
                              : 'text-pine-600 hover:bg-cream-200 dark:text-cream-300 dark:hover:bg-pine-800'
                          }`}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDuplicate(sub)}
                        title={isRu ? 'Дублировать' : 'Duplicate'}
                        className="rounded-xl p-2 text-pine-600 transition hover:bg-cream-200 dark:text-cream-300 dark:hover:bg-pine-800"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      {sub.status !== 'archived' && (
                        <button
                          type="button"
                          onClick={() => handleTogglePause(sub.id)}
                          title={sub.status === 'active' ? t.pause : t.resume}
                          className="rounded-xl p-2 text-pine-600 transition hover:bg-cream-200 dark:text-cream-300 dark:hover:bg-pine-800"
                        >
                          {sub.status === 'active' ? (
                            <Pause className="h-4 w-4" />
                          ) : (
                            <Play className="h-4 w-4" />
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleToggleArchive(sub.id)}
                        title={
                          sub.status === 'archived'
                            ? isRu
                              ? 'Вернуть из архива'
                              : 'Restore from archive'
                            : isRu
                              ? 'В архив (отменено)'
                              : 'Archive (cancelled)'
                        }
                        className="rounded-xl p-2 text-pine-600 transition hover:bg-cream-200 dark:text-cream-300 dark:hover:bg-pine-800"
                      >
                        {sub.status === 'archived' ? (
                          <ArchiveRestore className="h-4 w-4" />
                        ) : (
                          <Archive className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(sub);
                          setModalOpen(true);
                        }}
                        title={t.edit}
                        className="rounded-xl p-2 text-pine-600 transition hover:bg-cream-200 dark:text-cream-300 dark:hover:bg-pine-800"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(sub)}
                        title={t.delete}
                        className="rounded-xl p-2 text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      <SubscriptionModal
        open={modalOpen}
        initial={editing}
        defaultCurrency={settings.baseCurrency}
        t={t}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveSubscription}
      />

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        userEmail={userEmail}
        userId={userId}
        encryptionUnlocked={encryptionUnlocked}
        syncing={syncing}
        lastSyncedAt={lastSyncedAt}
        t={t}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={updateSettings}
        onExport={handleExport}
        onExportCsv={() => exportSubscriptionsCsv(visibleSubscriptions, settings, t)}
        onExportIcs={() => exportSubscriptionsIcs(visibleSubscriptions, t)}
        onImport={handleImport}
        onOpenBankImport={() => setBankImportOpen(true)}
        onClearAll={handleClearAll}
        onSyncNow={runSync}
        onAuthChanged={refreshAuthAndSync}
      />

      <BankImportModal
        open={bankImportOpen}
        defaultCurrency={settings.baseCurrency}
        language={settings.language}
        t={t}
        onClose={() => setBankImportOpen(false)}
        onImportSubscriptions={(items) => {
          setSubscriptions((prev) => [...items, ...prev]);
          if (userEmail) {
            items.forEach((item) => {
              void pushSingleSubscription(item).catch(() => {});
            });
          }
          showToast(t.importSuccess(items.length));
        }}
      />

      <AboutModal
        open={aboutOpen}
        language={settings.language}
        onClose={() => setAboutOpen(false)}
      />

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-2xl bg-pine-900 px-4 py-2.5 text-sm font-medium text-cream-100 shadow-lg dark:bg-cream-100 dark:text-pine-950">
          {toast}
        </div>
      )}
    </div>
  );
}
