import { useState } from 'react';
import { CheckCircle2, ExternalLink, RefreshCw, Sparkles, X } from 'lucide-react';
import type { Language } from '../types';
import { SubaLogo } from './SubaLogo';

const REPO_URL = 'https://github.com/pirotehnikng-cloud/suba';
const LATEST_RELEASE_API = 'https://api.github.com/repos/pirotehnikng-cloud/suba/releases/latest';
const LATEST_RELEASE_PAGE = `${REPO_URL}/releases/latest`;

interface AboutModalProps {
  open: boolean;
  language: Language;
  onClose: () => void;
}

interface UpdateState {
  status: 'idle' | 'checking' | 'latest' | 'available' | 'error';
  latestVersion?: string;
  releaseUrl?: string;
  error?: string;
}

function normalizeVersion(v: string): number[] {
  return v
    .trim()
    .replace(/^v/i, '')
    .split('.')
    .map((part) => parseInt(part, 10) || 0);
}

function isNewerVersion(remote: string, current: string): boolean {
  const r = normalizeVersion(remote);
  const c = normalizeVersion(current);
  const len = Math.max(r.length, c.length);
  for (let i = 0; i < len; i += 1) {
    const rv = r[i] ?? 0;
    const cv = c[i] ?? 0;
    if (rv > cv) return true;
    if (rv < cv) return false;
  }
  return false;
}

export function AboutModal({ open, language, onClose }: AboutModalProps) {
  const [update, setUpdate] = useState<UpdateState>({ status: 'idle' });
  const isRu = language === 'ru';
  const currentVersion = __APP_VERSION__;

  if (!open) return null;

  const checkForUpdates = async () => {
    setUpdate({ status: 'checking' });
    try {
      const response = await fetch(LATEST_RELEASE_API, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as {
        tag_name?: string;
        html_url?: string;
      };
      const tag = data.tag_name ?? '';
      if (!tag) throw new Error('No release tag found');

      if (isNewerVersion(tag, currentVersion)) {
        setUpdate({
          status: 'available',
          latestVersion: tag,
          releaseUrl: data.html_url || LATEST_RELEASE_PAGE,
        });
      } else {
        setUpdate({
          status: 'latest',
          latestVersion: tag,
          releaseUrl: data.html_url || LATEST_RELEASE_PAGE,
        });
      }
    } catch (err) {
      setUpdate({
        status: 'error',
        error: err instanceof Error ? err.message : String(err),
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-pine-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl border border-cream-300 bg-cream-50 p-6 shadow-2xl dark:border-pine-800 dark:bg-pine-900 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{isRu ? 'О программе' : 'About Suba'}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={isRu ? 'Закрыть' : 'Close'}
            className="rounded-xl p-2 text-pine-700 transition hover:bg-cream-200 dark:text-cream-300 dark:hover:bg-pine-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col items-center py-2 text-center">
          <SubaLogo className="mb-3 h-16 w-16 shadow-md" />
          <h3 className="text-xl font-bold tracking-tight">Suba</h3>
          <p className="mt-0.5 text-sm text-pine-600 dark:text-cream-300/70">
            {isRu ? 'Спокойный учёт подписок' : 'Calm subscription tracking'}
          </p>
          <span className="mt-3 rounded-full bg-cream-200 px-3 py-1 font-mono text-xs font-semibold text-pine-900 dark:bg-pine-800 dark:text-cream-200">
            v{currentVersion}
          </span>
          <p className="mt-3 text-xs text-pine-600/80 dark:text-cream-300/60">
            Rust / Tauri v2 • React • AES-256-GCM • Supabase
          </p>
        </div>

        {/* Update checker */}
        <div className="mt-5 space-y-3 rounded-2xl border border-cream-300 bg-cream-100 p-4 dark:border-pine-700 dark:bg-pine-950/60">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium">
              {isRu ? 'Обновления' : 'Updates'}
            </span>
            <button
              type="button"
              disabled={update.status === 'checking'}
              onClick={() => void checkForUpdates()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-pine-900 px-3.5 py-2 text-xs font-semibold text-cream-100 transition hover:bg-pine-800 disabled:opacity-60 dark:bg-cream-200 dark:text-pine-950"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${update.status === 'checking' ? 'animate-spin' : ''}`}
              />
              {update.status === 'checking'
                ? isRu
                  ? 'Проверяем...'
                  : 'Checking...'
                : isRu
                  ? 'Проверить обновления'
                  : 'Check for updates'}
            </button>
          </div>

          {update.status === 'latest' && (
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {isRu
                ? `У тебя актуальная версия (v${currentVersion})`
                : `You are up to date (v${currentVersion})`}
            </div>
          )}

          {update.status === 'available' && (
            <div className="space-y-2 rounded-xl border border-terracotta-500/30 bg-terracotta-500/10 p-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-terracotta-600 dark:text-terracotta-400">
                <Sparkles className="h-4 w-4 shrink-0" />
                {isRu
                  ? `Доступна новая версия: ${update.latestVersion}`
                  : `New version available: ${update.latestVersion}`}
              </div>
              <a
                href={update.releaseUrl || LATEST_RELEASE_PAGE}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-terracotta-600"
              >
                {isRu ? 'Скачать обновление' : 'Download update'}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}

          {update.status === 'error' && (
            <div className="text-xs text-red-600 dark:text-red-400">
              {isRu
                ? `Не удалось проверить обновления (${update.error})`
                : `Failed to check for updates (${update.error})`}
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-pine-600 dark:text-cream-300/70">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium hover:text-terracotta-500"
          >
            GitHub
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href={LATEST_RELEASE_PAGE}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium hover:text-terracotta-500"
          >
            {isRu ? 'Все релизы' : 'All releases'}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
