import React from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

export type ToastTone = 'success' | 'warning';

interface ToastProps {
  message: string;
  tone?: ToastTone;
}

const toneStyles: Record<ToastTone, string> = {
  success: 'border-emerald-200 bg-emerald-50/90 text-emerald-700',
  warning: 'border-amber-200 bg-amber-50/90 text-amber-700',
};

const toneIcons: Record<ToastTone, React.ReactNode> = {
  success: <Check className="h-4 w-4" />,
  warning: <AlertTriangle className="h-4 w-4" />,
};

export const Toast: React.FC<ToastProps> = ({ message, tone = 'success' }) => (
  <Alert
    className={`toast-pop pointer-events-auto flex items-center gap-2 rounded-2xl px-4 py-2 shadow-lg backdrop-blur ${toneStyles[tone]}`}
    role="status"
  >
    {toneIcons[tone]}
    <AlertDescription className="max-w-[260px] text-sm font-medium">
      {message}
    </AlertDescription>
  </Alert>
);

export default Toast;
