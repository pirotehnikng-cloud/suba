<div align="center">
  <img src="./public/logo.svg" width="88" height="88" alt="Suba logo" />
  <h1>Suba</h1>
  <p>Calm, lightweight subscription manager (Rust/Tauri + React + Supabase)</p>
</div>

---

## Download for Windows / Скачать для Windows

Go to **[Releases](../../releases/latest)** and download:
- `Suba_*_x64-setup.exe` — lightweight NSIS installer (~5–10 MB, powered by **Tauri v2 / Rust**)
- `Suba_*_x64_en-US.msi` — Windows MSI installer

Every push to `main` automatically compiles the Rust/Tauri app on GitHub Actions and publishes a new Release.

## Features / Возможности

- **Lightweight Windows Desktop App (Tauri v2 + Rust)** — uses system WebView2 instead of bundled Chromium.
- **Built-in Supabase Cloud Sync** — sign up / sign in with Email + Password out of the box (`eu-central-1`, strict Postgres RLS). Custom self-hosted server override is available under Settings.
- **Bilingual (RU / EN)** — auto-detected and switchable anytime.
- **Multi-currency** — `USD`, `EUR`, `RUB`, `KZT` with live rate refresh and offline defaults.
- **List & Calendar views** — search, filters, sorting, monthly renewal calendar.
- **Local-first & Backup** — works offline right away; JSON export/import.

## Local Development / Локальный запуск

```bash
npm install
npm run dev          # web dev server
npm run tauri dev    # desktop dev window (requires Rust)
npm run tauri build  # build Windows installers (requires Rust)
```
