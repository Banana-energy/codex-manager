import React, { useState } from 'react';
import type { CodexProvider } from '../../types/provider';
import { extractCodexBaseUrl, setCodexBaseUrl } from '../../utils/codexProviderConfig';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';

interface CodexProviderFormModalProps {
  isOpen: boolean;
  provider: CodexProvider | null;
  onClose: () => void;
  onSave: (provider: CodexProvider) => Promise<void>;
}

export function CodexProviderFormModal({
  isOpen,
  provider,
  onClose,
  onSave,
}: CodexProviderFormModalProps) {
  const isEditing = provider !== null;
  const existingApiKey = provider?.settingsConfig.auth?.OPENAI_API_KEY;
  const initialApiKey = typeof existingApiKey === 'string' ? existingApiKey : '';

  const [id, setId] = useState(provider?.id ?? '');
  const [name, setName] = useState(provider?.name ?? '');
  const [config, setConfig] = useState(provider?.settingsConfig.config ?? '');
  const [apiUrl, setApiUrl] = useState(
    extractCodexBaseUrl(provider?.settingsConfig.config ?? '', provider?.id ?? ''),
  );
  const [apiKey, setApiKey] = useState(initialApiKey);
  const [isSaving, setIsSaving] = useState(false);

  const handleProviderIdChange = (nextId: string) => {
    setId(nextId);
    if (apiUrl.trim()) {
      setConfig((currentConfig) => setCodexBaseUrl(currentConfig, nextId, apiUrl));
    }
  };

  const handleApiUrlChange = (nextApiUrl: string) => {
    setApiUrl(nextApiUrl);
    if (id.trim()) {
      setConfig((currentConfig) => setCodexBaseUrl(currentConfig, id, nextApiUrl));
    }
  };

  const handleConfigChange = (nextConfig: string) => {
    setConfig(nextConfig);
    setApiUrl(extractCodexBaseUrl(nextConfig, id));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const trimmedApiKey = apiKey.trim();
      const originalAuth = provider?.settingsConfig.auth;
      const authWithoutApiKey = { ...(originalAuth ?? {}) };
      delete authWithoutApiKey.OPENAI_API_KEY;
      const preservedAuth =
        Object.keys(authWithoutApiKey).length > 0 ? authWithoutApiKey : undefined;
      // 编辑 API Key 时只改 OPENAI_API_KEY，避免误删 provider 自带的其它认证字段。
      const nextAuth = trimmedApiKey
        ? { ...(originalAuth ?? {}), OPENAI_API_KEY: trimmedApiKey }
        : typeof existingApiKey === 'string'
          ? preservedAuth
          : originalAuth;
      const nextProvider: CodexProvider = {
        ...(provider ?? {}),
        id,
        name,
        settingsConfig: {
          ...(nextAuth ? { auth: nextAuth } : {}),
          config,
        },
      };

      if (!isEditing) {
        nextProvider.category = 'custom';
        nextProvider.createdAt = Date.now();
      }

      await onSave(nextProvider);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(openState) => {
        if (!openState) onClose();
      }}
    >
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? '编辑 Codex Provider' : '新增 Codex Provider'}</DialogTitle>
        </DialogHeader>
        <form className="grid gap-4 px-6 py-5" onSubmit={handleSubmit}>
          <div className="grid gap-2">
            <Label htmlFor="codex-provider-id">Provider ID</Label>
            <Input
              id="codex-provider-id"
              value={id}
              onChange={(event) => handleProviderIdChange(event.target.value)}
              disabled={isEditing}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="codex-provider-name">名称</Label>
            <Input
              id="codex-provider-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="codex-provider-api-key">API Key</Label>
            <Input
              id="codex-provider-api-key"
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="codex-provider-api-url">API 请求地址</Label>
            <Input
              id="codex-provider-api-url"
              value={apiUrl}
              onChange={(event) => handleApiUrlChange(event.target.value)}
              placeholder="https://api.example.com/v1"
            />
            <p className="text-xs text-[var(--dash-text-muted)]">
              填写兼容 OpenAI Responses 格式的服务端点地址，会同步写入 config.toml 的 base_url。
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="codex-provider-config">config.toml 片段</Label>
            <Textarea
              id="codex-provider-config"
              className="min-h-48 font-mono text-xs"
              value={config}
              onChange={(event) => handleConfigChange(event.target.value)}
              required
            />
          </div>
          <DialogFooter className="px-0 pb-0">
            <Button type="button" variant="outline" onClick={onClose}>
              取消
            </Button>
            <Button type="submit" disabled={isSaving}>
              保存
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
