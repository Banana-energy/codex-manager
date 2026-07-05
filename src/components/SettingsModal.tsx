import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { AppConfig } from '../types';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';

interface SettingsModalProps {
  isOpen: boolean;
  config: AppConfig;
  onClose: () => void;
  onSave: (config: Partial<AppConfig>) => Promise<void>;
}

const closeBehaviorOptions: Array<{
  value: AppConfig['closeBehavior'];
  label: string;
}> = [
  { value: 'ask', label: '每次询问' },
  { value: 'tray', label: '最小化到托盘' },
  { value: 'exit', label: '直接退出' },
];

function SettingsModalContent({ config, onClose, onSave }: Omit<SettingsModalProps, 'isOpen'>) {
  const [autoRefreshInterval, setAutoRefreshInterval] = useState(config.autoRefreshInterval);
  const [codexPath, setCodexPath] = useState(config.codexPath);
  const [closeBehavior, setCloseBehavior] = useState(config.closeBehavior);
  const [proxyEnabled, setProxyEnabled] = useState(config.proxyEnabled);
  const [proxyUrl, setProxyUrl] = useState(config.proxyUrl);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    const normalizedAutoRefreshInterval =
      autoRefreshInterval <= 0 ? 0 : Math.max(1, Math.round(autoRefreshInterval));

    setIsSaving(true);
    try {
      await onSave({
        autoRefreshInterval: normalizedAutoRefreshInterval,
        codexPath,
        closeBehavior,
        proxyEnabled,
        proxyUrl,
      });
      onClose();
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog
      open
      onOpenChange={(openState) => {
        if (!openState) onClose();
      }}
    >
      <DialogContent className="mx-4 max-h-[calc(100vh-2rem)] max-w-sm overflow-y-auto rounded-2xl border-[var(--dash-border)] bg-white px-6 pb-8 pt-6 shadow-[0_24px_60px_rgba(15,23,42,0.2)]">
        <div className="mb-5 flex items-center justify-between">
          <DialogTitle className="text-base font-semibold text-[var(--dash-text-primary)]">
            设置
          </DialogTitle>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-9 w-9 rounded-full text-[var(--dash-text-muted)] hover:bg-slate-100 hover:text-[var(--dash-text-primary)]"
            aria-label="关闭"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-5">
          <div>
            <Label className="mb-2 block text-xs font-medium text-[var(--dash-text-secondary)]">
              自动刷新间隔
            </Label>
            <div className="flex items-center gap-3">
              <Input
                type="range"
                min="0"
                max="60"
                step="1"
                value={autoRefreshInterval}
                onChange={(event) => setAutoRefreshInterval(Number(event.target.value))}
                className="h-1 flex-1 cursor-pointer appearance-none rounded bg-slate-200 px-0 shadow-none accent-blue-500"
              />
              <span className="w-16 text-right text-sm tabular-nums text-[var(--dash-text-primary)]">
                {autoRefreshInterval === 0 ? '禁用' : `${autoRefreshInterval} 分钟`}
              </span>
            </div>
            <p className="mt-2 text-xs text-[var(--dash-text-muted)]">
              设置为 0 禁用自动刷新；启用后最小为 1 分钟
            </p>
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-4">
            <div>
              <Label className="mb-1.5 block text-xs font-medium text-[var(--dash-text-secondary)]">
                Codex CLI 路径
              </Label>
              <Input
                type="text"
                value={codexPath}
                onChange={(event) => setCodexPath(event.target.value)}
                placeholder="codex"
                className="h-10 rounded-xl border-[var(--dash-border)] bg-white px-3 text-sm text-[var(--dash-text-primary)] shadow-none transition-colors placeholder:text-[var(--dash-text-muted)] focus:border-blue-400 focus:ring-0"
              />
              <p className="mt-1 text-xs text-[var(--dash-text-muted)]">
                快速登录时将优先使用这里配置的命令或绝对路径
              </p>
            </div>

            <div>
              <Label className="mb-2 block text-xs font-medium text-[var(--dash-text-secondary)]">
                点击关闭按钮时
              </Label>
              <div className="grid grid-cols-3 gap-2">
                {closeBehaviorOptions.map((option) => {
                  const selected = closeBehavior === option.value;
                  return (
                    <Button
                      key={option.value}
                      type="button"
                      variant="outline"
                      onClick={() => setCloseBehavior(option.value)}
                      className={
                        selected
                          ? 'h-10 rounded-xl border-blue-500 bg-blue-50 text-blue-600 shadow-none hover:bg-blue-50 hover:text-blue-600'
                          : 'h-10 rounded-xl border-[var(--dash-border)] bg-white text-[var(--dash-text-secondary)] shadow-none hover:border-slate-300 hover:bg-white hover:text-[var(--dash-text-primary)]'
                      }
                    >
                      {option.label}
                    </Button>
                  );
                })}
              </div>
              <p className="mt-1 text-xs text-[var(--dash-text-muted)]">
                选择“每次询问”后，点击右上角关闭按钮时会再次弹出操作选择
              </p>
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-[var(--dash-text-primary)]">启用代理</p>
                <p className="mt-1 text-xs text-[var(--dash-text-muted)]">
                  用于访问 chatgpt.com/wham/usage
                </p>
              </div>
              <Switch checked={proxyEnabled} onCheckedChange={setProxyEnabled} />
            </div>

            <div>
              <Label className="mb-1.5 block text-xs font-medium text-[var(--dash-text-secondary)]">
                代理地址
              </Label>
              <Input
                type="text"
                value={proxyUrl}
                onChange={(event) => setProxyUrl(event.target.value)}
                placeholder="http://127.0.0.1:7890"
                className="h-10 rounded-xl border-[var(--dash-border)] bg-white px-3 text-sm text-[var(--dash-text-primary)] shadow-none transition-colors placeholder:text-[var(--dash-text-muted)] focus:border-blue-400 focus:ring-0"
              />
              <p className="mt-1 text-xs text-[var(--dash-text-muted)]">
                支持 http(s) 或 socks5，例如 socks5://127.0.0.1:7890
              </p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="mb-2 text-xs font-medium text-[var(--dash-text-secondary)]">关于</h3>
            <div className="space-y-1 text-sm text-[var(--dash-text-secondary)]">
              <p>Codex Manager v0.2.0</p>
              <p className="text-xs text-[var(--dash-text-muted)]">
                管理多个 OpenAI Codex 账号的桌面工具
              </p>
              <p className="mt-2 text-xs text-[var(--dash-text-muted)]">
                所有数据存储在本地
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-10 flex-1 rounded-xl border-0 bg-slate-100 text-[var(--dash-text-primary)] shadow-none hover:bg-slate-200 hover:text-[var(--dash-text-primary)]"
          >
            取消
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="h-10 flex-1 rounded-xl bg-[var(--dash-accent)] text-white shadow-none hover:brightness-110 disabled:bg-slate-200 disabled:text-slate-400"
          >
            {isSaving ? '保存中...' : '保存'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  config,
  onClose,
  onSave,
}) => {
  if (!isOpen) return null;

  const modalKey = [
    config.autoRefreshInterval,
    config.codexPath,
    config.closeBehavior,
    config.proxyEnabled,
    config.proxyUrl,
  ].join('|');

  return (
    <SettingsModalContent
      key={modalKey}
      config={config}
      onClose={onClose}
      onSave={onSave}
    />
  );
};

export default SettingsModal;
