import type { BillingCycle, Category, Language } from '../types';

export interface Translations {
  appName: string;
  tagline: string;
  addSubscription: string;
  editSubscription: string;
  monthlySpend: string;
  yearlySpend: string;
  activeCount: string;
  dueSoon: string;
  dueSoonHint: string;
  listView: string;
  calendarView: string;
  searchPlaceholder: string;
  all: string;
  active: string;
  paused: string;
  sortBy: string;
  sortDate: string;
  sortPrice: string;
  sortName: string;
  allCategories: string;
  noSubscriptionsTitle: string;
  noSubscriptionsDesc: string;
  loadDemo: string;
  today: string;
  tomorrow: string;
  inDays: (n: number) => string;
  overdueDays: (n: number) => string;
  perWeek: string;
  perMonth: string;
  perQuarter: string;
  perYear: string;
  perCustom: (days: number) => string;
  pause: string;
  resume: string;
  edit: string;
  delete: string;
  save: string;
  cancel: string;
  quickPresets: string;
  nameLabel: string;
  namePlaceholder: string;
  priceLabel: string;
  currencyLabel: string;
  cycleLabel: string;
  nextBillingLabel: string;
  categoryLabel: string;
  reminderLabel: string;
  paymentMethodLabel: string;
  paymentMethodPlaceholder: string;
  noteLabel: string;
  notePlaceholder: string;
  colorLabel: string;
  daysBefore: string;
  settings: string;
  generalSection: string;
  languageLabel: string;
  baseCurrencyLabel: string;
  themeLabel: string;
  themeLight: string;
  themeDark: string;
  ratesSection: string;
  ratesHint: string;
  updateRates: string;
  updatingRates: string;
  ratesUpdated: string;
  ratesError: string;
  dataSection: string;
  exportJson: string;
  importJson: string;
  importSuccess: (n: number) => string;
  importError: string;
  clearAll: string;
  clearAllConfirm: string;
  syncSection: string;
  syncBadge: string;
  syncDesc: string;
  cloudBadge: string;
  supabaseUrlLabel: string;
  supabaseAnonKeyLabel: string;
  saveSupabaseConfig: string;
  clearSupabaseConfig: string;
  configSaved: string;
  emailLabel: string;
  passwordLabel: string;
  signIn: string;
  signUp: string;
  signOut: string;
  syncNow: string;
  syncing: string;
  synced: string;
  signedInAs: (email: string) => string;
  authCheckEmail: string;
  authSignedIn: string;
  syncFailed: (msg: string) => string;
  monthTotal: string;
  weekdays: string[];
  localOnlyBadge: string;
  cycles: Record<BillingCycle, string>;
  categories: Record<Category, string>;
  deleteConfirm: (name: string) => string;
  markPaid: string;
  close: string;
  noPaymentsOnDay: string;
}

const ru: Translations = {
  appName: 'Suba',
  tagline: 'Спокойный учёт подписок',
  addSubscription: 'Добавить',
  editSubscription: 'Редактировать подписку',
  monthlySpend: 'В месяц',
  yearlySpend: 'В год',
  activeCount: 'Активные',
  dueSoon: 'Ближайшие 7 дней',
  dueSoonHint: 'предстоящих списаний',
  listView: 'Список',
  calendarView: 'Календарь',
  searchPlaceholder: 'Поиск по названию или заметке...',
  all: 'Все',
  active: 'Активные',
  paused: 'На паузе',
  sortBy: 'Сортировка',
  sortDate: 'По дате',
  sortPrice: 'По цене',
  sortName: 'По имени',
  allCategories: 'Все категории',
  noSubscriptionsTitle: 'Пока нет подписок',
  noSubscriptionsDesc: 'Добавьте первую подписку вручную или загрузите демонстрационные данные.',
  loadDemo: 'Загрузить демо',
  today: 'Сегодня',
  tomorrow: 'Завтра',
  inDays: (n) => {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `Через ${n} день`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `Через ${n} дня`;
    return `Через ${n} дней`;
  },
  overdueDays: (n) => `Просрочено на ${n} дн.`,
  perWeek: '/ нед.',
  perMonth: '/ мес.',
  perQuarter: '/ кв.',
  perYear: '/ год',
  perCustom: (days) => `/ ${days} дн.`,
  pause: 'Пауза',
  resume: 'Возобновить',
  edit: 'Изменить',
  delete: 'Удалить',
  save: 'Сохранить',
  cancel: 'Отмена',
  quickPresets: 'Популярные сервисы',
  nameLabel: 'Название',
  namePlaceholder: 'Например, Spotify или ChatGPT',
  priceLabel: 'Сумма',
  currencyLabel: 'Валюта',
  cycleLabel: 'Периодичность',
  nextBillingLabel: 'Следующее списание',
  categoryLabel: 'Категория',
  reminderLabel: 'Напоминать за',
  paymentMethodLabel: 'Способ оплаты',
  paymentMethodPlaceholder: 'Visa •• 4821, Мир...',
  noteLabel: 'Заметка',
  notePlaceholder: 'Тариф, аккаунт или условия отмены',
  colorLabel: 'Цвет значка',
  daysBefore: 'дн.',
  settings: 'Настройки',
  generalSection: 'Основные',
  languageLabel: 'Язык интерфейса',
  baseCurrencyLabel: 'Основная валюта',
  themeLabel: 'Тема',
  themeLight: 'Светлая',
  themeDark: 'Тёмная',
  ratesSection: 'Курсы валют (к 1 USD)',
  ratesHint: 'Используются для пересчёта всех сумм в основную валюту. Работают и без интернета.',
  updateRates: 'Обновить онлайн',
  updatingRates: 'Обновляем...',
  ratesUpdated: 'Курсы обновлены',
  ratesError: 'Не удалось обновить курсы — оставлены текущие',
  dataSection: 'Данные и резервная копия',
  exportJson: 'Экспорт JSON',
  importJson: 'Импорт JSON',
  importSuccess: (n) => `Импортировано подписок: ${n}`,
  importError: 'Неверный формат файла JSON',
  clearAll: 'Очистить всё',
  clearAllConfirm: 'Удалить все подписки из этого браузера? Лучше сначала сделать экспорт JSON.',
  syncSection: 'Облачная синхронизация',
  syncBadge: 'AES-256',
  syncDesc:
    'Синхронизируй подписки между всеми устройствами через облако Suba. Все данные шифруются на твоём устройстве (AES-256-GCM) до отправки — пароль не покидает устройство.',
  cloudBadge: 'Облако',
  supabaseUrlLabel: 'Supabase URL',
  supabaseAnonKeyLabel: 'Supabase Anon Key',
  saveSupabaseConfig: 'Сохранить ключи',
  clearSupabaseConfig: 'Сбросить',
  configSaved: 'Ключи сохранены',
  emailLabel: 'Email',
  passwordLabel: 'Пароль',
  signIn: 'Войти',
  signUp: 'Регистрация',
  signOut: 'Выйти',
  syncNow: 'Синхронизировать',
  syncing: 'Синхронизация...',
  synced: 'Синхронизировано',
  signedInAs: (email) => `Вход выполнен: ${email}`,
  authCheckEmail: 'Проверь почту для подтверждения аккаунта',
  authSignedIn: 'Вход выполнен и данные синхронизированы',
  syncFailed: (msg) => `Ошибка: ${msg}`,
  monthTotal: 'За месяц',
  weekdays: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
  localOnlyBadge: 'Локально',
  cycles: {
    weekly: 'Еженедельно',
    monthly: 'Ежемесячно',
    quarterly: 'Ежеквартально',
    yearly: 'Ежегодно',
    custom: 'Свой интервал',
  },
  categories: {
    streaming: 'Стриминг',
    music: 'Музыка',
    cloud: 'Облако',
    productivity: 'Продуктивность',
    ai: 'ИИ',
    gaming: 'Игры',
    utilities: 'Связь и сервисы',
    health: 'Здоровье',
    education: 'Обучение',
    other: 'Другое',
  },
  deleteConfirm: (name) => `Удалить подписку «${name}»?`,
  markPaid: 'Перенести на след. цикл',
  close: 'Закрыть',
  noPaymentsOnDay: 'В этот день списаний нет',
};

const en: Translations = {
  appName: 'Suba',
  tagline: 'Calm subscription tracking',
  addSubscription: 'Add',
  editSubscription: 'Edit subscription',
  monthlySpend: 'Monthly',
  yearlySpend: 'Yearly',
  activeCount: 'Active',
  dueSoon: 'Due in 7 days',
  dueSoonHint: 'upcoming renewals',
  listView: 'List',
  calendarView: 'Calendar',
  searchPlaceholder: 'Search by name or note...',
  all: 'All',
  active: 'Active',
  paused: 'Paused',
  sortBy: 'Sort by',
  sortDate: 'Next date',
  sortPrice: 'Price',
  sortName: 'Name',
  allCategories: 'All categories',
  noSubscriptionsTitle: 'No subscriptions yet',
  noSubscriptionsDesc: 'Add your first recurring payment or load demo data to explore Suba.',
  loadDemo: 'Load demo',
  today: 'Today',
  tomorrow: 'Tomorrow',
  inDays: (n) => (n === 1 ? 'In 1 day' : `In ${n} days`),
  overdueDays: (n) => `${n}d overdue`,
  perWeek: '/ wk',
  perMonth: '/ mo',
  perQuarter: '/ qtr',
  perYear: '/ yr',
  perCustom: (days) => `/ ${days}d`,
  pause: 'Pause',
  resume: 'Resume',
  edit: 'Edit',
  delete: 'Delete',
  save: 'Save',
  cancel: 'Cancel',
  quickPresets: 'Quick presets',
  nameLabel: 'Name',
  namePlaceholder: 'e.g. Spotify or ChatGPT',
  priceLabel: 'Price',
  currencyLabel: 'Currency',
  cycleLabel: 'Billing cycle',
  nextBillingLabel: 'Next billing date',
  categoryLabel: 'Category',
  reminderLabel: 'Remind before',
  paymentMethodLabel: 'Payment method',
  paymentMethodPlaceholder: 'Visa •• 4821, PayPal...',
  noteLabel: 'Note',
  notePlaceholder: 'Plan details, account email, cancel terms',
  colorLabel: 'Badge color',
  daysBefore: 'days',
  settings: 'Settings',
  generalSection: 'General',
  languageLabel: 'Language',
  baseCurrencyLabel: 'Base currency',
  themeLabel: 'Theme',
  themeLight: 'Light',
  themeDark: 'Dark',
  ratesSection: 'Exchange rates (per 1 USD)',
  ratesHint: 'Used to convert totals into your base currency. Works offline too.',
  updateRates: 'Update online',
  updatingRates: 'Updating...',
  ratesUpdated: 'Rates updated',
  ratesError: 'Could not refresh rates — keeping current values',
  dataSection: 'Data & backup',
  exportJson: 'Export JSON',
  importJson: 'Import JSON',
  importSuccess: (n) => `Imported ${n} subscriptions`,
  importError: 'Invalid JSON backup file',
  clearAll: 'Clear all',
  clearAllConfirm: 'Remove all subscriptions from this browser? Consider exporting JSON first.',
  syncSection: 'Cloud sync',
  syncBadge: 'AES-256',
  syncDesc:
    'Sync subscriptions across all your devices through Suba Cloud. All subscription data is encrypted locally (AES-256-GCM) before upload — your password never leaves your device.',
  cloudBadge: 'Cloud',
  supabaseUrlLabel: 'Supabase URL',
  supabaseAnonKeyLabel: 'Supabase Anon Key',
  saveSupabaseConfig: 'Save keys',
  clearSupabaseConfig: 'Reset',
  configSaved: 'Keys saved',
  emailLabel: 'Email',
  passwordLabel: 'Password',
  signIn: 'Sign in',
  signUp: 'Sign up',
  signOut: 'Sign out',
  syncNow: 'Sync now',
  syncing: 'Syncing...',
  synced: 'Synced',
  signedInAs: (email) => `Signed in as ${email}`,
  authCheckEmail: 'Check your email to confirm the account',
  authSignedIn: 'Signed in and synced',
  syncFailed: (msg) => `Error: ${msg}`,
  monthTotal: 'Month total',
  weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  localOnlyBadge: 'Local',
  cycles: {
    weekly: 'Weekly',
    monthly: 'Monthly',
    quarterly: 'Quarterly',
    yearly: 'Yearly',
    custom: 'Custom interval',
  },
  categories: {
    streaming: 'Streaming',
    music: 'Music',
    cloud: 'Cloud',
    productivity: 'Productivity',
    ai: 'AI',
    gaming: 'Gaming',
    utilities: 'Utilities',
    health: 'Health',
    education: 'Education',
    other: 'Other',
  },
  deleteConfirm: (name) => `Delete subscription "${name}"?`,
  markPaid: 'Advance to next cycle',
  close: 'Close',
  noPaymentsOnDay: 'No payments on this day',
};

export const translations: Record<Language, Translations> = { ru, en };
