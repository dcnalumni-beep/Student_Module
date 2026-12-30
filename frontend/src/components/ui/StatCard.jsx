import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent } from './Card';
import { cn } from '../../utils/cn';

const colorThemes = {
  brand: {
    card: 'bg-blue-50/45 dark:bg-blue-950/25 border-blue-200/80 dark:border-blue-800/50 border-l-4 border-l-blue-600',
    icon: 'bg-blue-600 text-white border-blue-600',
    accentText: 'text-blue-700 dark:text-blue-400',
  },
  blue: {
    card: 'bg-blue-50/45 dark:bg-blue-950/25 border-blue-200/80 dark:border-blue-800/50 border-l-4 border-l-blue-600',
    icon: 'bg-blue-600 text-white border-blue-600',
    accentText: 'text-blue-700 dark:text-blue-400',
  },
  navy: {
    card: 'bg-slate-100/85 dark:bg-slate-800/60 border-slate-300/80 dark:border-slate-700 border-l-4 border-l-[#0F172A] dark:border-l-blue-500',
    icon: 'bg-[#0F172A] text-white border-[#0F172A] dark:bg-slate-700 dark:border-slate-600',
    accentText: 'text-[#0F172A] dark:text-slate-200',
  },
  slate: {
    card: 'bg-slate-100/85 dark:bg-slate-800/60 border-slate-300/80 dark:border-slate-700 border-l-4 border-l-slate-600',
    icon: 'bg-slate-700 text-white border-slate-700',
    accentText: 'text-slate-700 dark:text-slate-300',
  },
  emerald: {
    card: 'bg-emerald-50/50 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-800/50 border-l-4 border-l-emerald-600',
    icon: 'bg-emerald-600 text-white border-emerald-600',
    accentText: 'text-emerald-700 dark:text-emerald-400',
  },
  amber: {
    card: 'bg-amber-50/55 dark:bg-amber-950/25 border-amber-200/80 dark:border-amber-800/50 border-l-4 border-l-amber-500',
    icon: 'bg-amber-500 text-white border-amber-500',
    accentText: 'text-amber-700 dark:text-amber-400',
  },
  rose: {
    card: 'bg-rose-50/50 dark:bg-rose-950/25 border-rose-200/80 dark:border-rose-800/50 border-l-4 border-l-rose-600',
    icon: 'bg-rose-600 text-white border-rose-600',
    accentText: 'text-rose-700 dark:text-rose-400',
  },
  purple: {
    card: 'bg-indigo-50/50 dark:bg-indigo-950/25 border-indigo-200/80 dark:border-indigo-800/50 border-l-4 border-l-indigo-600',
    icon: 'bg-indigo-600 text-white border-indigo-600',
    accentText: 'text-indigo-700 dark:text-indigo-400',
  },
  teal: {
    card: 'bg-teal-50/50 dark:bg-teal-950/25 border-teal-200/80 dark:border-teal-800/50 border-l-4 border-l-teal-600',
    icon: 'bg-teal-600 text-white border-teal-600',
    accentText: 'text-teal-700 dark:text-teal-400',
  },
  pink: {
    card: 'bg-pink-50/70 dark:bg-pink-950/25 border-pink-200/90 dark:border-pink-800/50 border-l-4 border-l-pink-400',
    icon: 'bg-pink-500 text-white border-pink-500',
    accentText: 'text-pink-700 dark:text-pink-400',
  },
};

export function StatCard({
  title,
  label,
  value,
  subtitle,
  subtext,
  icon: Icon,
  trend = null,
  color,
  tone,
  className = '',
}) {
  const resolvedTitle = title || label;
  const resolvedSubtitle = subtitle || subtext;
  const theme = colorThemes[color || tone || 'brand'] || colorThemes.brand;

  return (
    <Card className={cn('h-full transition-colors', theme.card, className)}>
      <CardContent className="p-5 flex flex-col justify-between h-full">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 leading-snug">
              {resolvedTitle}
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50 tabular-nums whitespace-nowrap">
                {value}
              </span>
            </div>
          </div>

          {Icon && (
            <div
              className={cn(
                'w-11 h-11 rounded-lg border flex items-center justify-center shrink-0 self-start shadow-xs',
                theme.icon
              )}
            >
              <Icon className="w-5 h-5" />
            </div>
          )}
        </div>

        {(trend || resolvedSubtitle) && (
          <div className="mt-3.5 pt-3 border-t border-slate-200/70 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs sm:text-sm">
            {trend && (
              <div className="flex items-center gap-1 font-medium">
                {trend.isPositive === true && (
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                    <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                    {trend.value}
                  </span>
                )}
                {trend.isPositive === false && (
                  <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400">
                    <TrendingDown className="w-3.5 h-3.5 shrink-0" />
                    {trend.value}
                  </span>
                )}
                {trend.isPositive === null && (
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400">
                    <Minus className="w-3.5 h-3.5 shrink-0" />
                    {trend.value}
                  </span>
                )}
                {trend.label && (
                  <span className="text-slate-600 dark:text-slate-300 font-normal">
                    {trend.label}
                  </span>
                )}
              </div>
            )}

            {resolvedSubtitle && (
              <span className="text-slate-600 dark:text-slate-300 font-normal leading-snug">
                {resolvedSubtitle}
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default StatCard;
