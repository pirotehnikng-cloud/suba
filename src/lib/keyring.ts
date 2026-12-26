import { invoke } from '@tauri-apps/api/core';
import { isTauriEnv } from './notifications';

export async function saveSyncSecret(accountId: string, secret: string): Promise<void> {
  if (!isTauriEnv() || !accountId || !secret) return;
  try {
    await invoke('save_sync_secret', { account: accountId, secret });
  } catch {
    // ignore keyring write failures on unsupported environments
  }
}

export async function loadSyncSecret(accountId: string): Promise<string | null> {
  if (!isTauriEnv() || !accountId) return null;
  try {
    return await invoke<string | null>('load_sync_secret', { account: accountId });
  } catch {
    return null;
  }
}

export async function deleteSyncSecret(accountId: string): Promise<void> {
  if (!isTauriEnv() || !accountId) return;
  try {
    await invoke('delete_sync_secret', { account: accountId });
  } catch {
    // ignore keyring delete failures
  }
}
