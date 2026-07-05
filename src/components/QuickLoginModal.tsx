import React from 'react';
import { AlertCircle, Check, Loader2, X } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';

type QuickLoginPhase = 'starting' | 'waiting' | 'importing' | 'success' | 'error';

interface QuickLoginModalProps {
  isOpen: boolean;
  phase: QuickLoginPhase;
  title: string;
  message: string;
  detail?: string | null;
  canClose?: boolean;
  canCancel?: boolean;
  onClose: () => void;
  onCancel: () => void;
}

const toneClassMap: Record<QuickLoginPhase, string> = {
  starting: 'border-blue-100 bg-blue-50 text-blue-700',
  waiting: 'border-amber-100 bg-amber-50 text-amber-700',
  importing: 'border-sky-100 bg-sky-50 text-sky-700',
  success: 'border-emerald-100 bg-emerald-50 text-emerald-700',
  error: 'border-red-100 bg-red-50 text-red-700',
};

export const QuickLoginModal: React.FC<QuickLoginModalProps> = ({
  isOpen,
  phase,
  title,
  message,
  detail,
  canClose = false,
  canCancel = false,
  onClose,
  onCancel,
}) => {
  const showSpinner = phase === 'starting' || phase === 'waiting' || phase === 'importing';
  const badgeText =
    phase === 'starting'
      ? '正在启动'
      : phase === 'waiting'
        ? '等待授权'
        : phase === 'importing'
          ? '正在导入'
          : phase === 'success'
            ? '已完成'
            : '失败';

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(openState) => {
        if (!openState && canClose) onClose();
      }}
    >
      <DialogContent className="max-w-md border-[var(--dash-border)] bg-white p-0">
        <DialogHeader className="px-6 py-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <DialogTitle className="text-base text-[var(--dash-text-primary)]">
                {title}
              </DialogTitle>
              <p className="mt-2 text-sm leading-6 text-[var(--dash-text-secondary)]">
                {message}
              </p>
            </div>
            {canClose || canCancel ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={canClose ? onClose : onCancel}
                aria-label={canClose ? '关闭快速登录弹窗' : '取消快速登录'}
              >
                <X className="h-4 w-4" />
              </Button>
            ) : null}
          </div>
        </DialogHeader>

        <div className="px-6 py-5">
          <Alert className={toneClassMap[phase]}>
            {showSpinner ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : phase === 'success' ? (
              <Check className="h-5 w-5" />
            ) : (
              <AlertCircle className="h-5 w-5" />
            )}
            <AlertTitle>{badgeText}</AlertTitle>
            {detail ? <AlertDescription className="break-all">{detail}</AlertDescription> : null}
          </Alert>
        </div>

        <DialogFooter className="px-6 py-5">
          {canClose ? (
            <Button type="button" variant="outline" onClick={onClose}>
              关闭
            </Button>
          ) : canCancel ? (
            <Button type="button" variant="outline" onClick={onCancel}>
              取消等待
            </Button>
          ) : (
            <span className="text-xs text-[var(--dash-text-muted)]">
              登录窗口运行中时请不要关闭应用
            </span>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default QuickLoginModal;
