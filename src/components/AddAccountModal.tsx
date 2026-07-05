import React, { useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { open } from '@tauri-apps/plugin-dialog';
import { FileUp, X } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';

interface AddAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (authJson: string, alias?: string) => Promise<void>;
}

export const AddAccountModal: React.FC<AddAccountModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [authJson, setAuthJson] = useState('');
  const [alias, setAlias] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [importMode, setImportMode] = useState<'paste' | 'file'>('paste');
  const [isLoading, setIsLoading] = useState(false);

  const handleSelectFile = async () => {
    try {
      const selected = await open({
        multiple: false,
        filters: [{
          name: 'JSON',
          extensions: ['json'],
        }],
      });

      if (selected) {
        const content = await invoke<string>('read_file_content', {
          filePath: selected,
        });
        setAuthJson(content);
        setError(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleSubmitImport = async () => {
    setError(null);
    setIsLoading(true);

    try {
      const parsed = JSON.parse(authJson);
      const hasValidTokens =
        parsed.tokens &&
        typeof parsed.tokens.id_token === 'string' &&
        parsed.tokens.id_token.trim() &&
        typeof parsed.tokens.access_token === 'string' &&
        parsed.tokens.access_token.trim() &&
        typeof parsed.tokens.refresh_token === 'string' &&
        parsed.tokens.refresh_token.trim() &&
        typeof parsed.tokens.account_id === 'string' &&
        parsed.tokens.account_id.trim();

      if (!hasValidTokens) {
        throw new Error('\u65e0\u6548\u7684 auth.json \u683c\u5f0f\uff1a\u7f3a\u5c11\u5b8c\u6574\u7684 tokens \u5b57\u6bb5');
      }

      await onAdd(authJson, alias || undefined);

      setAuthJson('');
      setAlias('');
      onClose();
    } catch (err) {
      if (err instanceof SyntaxError) {
        setError('JSON格式无效，请检查输入');
      } else {
        setError(err instanceof Error ? err.message : String(err));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(openState) => {
        if (!openState) onClose();
      }}
    >
      <DialogContent className="max-w-lg border-[var(--dash-border)] bg-white p-0">
        <DialogHeader className="px-6 py-5">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-base text-[var(--dash-text-primary)]">
              添加 Codex 账号
            </DialogTitle>
            <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label="关闭">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-4 px-6 py-5">
          <div className="space-y-1.5">
            <Label>账号别名（可选）</Label>
            <Input
              type="text"
              value={alias}
              onChange={(event) => setAlias(event.target.value)}
              placeholder="例如：工作账号、个人账号..."
              className="h-10 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-full bg-slate-100 p-1">
            <Button
              type="button"
              variant={importMode === 'paste' ? 'outline' : 'ghost'}
              onClick={() => setImportMode('paste')}
              className="rounded-full bg-white"
            >
              粘贴 JSON
            </Button>
            <Button
              type="button"
              variant={importMode === 'file' ? 'outline' : 'ghost'}
              onClick={() => setImportMode('file')}
              className="rounded-full"
            >
              选择文件
            </Button>
          </div>

          {importMode === 'paste' ? (
            <div className="space-y-1.5">
              <Label>auth.json 内容</Label>
              <Textarea
                value={authJson}
                onChange={(event) => setAuthJson(event.target.value)}
                placeholder="粘贴 .codex/auth.json 文件的内容..."
                rows={6}
                className="resize-none rounded-xl font-mono"
              />
            </div>
          ) : (
            <div className="space-y-2">
              <Label>选择 auth.json 文件</Label>
              <Button
                type="button"
                onClick={handleSelectFile}
                variant="outline"
                className="h-10 w-full rounded-xl"
              >
                <FileUp className="h-4 w-4" />
                选择文件
              </Button>

              {authJson && (
                <div className="rounded-xl border border-[var(--dash-border)] bg-slate-50 p-2">
                  <p className="mb-1 text-xs text-[var(--dash-text-muted)]">已加载文件内容</p>
                  <pre className="max-h-24 overflow-auto text-xs text-[var(--dash-text-secondary)] font-mono">
                    {authJson.substring(0, 200)}...
                  </pre>
                </div>
              )}
            </div>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="px-6 py-5">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            取消
          </Button>
          <Button
            type="button"
            onClick={handleSubmitImport}
            disabled={!authJson || isLoading}
            className="flex-1"
          >
            {isLoading ? '添加中...' : '添加账号'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddAccountModal;
