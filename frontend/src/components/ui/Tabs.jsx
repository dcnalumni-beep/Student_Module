import React from 'react';
import { cn } from '../../utils/cn';

export function Tabs({
  tabs = [],
  activeTab,
  onChange,
  variant = 'pills', // pills, underline
  className = '',
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none',
        variant === 'underline' && 'border-b border-slate-200 dark:border-slate-800 gap-6',
        className
      )}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        const countBadge = tab.badge !== undefined ? tab.badge : tab.count;

        if (variant === 'underline') {
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={cn(
                'group inline-flex items-center gap-2 py-3 text-sm sm:text-base font-semibold border-b-2 transition-all duration-150 relative -mb-px',
                isActive
                  ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              )}
            >
              {Icon && <Icon className="w-4 h-4 shrink-0" />}
              <span>{tab.label}</span>
              {countBadge !== undefined && (
                <span
                  className={cn(
                    'px-2 py-0.5 rounded-full text-xs font-bold font-mono tabular-nums',
                    isActive
                      ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  )}
                >
                  {countBadge}
                </span>
              )}
            </button>
          );
        }

        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              'inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap',
              isActive
                ? 'bg-slate-900 text-white dark:bg-brand-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            )}
          >
            {Icon && <Icon className="w-4 h-4 shrink-0" />}
            <span>{tab.label}</span>
            {countBadge !== undefined && (
              <span
                className={cn(
                  'px-2 py-0.5 rounded-full text-xs font-bold font-mono tabular-nums',
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                )}
              >
                {countBadge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;

