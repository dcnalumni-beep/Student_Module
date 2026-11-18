import React from 'react';
import { cn } from '../../utils/cn';

export function Card({
  children,
  className = '',
  hoverEffect = false,
  glass = true,
  ...props
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border transition-all duration-200 overflow-hidden',
        glass ? 'glass-card' : 'bg-white dark:bg-surface-dark border-slate-200 dark:border-slate-800',
        hoverEffect && 'hover:shadow-card-dark dark:hover:border-slate-700 hover:-translate-y-0.5',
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
        'px-6 py-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between',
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
      className={cn('text-base font-semibold text-slate-900 dark:text-slate-100', className)}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({ children, className = '', ...props }) {
  return (
    <p
      className={cn('text-xs text-slate-500 dark:text-slate-400 mt-0.5', className)}
      {...props}
    >
      {children}
    </p>
  );
}

export function CardContent({ children, className = '', ...props }) {
  return (
    <div className={cn('p-6', className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '', ...props }) {
  return (
    <div
      className={cn(
        'px-6 py-4 bg-slate-50/50 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800/80',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;

