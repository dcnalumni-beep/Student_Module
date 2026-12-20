import React from 'react';
import { cn } from '../../utils/cn';

export function Card({
  children,
  className = '',
  padding = '',
  hoverEffect = false,
  glass = false,
  ...props
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface-dark shadow-xs transition-colors duration-150 overflow-hidden',
        hoverEffect && 'hover:border-slate-300 dark:hover:border-slate-700',
        padding,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', ...props }) {
  return (
    <div
      className={cn(
        'px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-4',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '', ...props }) {
  return (
    <h3
      className={cn('text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100', className)}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({ children, className = '', ...props }) {
  return (
    <p
      className={cn('text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5', className)}
      {...props}
    >
      {children}
    </p>
  );
}

export function CardContent({ children, className = '', ...props }) {
  return (
    <div className={cn('p-5', className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '', ...props }) {
  return (
    <div
      className={cn(
        'px-5 py-3.5 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200/80 dark:border-slate-800',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
