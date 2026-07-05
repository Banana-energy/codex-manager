import { Link, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import type { CodexProvider } from '../../types/provider';
import { extractCodexBaseUrl } from '../../utils/codexProviderConfig';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface CodexProviderPanelProps {
  providers: CodexProvider[];
  currentProvider: CodexProvider | null;
  currentProviderId: string;
  isLoading: boolean;
  onAdd: () => void;
  onRefresh: () => void;
  onSwitch: (provider: CodexProvider) => void;
  onEdit: (provider: CodexProvider) => void;
  onDelete: (provider: CodexProvider) => void;
}

export function CodexProviderPanel({
  providers,
  currentProvider,
  currentProviderId,
  isLoading,
  onAdd,
  onRefresh,
  onSwitch,
  onEdit,
  onDelete,
}: CodexProviderPanelProps) {
  const savedProviderIds = new Set(providers.map((provider) => provider.id));
  const displayProviders = currentProvider
    ? [
        currentProvider,
        ...providers.filter((provider) => provider.id !== currentProvider.id),
      ]
    : providers;
  const savedCount = providers.length;

  return (
    <Card className="border-[var(--dash-border)] bg-white/75 shadow-[0_16px_36px_rgba(15,23,42,0.06)]">
      <CardHeader className="flex-row items-start justify-between gap-4 space-y-0 p-5 pb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <CardTitle className="text-sm text-[var(--dash-text-primary)]">Codex Provider</CardTitle>
            <span className="text-xs text-[var(--dash-text-muted)]">
              共 {displayProviders.length} 个
            </span>
            <Badge className="bg-blue-50 text-blue-700">当前 {currentProviderId}</Badge>
          </div>
          <p className="mt-2 text-xs text-[var(--dash-text-muted)]">
            管理 Codex 的 model_provider、API 请求地址和 auth.json API Key。
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onRefresh}
            className="rounded-xl bg-white shadow-none"
            aria-label="刷新 Provider"
          >
            <RefreshCw className={isLoading ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
          </Button>
          <Button type="button" onClick={onAdd} className="rounded-xl">
            <Plus className="h-4 w-4" />
            <span>新增</span>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-5 pt-0">
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--dash-border)] bg-white/80 px-4 py-3">
            <p className="text-xs text-[var(--dash-text-muted)]">当前 Provider</p>
            <p className="mt-1 truncate text-sm font-semibold text-[var(--dash-text-primary)]">
              {currentProviderId}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--dash-border)] bg-white/80 px-4 py-3">
            <p className="text-xs text-[var(--dash-text-muted)]">已保存</p>
            <p className="mt-1 text-sm font-semibold text-[var(--dash-text-primary)]">
              {savedCount} 个
            </p>
          </div>
          <div className="rounded-xl border border-[var(--dash-border)] bg-white/80 px-4 py-3">
            <p className="text-xs text-[var(--dash-text-muted)]">Live 快照</p>
            <p className="mt-1 text-sm font-semibold text-[var(--dash-text-primary)]">
              {currentProvider ? '可编辑' : '未加载'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {displayProviders.map((provider) => {
            const isCurrent = provider.id === currentProviderId;
            const isSavedProvider = savedProviderIds.has(provider.id);
            const apiUrl = extractCodexBaseUrl(provider.settingsConfig.config, provider.id);
            return (
              <Card
                key={provider.id}
                className={
                  isCurrent
                    ? 'border-blue-500 bg-white shadow-[0_14px_30px_rgba(47,107,255,0.12)]'
                    : 'border-[var(--dash-border)] bg-white shadow-none'
                }
              >
                <CardHeader className="space-y-0 p-4 pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <CardTitle className="truncate text-sm text-[var(--dash-text-primary)]">
                        {provider.name}
                      </CardTitle>
                      <p className="mt-1 truncate text-xs text-[var(--dash-text-muted)]">
                        {provider.id}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {isCurrent && <Badge className="bg-emerald-50 text-emerald-700">当前</Badge>}
                      {!isSavedProvider && (
                        <Badge className="bg-slate-100 text-slate-600">Live</Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 p-4 pt-0">
                  <div className="rounded-xl bg-slate-50 px-3 py-2">
                    <div className="flex items-center gap-2 text-xs text-[var(--dash-text-muted)]">
                      <Link className="h-3.5 w-3.5" />
                      <span>API 请求地址</span>
                    </div>
                    <p className="mt-1 truncate text-xs text-[var(--dash-text-primary)]">
                      {apiUrl || '未配置'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isCurrent}
                      onClick={() => onSwitch(provider)}
                      className="rounded-xl bg-white shadow-none"
                    >
                      切换
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => onEdit(provider)}
                      className="rounded-xl bg-white shadow-none"
                      aria-label={`编辑 ${provider.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                      <span>编辑</span>
                    </Button>
                    {isSavedProvider && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        onClick={() => onDelete(provider)}
                        className="rounded-xl"
                        aria-label={`删除 ${provider.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
