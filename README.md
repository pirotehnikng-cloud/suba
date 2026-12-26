<div align="center">
  <img src="./public/logo.svg" width="96" height="96" alt="Suba Orbit logo" />
  <h1>Suba</h1>
  <p><strong>Calm, lightweight cross-platform subscription manager with E2EE cloud sync (AES-256-GCM)</strong></p>
  <p>
    <a href="https://github.com/pirotehnikng-cloud/suba/releases/latest">
      <img src="https://img.shields.io/github/v/release/pirotehnikng-cloud/suba?style=flat-square&color=102A21&labelColor=091A15&label=release" alt="Latest release" />
    </a>
    <a href="https://github.com/pirotehnikng-cloud/suba/releases">
      <img src="https://img.shields.io/github/downloads/pirotehnikng-cloud/suba/total?style=flat-square&color=DE6E46&labelColor=102A21&label=downloads" alt="Total downloads" />
    </a>
    <a href="./LICENSE">
      <img src="https://img.shields.io/github/license/pirotehnikng-cloud/suba?style=flat-square&color=102A21&labelColor=091A15&label=license" alt="MIT License" />
    </a>
  </p>
  <p>
    <a href="https://github.com/pirotehnikng-cloud/suba/releases/latest"><strong>Download for Windows (.exe / .msi)</strong></a>
    •
    <a href="https://pirotehnikng-cloud.github.io/suba/app/"><strong>Open Web / iPhone PWA</strong></a>
    •
    <a href="https://github.com/pirotehnikng-cloud/suba/actions"><strong>GitHub Actions</strong></a>
  </p>
</div>

---

## Screenshots

<p align="center">
  <img src="./docs/screenshots/dashboard-dark.png" width="49%" alt="Suba Dashboard (Dark Mode)" />
  <img src="./docs/screenshots/calendar-light.png" width="49%" alt="Suba Calendar (Light Mode)" />
</p>
<p align="center">
  <img src="./docs/screenshots/analytics-dark.png" width="75%" alt="Suba Analytics View" />
</p>

---

## Overview

**Suba** is a free, open-source, privacy-first app for tracking recurring subscriptions on **Windows (Rust / Tauri v2)** and **iOS / Android / Web (PWA)**, backed by **Supabase** with client-side **AES-256-GCM** end-to-end encryption.

* **Tiny Windows footprint:** ~2 MB NSIS installer / ~8.5 MB standalone portable `.exe` powered by the system WebView2 (no bundled Chromium).
* **Local-first:** works instantly and offline (`localStorage`); cloud sync is completely optional.
* **No subscription to track subscriptions:** free and ad-free.

---

## Key Features

### Subscription Tracking
* **Rich subscription records:** name, price, currency (`USD`, `EUR`, `RUB`, `KZT`), billing cycle (`weekly / monthly / quarterly / yearly / custom every N days`), next renewal date, category, payment method, reminder lead time (`N` days), and notes.
* **Annual plan savings calculator:** compare monthly vs annual pricing right inside the subscription modal.
* **Payment ledger:** mark renewals as paid to log payment history and advance the next billing date.
* **Local bank statement import (CSV):** parse bank exports 100% locally on your device to auto-detect recurring subscriptions.
* **Built-in offline brand icons** (zero external CDN requests, auto-matched in EN & RU): Netflix, YouTube Premium, Spotify, Twitch, Yandex Plus, Kinopoisk, VK Music, ChatGPT, Claude, Gemini, GitHub Copilot, Midjourney / Cursor / Perplexity, Figma, Notion, Adobe, iCloud+, Google One, Microsoft 365, Dropbox, Telegram Premium, Discord Nitro, PlayStation Plus, Xbox Game Pass, Steam, Ozon Premium, SberPrime, Mir, VPN, and more.
* **Free Trial flag (`Trial`)** with a distinct badge and reminder message so you never forget to cancel before a charge.
* **Shared / family split (`÷2`, `÷4`…)** — totals, analytics, and exports reflect only your personal share.
* **Custom tags (`#work`, `#family`…)** with instant search.
* **Cancel / manage URL** with a one-click external link icon on each card.
* **Price change history** — automatically tracks previous prices and displays *was X*.
* **Archive for cancelled subscriptions** (separate from pause) with monthly/yearly savings tracking.
* **One-click duplicate** action.

### Views & Analytics
* **List view** — balanced two-row toolbar with search (name, note, payment method, tags), status filter (`All / Active / Paused / Archived`), category filter, and sorting (`Next date / Price / Name`).
* **Interactive KPI cards** — click *Due in 7 days* to filter upcoming renewals, *Active* to show active items, or *Monthly / Yearly* to jump straight to Analytics.
* **Calendar view** — monthly renewal grid with the month total and per-day payment breakdown.
* **Analytics view** — monthly budget progress bar, spending breakdowns by **category**, **currency**, and **payment method**, savings from cancelled subscriptions, and **Top 5 highest yearly cost**.

### Multi-Currency & Languages
* Default currencies: **`USD`, `EUR`, `RUB`, `KZT`**.
* Built-in offline exchange rates, manual overrides, and one-click live refresh (`open.er-api.com`).
* Bilingual interface (**EN / RU**) with automatic detection and instant switching.

### Windows Desktop Integration (Tauri v2 / Rust)
* **System tray** — closing the window minimizes Suba to the tray with the Orbit icon (left-click restores, right-click → *Open Suba / Quit*).
* **Native Windows notifications** (`tauri-plugin-notification`) — checks on launch and every 6 hours in the background with daily deduplication.
* **Launch at startup** (`tauri-plugin-autostart`) — toggle in Settings.
* **Window state persistence** (`tauri-plugin-window-state`) — remembers size and position across restarts.
* **Automatic title bar theming** — native Windows frame follows your light/dark theme.
* **OS Keyring integration (`keyring`):** optionally store your E2EE sync key in the native Windows Credential Manager / macOS Keychain / Linux Secret Service so you don't have to re-enter your password after reboot.

### Privacy, Backup & Export
* **Privacy mode (eye icon)** — hides all monetary amounts (`••••`) in one click.
* **Optional PIN lock** (4–6 digits, stored as a SHA-256 hash).
* **JSON export / import** (full backup).
* **CSV export** (UTF-8 BOM so Microsoft Excel renders Cyrillic correctly).
* **Calendar `.ics` export** (recurring `RRULE` events for Google Calendar, Apple Calendar, and Outlook).

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl+N` / `Cmd+N` | Add a new subscription |
| `Ctrl+F` / `Cmd+F` | Switch to list and focus search |
| `Esc` | Close active modal |

---

## Installation

### Desktop (Windows, macOS, Linux)
Go to **[Releases](https://github.com/pirotehnikng-cloud/suba/releases/latest)** and pick your preferred build:
* **Windows:** `Suba_*_x64-setup.exe` (NSIS installer), `Suba_*_x64_en-US.msi`, or `Suba-*-portable.exe` (portable).
* **macOS:** `.dmg` installer.
* **Linux:** `.AppImage` or `.deb` package.

### iPhone (iOS PWA)
1. Open **[https://pirotehnikng-cloud.github.io/suba/app/](https://pirotehnikng-cloud.github.io/suba/app/)** in **Safari**.
2. Tap **Share**.
3. Tap **Add to Home Screen → Add**.

### Android (PWA)
1. Open **[https://pirotehnikng-cloud.github.io/suba/app/](https://pirotehnikng-cloud.github.io/suba/app/)** in **Chrome**.
2. Tap **⋮ → Install app / Add to Home screen**.

*(All devices share the same account and end-to-end encrypted cloud database.)*

---

## Sync & Security

1. **HTTPS / TLS** — all traffic is encrypted in transit to Supabase (`eu-central-1`, Frankfurt).
2. **PostgreSQL Row Level Security (RLS):**
   * The public publishable key (`sb_publishable_...`) has **zero access** to `subscriptions` and `user_settings`.
   * Every operation (`SELECT / INSERT / UPDATE / DELETE`) is restricted to authenticated users and **only their own rows** (`auth.uid() = user_id` + `WITH CHECK`).
   * The secret `service_role` key is never shipped in the app or repository.
3. **Client-Side End-to-End Encryption (`AES-256-GCM`):**
   * A 256-bit key is derived locally from your password and immutable `user.id` via **PBKDF2-SHA256 (210,000 iterations)** and kept **in memory only**.
   * All sensitive subscription fields are encrypted with a fresh random 12-byte IV (`v1:<iv>:<ciphertext>`) **before leaving your device**.
   * Plaintext database columns store only neutral placeholders (`name = 'Encrypted'`, `price = 0`, `note = null`).
4. **Offline-Safe Soft Delete (`deleted_at`):**
   * Deletions are recorded as tombstones so offline deletes propagate cleanly across devices and never resurrect on sync.

> **Important:** if you reset a forgotten password, previously encrypted cloud records cannot be decrypted because the key is derived from your password. Export a **JSON backup** periodically.

---

## Orbit Brand Palette

| Color | HEX | Usage |
| --- | --- | --- |
| Pine Green | `#102A21` / `#0F2A22` | Logo background, dark theme, Monthly KPI card |
| Terracotta | `#DE6E46` / `#E06D44` | Primary accent, actions, top Orbit arc |
| Warm Cream | `#F5EFE8` / `#FAF7F2` | Light theme, high-contrast text, bottom Orbit arc |

---

## Краткое описание (RU)

**Suba** — лёгкий бесплатный кроссплатформенный менеджер подписок для **Windows (Rust / Tauri v2, ~2 MB установщик / ~8.5 MB portable)** и **iOS / Android / Web (PWA)** с локально-первой работой (`localStorage`) и сквозным шифрованием облачной синхронизации (**Supabase + PostgreSQL RLS + AES-256-GCM**).

* **Скачать для Windows:** [Последний релиз](https://github.com/pirotehnikng-cloud/suba/releases/latest)
* **Веб-версия / iPhone & Android PWA:** [pirotehnikng-cloud.github.io/suba/app/](https://pirotehnikng-cloud.github.io/suba/app/)
* **Возможности:** RU/EN, `USD/EUR/RUB/KZT` с автообновлением курсов, встроенные оффлайн-иконки брендов, пробные периоды (`Trial`), деление суммы (`÷N`), теги, ссылки на отмену, история цен, архив с подсчётом экономии, бюджетный лимит, аналитика (категории, валюты, карты, топ-5 в год), календарь, экспорт JSON/CSV/`.ics`, режим приватности, PIN-код, системный трей, уведомления Windows, автозапуск, запоминание окна и оффлайн-безопасное удаление (`deleted_at`).
