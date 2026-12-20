import React from 'react';
import { cn } from '../../utils/cn';

const badgeVariants = {
  success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60',
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200 dark:border-amber-800/60',
  danger: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border-rose-200 dark:border-rose-800/60',
  info: 'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300 border-sky-200 dark:border-sky-800/60',
  blue: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200 dark:border-blue-800/60',
  brand: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200 dark:border-blue-800/60',
  navy: 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-slate-900 dark:border-slate-100',
  purple: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/60',
  teal: 'bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300 border-teal-200 dark:border-teal-800/60',
  pink: 'bg-pink-50 text-pink-700 dark:bg-pink-950/50 dark:text-pink-300 border-pink-200 dark:border-pink-800/60',
  neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
};

const dotColors = {
  success: 'bg-emerald-600 dark:bg-emerald-400',
  emerald: 'bg-emerald-600 dark:bg-emerald-400',
  warning: 'bg-amber-600 dark:bg-amber-400',
  danger: 'bg-rose-600 dark:bg-rose-400',
  info: 'bg-sky-600 dark:bg-sky-400',
  blue: 'bg-blue-600 dark:bg-blue-400',
  brand: 'bg-blue-600 dark:bg-blue-400',
  navy: 'bg-slate-400',
  purple: 'bg-indigo-600 dark:bg-indigo-400',
  teal: 'bg-teal-600 dark:bg-teal-400',
  pink: 'bg-pink-500 dark:bg-pink-400',
  neutral: 'bg-slate-500',
};

export function Badge({
  children,
  variant = 'neutral',
  dot = false,
  className = '',
  size = 'sm'
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-medium border rounded-md tracking-normal whitespace-nowrap',
        size === 'xs'
          ? 'px-2 py-0.5 text-xs'
          : size === 'sm'
          ? 'px-2.5 py-0.5 text-xs sm:text-sm'
          : 'px-3 py-1 text-sm',
        badgeVariants[variant] || badgeVariants.neutral,
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full shrink-0',
            dotColors[variant] || dotColors.neutral
          )}
        />
      )}
      {children}
    </span>
  );
}

export default Badge;
