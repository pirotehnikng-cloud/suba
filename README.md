<div align="center">
  <img src="./public/logo.svg" width="96" height="96" alt="Suba Orbit logo" />
  <h1>Suba</h1>
  <p><strong>Спокойный кроссплатформенный менеджер подписок с E2EE-синхронизацией (AES-256-GCM)</strong></p>
  <p><em>Calm, lightweight cross-platform subscription manager with end-to-end encrypted sync</em></p>
  <p>
    <a href="https://github.com/pirotehnikng-cloud/suba/releases/latest"><strong>Скачать для Windows (.exe / .msi)</strong></a>
    •
    <a href="https://pirotehnikng-cloud.github.io/suba/app/"><strong>Открыть Web / iPhone PWA</strong></a>
    •
    <a href="https://github.com/pirotehnikng-cloud/suba/actions"><strong>GitHub Actions</strong></a>
  </p>
</div>

---

## О проекте

**Suba** — лёгкое, бесплатное и приватное приложение для учёта регулярных подписок на **Windows (Rust / Tauri v2)** и **iOS / Android / Web (PWA)** с единой облачной синхронизацией через **Supabase** и клиентским шифрованием **AES-256-GCM**.

* **Размер установщика Windows:** ~2 MB (NSIS `.exe`) / ~8.5 MB (portable `.exe`) — работает поверх системного WebView2 без встроенного Chromium.
* **Локально-первый подход (local-first):** работает мгновенно и без интернета (`localStorage`), а облачная синхронизация включается по желанию.
* **Никаких подписок за учёт подписок:** бесплатно и с открытым исходным кодом.

---

## Основные возможности

### Учёт подписок
* **Полноценные карточки:** название, сумма, валюта (`USD`, `EUR`, `RUB`, `KZT`), цикл (`неделя / месяц / квартал / год`), дата следующего списания, категория, способ оплаты, напоминание за `N` дней, заметка.
* **Встроенные SVG-иконки брендов** (100% оффлайн, автоподбор по названию на RU и EN): Netflix, YouTube Premium, Spotify, Twitch, Яндекс Плюс, Кинопоиск, VK Музыка, ChatGPT, Claude, Gemini, GitHub Copilot, Midjourney / Cursor / Perplexity, Figma, Notion, Adobe, iCloud+, Google One, Microsoft 365, Dropbox, Telegram Premium, Discord Nitro, PlayStation Plus, Xbox Game Pass, Steam, Ozon Premium, СберПрайм, Мир, VPN и др.
* **Пробные периоды (`Trial`)** — отдельный бейдж и специальный текст уведомления, чтобы не забыть отменить до списания.
* **Деление суммы (`÷2`, `÷4`…)** — для семейных и общих подписок во всех итогах, аналитике и экспортах учитывается именно твоя доля.
* **Теги (`#работа`, `#семья`…)** с поиском по ним.
* **Ссылка на управление / отмену (`cancelUrl`)** — быстрый переход на страницу тарифа сервиса прямо с карточки.
* **История изменения цен** — автоматически сохраняет прошлые цены и показывает *«было X → стало Y»*.
* **Архив отменённых подписок** (отдельно от паузы) и расчёт экономии в месяц/год.
* **Дублирование подписки** в один клик.

### Представления и аналитика
* **Список** — ровная двухрядная панель: поиск (название, заметка, способ оплаты, теги), фильтр по статусу (`Все / Активные / На паузе / Архив`), категориям и сортировка (`По дате / По цене / По имени`).
* **Интерактивные KPI-карточки** — клик по *«Ближайшие 7 дней»* фильтрует список, *«Активные»* включает фильтр активных, *«В месяц / В год»* открывает Аналитику.
* **Календарь** — помесячная сетка всех предстоящих списаний с итоговой суммой месяца и деталями по клику на день.
* **Аналитика** — месячный лимит бюджета с прогресс-баром, графики расходов по категориям, валютам, **способам оплаты / картам**, блок экономии на отменённых и **Топ-5 самых дорогих подписок в год**.

### Мультивалютность и языки
* Валюты по умолчанию: **`USD`, `EUR`, `RUB`, `KZT`**.
* Оффлайн-курсы по умолчанию + ручное редактирование + кнопка онлайн-обновления (`open.er-api.com`).
* Двуязычный интерфейс (**RU / EN**) с автоопределением и переключением в один клик.

### Windows-интеграция (Tauri v2 / Rust)
* **Системный трей** — закрытие окна сворачивает Suba к часам (клик открывает, ПКМ → *Открыть Suba / Выход*).
* **Нативные уведомления Windows** (`tauri-plugin-notification`) — проверка при запуске и каждые 6 часов в фоне без спама дублями.
* **Автозапуск с Windows** (`tauri-plugin-autostart`) — переключатель в настройках.
* **Запоминание размера и позиции окна** (`tauri-plugin-window-state`).
* **Автосинхронизация темы заголовка окна** (светлая / тёмная полоса Windows).
* **О программе и проверка обновлений** — сверяет текущую версию с последним релизом на GitHub.

### Приватность, экспорт и удобство
* **Режим приватности («глазик»)** — мгновенно скрывает все суммы (`••••`).
* **Опциональный PIN-код** (4–6 цифр, хранится как SHA-256 хеш).
* **Экспорт / импорт JSON** (полная резервная копия).
* **Экспорт CSV** (с UTF-8 BOM — корректная кириллица в Microsoft Excel).
* **Экспорт в календарь `.ics`** (повторяющиеся `RRULE` события для Google Calendar, Apple Calendar и Outlook).

---

## Горячие клавиши

| Комбинация | Действие |
| --- | --- |
| `Ctrl+N` / `Cmd+N` | Добавить новую подписку |
| `Ctrl+F` / `Cmd+F` | Перейти к списку и сфокусироваться на поиске |
| `Esc` | Закрыть открытое модальное окно |

---

## Установка

### Windows (рекомендуется)
Перейди на страницу **[Releases](https://github.com/pirotehnikng-cloud/suba/releases/latest)** и выбери удобный файл:
* **`Suba_*_x64-setup.exe`** — лёгкий установщик NSIS.
* **`Suba_*_x64_en-US.msi`** — стандартный пакет MSI.
* **`Suba-*-portable.exe`** — автономная portable-версия без установки.

### iPhone (iOS PWA)
1. Открой **[https://pirotehnikng-cloud.github.io/suba/app/](https://pirotehnikng-cloud.github.io/suba/app/)** в **Safari**.
2. Нажми **«Поделиться»** (квадрат со стрелкой вверх).
3. Выбери **«На экран „Домой“» → «Добавить»**.

### Android (PWA)
1. Открой **[https://pirotehnikng-cloud.github.io/suba/app/](https://pirotehnikng-cloud.github.io/suba/app/)** в **Chrome**.
2. Нажми меню **⋮ → «Установить приложение» / «Добавить на главный экран»**.

*(На всех устройствах используется один и тот же аккаунт и единая зашифрованная база.)*

---

## Синхронизация и безопасность

Синхронизация построена на 3 уровнях защиты:

1. **HTTPS / TLS** — весь трафик идёт по шифрованному каналу напрямую к Supabase (`eu-central-1`, Франкфурт).
2. **PostgreSQL Row Level Security (RLS):**
   * У публичного ключа (`sb_publishable_...`) полностью отозван доступ к таблицам `subscriptions` и `user_settings`.
   * Каждая операция (`SELECT / INSERT / UPDATE / DELETE`) доступна только авторизованному пользователю и **только для своих строк** (`auth.uid() = user_id` + `WITH CHECK`).
   * Секретный `service_role` ключ нигде в коде и репозитории не используется.
3. **Клиентское сквозное шифрование (E2EE, `AES-256-GCM`):**
   * Ключ (256 бит) выводится локально из пароля пользователя и `user.id` через **PBKDF2-SHA256 (210 000 итераций)** и хранится **только в оперативной памяти**.
   * Все чувствительные поля подписки шифруются с новым случайным 12-байтным IV (`v1:<iv>:<ciphertext>`) **до отправки** в облако.
   * В открытых колонках базы сохраняются только заглушки (`name = 'Encrypted'`, `price = 0`, `note = null`).
4. **Soft delete (`deleted_at`):**
   * Удалённые записи помечаются tombstone-меткой, поэтому оффлайн-удаления корректно распространяются на все устройства и не «воскресают» при синхронизации.

> **Важно:** при сбросе забытого пароля расшифровать старые записи в облаке будет невозможно, так как ключ шифрования привязан к паролю. Рекомендуется периодически делать **экспорт JSON**.

---

## Архитектура репозитория

```text
suba/
├── src/
│   ├── components/
│   │   ├── AboutModal.tsx         # О программе и проверка обновлений GitHub Releases
│   │   ├── AnalyticsView.tsx      # Бюджет, категории, валюты, карты, экономия, топ-5
│   │   ├── CalendarView.tsx       # Помесячный календарь списаний
│   │   ├── PinLockScreen.tsx      # Экран блокировки PIN-кодом
│   │   ├── ServiceIcon.tsx        # Встроенные оффлайн SVG-иконки брендов
│   │   ├── SettingsModal.tsx      # Язык, валюта, курсы, E2EE-синхронизация, экспорт, PIN
│   │   ├── SubaLogo.tsx           # Векторный логотип Orbit
│   │   └── SubscriptionModal.tsx  # Создание/правка, Trial, ÷N, теги, cancelUrl, история цен
│   ├── lib/
│   │   ├── crypto.ts              # AES-256-GCM + PBKDF2-SHA256 + SHA-256 PIN
│   │   ├── currency.ts            # Конвертация валют, курсы, effectivePrice()
│   │   ├── dates.ts               # Циклы, расчёт ближайших дат и календарной сетки
│   │   ├── export.ts              # Экспорт CSV (UTF-8 BOM) и .ics (RRULE)
│   │   ├── i18n.ts                # Локализация RU / EN
│   │   ├── notifications.ts       # Уведомления (Tauri native + Web Notification API)
│   │   ├── presets.ts             # Каталог популярных сервисов и демо-данные
│   │   ├── storage.ts             # Local-first хранилище (localStorage)
│   │   └── supabase.ts            # Supabase клиент, E2EE и двусторонний merge (soft delete)
│   ├── App.tsx                    # Основной интерфейс, KPI, фильтры, хоткеи, автосинхронизация
│   ├── main.tsx                   # Точка входа, ErrorBoundary, управление Service Worker
│   └── types.ts                   # Типы данных
├── src-tauri/                     # Rust / Tauri v2 обёртка (трей, уведомления, автозапуск, window-state)
├── pages/index.html               # Страница подтверждения email для Supabase Site URL
├── public/                        # Иконки (SVG + PNG для iOS), manifest.webmanifest, sw.js
├── supabase/
│   ├── schema.sql                 # SQL-схема с RLS, encrypted_payload и deleted_at
│   └── email-templates/           # HTML-шаблон письма в стиле Orbit с 6-значным кодом
└── .github/workflows/
    ├── deploy.yml                 # Автосборка Windows (Rust/Tauri) и публикация Releases по тегу v*
    └── confirm-page.yml           # Деплой заглушки (/) и PWA (/app/) на GitHub Pages
```

---

## Локальная разработка

Требования: **Node.js 20+** (для веб-версии) и **Rust stable** (для десктопной сборки Tauri).

```bash
npm install
npm run typecheck    # проверка TypeScript
npm run dev          # локальный веб-сервер (http://localhost:5173)
npm run build        # продакшн-сборка фронтенда в dist/
npm run tauri dev    # запуск окна Tauri (Windows)
npm run tauri build  # сборка установщиков NSIS и MSI
```

---

## Автоматизация (GitHub Actions)

* **Релиз Windows (`.exe` / `.msi` / portable):** создаётся автоматически при пуше тега вида `v*`:
  ```bash
  git tag v0.5.3
  git push origin main --tags
  ```
* **GitHub Pages:** при изменениях во фронтенде или `pages/` автоматически обновляются:
  * `https://pirotehnikng-cloud.github.io/suba/` — страница подтверждения email;
  * `https://pirotehnikng-cloud.github.io/suba/app/` — веб-версия / iPhone & Android PWA.

---

## Палитра бренда (Orbit)

| Цвет | HEX | Использование |
| --- | --- | --- |
| Pine Green | `#102A21` / `#0F2A22` | Фон логотипа, тёмная тема, карточка «В месяц» |
| Terracotta | `#DE6E46` / `#E06D44` | Основной акцент, кнопки действий, верхняя дуга Orbit |
| Warm Cream | `#F5EFE8` / `#FAF7F2` | Светлая тема, контрастный текст, нижняя дуга Orbit |

---

## English Summary

**Suba** is a lightweight, local-first, cross-platform subscription manager built with **React + TypeScript + Tailwind CSS**, packaged for **Windows** via **Tauri v2 (Rust)** and for **iOS/Android/Web** as an installable **PWA**, with end-to-end encrypted cloud sync (**Supabase + PostgreSQL RLS + AES-256-GCM**).

* **Windows installers (~2 MB setup, ~8.5 MB portable):** [Latest Release](https://github.com/pirotehnikng-cloud/suba/releases/latest)
* **iOS / Android / Web PWA:** [pirotehnikng-cloud.github.io/suba/app/](https://pirotehnikng-cloud.github.io/suba/app/)
* **Key features:** RU/EN bilingual UI, `USD/EUR/RUB/KZT` multi-currency with live rate refresh, built-in offline brand icons, Free Trial flag, shared/family split (`÷N`), custom tags, price change history, cancel URL links, archive with savings tracker, monthly budget limit, analytics charts (categories, currencies, payment methods, top-5 yearly), calendar view, CSV & `.ics` exports, privacy mode, optional PIN lock, Windows tray, native renewal notifications, autostart, window-state persistence, and soft-delete (`deleted_at`) tombstone sync.
