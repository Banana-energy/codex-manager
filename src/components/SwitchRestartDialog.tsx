import React, { useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';

interface SwitchRestartDialogProps {
  isOpen: boolean;
  mode?: 'confirm' | 'progress';
  isSubmitting?: boolean;
  accountName?: string | null;
  onClose: () => void;
  onConfirm: (rememberChoice: boolean) => void;
}

function SwitchRestartDialogContent({
  mode = 'confirm',
  isSubmitting = false,
  accountName,
  onClose,
  onConfirm,
}: Omit<SwitchRestartDialogProps, 'isOpen'>) {
  const [rememberChoice, setRememberChoice] = useState(false);
  const isProgress = mode === 'progress' || isSubmitting;
  const targetText = accountName ? `“${accountName}”` : '目标账号';

  return (
    <Dialog
      open
      onOpenChange={(openState) => {
        if (!openState && !isProgress) onClose();
      }}
    >
      <DialogContent className="max-w-lg border-[var(--dash-border)] bg-white p-0">
        <DialogHeader className="px-6 py-5">
          <div className="flex items-start gap-3">
            <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${
              isProgress ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
            }`}>
              {isProgress ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <AlertTriangle className="h-5 w-5" />
              )}
            </div>
            <div>
              <DialogTitle className="text-base text-[var(--dash-text-primary)]">
                {isProgress ? '正在切换账号并重启 Codex' : '切换账号并重启 Codex'}
              </DialogTitle>
              <div className="mt-2 space-y-2 text-sm text-[var(--dash-text-secondary)]">
                {isProgress ? (
                  <>
                    <p>正在切换到 {targetText}，并通过系统方式重新唤醒 Codex App。</p>
                    <p>窗口出现前可能会有几秒延迟，请不要重复切换，也不要手动关闭当前管理器窗口。</p>
                  </>
                ) : (
                  <>
                    <p>
                      当前切换会结束并重启 Codex 相关进程，包括 Codex App 与 PowerShell 中运行的 Codex。
                    </p>
                    <p>
                      如果当前有会话进行中，请先等待完成，或者在小工具中关闭“切换账号后自动重启 Codex”功能。
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="px-6 py-5">
          {isProgress ? (
            <Alert className="border-blue-100 bg-blue-50 text-blue-700">
              <Loader2 className="h-5 w-5 animate-spin" />
              <AlertTitle>正在切换账号并等待 Codex App 就绪</AlertTitle>
              <AlertDescription>
                如果系统通过应用别名唤醒 Codex，出现窗口前会有短暂等待。
              </AlertDescription>
            </Alert>
          ) : (
            <label className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2 text-sm text-[var(--dash-text-secondary)]">
              <Checkbox
                checked={rememberChoice}
                onCheckedChange={(checked) => setRememberChoice(checked === true)}
              />
              <span>下次不再提示</span>
            </label>
          )}
        </div>

        {!isProgress && (
          <DialogFooter className="px-6 py-5">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              取消
            </Button>
            <Button
              type="button"
              onClick={() => onConfirm(rememberChoice)}
              disabled={isSubmitting}
            >
              确认重启
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

export const SwitchRestartDialog: React.FC<SwitchRestartDialogProps> = ({
  isOpen,
  mode,
  isSubmitting,
  accountName,
  onClose,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <SwitchRestartDialogContent
      mode={mode}
      isSubmitting={isSubmitting}
      accountName={accountName}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
};

export default SwitchRestartDialog;
