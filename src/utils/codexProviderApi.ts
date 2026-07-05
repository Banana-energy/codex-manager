import { invoke } from '@tauri-apps/api/core';
import type { CodexProvider, SwitchCodexProviderResult } from '../types/provider';

export async function getCodexProviders(): Promise<CodexProvider[]> {
  return invoke<CodexProvider[]>('get_codex_providers');
}

export async function getCurrentCodexProvider(): Promise<string> {
  return invoke<string>('get_current_codex_provider');
}

export async function getCurrentCodexProviderSnapshot(): Promise<CodexProvider> {
  return invoke<CodexProvider>('get_current_codex_provider_snapshot');
}

export async function upsertCodexProvider(provider: CodexProvider): Promise<void> {
  await invoke('upsert_codex_provider', { provider });
}

export async function deleteCodexProvider(id: string): Promise<void> {
  await invoke('delete_codex_provider', { id });
}

export async function switchCodexProvider(id: string): Promise<SwitchCodexProviderResult> {
  return invoke<SwitchCodexProviderResult>('switch_codex_provider', { id });
}
