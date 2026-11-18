import React, { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '../../utils/cn';

const toastConfig = {
  success: {
    icon: CheckCircle2,
    border: 'border-emerald-500/30',
    iconColor: 'text-emerald-500',
    bg: 'bg-white dark:bg-slate-900',
    titleColor: 'text-slate-900 dark:text-slate-100',
  },
  error: {
    icon: AlertCircle,
    border: 'border-rose-500/30',
    iconColor: 'text-rose-500',
    bg: 'bg-white dark:bg-slate-900',
    titleColor: 'text-slate-900 dark:text-slate-100',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-amber-500/30',
    iconColor: 'text-amber-500',
    bg: 'bg-white dark:bg-slate-900',
    titleColor: 'text-slate-900 dark:text-slate-100',
  },
  info: {
    icon: Info,
    border: 'border-sky-500/30',
    iconColor: 'text-sky-500',
    bg: 'bg-white dark:bg-slate-900',
    titleColor: 'text-slate-900 dark:text-slate-100',
  },
};

export function Toast({
  id,
  type = 'info',
  title,
  message,
  duration = 4500,
  onDismiss,
}) {
  const config = toastConfig[type] || toastConfig.info;
  const Icon = config.icon;

  useEffect(() => {
    if (duration) {
      const timer = setTimeout(() => {
        onDismiss(id);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [id, duration, onDismiss]);

  return (
    <div
      role="alert"
      className={cn(
        'w-full max-w-sm rounded-2xl border p-4 shadow-xl transition-all duration-300 animate-slide-down flex items-start gap-3.5 pointer-events-auto',
        config.border,
        config.bg
      )}
    >
      <div className={cn('p-1 rounded-lg shrink-0', config.iconColor)}>
        <Icon className="w-5 h-5" />
      </div>

      <div className="flex-1 space-y-0.5 pt-0.5">
        {title && (
          <h4 className={cn('text-xs font-semibold leading-tight', config.titleColor)}>
            {title}
          </h4>
        )}
        {message && (
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {message}
          </p>
        )}
      </div>

      <button
        onClick={() => onDismiss(id)}
        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors shrink-0 p-1 rounded-md"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function ToastContainer({ toasts = [], onDismiss }) {
  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-md w-full pointer-events-none p-4"
    >
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

export default Toast;

