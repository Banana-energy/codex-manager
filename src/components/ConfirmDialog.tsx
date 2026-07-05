import React from 'react';
import { AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
  onConfirm: () => void;
  onCancel: () => void;
}

const variantStyles = {
  danger: {
    icon: 'text-red-600',
    iconBg: 'bg-red-50',
    button: 'destructive' as const,
    Icon: AlertTriangle,
  },
  warning: {
    icon: 'text-amber-600',
    iconBg: 'bg-amber-50',
    button: 'default' as const,
    Icon: AlertCircle,
  },
  info: {
    icon: 'text-emerald-600',
    iconBg: 'bg-emerald-50',
    button: 'mcp' as const,
    Icon: Info,
  },
};

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmText = '确认',
  cancelText = '取消',
  variant = 'danger',
  onConfirm,
  onCancel,
}) => {
  const styles = variantStyles[variant];
  const Icon = styles.Icon;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(openState) => {
        if (!openState) onCancel();
      }}
    >
      <DialogContent className="max-w-sm border-[var(--dash-border)] bg-white p-0">
        <DialogHeader className="px-6 py-5">
          <div className="flex items-start gap-3">
            <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${styles.iconBg} ${styles.icon}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base text-[var(--dash-text-primary)]">
                {title}
              </DialogTitle>
              <p className="mt-1 text-sm text-[var(--dash-text-secondary)]">{message}</p>
            </div>
          </div>
        </DialogHeader>

        <DialogFooter className="px-6 py-5">
          <Button type="button" variant="outline" onClick={onCancel}>
            {cancelText}
          </Button>
          <Button type="button" variant={styles.button} onClick={onConfirm}>
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDialog;
