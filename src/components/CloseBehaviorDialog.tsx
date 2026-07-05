import React, { useState } from 'react';
import type { AppConfig } from '../types';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';

interface CloseBehaviorDialogProps {
  isOpen: boolean;
  defaultBehavior: AppConfig['closeBehavior'];
  onClose: () => void;
  onConfirm: (behavior: Exclude<AppConfig['closeBehavior'], 'ask'>, remember: boolean) => void;
}

export const CloseBehaviorDialog: React.FC<CloseBehaviorDialogProps> = ({
  isOpen,
  defaultBehavior,
  onClose,
  onConfirm,
}) => {
  const [selectedBehavior, setSelectedBehavior] = useState<Exclude<AppConfig['closeBehavior'], 'ask'>>(
    defaultBehavior === 'exit' ? 'exit' : 'tray'
  );
  const [rememberChoice, setRememberChoice] = useState(false);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(openState) => {
        if (!openState) onClose();
      }}
    >
      <DialogContent className="max-w-md border-[var(--dash-border)] bg-white p-0">
        <DialogHeader className="px-6 py-5">
          <DialogTitle className="text-base text-[var(--dash-text-primary)]">
            关闭应用
          </DialogTitle>
          <p className="text-sm text-[var(--dash-text-secondary)]">
            请选择关闭应用时的处理方式。
          </p>
        </DialogHeader>

        <div className="space-y-3 px-6 py-5">
          <Button
            type="button"
            variant="outline"
            onClick={() => setSelectedBehavior('tray')}
            className={`h-auto w-full justify-start rounded-2xl p-4 text-left ${
              selectedBehavior === 'tray' ? 'border-blue-500 bg-blue-50' : 'bg-white'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className={`mt-0.5 h-4 w-4 rounded-full border ${selectedBehavior === 'tray' ? 'border-blue-500 bg-blue-500 shadow-[inset_0_0_0_3px_white]' : 'border-slate-300 bg-white'}`} />
              <div>
                <div className="text-sm font-medium text-[var(--dash-text-primary)]">最小化到后台</div>
                <div className="mt-1 text-xs text-[var(--dash-text-muted)]">
                  关闭主窗口，但保留后台运行状态。
                </div>
              </div>
            </div>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => setSelectedBehavior('exit')}
            className={`h-auto w-full justify-start rounded-2xl p-4 text-left ${
              selectedBehavior === 'exit' ? 'border-rose-500 bg-rose-50' : 'bg-white'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className={`mt-0.5 h-4 w-4 rounded-full border ${selectedBehavior === 'exit' ? 'border-rose-500 bg-rose-500 shadow-[inset_0_0_0_3px_white]' : 'border-slate-300 bg-white'}`} />
              <div>
                <div className="text-sm font-medium text-[var(--dash-text-primary)]">直接关闭应用</div>
                <div className="mt-1 text-xs text-[var(--dash-text-muted)]">
                  立即结束本次运行。
                </div>
              </div>
            </div>
          </Button>

          <label className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2 text-sm text-[var(--dash-text-secondary)]">
            <Checkbox
              checked={rememberChoice}
              onCheckedChange={(checked) => setRememberChoice(checked === true)}
            />
            <span>记住这次选择，可在设置中重新修改</span>
          </label>
        </div>

        <DialogFooter className="px-6 py-5">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            取消
          </Button>
          <Button
            type="button"
            onClick={() => onConfirm(selectedBehavior, rememberChoice)}
            className="flex-1"
          >
            确认
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CloseBehaviorDialog;
