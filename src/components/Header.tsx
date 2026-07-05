import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  Download,
  FileJson,
  ListChecks,
  Plus,
  RefreshCw,
  Settings,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Switch } from './ui/switch';

interface HeaderProps {
  accountCount: number;
  activeName?: string;
  onAddAccount: () => void;
  onQuickLogin: () => void;
  onReadCurrentAccount: () => void;
  onImportBackup: () => void;
  onExportBackup: () => void;
  onRefreshAll: () => void | Promise<void>;
  onSyncCodexProxyEnv: () => void | Promise<void>;
  onToggleAutoRestartCodex: () => void | Promise<void>;
  onOpenSettings: () => void;
  onToggleProxy: () => void;
  isProxyEnabled: boolean;
  isAutoRestartCodexOnSwitch: boolean;
  isRefreshing: boolean;
  isRefreshingAll: boolean;
  isSyncingCodexProxyEnv: boolean;
  isLoading: boolean;
  children?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({
  accountCount,
  activeName,
  onAddAccount,
  onQuickLogin,
  onReadCurrentAccount,
  onImportBackup,
  onExportBackup,
  onRefreshAll,
  onSyncCodexProxyEnv,
  onToggleAutoRestartCodex,
  onOpenSettings,
  onToggleProxy,
  isProxyEnabled,
  isAutoRestartCodexOnSwitch,
  isRefreshing,
  isRefreshingAll,
  isSyncingCodexProxyEnv,
  isLoading,
  children,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

  const formatDate = (date: Date) =>
    date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
    });

  const hour = currentTime.getHours();
  const greeting = hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好';
  const displayName = activeName || '欢迎回来';

  return (
    <header className="sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-6 pt-6">
        <Card className="border-[var(--dash-border)] bg-white/80 shadow-[0_18px_45px_rgba(15,23,42,0.08)] backdrop-blur">
          <CardContent className="p-6 py-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[var(--dash-text-muted)]">
                  <span>{formatDate(currentTime)}</span>
                  <span className="tabular-nums normal-case tracking-normal">
                    {formatTime(currentTime)}
                  </span>
                </div>
                <h1 className="text-2xl md:text-3xl font-semibold text-[var(--dash-text-primary)]">
                  {greeting}，{displayName}！
                </h1>
              </div>

              <div className="flex items-center gap-3 flex-wrap justify-end">
                {accountCount > 0 && (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={onRefreshAll}
                      disabled={isLoading || isRefreshing}
                      className="rounded-full bg-white/70"
                    >
                      <RefreshCw className={`h-4 w-4 ${isRefreshingAll ? 'animate-spin' : ''}`} />
                      <span className="hidden md:inline">刷新用量</span>
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          variant="outline"
                          disabled={isLoading || isSyncingCodexProxyEnv}
                          className="rounded-full bg-white/70"
                        >
                          <SlidersHorizontal className="h-4 w-4" />
                          小工具
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-80">
                        <DropdownMenuItem
                          onClick={() => {
                            void onSyncCodexProxyEnv();
                          }}
                          disabled={isSyncingCodexProxyEnv}
                        >
                          <ListChecks className="h-4 w-4 text-blue-500" />
                          {isSyncingCodexProxyEnv ? '正在同步代理...' : '同步代理到 Codex'}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <div className="flex items-center justify-between gap-3 px-2 py-2">
                          <div className="min-w-0">
                            <p className="text-sm text-[var(--dash-text-primary)]">
                              切换账号后自动重启 Codex
                            </p>
                            <p className="text-xs text-[var(--dash-text-muted)] mt-1 leading-5">
                              首次切换前会提示；执行切换时会显示进度弹窗
                            </p>
                          </div>
                          <Switch
                            checked={isAutoRestartCodexOnSwitch}
                            onCheckedChange={() => {
                              void onToggleAutoRestartCodex();
                            }}
                            disabled={isLoading}
                            aria-label="切换账号后自动重启 Codex"
                          />
                        </div>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                )}

                <Button
                  type="button"
                  variant={isProxyEnabled ? 'mcp' : 'outline'}
                  onClick={onToggleProxy}
                  className="rounded-full"
                  title={isProxyEnabled ? '代理已开启' : '代理已关闭'}
                >
                  <ListChecks className="h-4 w-4" />
                  {isProxyEnabled ? '代理开启' : '代理关闭'}
                </Button>

                <DropdownMenu>
                  <div className="flex items-center">
                    <Button
                      type="button"
                      onClick={onQuickLogin}
                      className="rounded-r-none"
                    >
                      <Plus className="h-4 w-4" />
                      快速登录
                    </Button>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        className="w-10 rounded-l-none border-l border-white/20 px-0"
                        aria-label="展开添加账号菜单"
                      >
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                  </div>
                  <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuItem onClick={onAddAccount} disabled={isLoading}>
                      <FileJson className="h-4 w-4 text-emerald-500" />
                      手动导入 auth
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={onReadCurrentAccount} disabled={isLoading}>
                      <RefreshCw className="h-4 w-4 text-blue-500" />
                      读取当前登录
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={onImportBackup}>
                      <Upload className="h-4 w-4" />
                      导入备份
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onExportBackup}>
                      <Download className="h-4 w-4" />
                      导出备份
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={onOpenSettings}
                  className="rounded-full bg-white/70"
                  title="设置"
                >
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {children && (
              <div className="mt-5 pt-5 border-t border-[var(--dash-border)]">{children}</div>
            )}
          </CardContent>
        </Card>
      </div>
    </header>
  );
};

export default Header;
