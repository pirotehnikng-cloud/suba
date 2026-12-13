<div align="center">
  <img src="./public/logo.svg" width="88" height="88" alt="Suba logo" />
  <h1>Suba</h1>
  <p>Calm, cross-platform subscription manager • Спокойный кроссплатформенный учёт подписок</p>
</div>

---

## Features / Возможности

- **Bilingual (RU / EN)** — auto-detected from browser language, switchable anytime.
- **Multi-currency** — `USD`, `EUR`, `RUB`, `KZT` with offline defaults, manual editing, and one-click live rate refresh.
- **List & Calendar views** — filter by status/category, search, sort by next date/price/name, or browse upcoming renewals on a monthly calendar.
- **Local-first & Backup** — works offline right away (`localStorage`), with JSON export/import.
- **PWA** — installable on iOS, Android, and desktop from the browser.
- **Cloud-ready architecture** — `src/lib/storage.ts` isolates persistence so Supabase sync can be plugged in later.
- **Light / Dark themes** — styled with the Orbit palette (`#0F2A22`, `#E06D44`, `#F5EDE4`).

## Local Development / Локальный запуск

```bash
npm install
npm run dev
```

Build and typecheck:

```bash
npm run typecheck
npm run build
```

## GitHub Pages Auto-Deploy / Автосборка на GitHub

1. Create a new GitHub repository (e.g. `suba`) and push this project to `main`.
2. Open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
3. Every push to `main` automatically runs typecheck, builds `dist/`, and deploys via [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml).

## Roadmap / План развития

- [x] Phase 1: Local-first MVP (RU/EN, USD/EUR/RUB/KZT, Calendar, Backup, PWA, GitHub Actions)
- [ ] Phase 2: Optional cloud sync & auth via Supabase
- [ ] Phase 3: Telegram bot reminders before renewals
