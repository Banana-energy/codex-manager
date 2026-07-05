import { create } from 'zustand';
import type { CodexProvider } from '../types/provider';
import {
  deleteCodexProvider,
  getCurrentCodexProviderSnapshot,
  getCodexProviders,
  getCurrentCodexProvider,
  switchCodexProvider,
  upsertCodexProvider,
} from '../utils/codexProviderApi';

interface CodexProviderState {
  providers: CodexProvider[];
  currentProvider: CodexProvider | null;
  currentProviderId: string;
  isLoading: boolean;
  error: string | null;
  loadProviders: () => Promise<void>;
  saveProvider: (provider: CodexProvider) => Promise<void>;
  removeProvider: (id: string) => Promise<void>;
  switchProvider: (id: string) => Promise<void>;
  clearError: () => void;
}

function formatProviderError(error: unknown): string {
  // Tauri 命令通常抛出字符串；这里保留原始错误内容，避免把后端错误语义替换成泛化文案。
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}

export const useCodexProviderStore = create<CodexProviderState>((set, get) => ({
  providers: [],
  currentProvider: null,
  currentProviderId: 'openai',
  isLoading: false,
  error: null,

  loadProviders: async () => {
    set({ isLoading: true, error: null });
    try {
      const [providers, currentProviderId, currentProvider] = await Promise.all([
        getCodexProviders(),
        getCurrentCodexProvider(),
        getCurrentCodexProviderSnapshot(),
      ]);
      set({ providers, currentProviderId, currentProvider, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: formatProviderError(error),
      });
    }
  },

  saveProvider: async (provider) => {
    await upsertCodexProvider(provider);
    // 如果编辑的是当前正在使用的 Provider，需要重新写入 Codex config.toml，否则界面保存了但实际调用仍用旧配置。
    if (provider.id === get().currentProviderId) {
      const result = await switchCodexProvider(provider.id);
      const [providers, currentProvider] = await Promise.all([
        getCodexProviders(),
        getCurrentCodexProviderSnapshot(),
      ]);
      set({ providers, currentProvider, currentProviderId: result.providerId });
      return;
    }

    const providers = await getCodexProviders();
    set({ providers });
  },

  removeProvider: async (id) => {
    await deleteCodexProvider(id);
    const [providers, currentProvider] = await Promise.all([
      getCodexProviders(),
      getCurrentCodexProviderSnapshot(),
    ]);
    set({ providers, currentProvider });
  },

  switchProvider: async (id) => {
    const result = await switchCodexProvider(id);
    const [providers, currentProvider] = await Promise.all([
      getCodexProviders(),
      getCurrentCodexProviderSnapshot(),
    ]);
    set({ providers, currentProvider, currentProviderId: result.providerId });
  },

  clearError: () => set({ error: null }),
}));
