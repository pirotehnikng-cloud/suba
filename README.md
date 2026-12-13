<div align="center">
  <img src="./public/logo.svg" width="88" height="88" alt="Suba logo" />
  <h1>Suba</h1>
  <p>Calm, cross-platform subscription manager • Спокойный кроссплатформенный учёт подписок</p>
</div>

---

## Download for Windows / Скачать для Windows

Go to **[Releases](../../releases/latest)** and download:
- `Suba-Setup-*.exe` — Windows installer (NSIS)
- `Suba-*-portable.exe` — portable version (no installation required)

Each push to `main` automatically builds Windows executables on GitHub Actions and publishes a new Release.

## Cloud Sync with Supabase / Облачная синхронизация

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
3. Copy your **Project URL** and **anon public key** from **Settings → API**.
4. In **Suba → Settings → Cloud sync (Supabase)** paste both values, save, and sign up / sign in with Email + Password.
   - Optionally, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in GitHub **Settings → Secrets and variables → Actions** to bake them into builds.

## Features / Возможности

- **Windows Desktop App** (Electron + Orbit icon) — same codebase stays ready for future iOS/Android PWA builds.
- **Bilingual (RU / EN)** — auto-detected and switchable anytime.
- **Multi-currency** — `USD`, `EUR`, `RUB`, `KZT` with live rate refresh and offline defaults.
- **List & Calendar views** — search, filters, sorting, monthly renewal calendar.
- **Local-first + Supabase sync** — works offline right away; two-way cloud sync when signed in.
- **Backup** — JSON export/import.

## Local Development / Локальный запуск

```bash
npm install
npm run dev          # web dev server
npm run dist:win     # build Windows .exe installers into release/
```
