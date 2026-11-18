import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent } from './Card';
import { cn } from '../../utils/cn';

const colorThemes = {
  brand: {
    bg: 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border-brand-500/20',
    glow: 'group-hover:shadow-glow-brand',
  },
  emerald: {
    bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    glow: 'group-hover:shadow-glow-emerald',
  },
  amber: {
    bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    glow: 'group-hover:shadow-amber-500/20',
  },
  rose: {
    bg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    glow: 'group-hover:shadow-glow-rose',
  },
  purple: {
    bg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    glow: 'group-hover:shadow-purple-500/20',
  },
  teal: {
    bg: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
    glow: 'group-hover:shadow-glow-teal',
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend = null, // e.g. { value: '+12.4%', isPositive: true, label: 'vs last semester' }
  color = 'brand',
  className = '',
}) {
  const theme = colorThemes[color] || colorThemes.brand;

  return (
    <Card hoverEffect className={cn('group relative overflow-hidden transition-all duration-300', className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {title}
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 font-mono">
                {value}
              </span>
            </div>
          </div>

          {Icon && (
            <div
              className={cn(
                'w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110',
                theme.bg,
                theme.glow
              )}
            >
              <Icon className="w-6 h-6" />
            </div>
          )}
        </div>

        {(trend || subtitle) && (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
            {trend && (
              <div className="flex items-center gap-1.5 font-medium">
                {trend.isPositive === true && (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <TrendingUp className="w-3.5 h-3.5" />
                    {trend.value}
                  </span>
                )}
                {trend.isPositive === false && (
                  <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                    <TrendingDown className="w-3.5 h-3.5" />
                    {trend.value}
                  </span>
                )}
                {trend.isPositive === null && (
                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <Minus className="w-3.5 h-3.5" />
                    {trend.value}
                  </span>
                )}
                {trend.label && (
                  <span className="text-slate-400 dark:text-slate-500 font-normal">
                    {trend.label}
                  </span>
                )}
              </div>
            )}

            {subtitle && (
              <span className="text-slate-500 dark:text-slate-400 ml-auto font-normal">
                {subtitle}
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default StatCard;

