import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

const variants = {
  primary: 'bg-brand-600 hover:bg-brand-700 text-white shadow-xs active:bg-brand-800 focus:ring-brand-500',
  brand: 'bg-brand-600 hover:bg-brand-700 text-white shadow-xs active:bg-brand-800 focus:ring-brand-500',
  navy: 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900 shadow-xs focus:ring-slate-500',
  secondary: 'bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 border border-slate-200 dark:border-slate-700 focus:ring-slate-400',
  outline: 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-xs focus:ring-brand-500',
  danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs active:bg-rose-800 focus:ring-rose-500',
  ghost: 'bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 focus:ring-slate-400',
  glass: 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-brand-400',
  emerald: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs active:bg-emerald-800 focus:ring-emerald-500',
};

const sizes = {
  xs: 'px-3 py-1.5 text-xs sm:text-sm gap-1.5 rounded-md',
  sm: 'px-3.5 py-2 text-sm font-medium gap-1.5 rounded-lg',
  md: 'px-4 py-2.5 text-sm sm:text-base font-medium gap-2 rounded-lg',
  lg: 'px-5 py-3 text-base font-semibold gap-2 rounded-lg',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  icon: Icon,
  rightIcon: RightIcon,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors duration-150',
        'focus:outline-none focus:ring-2 focus:ring-offset-1 dark:focus:ring-offset-navy-900',
        'disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed',
        variants[variant] || variants.primary,
        sizes[size] || sizes.md,
        className
      )}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}

      {children}

      {!isLoading && RightIcon ? (
        <RightIcon className="w-4 h-4 shrink-0" />
      ) : null}
    </button>
  );
}

export default Button;
